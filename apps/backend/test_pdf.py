import os
from pypdf import PdfReader

pdf_dir = r"C:\Users\Admin\.gemini\antigravity-ide\brain\e5af5a08-7c49-4a19-b279-c00bfa728d0d\.user_uploaded"
files = [
    "media_1791876392881.pdf", # Home Decor Furniture Rajkot
    "media_1791876393364.pdf", # Wooden Dining Catalogue
    "media_1791876393860.pdf"  # Bed and Kabat Catalogue
]

for f in files:
    path = os.path.join(pdf_dir, f)
    reader = PdfReader(path)
    total_pages = len(reader.pages)
    img_count = 0
    for p_idx, page in enumerate(reader.pages):
        img_count += len(page.images)
    print(f"File {f}: {total_pages} pages, {img_count} images found")
