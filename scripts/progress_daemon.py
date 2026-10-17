import time
import os
import glob
import json
import sys

base_input = "god_image_webp"
base_output = "god_motion_assets"

while True:
    try:
        total_cards = len([f for f in glob.glob(f"{base_input}/*/*.webp") if "god_pic" not in f])
        completed_spirits = glob.glob(f"{base_output}/*/*_spirit.webp")
        completed_count = len(completed_spirits)

        cultures = sorted([d for d in os.listdir(base_input) if os.path.isdir(os.path.join(base_input, d)) and d != "god_pic"])
        breakdown = {}
        for c in cultures:
            c_inputs = glob.glob(f"{base_input}/{c}/*.webp")
            c_dones = glob.glob(f"{base_output}/{c}/*_spirit.webp")
            breakdown[c] = {
                "done": len(c_dones),
                "total": len(c_inputs)
            }

        percent = (completed_count / total_cards * 100.0) if total_cards > 0 else 0

        result = {
            "completed": completed_count,
            "total": total_cards,
            "percent": round(percent, 1),
            "breakdown": breakdown,
            "updated_at": time.strftime("%Y-%m-%d %H:%M:%S")
        }

        with open("progress.json", "w", encoding="utf-8") as f:
            json.dump(result, f, ensure_ascii=False, indent=2)

    except Exception as e:
        pass

    time.sleep(6)
