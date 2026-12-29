"""Run with Playwright from the repository root. No device writes."""
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
import json, sys
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    for engine in sys.argv[1:] or ['chromium','webkit','firefox']:
        browser=getattr(pw,engine).launch()
        page=browser.new_page(viewport={'width':375,'height':812})
        page.set_default_timeout(3500)
        saved={'Rainbow':'original'}
        def serve(route):
            req=route.request
            url=urlsplit(req.url)
            if url.path in ('/','/style.css','/app.js'):
                return route.fulfill(path='data/'+(url.path[1:] or 'index.html'))
            if url.path=='/animations':
                return route.fulfill(json=dict(names=list(saved),motionVersion=2,fullTree=True,maxBytes=131072))
            if url.path=='/animation':
                args=parse_qs(url.query); name=args['name'][0]
                if req.method=='PUT':
                    assert args['rev']==['v1' if name in saved else 'new']
                    assert json.loads(req.post_data)['name']==name
                    saved[name]=req.post_data
                    return route.fulfill(body='Saved')
                return route.fulfill(body=saved[name],headers={'X-Revision':'v1'})
            return route.fulfill(json={})
        page.route('**/*',serve)
        page.goto('http://tree.test/')
        page.wait_for_selector('#uploadMovies')
        page.once('dialog',lambda d:d.dismiss())
        page.set_input_files('#movieFiles',['animations/Rainbow.json','corrected.json','animations/plane&sphere.json'])
        page.wait_for_selector('#savedList button[data-tree="plane and sphere"]')
        assert saved['Rainbow']=='original' and len(saved)==2
        assert 'corrected.json' in page.inner_text('#uploadStatus')
        page.on('dialog',lambda d:d.accept())
        page.set_input_files('#movieFiles','animations/Rainbow.json')
        page.wait_for_function("document.querySelector('#uploadStatus').textContent.includes('Uploaded 1 of 1')")
        assert json.loads(saved['Rainbow'])['tracks']
        files=sorted(Path('animations').glob('*.json'))
        page.set_input_files('#movieFiles',files)
        page.wait_for_function(f"document.querySelector('#uploadStatus').textContent.includes('Uploaded {len(files)} of {len(files)}')")
        assert len(saved)==len(files)
        print(engine,len(saved),'uploads, rejection, duplicate and replacement passed')
        browser.close()
