"""Synthetic camera and burst integration, run from repository root."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    b=pw.chromium.launch(args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    ctx=b.new_context(viewport={'width':390,'height':820});ctx.set_default_timeout(4000)
    local=ctx.new_page();local.goto(Path('data/guided.html').resolve().as_uri());local.click('#capture');local.wait_for_function('running');local.click('#stop');local.close()
    state={'state':0,'total':550,'current':0}
    def route(r):
        path=urlparse(r.request.url).path.removeprefix('/tree-scanner')
        if path in ['/','/app.js','/style.css','/guided.html']:
            return r.fulfill(path='data/'+('index.html' if path=='/' else path[1:]))
        if path=='/scan/optical':state['state']=3
        if path=='/scan/cmd':state['state']=0
        if path.startswith('/scan/'):return r.fulfill(json=state)
        r.fulfill(status=404,body='')
    ctx.route('**/*',route);home=ctx.new_page();home.on('pageerror',lambda e:print('ERR',e));home.on('dialog',lambda d:d.accept());home.goto('http://tree.local/#setup');home.evaluate('NUM_LEDS=550');home.click('#page-acquire');home.evaluate('document.querySelector("#optUrl").parentElement.parentElement.open=true');assert home.input_value('#optUrl')=='https://jayrodharv.github.io/tree-scanner/guided.html?v=focus3'
    with home.expect_popup() as pop:home.click('#optStart')
    s=pop.value;s.wait_for_selector('#capture')
    import json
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
    print('File camera, hosted burst launcher, map handoff and stop passed');b.close()