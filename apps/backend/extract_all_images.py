import os
import io
from pypdf import PdfReader
from PIL import Image

pdf_dir = r"C:\Users\Admin\.gemini\antigravity-ide\brain\e5af5a08-7c49-4a19-b279-c00bfa728d0d\.user_uploaded"
dest_dir = r"e:\varina\b2b-ecommerce-platform\apps\backend\public\uploads\catalog"
os.makedirs(dest_dir, exist_ok=True)

pdf_configs = [
    {
        "filename": "media_1791876392881.pdf",
        "prefix": "hdf_ss",
        "desc": "Home Decor Furniture Rajkot (Stainless Steel & Glass)"
    },
    {
        "filename": "media_1791876393364.pdf",
        "prefix": "varina_wood",
        "desc": "Varina Wooden Dining Catalogue (Saagwood)"
    },
    {
        "filename": "media_1791876393860.pdf",
        "prefix": "varina_bed_kabat",
        "desc": "Varina Bed and Kabat Catalogue"
    }
]

extracted_files = []

for cfg in pdf_configs:
    pdf_path = os.path.join(pdf_dir, cfg["filename"])
    reader = PdfReader(pdf_path)
    prefix = cfg["prefix"]
    print(f"Processing {cfg['desc']} ({len(reader.pages)} pages)...")
    
    for page_idx, page in enumerate(reader.pages):
        page_num = page_idx + 1
        for img_idx, img_file in enumerate(page.images):
            # Extract image bytes
            img_ext = os.path.splitext(img_file.name)[1].lower()
            if not img_ext or img_ext == ".":
                img_ext = ".png"
            
            out_filename = f"{prefix}_p{page_num:02d}_img{img_idx+1:02d}{img_ext}"
            out_path = os.path.join(dest_dir, out_filename)
            
            with open(out_path, "wb") as f_out:
                f_out.write(img_file.data)
            
            extracted_files.append({
                "catalog": prefix,
                "page": page_num,
                "image_index": img_idx + 1,
                "filename": out_filename,
                "path": out_path,
                "size": len(img_file.data)
            })

print(f"\nSuccessfully extracted {len(extracted_files)} total images to {dest_dir}!")
