import os
import urllib.request
import zipfile

def setup_realesrgan():
    tools_dir = os.path.join(os.path.dirname(os.path.dirname(__file__)), "tools", "realesrgan")
    os.makedirs(tools_dir, exist_ok=True)
    zip_path = os.path.join(tools_dir, "realesrgan.zip")
    exe_path = os.path.join(tools_dir, "realesrgan-ncnn-vulkan.exe")

    if os.path.exists(exe_path):
        print(f"Real-ESRGAN binary already exists at {exe_path}")
        return exe_path

    url = "https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-windows.zip"
    print(f"Downloading {url} ...")
    
    headers = {'User-Agent': 'Mozilla/5.0'}
    req = urllib.request.Request(url, headers=headers)
    with urllib.request.urlopen(req) as response, open(zip_path, 'wb') as out_file:
        data = response.read()
        out_file.write(data)
    
    print(f"Extracting to {tools_dir} ...")
    with zipfile.ZipFile(zip_path, 'r') as zip_ref:
        zip_ref.extractall(tools_dir)
        
    if os.path.exists(zip_path):
        os.remove(zip_path)
        
    print(f"Successfully installed Real-ESRGAN at {exe_path}")
    return exe_path

if __name__ == "__main__":
    setup_realesrgan()
