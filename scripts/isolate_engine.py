import os, sys, time
import numpy as np
from PIL import Image
import rembg
from scipy.ndimage import label
import cv2

def process_deity_layers(src_card_path, out_dir, session=None):
    if session is None:
        print("Loading ISNet session...")
        session = rembg.new_session("isnet-general-use")
        
    os.makedirs(out_dir, exist_ok=True)
    
    # 1. Load card image (original or upscaled)
    orig_pil = Image.open(src_card_path).convert("RGBA")
    w, h = orig_pil.size
    print(f"Processing '{src_card_path}' ({w}x{h})...")
    
    scale_w = w / 800.0
    scale_h = h / 597.0
    scale_factor = (scale_w + scale_h) / 2.0
    
    # 2. Extract foreground character (Snake)
    t0 = time.time()
    isolated_pil = rembg.remove(orig_pil, session=session)
    print(f"  AI Character isolation in {time.time()-t0:.2f}s")
    
    arr_iso = np.array(isolated_pil)
    alpha = arr_iso[:, :, 3].astype(float)
    
    # Enhance contrast and eliminate faint noise
    alpha = np.clip((alpha - 80) / (220 - 80) * 255, 0, 255).astype(np.uint8)
    
    # Keep components larger than minimum threshold (the main snake body)
    min_size = int(3000 * (scale_factor ** 2))
    labeled, num = label(alpha > 30)
    sizes = np.bincount(labeled.ravel())
    sizes[0] = 0
    keep = sizes > min_size
    alpha[~keep[labeled]] = 0
    arr_iso[:, :, 3] = alpha
    
    # Save the high-definition spirit layer
    spirit_path = os.path.join(out_dir, "set1_01_vorun_spirit.webp")
    # For web optimal display with 2x retina sharpness, save up to max 1920 width
    save_spirit = Image.fromarray(arr_iso)
    if w > 1920:
        target_h = int(h * (1920.0 / w))
        save_spirit = save_spirit.resize((1920, target_h), Image.Resampling.LANCZOS)
    save_spirit.save(spirit_path, "WEBP", quality=95)
    print(f"  Saved high-res spirit layer: {spirit_path} ({save_spirit.size})")
    
    # 3. Extract & Inpaint the background cave (without card borders)
    inpaint_mask = np.zeros((h, w), dtype=np.uint8)
    
    # Mask character area
    inpaint_mask[alpha > 30] = 255
    # Dilate slightly so edges of the character are completely covered
    k_size = int(15 * scale_factor) | 1
    kernel = np.ones((k_size, k_size), np.uint8)
    inpaint_mask = cv2.dilate(inpaint_mask, kernel, iterations=1)
    
    # Mask name badge (top right: x in [0.55*w, w], y in [0, 0.3*h])
    inpaint_mask[:int(h * 0.28), int(w * 0.60):] = 255
    
    # Outer frame edges
    inpaint_mask[:int(h * 0.12), :] = 255
    inpaint_mask[int(h * 0.90):, :] = 255
    inpaint_mask[:, :int(w * 0.08)] = 255
    inpaint_mask[:, int(w * 0.92):] = 255
    
    # Run OpenCV inpainting on downscaled mask/bgr if too large, then resize back for smooth cave ambiance
    bgr = cv2.cvtColor(np.array(orig_pil), cv2.COLOR_RGBA2BGR)
    t1 = time.time()
    
    # Inpaint at 1200 max dimension for fast & smooth texture synthesis
    inpaint_scale = min(1.0, 1200.0 / max(w, h))
    small_w = int(w * inpaint_scale)
    small_h = int(h * inpaint_scale)
    small_bgr = cv2.resize(bgr, (small_w, small_h), interpolation=cv2.INTER_AREA)
    small_mask = cv2.resize(inpaint_mask, (small_w, small_h), interpolation=cv2.INTER_NEAREST)
    
    inpaint_small = cv2.inpaint(small_bgr, small_mask, 7, cv2.INPAINT_TELEA)
    inpaint_bg = cv2.resize(inpaint_small, (w, h), interpolation=cv2.INTER_CUBIC)
    print(f"  Cave background inpainting in {time.time()-t1:.2f}s")
    
    # Create soft vignette circular mask so background blends smoothly into the web cosmic stage
    y, x = np.ogrid[:h, :w]
    cx, cy = w / 2, h / 2
    r_dist = np.sqrt(((x - cx) / (w * 0.46)) ** 2 + ((y - cy) / (h * 0.46)) ** 2)
    vignette = np.clip((1.0 - r_dist) * 2.5, 0.0, 1.0)
    bg_alpha = (vignette * 255).astype(np.uint8)
    
    # Merge RGBA
    bg_rgba = cv2.cvtColor(inpaint_bg, cv2.COLOR_BGR2RGBA)
    bg_rgba[:, :, 3] = bg_alpha
    
    bg_path = os.path.join(out_dir, "set1_01_vorun_bg.webp")
    save_bg = Image.fromarray(bg_rgba)
    if w > 1920:
        target_h = int(h * (1920.0 / w))
        save_bg = save_bg.resize((1920, target_h), Image.Resampling.LANCZOS)
    save_bg.save(bg_path, "WEBP", quality=92)
    print(f"  Saved high-res cave background layer: {bg_path} ({save_bg.size})")
    print("Done! Ultra-crisp deity layers successfully generated!")

if __name__ == "__main__":
    src = "test_upscale_vorun.png" if os.path.exists("test_upscale_vorun.png") else "god_image_webp/indigenous_taiwan/set1_01_paiwan_vorun.webp"
    dst_dir = "god_motion_assets/indigenous_taiwan"
    process_deity_layers(src, dst_dir)
