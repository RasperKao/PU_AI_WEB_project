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
        '--remote-debugging-port=9229',
        '--window-size=393,852',
        '--user-data-dir=C:/Users/WIN11/AppData/Local/Temp/chrome_test_profile8',
        'http://localhost:8089/index.html'
    ])
    time.sleep(2)
    try:
        tabs = json.loads(urllib.request.urlopen('http://localhost:9229/json').read().decode())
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

            # Test Issue 1: Mode Daily
            js_daily = """
            (() => {
                document.querySelector('.nav-btn[data-tab="mode-daily"]').click();
                const title = document.querySelector('#mode-daily .section-title');
                const frame = document.querySelector('.amulet-preview-frame');
                const canvas = frame ? frame.querySelector('canvas') : null;

                const tR = title?.getBoundingClientRect();
                const fR = frame?.getBoundingClientRect();
                const cR = canvas?.getBoundingClientRect();

                return {
                    titleText: title?.innerText,
                    titleRect: tR ? { x: Math.round(tR.left), w: Math.round(tR.width), overflow: tR.right > 393 } : null,
                    frameRect: fR ? { x: Math.round(fR.left), w: Math.round(fR.width), h: Math.round(fR.height) } : null,
                    canvasRect: cR ? { w: Math.round(cR.width), h: Math.round(cR.height) } : null
                };
            })()
            """
            res_daily = await call('Runtime.evaluate', {'expression': js_daily, 'returnByValue': True})
            daily_val = res_daily.get('result', {}).get('result', {}).get('value', res_daily)

            # Test Issue 2: Mode Codex
            js_codex = """
            (() => {
                document.querySelector('.nav-btn[data-tab="mode-codex"]').click();
                const title = document.querySelector('#mode-codex .section-title');
                const filterBar = document.querySelector('.codex-filter-bar');
                const select = document.getElementById('codexCultureSelect');
                const tabs = document.querySelector('.codex-tabs');

                const tR = title?.getBoundingClientRect();
                const fbR = filterBar?.getBoundingClientRect();
                const sR = select?.getBoundingClientRect();
                const tabsR = tabs?.getBoundingClientRect();

                return {
                    titleText: title?.innerText,
                    titleRect: tR ? { x: Math.round(tR.left), w: Math.round(tR.width), overflow: tR.right > 393 } : null,
                    filterBarRight: fbR ? Math.round(fbR.right) : null,
                    selectRight: sR ? Math.round(sR.right) : null,
                    selectWidth: sR ? Math.round(sR.width) : null,
                    selectOverflow: sR ? sR.right > fbR.right : null,
                    tabsWidth: tabsR ? Math.round(tabsR.width) : null,
                    tabsRight: tabsR ? Math.round(tabsR.right) : null,
                    tabsOverflow: tabsR ? tabsR.right > fbR.right : null
                };
            })()
            """
            res_codex = await call('Runtime.evaluate', {'expression': js_codex, 'returnByValue': True})
            codex_val = res_codex.get('result', {}).get('result', {}).get('value', res_codex)

            out = {
                "Issue1_DailyAmulet": daily_val,
                "Issue2_CodexFilter": codex_val
            }
            with open('scratch/issues_verified.json', 'w', encoding='utf-8') as f:
                json.dump(out, f, indent=2, ensure_ascii=False)
            print('Verified successfully!')
            print(json.dumps(out, indent=2, ensure_ascii=False))

    finally:
        chrome_proc.terminate()

asyncio.run(check())
