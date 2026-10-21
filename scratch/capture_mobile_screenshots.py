import asyncio
import base64
import json
import subprocess
import time
import urllib.request
import websockets
import os

async def capture():
    chrome_proc = subprocess.Popen([
        r'C:\Program Files\Google\Chrome\Application\chrome.exe',
        '--headless=new',
        '--remote-debugging-port=9230',
        '--window-size=393,852',
        '--user-data-dir=C:/Users/WIN11/AppData/Local/Temp/chrome_test_profile9',
        'http://localhost:8089/index.html'
    ])
    time.sleep(2)
    try:
        tabs = json.loads(urllib.request.urlopen('http://localhost:9230/json').read().decode())
        ws_url = next(t['webSocketDebuggerUrl'] for t in tabs if 'localhost:8089' in t.get('url', ''))
        async with websockets.connect(ws_url, max_size=20*1024*1024) as ws:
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
            await call('Network.enable')
            await call('Network.setCacheDisabled', {'cacheDisabled': True})
            await call('Runtime.enable')
            await call('Page.reload', {'ignoreCache': True})
            await asyncio.sleep(2)
            await call('Emulation.setDeviceMetricsOverride', {
                'width': 393, 'height': 852, 'deviceScaleFactor': 2, 'mobile': True
            })
            await asyncio.sleep(1)

            # 1. Switch to Daily Amulet and take screenshot
            await call('Runtime.evaluate', {'expression': 'document.querySelector(\'.nav-btn[data-tab="mode-daily"]\').click()'})
            await asyncio.sleep(1.5)
            ss1 = await call('Page.captureScreenshot', {'format': 'png'})
            img1_data = base64.b64decode(ss1['result']['data'])
            with open('scratch/screen_daily_amulet.png', 'wb') as f:
                f.write(img1_data)
            print("Saved scratch/screen_daily_amulet.png")

            # 2. Switch to Codex and take screenshot
            await call('Runtime.evaluate', {'expression': 'document.querySelector(\'.nav-btn[data-tab="mode-codex"]\').click()'})
            await asyncio.sleep(1.5)
            ss2 = await call('Page.captureScreenshot', {'format': 'png'})
            img2_data = base64.b64decode(ss2['result']['data'])
            with open('scratch/screen_codex.png', 'wb') as f:
                f.write(img2_data)
            print("Saved scratch/screen_codex.png")

    finally:
        chrome_proc.terminate()

asyncio.run(capture())
