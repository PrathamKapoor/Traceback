"""Check the landing illustrations and UI controls in the offline distribution."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

def check(browser, width):
    page = browser.new_page(viewport={"width":width,"height":820})
    page.set_default_timeout(9500)
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("request", lambda r: errors.append(r.url) if r.url.startswith("http") else None)
    page.goto(Path("dist/Traceback.html").resolve().as_uri())
    page.evaluate('document.fonts.ready')
    def fits():
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), width
    def animation(selector):
        return page.locator(selector).evaluate("""el => {
          const [a] = el.getAnimations()
          const { delay, duration } = a.effect.getTiming()
          return [delay, duration]
        }""")
    fits()
    assert page.locator('html').get_attribute('data-theme')=='night'
    assert page.locator('.terrain').is_visible()
    assert page.locator('body').evaluate('el=>getComputedStyle(el).backgroundColor')=='rgb(0, 0, 0)'
    assert page.locator('.launch .primary').evaluate('el=>getComputedStyle(el).backgroundColor')=='rgb(255, 82, 0)'
    page.click('[data-trail="1"]')
    assert page.locator('.model').get_attribute('data-path')=='1'
    page.click('#theme')
    page.click('[data-art=instrument]')
    page.locator('.instrument').wait_for(state='visible')
    assert page.evaluate("localStorage.getItem('traceback.art')")=='instrument'
    page.keyboard.press('Escape')
    page.reload()
    page.locator('.instrument').wait_for(state='visible')
    assert page.locator('.instrument').is_visible()
    assert animation('.lid') == [1500,1500]
    assert animation('.disk') == [2000,1800]
    assert animation('.captions') == [3000,1000]
    page.evaluate('document.getAnimations().forEach(a=>a.finish())')
    assert page.locator('.captions').evaluate('el=>getComputedStyle(el).opacity')=='1'
    page.click('[data-replay]')
    assert page.locator('.captions').evaluate('el=>getComputedStyle(el).opacity')=='0'
    assert page.locator('.lit-trace').first.evaluate('el=>el.getAnimations()[0].playState')=='running'
    page.click('#theme')
    panel = page.locator('#palette').bounding_box()
    assert panel['x']>=0 and panel['x']+panel['width'] <= width, (width,panel)
    for art in ['instrument','atlas']:
        page.click('[data-art='+art+']')
        for theme in ('clay','ink','pine','paper','dark','night'):
            page.click('[data-finish='+theme+']')
            assert page.locator('html').get_attribute('data-theme')==theme
            assert page.locator('[data-finish='+theme+']').get_attribute('aria-pressed')=='true'
            fits()
    page.keyboard.press('Escape')
    assert page.locator('#theme').get_attribute('aria-expanded')=='false'
    page.reload()
    page.locator('.terrain').wait_for(state='visible')
    assert page.locator('html').get_attribute('data-theme')=='night'
    assert page.locator('.terrain').is_visible()
    page.click('[data-trail="1"]')
    assert page.locator('.model').get_attribute('data-path')=='1'
    page.emulate_media(reduced_motion='reduce')
    page.click('#theme')
    page.click('[data-art=instrument]')
    page.keyboard.press('Escape')
    assert page.locator('.device').evaluate('el=>!el.getAnimations({subtree:true}).length')
    assert page.locator('.captions').evaluate('el=>getComputedStyle(el).opacity')=='1'
    assert page.locator('.replay').is_hidden()
    page.click('[data-guide]')
    assert page.locator('#guide').is_visible()
    page.keyboard.press('Escape')
    assert page.locator('#guide').is_hidden()
    page.click('nav [data-view=practice]')
    page.keyboard.press('2')
    assert page.locator('[data-route=SBCT]').get_attribute('aria-pressed')=='true'
    page.click('.undo')
    assert not page.locator('[data-route].selected').count()
    page.click('.enlarge')
    assert page.locator('.enlarge').get_attribute('aria-pressed')=='true'
    fits()
    page.keyboard.press('Escape')
    assert page.locator('.enlarge').get_attribute('aria-pressed')=='false'
    fits()
    assert not errors,errors
    page.close()
    print('PASS appearance and controls',width)

if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for w in (320,390,768,850,851,1024,1440):
            check(browser,w)
        browser.close()
