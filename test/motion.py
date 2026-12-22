"""Regression test for a moving landscape, not just a moving path marker."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright


def check(browser, width, reduced):
    page = browser.new_page(viewport={"width":width,"height":900},
                            reduced_motion="reduce" if reduced else "no-preference")
    page.set_default_timeout(9500)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(Path("dist/Traceback.html").resolve().as_uri())
    page.evaluate('document.fonts.ready')
    canvas = page.locator('.terrain')
    toggle = page.locator('[data-motion]')
    canvas.scroll_into_view_if_needed()

    def changes(delay, moving=True):
        # Only read the upper 29% of the terrain, far above the route.
        # Check both that the peaks change and that Pause freezes the whole image.
        ratio = canvas.evaluate("""async (c, [ms, moving])=>{
          const context=c.getContext('2d')
          const read=()=>context.getImageData(0,0,c.width,Math.floor(c.height*(moving ? .29 : 1))).data
          const before=read()
          await new Promise(resolve=>setTimeout(resolve, ms))
          const after=read()
          let count=0
          for(let i=0;i<after.length;i+=4)if(Math.abs(before[i]-after[i])>(moving?20:0))count++
          return 4*count/before.length
        }""", [delay, moving])
        if moving:
            assert ratio>.008, (width, ratio)
        else:
            assert ratio==0, (width, ratio)
        return round(ratio*100,2)

    assert toggle.get_attribute("aria-label").startswith("Play" if reduced else "Pause")
    if reduced:
        changes(500,False)
        toggle.click()
    page.wait_for_timeout(2100)
    early=changes(810)
    page.wait_for_timeout(2350)
    late=changes(980)
    toggle.click()
    changes(620,False)
    toggle.click()
    changes(740)
    page.emulate_media(reduced_motion='no-preference')
    page.emulate_media(reduced_motion='reduce')
    page.get_by_role("button", name="Play terrain animation").wait_for()
    changes(450,False)
    page.click('[data-trail="1"]')
    assert page.locator('.model').get_attribute('data-path')=='1'
    def adjust(direction, steps=1):
        button=page.locator('[data-adjust="'+str(direction)+'"]')
        for _ in range(steps):
            button.click()
        return button
    adjust(1)
    assert page.inner_text('#verdict')=='The routes tie.'
    assert page.inner_text('[data-total]')=='8'
    assert page.locator('.model').get_attribute('data-path')=='0'
    adjust(1)
    assert page.inner_text('#verdict')=='Route B costs 1 less.'
    assert adjust(1,4).is_disabled()
    assert page.inner_text('[data-total]')=='13'
    assert adjust(-1,8).is_disabled()
    assert page.inner_text('[data-total]')=='5'
    page.click('.launch .primary')
    assert page.locator('canvas.terrain').count()==0
    page.click('[data-route=SAT]')
    page.fill('[name=cost]','9')
    page.check('[name=guess]')
    page.click('nav [data-view=journal]')
    page.click('.brand')
    assert page.inner_text('[data-total]')=='5'
    assert page.locator('.terrain').count()==1
    assert page.evaluate("!JSON.parse(localStorage['traceback.study.v1']).rounds[0].first")
    page.click('nav [data-view=practice]')
    assert page.locator('[data-route=SAT]').get_attribute('aria-pressed')=='true'
    assert page.input_value('[name=cost]')=='9'
    assert page.is_checked('[name=guess]')
    page.click('button[type=submit]')
    assert not page.input_value('[name=cost]')
    assert not page.is_checked('[name=guess]')
    assert not page.locator('.option.selected').count()
    assert not errors, errors
    print('PASS motion, controls and draft', width, 'peak pixel change (%)', early, late)
    page.close()


if __name__=='__main__':
    with sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        check(browser,1440,False)
        check(browser,390,True)
        browser.close()
