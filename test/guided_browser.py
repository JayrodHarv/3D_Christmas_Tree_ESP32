"""Synthetic camera and burst integration, run from repository root."""
from pathlib import Path
from urllib.parse import urlparse,parse_qs
import json
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    ctx=b.new_context(viewport={'width':390,'height':820});ctx.set_default_timeout(4000)
    local=ctx.new_page();local.goto(Path('data/guided.html').resolve().as_uri());local.click('#capture');local.wait_for_function('running');local.click('#stop');local.close()
    state={'state':0,'total':550,'current':0}
    config=dict(version=2,ledCount=550,brightness=40,step=20,fps=60,autoplay=30,scanMs=500,scanBrightness=255,spacing=200)
    def route(r):
        path=urlparse(r.request.url).path.removeprefix('/tree-scanner')
        if path in ['/','/app.js','/style.css','/guided.html']:
            return r.fulfill(path='data/'+('index.html' if path=='/' else path[1:]))
        if path=='/settings':
            if r.request.method=='POST':
                values=json.loads(parse_qs(r.request.post_data)['settings'][0])
                assert set(values)==set(config) and values['brightness']==55
                config.update(values);return r.fulfill(body='restarting')
            return r.fulfill(json=dict(boot=str(config['brightness']),maxLeds=1024,settings=config))
        if path=='/status':return r.fulfill(json=dict(num_leds=550,setup_ap=False,setup_ssid='ChristmasTree',wifi_ssid='Pine & <home>'))
        if path=='/remote':return r.fulfill(json=dict(boot='active',favorites=dict(revision=1,slots=['']*9)))
        if path=='/animations':return r.fulfill(json=dict(names=['Spiral']))
        if path=='/scan/optical':state['state']=3
        if path=='/scan/cmd':state['state']=0
        if path.startswith('/scan/'):return r.fulfill(json=state)
        r.fulfill(status=404,body='')
    alerts=[]
    ctx.route('**/*',route);home=ctx.new_page();home.on('pageerror',lambda e:print('ERR',e));home.on('dialog',lambda d:(alerts.append(d.message) if d.type=='alert' else None,d.accept()));home.goto('http://tree.local/#settings')
    assert home.locator('nav a').all_text_contents()==['Settings','Scan','Controls','Animator']
    assert home.is_visible('#treeConfig') and not home.is_visible('#acquire')
    home.evaluate('updateUI({num_leds:550,setup_ap:false,setup_ssid:"ChristmasTree",wifi_ssid:"Pine & <home>"})')
    assert home.inner_text('#wifiName')=='Pine & <home>'
    home.evaluate('updateUI({num_leds:550,setup_ap:true,setup_ssid:"ChristmasTree"})')
    assert 'ChristmasTree' in home.inner_text('#wifiName')
    home.wait_for_selector('#remoteSlots select');assert home.locator('#remoteSlots select').count()==9
    assert home.is_enabled('#saveController') and home.input_value('#scanCount')=='550'
    assert home.locator('#treeConfig label small').count()==8
    assert home.evaluate('document.body.scrollWidth<=innerWidth')
    home.fill('#bootLevel','55');home.click('#saveController')
    home.wait_for_function('document.querySelector("#settingsStatus").textContent.includes("Verified")')
    assert config['brightness']==55 and home.input_value('#bootLevel')=='55'
    assert home.locator('#fixedCapture').count()==0
    home.click('#scanTab');home.wait_for_selector('#acquire');assert not home.is_visible('#treeConfig')
    assert home.evaluate('document.body.scrollWidth<=innerWidth')
    home.evaluate('updateScanUI({state:2,total:550,current:7})')
    assert home.is_visible('#scan-active') and home.is_disabled('#optStart')
    home.evaluate('updateScanUI({state:0,total:550,current:0})')
    assert home.is_visible('#scan-idle') and home.is_enabled('#optStart')
    home.evaluate('document.querySelector("#optUrl").parentElement.parentElement.open=true');assert home.input_value('#optUrl')=='https://jayrodharv.github.io/tree-scanner/guided.html?v=final4'
    with home.expect_popup() as pop:home.click('#optStart')
    s=pop.value;s.wait_for_selector('#capture')
    leds=json.loads(Path('corrected.json').read_text())['leds']
    s.evaluate("""leds=>{c.width=800;c.height=600;$('#fov').value=60;init();
     for(const a of [0,.42]){
      const cos=Math.cos(a),sin=Math.sin(a);
      accept(leds.map(({id,x,y,z})=>{const f=400/Math.tan(Math.PI/6)/(720+cos*y-sin*x);return {id,x:400+f*(cos*x+sin*y),y:300-f*(z-230),confidence:1}}));
     }}""",leds)
    s.wait_for_function('project.raw.filter(Boolean).length>480',timeout=9000)
    assert s.evaluate('deadline>Date.now()')
    s.evaluate('deadline=Date.now()-1');s.wait_for_selector('#expired');assert s.is_disabled('#capture')
    s.click('#stop');s.wait_for_function('received');assert s.is_visible('#return') and 'Received' in s.inner_text('#hint');home.wait_for_function('!document.getElementById("review").hidden');home.wait_for_timeout(250);assert state['state']==0
    # A tilted map with an isolated outlier: Raw must survive leveling and repair.
    import math
    rows=[]
    for i in range(480):
        z=i//24*100;a=i*math.pi/12;radius=550-z*.24
        x=radius*math.cos(a)
        rows.append(dict(id=i,x=.96*x+.28*z+90,y=radius*math.sin(a),z=.96*z-.28*x))
    rows[251]['y']=3000
    home.set_input_files('#scanFile',dict(name='map.json',mimeType='application/json',buffer=json.dumps(rows).encode()))
    home.wait_for_function('document.querySelector("#qualityStats").textContent.includes("480 / 480")')
    def download(button):
        with home.expect_download() as dl:home.click(button)
        return json.loads(dl.value.path().read_text())
    assert home.input_value('#scanCount')=='550' # importing a different map never changes device settings
    assert home.input_value('#mapVersion')=='final'
    final=download('#exportMap')['leds']
    assert abs(final[0]['x']-550)<30 and abs(final[251]['y'])<500
    home.select_option('#mapVersion','raw')
    assert download('#exportMap')['leds']==rows
    home.select_option('#mapVersion','final')
    assert download('#exportMap')['leds']==final
    saved=download('#saveScan');saved['final'][251]=[101,102,103]
    home.set_input_files('#scanFile',dict(name='edited.json',mimeType='application/json',buffer=json.dumps(saved).encode()))
    home.wait_for_timeout(150)
    assert download('#exportMap')['leds'][251]==dict(id=251,x=101,y=102,z=103)
    # A completed HTTP upload alone is not proof the controller installed it.
    installed={}
    def upload(route):
        payload=route.request.post_data_buffer.split(b'\r\n\r\n',1)[1].split(b'\r\n--',1)[0]
        installed.update(json.loads(payload));route.fulfill(body='OK')
    home.route('**/upload',upload)
    home.route('**/status',lambda route:route.fulfill(json=state if '/scan/' in route.request.url else dict(num_leds=480,coords_loaded=bool(installed),coord_count=480)))
    home.route('**/animation/coordinates',lambda route:route.fulfill(json=dict(leds=rows)))
    home.click('#applyMap');home.wait_for_function('document.querySelector("#labStatus").textContent.includes("Verification failed")')
    assert not alerts
    installed.clear()
    home.route('**/animation/coordinates',lambda route:route.fulfill(json=installed))
    home.click('#applyMap');home.wait_for_function('document.querySelector("#labStatus").textContent.includes("Verified")')
    assert len(alerts)==1 and '480' in alerts[0] and 'Final' in alerts[0]
    home.select_option('#mapVersion','raw');installed.clear()
    home.evaluate('document.querySelector("#labStatus").textContent=""');home.click('#applyMap')
    home.wait_for_function('document.querySelector("#labStatus").textContent.includes("Verified")')
    assert installed['leds']==rows and 'Raw' in alerts[-1]
    print('Automatic repair, leveling, Raw export, saved edits and verified upload alert passed')
    print('File camera, hosted burst launcher, map handoff and stop passed');b.close()