"""Exercise the source and distributable with isolated browser profiles."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
import os,json,threading
from playwright.sync_api import sync_playwright

class QuietServer(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass

def run(b,url,rule,width,mode,capture=False):
    p=b.new_page(viewport=dict(width=width,height=820))
    p.set_default_timeout(9500)
    errors=[]
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.clock.install()
    # Control lesson draws only in this test context.
    p.add_init_script('Math.random=()=>0.5' if rule!='early' else
                      'Math.random=(()=>{let i=0;return ()=>[.2,.9][i++%2]})()')
    p.goto(url)
    def snap(name):
        assert not errors,errors
        assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),name
        if capture:
            p.screenshot(path=str(Path(os.environ['SHOTS'])/(name+'.png')),full_page=True)
    def act(name):p.click('[data-act="'+name+'"]')
    def fill(name,v):p.fill('input[name="'+name+'"]',str(v))
    def route(path,cost,guess=False):
        p.click('[data-route="'+path+'"]')
        fill('cost',cost)
        if guess:p.check('[name=guess]')
        p.click('button[type=submit]')
    def text():return p.inner_text('body')
    assert 'How did you' in text()
    snap('overview')
    p.click('.launch .primary')
    assert 'Find the cheapest route' in text()
    snap('start')
    fill('cost',9)
    p.click('[type=submit]')
    assert 'complete route' in text()
    if rule=='optimal':
        for v in 'BDT':p.click('[data-v='+v+']')
        fill('cost',8)
        p.click('[type=submit]')
    else:route('SAT',9,rule=='guess')
    p.reload()
    assert 'One cost changed' in text()
    snap('probe')
    path,cost={'early':('SBCT',10),'optimal':('SBDT',8)}.get(rule,('SAT',9))
    route(path,cost)
    snap('rationale')
    act('reason-'+('hops' if rule in ('guess','challenge') else rule))
    assert {'hops':'Fewest edges','early':'First discovery','optimal':'Lowest total cost',
            'guess':'Open question','challenge':'Fewest edges'}[rule] in text()
    if rule=='challenge':
        act('withdraw')
        assert 'Open question' in text() and 'Interpretation withdrawn' in text()
    snap('finding')
    act('teach')
    if p.locator('[data-act=explain-b]').count():act('explain-b')
    snap('lesson')
    while p.locator('[data-act=next]').count():act('next')
    act('lab')
    fill('pupil',3)
    fill('best',3)
    p.click('[type=submit]')
    assert 'agree here' in text()
    p.click('[data-w="5"]')
    fill('pupil',5)
    fill('best',4)
    p.click('[type=submit]')
    snap('lab')
    act('transfer')
    snap('transfer')
    route('PQMZ',12)
    assert 'You found the minimum' in text()
    snap('result')
    act('map')
    snap('map')
    p.click('[data-skill="3"]')
    snap('evidence')
    act("explore")
    p.select_option("#weight","2")
    assert "Change A → T" in text()
    act("toggle")
    snap("experiment")
    act("journal")
    assert 'P → Q → M → Z' in text()
    act('practice')
    p.clock.fast_forward(23*3600*1000)
    p.reload()
    assert not p.locator('[data-act=review]').count()
    p.clock.fast_forward(3600*1000+1000)
    p.reload()
    if rule=='early':
        p.click('.brand')
        assert p.locator('.launch .primary').inner_text().strip()=='Open review'
        p.click('.launch .primary')
        assert 'Next-day review' in text()
    else:
        act('review')
    snap('review')
    if mode=='skip':act('skip')
    elif mode=='miss':route('KLX',13)
    else:route('KLNVX',7)
    p.reload()
    assert {'skip':'Review skipped','miss':'Trace the lower cost','success':'You found the minimum'}[mode] in text()
    act('journal')
    snap('done')
    with p.expect_download() as data:act('download')
    record=json.loads(data.value.path().read_text())
    row=record['rounds'][0]
    assert row['review']['at']>=row['due']
    assert row['lab'][1]['success']
    if rule=='early':assert row['assignment']['shown']=='explain'
    assert record['policy'][row['assignment']['shown']]=={'success':[2,1],'miss':[1,2],'skip':[1,1]}[mode]
    act('practice')
    act('new')
    assert 'Find the cheapest route' in text()
    p.click('#profile')
    act('pilot')
    assert 'Randomised pilot' in text()
    act('reset')
    act('erase')
    assert 'Find the cheapest route' in text()
    assert not errors,errors
    p.close()
    print('PASS',rule,width,mode)

if __name__=='__main__':
    server=ThreadingHTTPServer(('127.0.0.1',0),QuietServer)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    with sync_playwright() as pw:
        b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        for i,(rule,width,mode) in enumerate([('early',1440,'success'),('hops',390,'miss'),
                ('guess',320,'skip'),('optimal',1024,'success'),('challenge',768,'success')]):
            url=Path('dist/Traceback.html').resolve().as_uri() if i<3 else 'http://127.0.0.1:'+str(server.server_port)
            run(b,url,rule,width,mode,not i and bool(os.environ.get('SHOTS')))
        b.close()
    server.shutdown()
