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
    
    # 1. Load original card image
    orig_pil = Image.open(src_card_path).convert("RGBA")
    w, h = orig_pil.size
    print(f"Processing '{src_card_path}' ({w}x{h})...")
    
    # 2. Extract foreground character (Snake)
    t0 = time.time()
    isolated_pil = rembg.remove(orig_pil, session=session)
    print(f"  AI Character isolation in {time.time()-t0:.2f}s")
    
    arr_iso = np.array(isolated_pil)
    alpha = arr_iso[:, :, 3].astype(float)
    
    # Enhance contrast and eliminate faint noise
    alpha = np.clip((alpha - 80) / (220 - 80) * 255, 0, 255).astype(np.uint8)
    
    # Keep components larger than 3000 pixels (the main snake body)
    labeled, num = label(alpha > 30)
    sizes = np.bincount(labeled.ravel())
    sizes[0] = 0
    keep = sizes > 3000
    alpha[~keep[labeled]] = 0
    arr_iso[:, :, 3] = alpha
    
    # Save the full-canvas character layer (same dimensions as original for perfect alignment)
    spirit_path = os.path.join(out_dir, "set1_01_vorun_spirit.webp")
    Image.fromarray(arr_iso).save(spirit_path, "WEBP", quality=95)
    print(f"  Saved spirit layer: {spirit_path}")
    
    # 3. Extract the tongue (snake flicking organ)
    # The tongue of the small snake is at roughly x: [300, 360], y: [260, 330] in original coordinates
    # Let's detect the red tongue pixels inside the snake mouth
    r, g, b = arr_iso[:, :, 0], arr_iso[:, :, 1], arr_iso[:, :, 2]
    rows = np.arange(h)[:, None]
    cols = np.arange(w)[None, :]
    
    # Tongue mask specifically within the left snake's mouth region
    tongue_roi = (cols >= 280) & (cols <= 360) & (rows >= 250) & (rows <= 330)
    tongue_color = (alpha > 50) & (r > 130) & (r > g * 1.3) & (r > b * 1.2)
    tongue_mask = tongue_roi & tongue_color
    
    arr_tongue = np.zeros_like(arr_iso)
    arr_tongue[tongue_mask] = arr_iso[tongue_mask]
    
    # Save the tongue layer
    tongue_path = os.path.join(out_dir, "set1_01_vorun_tongue.webp")
    Image.fromarray(arr_tongue).save(tongue_path, "WEBP", quality=95)
    print(f"  Saved tongue layer: {tongue_path}")
    
    # 4. Extract & Inpaint the background cave (without card borders)
    # Inpaint mask: where snake character is + outer border card edges + name badge
    inpaint_mask = np.zeros((h, w), dtype=np.uint8)
    
    # Mask character area
    inpaint_mask[alpha > 30] = 255
    # Dilate slightly so edges of the character are completely covered
    kernel = np.ones((15, 15), np.uint8)
    inpaint_mask = cv2.dilate(inpaint_mask, kernel, iterations=1)
    
    # Mask name badge (top right: x in [0.55*w, w], y in [0, 0.3*h])
    inpaint_mask[:int(h * 0.28), int(w * 0.60):] = 255
    
    # Outer frame edges
    inpaint_mask[:int(h * 0.12), :] = 255
    inpaint_mask[int(h * 0.90):, :] = 255
    inpaint_mask[:, :int(w * 0.08)] = 255
    inpaint_mask[:, int(w * 0.92):] = 255
    
    # Run OpenCV inpainting on BGR image
    bgr = cv2.cvtColor(np.array(orig_pil), cv2.COLOR_RGBA2BGR)
    t1 = time.time()
    inpaint_bg = cv2.inpaint(bgr, inpaint_mask, 7, cv2.INPAINT_TELEA)
    print(f"  Cave background inpainting in {time.time()-t1:.2f}s")
    
    # Create soft vignette circular mask so background blends smoothly into the web cosmic stage
    y, x = np.ogrid[:h, :w]
    cx, cy = w / 2, h / 2
    # Radius
    r_dist = np.sqrt(((x - cx) / (w * 0.46)) ** 2 + ((y - cy) / (h * 0.46)) ** 2)
    vignette = np.clip((1.0 - r_dist) * 2.5, 0.0, 1.0)
    bg_alpha = (vignette * 255).astype(np.uint8)
    
    # Merge RGBA
    bg_rgba = cv2.cvtColor(inpaint_bg, cv2.COLOR_BGR2RGBA)
    bg_rgba[:, :, 3] = bg_alpha
    
    bg_path = os.path.join(out_dir, "set1_01_vorun_bg.webp")
    Image.fromarray(bg_rgba).save(bg_path, "WEBP", quality=92)
    print(f"  Saved cave background layer: {bg_path}")
    print("Done! All 3 layers successfully generated!")

if __name__ == "__main__":
    src = "god_image_webp/indigenous_taiwan/set1_01_paiwan_vorun.webp"
    dst_dir = "god_motion_assets/indigenous_taiwan"
    process_deity_layers(src, dst_dir)
