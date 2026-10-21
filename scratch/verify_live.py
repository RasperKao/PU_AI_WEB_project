import asyncio
import json
import subprocess
import time
import urllib.request
import websockets

async def check():
    chrome_proc = subprocess.Popen([
        r'C:\Program Files\Google\Chrome\Application\chrome.exe',
        '--headless=new',
        '--remote-debugging-port=9226',
        '--window-size=393,852',
        '--user-data-dir=C:/Users/WIN11/AppData/Local/Temp/chrome_test_profile5',
        'http://localhost:8089/index.html'
    ])
    time.sleep(2)
    try:
        tabs = json.loads(urllib.request.urlopen('http://localhost:9226/json').read().decode())
        ws_url = next(t['webSocketDebuggerUrl'] for t in tabs if 'localhost:8089' in t.get('url', ''))
        async with websockets.connect(ws_url) as ws:
            msg_id = 1
            async def call(method, params=None):
                nonlocal msg_id
                cmd = {'id': msg_id, 'method': method, 'params': params or {}}
                msg_id += 1
                await ws.send(json.dumps(cmd))
                while True:
                    resp = json.loads(await ws.recv())
                    if resp.get('id') == cmd['id']:
                        return resp

            await call('Page.enable')
            await call('Runtime.enable')
            await call('Emulation.setDeviceMetricsOverride', {
                'width': 393, 'height': 852, 'deviceScaleFactor': 3, 'mobile': True
            })

            await asyncio.sleep(2)

            js_test = """
            (() => {
                const btns = Array.from(document.querySelectorAll('.nav-btn')).map(b => {
                    const r = b.getBoundingClientRect();
                    const el = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2);
                    return {
                        tab: b.getAttribute('data-tab'),
                        x: Math.round(r.left),
                        y: Math.round(r.top),
                        w: Math.round(r.width),
                        h: Math.round(r.height),
                        elAtPoint: el ? el.tagName + '.' + el.className : null
                    };
                });

                // Click Codex
                document.querySelector('.nav-btn[data-tab="mode-codex"]').click();
                const active1 = document.querySelector('.tab-content.active')?.id;

                // Click Oracle
                document.querySelector('.nav-btn[data-tab="mode-oracle"]').click();
                const active2 = document.querySelector('.tab-content.active')?.id;

                // Click Daily
                document.querySelector('.nav-btn[data-tab="mode-daily"]').click();
                const active3 = document.querySelector('.tab-content.active')?.id;

                // Scroll down 400px and check if top-nav is sticky
                window.scrollTo(0, 400);
                const navRectAfterScroll = document.querySelector('.top-nav')?.getBoundingClientRect();

                return {
                    btns: btns,
                    switch_to_codex: active1,
                    switch_to_oracle: active2,
                    switch_to_daily: active3,
                    navTopAfterScroll: navRectAfterScroll?.top
                };
            })()
            """
            res = await call('Runtime.evaluate', {'expression': js_test, 'returnByValue': True})
            val = res.get('result', {}).get('result', {}).get('value', res)
            with open('scratch/live_result.json', 'w', encoding='utf-8') as f:
                json.dump(val, f, indent=2, ensure_ascii=False)
            print('Live check complete!')
    finally:
        chrome_proc.terminate()

asyncio.run(check())
