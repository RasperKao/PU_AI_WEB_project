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
        '--remote-debugging-port=9223',
        '--window-size=393,852',
        '--user-data-dir=C:/Users/WIN11/AppData/Local/Temp/chrome_test_profile2',
        'http://localhost:8089/index.html'
    ])
    time.sleep(2)
    try:
        tabs = json.loads(urllib.request.urlopen('http://localhost:9223/json').read().decode())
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
                const nav = document.querySelector('.top-nav');
                const btns = Array.from(document.querySelectorAll('.nav-btn')).map(b => {
                    const r = b.getBoundingClientRect();
                    const el = document.elementFromPoint(r.left + r.width/2, r.top + r.height/2);
                    return {
                        text: b.innerText,
                        tab: b.getAttribute('data-tab'),
                        x: r.left, y: r.top, w: r.width, h: r.height,
                        elAtPoint: el ? el.tagName + '.' + el.className : null
                    };
                });

                // Test clicking codex
                const codexBtn = document.querySelector('.nav-btn[data-tab="mode-codex"]');
                codexBtn.click();
                const afterCodexActive = document.querySelector('.tab-content.active')?.id;

                // Test clicking oracle
                const oracleBtn = document.querySelector('.nav-btn[data-tab="mode-oracle"]');
                oracleBtn.click();
                const afterOracleActive = document.querySelector('.tab-content.active')?.id;

                // Test clicking daily
                const dailyBtn = document.querySelector('.nav-btn[data-tab="mode-daily"]');
                dailyBtn.click();
                const afterDailyActive = document.querySelector('.tab-content.active')?.id;

                return {
                    navPos: nav ? nav.getBoundingClientRect() : null,
                    btns: btns,
                    afterCodexActive: afterCodexActive,
                    afterOracleActive: afterOracleActive,
                    afterDailyActive: afterDailyActive
                };
            })()
            """
            res_inspect = await call('Runtime.evaluate', {'expression': js_code, 'returnByValue': True})
            with open('scratch/nav_result.json', 'w', encoding='utf-8') as f:
                json.dump(res_inspect, f, indent=2, ensure_ascii=False)
            print('Written to scratch/nav_result.json')

    finally:
        chrome_proc.terminate()

asyncio.run(check())
