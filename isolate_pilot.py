import os, time
from PIL import Image
import rembg
import numpy as np
from scipy.ndimage import label

def clean_and_isolate(input_path, output_path, session=None):
    if session is None:
        session = rembg.new_session("isnet-general-use")
    
    orig = Image.open(input_path).convert("RGBA")
    w, h = orig.size
    
    t0 = time.time()
    out = rembg.remove(orig, session=session)
    elapsed = time.time() - t0
    
    # Post-process alpha channel
    arr = np.array(out)
    alpha = arr[:, :, 3].astype(float)
    
    # Smooth contrast curve to remove faint background noise while keeping solid subject
    alpha = np.clip((alpha - 80) / (220 - 80) * 255, 0, 255).astype(np.uint8)
    
    # Remove small noise speckles (keep components larger than 3000 pixels)
    labeled, num = label(alpha > 30)
    sizes = np.bincount(labeled.ravel())
    sizes[0] = 0
    keep = sizes > 3000
    alpha[~keep[labeled]] = 0
    
    arr[:, :, 3] = alpha
    result = Image.fromarray(arr)
    
    # Crop to subject bounding box with 8px margin
    bbox = result.getbbox()
    if bbox:
        x0, y0, x1, y1 = bbox
        x0 = max(0, x0 - 8)
        y0 = max(0, y0 - 8)
        x1 = min(w, x1 + 8)
        y1 = min(h, y1 + 8)
        result = result.crop((x0, y0, x1, y1))
        
    os.makedirs(os.path.dirname(output_path), exist_ok=True)
    result.save(output_path, "WEBP", quality=95)
    print(f"Isolated '{input_path}' -> '{output_path}' in {elapsed:.2f}s ({os.path.getsize(output_path)} bytes)")

if __name__ == "__main__":
    src = "god_image_webp/indigenous_taiwan/set1_01_paiwan_vorun.webp"
    dst = "god_image_webp/indigenous_taiwan/set1_01_paiwan_vorun_isolated.webp"
    clean_and_isolate(src, dst)
