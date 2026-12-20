"""Run the focused regression check with Python Playwright and Chromium."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import os
import threading
from playwright.sync_api import sync_playwright

class Files(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass

root = Path(__file__).resolve().parent / "app"
server = ThreadingHTTPServer(("127.0.0.1", 0), partial(Files, directory=root))
threading.Thread(target=server.serve_forever, daemon=True).start()
origin = "http://127.0.0.1:%d/" % server.server_port
screens = Path(os.environ.get('EVIDENCE', 'bridgewater-check'))
screens.mkdir(exist_ok=True)

def check(page):
    page.set_default_timeout(8000)
    page.goto(origin)
    tid = page.get_by_test_id
    tid('onboarding-lang-zh').click()
    tid('onboarding-theme-dark').click()
    tid('onboarding-lang-en').click()
    tid('onboarding-skip').click()
    page.evaluate("""async () => {
      const id = Store.add('subjects',{name:'Physics',room:'B21'}).id;
      Store.add('timetable',{subjectId:id,day:0,periodId:'p1',week:'all'});
      Store.add('homework',{subjectId:id,title:'Report',dueDate:U.today(),status:'in_progress'});
      Store.add('folio_note',{subjectId:id,title:'Lab notes',kind:'md',body:'# Motion\\n**Velocity** and _time_'});
      Store.patch('periods','p1',{start:'08:24'});
      await Store.flushDriverNow();
    }""")
    def records():
        return page.evaluate("""() => ['periods','timetable','subjects','homework','folio_note'].map(
          k=>Store.all(k).map(r=>[r.id,r.start,r.body]).sort())""")
    expected = records()
    for _ in range(3):
        page.reload()
        page.wait_for_function('window.__spBooted')
        assert records() == expected
        assert page.evaluate("Store.get('periods','p1').start") == '08:24'
    def route(view, sub=''):
        page.evaluate('([v,s])=>App.go(v,s)', [view,sub])
        page.wait_for_timeout(300)
    route('timetable')
    assert page.locator('.tt-table tbody tr').count() == len(expected[0])
    page.locator('.tt-cell').first.click(button='right')
    assert page.get_by_text('Edit lesson',exact=True).is_visible()
    page.keyboard.press('Escape')
    tid('tt-import-btn').click()
    page.get_by_text('Paste text or Excel / Sheets table').click()
    page.locator('.dlg textarea').fill('Mon 7 原野 — course hub | Dr. Lin | Lab 302')
    page.get_by_text('Fill grid from text').click()
    page.get_by_role('button',name='Import timetable',exact=True).click()
    page.locator('.dlg').get_by_text('Edit the row or link it',exact=False).wait_for()
    assert records()==expected
    page.keyboard.press('Escape')
    route('notes')
    page.locator('.note-card__excerpt strong').wait_for()
    page.get_by_text('Lab notes', exact=True).first.click()
    assert tid('note-desk-preview').locator('em').inner_text()=='time'
    tid('fmt-preview-toggle').click()
    editor = page.locator('textarea.note-desk__editor')
    assert editor.input_value() == expected[-1][0][2]
    editor.press('Control+a')
    assert editor.evaluate('e=>e.selectionEnd===e.value.length')
    page.keyboard.press('Escape')
    assert records()==expected
    route('today')
    tid('today-mode-month').click()
    tid('today-jump-btn').click()
    assert tid('today-mode-today').get_attribute('aria-selected')=='true'
    page.keyboard.press('Control+k')
    search = page.locator('#modalRoot input[type=search]')
    search.fill('Brightness')
    search.press('Enter')
    tid('settings-panel-appearance').wait_for()
    assert page.evaluate("""() => !document.body.dispatchEvent(new KeyboardEvent('keydown',
      {ctrlKey:true,key:'p',bubbles:true,cancelable:true}))""")
    print('Storage, import, Notes, Today, Search and shortcuts passed')
    for width,height in [(390,844),(344,882),(717,512),(820,1180),(1366,860)]:
        page.set_viewport_size(dict(width=width,height=height))
        for view,sub in [('settings','appearance'),('timetable',''),('notes',''),('home','')]:
            route(view,sub)
            assert not tid('crash-recovery-card').count()
            size=page.evaluate('[document.documentElement.scrollWidth,innerWidth]')
            print(width,view,size)
            page.screenshot(path=screens/f'{width}-{view}.png')
            assert size[0]<=size[1]+1, (view,size)
    assert records()==expected

with sync_playwright() as engine:
    browser = engine.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
    context = browser.new_context(viewport={'width':1366,'height':860},locale='en-US',
                                  color_scheme='dark',service_workers='block')
    context.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
    page = context.new_page()
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    check(page)
    assert not errors,errors
    browser.close()
server.shutdown()
