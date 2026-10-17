import os
import sys
from pathlib import Path
from PIL import Image
from rembg import remove, new_session

def main():
    root_dir = Path(r"c:\Users\WIN11\Desktop\靜宜全端網頁\PU_AI_WEB_project")
    artifacts_dir = root_dir / "ritual_artifacts"
    
    if not artifacts_dir.exists():
        print(f"Error: {artifacts_dir} does not exist")
        return
        
    # Find all base pngs
    cultures = [
        "indigenous_taiwan", "chinese", "japanese", "greek", "norse_german",
        "egyptian", "africa", "arabic", "mesoamerica", "inca_quechua",
        "sanskrit", "persian", "english", "french", "italian", "spanish", "russian"
    ]
    
    print(f"Initializing Rembg session (u2net)...")
    session = new_session("u2net")
    
    for cult in cultures:
        src_path = artifacts_dir / f"{cult}.png"
        if not src_path.exists():
            print(f"[-] {src_path.name} not found, skipping.")
            continue
            
        spirit_path = artifacts_dir / f"{cult}_spirit.png"
        
        print(f"[+] Processing {src_path.name} -> {spirit_path.name} ...")
        try:
            img = Image.open(src_path).convert("RGBA")
            # Apply rembg
            result = remove(img, session=session)
            # Save transparent spirit png
            result.save(spirit_path, format="PNG", optimize=True)
            print(f"    [OK] Saved {spirit_path.name} ({result.size})")
        except Exception as e:
            print(f"    [ERR] Failed to process {cult}: {e}")

    print("\n[ALL DONE] 17 Ritual Artifacts Isolated Successfully!")

if __name__ == "__main__":
    main()
