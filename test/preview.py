from playwright.sync_api import sync_playwright
from pathlib import Path
import sys
with sync_playwright() as p:
 for name in sys.argv[1:] or ['chromium','firefox','webkit']:
  opts=dict(args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']) if name=='chromium' else dict(firefox_user_prefs={'media.navigator.streams.fake':True,'media.navigator.permission.disabled':True}) if name=='firefox' else {}
  b=getattr(p,name).launch(**opts)
  for stall in (False,True):
   page=b.new_page(viewport={'width':390,'height':800});page.set_default_timeout(3500)
   page.on('pageerror',lambda e:print('error',e))
   if stall:page.add_init_script('HTMLVideoElement.prototype.requestVideoFrameCallback=()=>1')
   if name=='webkit':page.add_init_script("""navigator.mediaDevices.getUserMedia=async()=>{let a=document.createElement('canvas');a.width=640;a.height=480;let n=0;setInterval(()=>{let x=a.getContext('2d');x.fillStyle=`rgb(120,${n++%255},80)`;x.fillRect(0,0,640,480)},33);return a.captureStream(30)}""")
   page.route('**/*',lambda route:route.fulfill(path='data/guided.html',content_type='text/html'))
   page.goto('https://jayrodharv.github.io/tree-scanner/guided.html');page.click('#capture');page.wait_for_timeout(1100)
   print(name,stall,page.evaluate('[v.hidden,v.videoWidth,v.currentTime,hint.textContent]'),flush=True)
   frame=page.locator('canvas:visible, video:visible').first
   before=frame.screenshot();page.wait_for_timeout(470);after=frame.screenshot()
   assert before!=after,'preview stuck'
   assert page.evaluate('busy && analyzed>0 && v.currentTime>0');page.click('#stop');page.close()
  b.close()
