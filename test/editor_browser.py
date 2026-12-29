"""Offline editor: exercise effects, history, selection, and JSON export."""
from pathlib import Path
import json,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as pw:
    for engine in sys.argv[1:] or ['chromium']:
        browser=getattr(pw,engine).launch()
        page=browser.new_page(viewport=dict(width=1400,height=960));page.set_default_timeout(4000)
        errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        page.on('dialog',lambda d:d.accept())
        page.goto(Path('data/index.html').resolve().as_uri()+'#animator')
        assert not errors,errors
        assert page.evaluate('new Set([...document.querySelectorAll("[id]")].map(el=>el.id)).size===document.querySelectorAll("[id]").length')
        page.click('#fresh');page.click('#effects')
        assert page.locator('#recipeList button').count()==19
        page.select_option('#recipePalette','Winter');page.fill('#recipeCount','3')
        page.click('#insertEffect');page.click('#play')
        assert page.locator('#objects button').count()==3,errors
        page.click('#undo');assert not page.locator('#objects button').count()
        page.click('#redo');page.click('#solo');page.click('#raise')
        assert page.input_value('#layer')=='1'
        page.click('#solo');page.click('#focusView');page.keyboard.press('Escape')
        assert 'expanded' not in (page.get_attribute('#stage','class') or '')
        page.uncheck('#autoKey');page.fill('#time','1');page.press('#time','Enter')
        page.fill('#radius','0.23');page.press('#radius','Enter')
        assert page.locator('.diamond').count()==3
        page.click('#key');assert page.locator('.diamond').count()==4
        page.click('#closeLoop');assert page.locator('.diamond').count()==5
        page.click('[aria-label="Animate Falloff"]');assert page.is_visible('[data-property="falloff"]')
        page.click('#baseTab');page.check('#snapKeys')
        page.set_viewport_size(dict(width=390,height=820));page.click('#effects')
        page.locator('#recipeList button').filter(has_text='Orbit').first.click()
        assert page.evaluate('document.querySelector("#effectDialog").scrollWidth<=document.querySelector("#effectDialog").clientWidth+1')
        page.click('#insertEffect');page.click('#play')
        assert page.locator('#objects button').count()==5,errors
        page.evaluate('window.showSaveFilePicker=undefined')
        with page.expect_download() as dl:page.click('#save')
        saved=dl.value.path().read_bytes();assert len(json.loads(saved)['tracks'])==5
        page.click('#fresh');page.set_input_files('#projectFile',dict(name='Snow.json',mimeType='application/json',buffer=saved))
        page.wait_for_function('document.querySelectorAll("#objects button").length===5')
        assert page.evaluate('document.body.scrollWidth<=innerWidth')
        page.click('#fresh');page.select_option('#add','sphere');page.check('#autoKey')
        page.fill('#time','2');page.press('#time','Enter');page.click('#movePose')
        canvas=page.locator('#view');canvas.scroll_into_view_if_needed();bounds=canvas.bounding_box()
        x,y=bounds['x']+bounds['width']/2,bounds['y']+bounds['height']/2
        page.mouse.move(x,y);page.mouse.down();page.mouse.move(x+50,y-30,steps=4);page.mouse.up()
        assert page.locator('.diamond').count()==2,errors
        page.click('#start');page.select_option('#easeKeys','both');assert page.locator('.diamond').count()==9
        page.click('#undo');assert page.locator('.diamond').count()==2
        assert not errors,errors
        print(engine,'editor passed');browser.close()
