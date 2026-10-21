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
        '--remote-debugging-port=9228',
        '--window-size=393,852',
        '--user-data-dir=C:/Users/WIN11/AppData/Local/Temp/chrome_test_profile7',
        'http://localhost:8089/index.html'
    ])
    time.sleep(2)
    try:
        tabs = json.loads(urllib.request.urlopen('http://localhost:9228/json').read().decode())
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
                document.querySelector('.nav-btn[data-tab="mode-codex"]').click();

                const select = document.getElementById('codexCultureSelect');
                const row = select.parentElement;
                row.style.setProperty('display', 'flex', 'important');
                row.style.setProperty('flex-direction', 'column', 'important');
                row.style.setProperty('align-items', 'stretch', 'important');
                row.style.setProperty('width', '100%', 'important');

                select.style.setProperty('width', '100%', 'important');
                select.style.setProperty('max-width', '100%', 'important');
                select.style.setProperty('box-sizing', 'border-box', 'important');

                const tabs = document.querySelector('.codex-tabs');
                tabs.style.setProperty('width', '100%', 'important');
                tabs.style.setProperty('display', 'grid', 'important');
                tabs.style.setProperty('grid-template-columns', '1fr 1fr', 'important');
                tabs.style.setProperty('gap', '6px', 'important');

                const filterBar = document.querySelector('.codex-filter-bar');
                const sR = select?.getBoundingClientRect();
                const fR = filterBar?.getBoundingClientRect();

                return {
                    filterBarRight: fR.right,
                    selectRight: sR.right,
                    selectWidth: sR.width,
                    overflow: sR.right > fR.right
                };
            })()
            """
            res = await call('Runtime.evaluate', {'expression': js_code, 'returnByValue': True})
            val = res.get('result', {}).get('result', {}).get('value', res)
            print('Test result:', json.dumps(val, indent=2))
    finally:
        chrome_proc.terminate()

asyncio.run(check())
