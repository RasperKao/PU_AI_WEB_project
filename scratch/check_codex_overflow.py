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
        '--remote-debugging-port=9227',
        '--window-size=393,852',
        '--user-data-dir=C:/Users/WIN11/AppData/Local/Temp/chrome_test_profile6',
        'http://localhost:8089/index.html'
    ])
    time.sleep(2)
    try:
        tabs = json.loads(urllib.request.urlopen('http://localhost:9227/json').read().decode())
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

            js_code = """
            (() => {
                // Switch to Codex mode
                document.querySelector('.nav-btn[data-tab="mode-codex"]').click();

                const select = document.getElementById('codexCultureSelect');
                const filterBar = document.querySelector('.codex-filter-bar');
                const tabs = document.querySelector('.codex-tabs');
                const btns = Array.from(document.querySelectorAll('.codex-tab-btn'));

                const sR = select?.getBoundingClientRect();
                const fR = filterBar?.getBoundingClientRect();
                const tR = tabs?.getBoundingClientRect();

                return {
                    windowWidth: window.innerWidth,
                    filterBar: fR ? { x: fR.left, right: fR.right, w: fR.width } : null,
                    select: sR ? { x: sR.left, right: sR.right, w: sR.width, overflowRight: sR.right > (fR ? fR.right : 393) } : null,
                    tabs: tR ? { x: tR.left, right: tR.right, w: tR.width, overflowRight: tR.right > (fR ? fR.right : 393) } : null,
                    btns: btns.map(b => {
                        const r = b.getBoundingClientRect();
                        return { text: b.innerText, w: r.width, right: r.right };
                    })
                };
            })()
            """
            res = await call('Runtime.evaluate', {'expression': js_code, 'returnByValue': True})
            val = res.get('result', {}).get('result', {}).get('value', res)
            print(json.dumps(val, indent=2, ensure_ascii=False))
    finally:
        chrome_proc.terminate()

asyncio.run(check())
