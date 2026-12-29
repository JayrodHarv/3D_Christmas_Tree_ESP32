"""Run with a compiled test/optical.cpp binary and a Playwright browser name."""
from playwright.sync_api import sync_playwright
import subprocess,sys
slots=subprocess.check_output([sys.argv[1],'emit'],text=True).splitlines()
with sync_playwright() as p:
    browser=getattr(p,sys.argv[2]).launch()
    page=browser.new_page(viewport={'width':390,'height':800})
    page.on('pageerror',lambda e:print('ERROR',e))
    page.route('https://example.org/guided.html*',lambda r:r.fulfill(path='data/guided.html',content_type='text/html'))
    page.goto('https://example.org/guided.html#count=550&distance=720&fov=60')
    import json
    leds=json.load(open('corrected.json'))['leds']
    page.evaluate("""([slots,leds])=>{
      window.begin=Infinity;
      const src=document.createElement('canvas');src.width=800;src.height=600;
      const ctx=src.getContext('2d');
      navigator.mediaDevices.getUserMedia=async()=>{
        setInterval(()=>{
          ctx.fillStyle='black';ctx.fillRect(0,0,800,600);
          const elapsed=performance.now()-window.begin;
          if(elapsed<0)return;
          const t=elapsed%3800,slot=slots[t<2000?0:1+Math.floor((t-2000)/120)];
          const a=window.viewAngle||0,c=Math.cos(a),s=Math.sin(a);
          for(const {id,x,y,z} of leds){
            const f=400/Math.tan(Math.PI/6)/(720+100*Math.sin(a*3)+c*y-s*x);
            ctx.fillStyle={G:'#00ff00',B:'#0000ff',R:'#ff0000'}[slot[id]];
            ctx.fillRect(Math.round(400+f*(c*x+s*y))-2,Math.round(300-f*(z-230))-2,4,4);
          }
        },30);
        return src.captureStream(30);
      };
    }""",[slots,leds])
    page.on('console',lambda msg:print(msg.text))
    page.evaluate("""()=>{const fn=handle;handle=s=>{fn(s);if(s.points||s.error)console.log(JSON.stringify([s.points?.length,s.corrected,s.empty,s.error,s.drift,lastPass]))}}""")
    page.click('#capture');page.wait_for_function('running',timeout=4000)
    assert page.is_visible('#coverage') and page.is_hidden('#stats')
    assert page.evaluate('stage.offsetHeight>innerHeight*.55 && document.querySelector("#stop").getBoundingClientRect().bottom<=innerHeight')
    assert page.locator('#debug').count()==1
    page.click('#debug')
    page.evaluate('window.begin=performance.now()+200')
    page.wait_for_function('project.burst.views.length===1',timeout=26000)
    assert 'cores' in page.inner_text('#diag')
    page.click('#debug');assert page.is_hidden('#diag')
    assert 'MOVE' in page.inner_text('#cue')
    page.click('#direction');assert 'LEFT' in page.inner_text('#cue')
    page.evaluate('window.viewAngle=-.42')
    page.wait_for_function("document.querySelector('#cue').textContent.includes('SETTLE')",timeout=8000)
    page.wait_for_function("document.querySelector('#cue').textContent.includes('HOLD')",timeout=5000)
    page.wait_for_function('project.raw.filter(Boolean).length>120',timeout=30000)
    print(sys.argv[2],page.inner_text('#stats'),page.inner_text('#lastPass'))
    page.click('#stop');assert page.is_enabled('#save')
    assert page.evaluate('!v.srcObject && project.burst.views.length===2')
    with page.expect_download() as down:page.click('#save')
    data=json.loads(down.value.path().read_text());assert len(data['burst']['poses'])==2
    page.click('#undo');assert page.evaluate('project.burst.views.length===1 && !project.raw.some(Boolean)')
    page.reload();page.set_input_files('#resumeFile',down.value.path())
    page.wait_for_function('project && !solving && project.raw.filter(Boolean).length>120',timeout=10000)
    browser.close()