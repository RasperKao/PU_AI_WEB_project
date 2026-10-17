import os
import glob
import json
import sys

# Ensure UTF-8 output on Windows
if sys.platform == 'win32':
    sys.stdout.reconfigure(encoding='utf-8')

base_input = "god_image_webp"
base_output = "god_motion_assets"

# Count total input cards
total_cards = len([f for f in glob.glob(f"{base_input}/*/*.webp") if "god_pic" not in f])

# Count completed motion assets
completed_spirits = glob.glob(f"{base_output}/*/*_spirit.webp")
completed_count = len(completed_spirits)

# Breakdown by culture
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
    "breakdown": breakdown
}

print("\n" + "=" * 50)
print("408 Deities 2.5D Motion Generation Progress")
print("=" * 50)
print(f"Total: {completed_count} / {total_cards} ({percent:.1f}%)")
print("-" * 50)
for c, st in breakdown.items():
    status_tag = "[DONE]" if st["done"] >= st["total"] and st["total"] > 0 else (f"[{st['done']}/{st['total']}]" if st["done"] > 0 else "[PENDING]")
    print(f" {status_tag:12s} {c}")
print("=" * 50 + "\n")

# Save as progress.json for web interface
with open("progress.json", "w", encoding="utf-8") as f:
    json.dump(result, f, ensure_ascii=False, indent=2)
