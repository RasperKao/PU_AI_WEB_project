import os
import sys
import time
import glob
import subprocess
import traceback
import numpy as np
from PIL import Image
import cv2
import rembg
from scipy.ndimage import label

REALESRGAN_EXE = r"tools\realesrgan\realesrgan-ncnn-vulkan.exe"
BASE_INPUT_DIR = "god_image_webp"
BASE_OUTPUT_DIR = "god_motion_assets"

def ensure_dirs():
    os.makedirs("scripts/temp", exist_ok=True)
    os.makedirs(BASE_OUTPUT_DIR, exist_ok=True)

def process_single_card(card_path, culture, session):
    card_name = os.path.splitext(os.path.basename(card_path))[0]
    out_dir = os.path.join(BASE_OUTPUT_DIR, culture)
    os.makedirs(out_dir, exist_ok=True)

    spirit_out_path = os.path.join(out_dir, f"{card_name}_spirit.webp")
    bg_out_path = os.path.join(out_dir, f"{card_name}_bg.webp")

    # If already generated, skip for idempotency
    if os.path.exists(spirit_out_path) and os.path.exists(bg_out_path):
        return "SKIPPED"

    orig_pil = Image.open(card_path).convert("RGBA")
    w, h = orig_pil.size

    # --- 1. AI Rembg Foreground Extraction ---
    iso = rembg.remove(orig_pil, session=session)
    arr_iso = np.array(iso)
    alpha = arr_iso[:, :, 3].astype(float)

    # Suppress outer 5% border margin
    mx = int(w * 0.05)
    my = int(h * 0.05)
    alpha[:my, :] = 0
    alpha[-my:, :] = 0
    alpha[:, :mx] = 0
    alpha[:, -mx:] = 0

    # Suppress top-right name badge region
    badge_x = int(w * 0.58)
    badge_y = int(h * 0.28)
    alpha[:badge_y, badge_x:] = 0

    # Clean & enhance alpha
    alpha = np.clip((alpha - 60) / (200 - 60) * 255, 0, 255).astype(np.uint8)

    # Filter small noise fragments
    labeled, num = label(alpha > 30)
    if num > 0:
        sizes = np.bincount(labeled.ravel())
        sizes[0] = 0
        max_size = sizes.max()
        keep = sizes > (max_size * 0.02)
        alpha[~keep[labeled]] = 0
    arr_iso[:, :, 3] = alpha

    # --- 2. Inpaint Background ---
    inpaint_mask = np.zeros((h, w), dtype=np.uint8)
    inpaint_mask[alpha > 20] = 255
    kernel = np.ones((9, 9), np.uint8)
    inpaint_mask = cv2.dilate(inpaint_mask, kernel, iterations=1)
    # Mask borders & badge
    inpaint_mask[:int(h * 0.10), :] = 255
    inpaint_mask[int(h * 0.90):, :] = 255
    inpaint_mask[:, :int(w * 0.07)] = 255
    inpaint_mask[:, int(w * 0.93):] = 255
    inpaint_mask[:badge_y, badge_x:] = 255

    bgr = cv2.cvtColor(np.array(orig_pil), cv2.COLOR_RGBA2BGR)
    inpaint_bgr = cv2.inpaint(bgr, inpaint_mask, 5, cv2.INPAINT_TELEA)

    # Soft vignette mask for stage integration
    y, x = np.ogrid[:h, :w]
    cx, cy = w / 2, h / 2
    r_dist = np.sqrt(((x - cx) / (w * 0.47)) ** 2 + ((y - cy) / (h * 0.47)) ** 2)
    vignette = np.clip((1.0 - r_dist) * 2.5, 0.0, 1.0)
    bg_alpha = (vignette * 255).astype(np.uint8)
    bg_rgba = cv2.cvtColor(inpaint_bgr, cv2.COLOR_BGR2RGBA)
    bg_rgba[:, :, 3] = bg_alpha

    # --- 3. Fast Vulkan GPU Upscaling (realesr-animevideov3 -s 2) ---
    tmp_sp_in = os.path.abspath(f"scripts/temp/tmp_{culture}_{card_name}_spin.png")
    tmp_sp_out = os.path.abspath(f"scripts/temp/tmp_{culture}_{card_name}_spout.png")
    tmp_bg_in = os.path.abspath(f"scripts/temp/tmp_{culture}_{card_name}_bgin.png")
    tmp_bg_out = os.path.abspath(f"scripts/temp/tmp_{culture}_{card_name}_bgout.png")

    try:
        Image.fromarray(arr_iso).save(tmp_sp_in)
        Image.fromarray(bg_rgba).save(tmp_bg_in)

        # Upscale Spirit (2x anime model -> ~1600x1200)
        subprocess.run([
            REALESRGAN_EXE,
            "-i", tmp_sp_in,
            "-o", tmp_sp_out,
            "-n", "realesr-animevideov3",
            "-s", "2"
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        up_sp = Image.open(tmp_sp_out)
        up_sp.save(spirit_out_path, "WEBP", quality=92)

        # Upscale Background (2x anime model -> ~1600x1200)
        subprocess.run([
            REALESRGAN_EXE,
            "-i", tmp_bg_in,
            "-o", tmp_bg_out,
            "-n", "realesr-animevideov3",
            "-s", "2"
        ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)

        up_bg = Image.open(tmp_bg_out)
        up_bg.save(bg_out_path, "WEBP", quality=88)

        return "SUCCESS"
    finally:
        for p in [tmp_sp_in, tmp_sp_out, tmp_bg_in, tmp_bg_out]:
            if os.path.exists(p):
                try:
                    os.remove(p)
                except Exception:
                    pass

def main():
    print("=" * 60)
    print("408 Deities Real-ESRGAN + Rembg Batch Engine")
    print("Mode: realesr-animevideov3 (2X Super-Speed Vulkan)")
    print("0 Token, 100% Local GPU Execution")
    print("=" * 60)
    ensure_dirs()

    print("Initializing AI Salient ISNet session...")
    session = rembg.new_session("isnet-general-use")

    # Collect all valid cards
    all_cards = []
    culture_dirs = [d for d in os.listdir(BASE_INPUT_DIR) if os.path.isdir(os.path.join(BASE_INPUT_DIR, d))]
    for c in sorted(culture_dirs):
        if c == "god_pic":
            continue
        c_path = os.path.join(BASE_INPUT_DIR, c)
        cards = sorted(glob.glob(os.path.join(c_path, "*.webp")))
        for card in cards:
            all_cards.append((c, card))

    total = len(all_cards)
    print(f"Total cards found to process: {total}\n")

    start_time = time.time()
    success_count = 0
    skip_count = 0
    error_count = 0

    for idx, (cult, card_path) in enumerate(all_cards, 1):
        c_name = os.path.basename(card_path)
        t_card = time.time()
        print(f"[{idx}/{total}] Processing {cult} / {c_name} ...", end=" ", flush=True)

        try:
            res = process_single_card(card_path, cult, session)
            elap = time.time() - t_card
            if res == "SKIPPED":
                print("SKIP (Already exists)")
                skip_count += 1
            else:
                print(f"DONE in {elap:.1f}s")
                success_count += 1
        except Exception as e:
            print(f"FAILED: {e}")
            error_count += 1

        if (success_count + skip_count) % 5 == 0 and success_count > 0:
            avg_time = (time.time() - start_time) / idx
            remaining_sec = avg_time * (total - idx)
            rem_m = int(remaining_sec // 60)
            rem_s = int(remaining_sec % 60)
            print(f"  --> Progress: {idx}/{total} ({idx/total*100:.1f}%) | ETA remaining: ~{rem_m}m {rem_s}s")

    total_elap = time.time() - start_time
    print("\n" + "=" * 60)
    print(f"Batch Processing Complete in {total_elap/60:.2f} mins!")
    print(f"  Processed: {success_count} | Skipped: {skip_count} | Errors: {error_count}")
    print("=" * 60)

if __name__ == "__main__":
    main()
