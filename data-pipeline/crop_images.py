#!/usr/bin/env python3
"""Recorta imagenes de preguntas del PDF con PyMuPDF y guarda como WebP."""
import json
import sys
from pathlib import Path

import fitz  # PyMuPDF
from PIL import Image

PDF_PATH = Path(__file__).resolve().parent / "source" / "CLASE_A_CATEGORIA_I_NUEVO.pdf"
OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "img" / "q"

def crop_images():
    if not PDF_PATH.exists():
        print(f"ERROR: PDF no encontrado: {PDF_PATH}")
        sys.exit(1)

    OUT_DIR.mkdir(parents=True, exist_ok=True)

    doc = fitz.open(PDF_PATH)
    total_pages = len(doc)
    print(f"PDF tiene {total_pages} paginas. Extrayendo imagenes de todas...")
    saved = 0

    for page_idx in range(total_pages):
        page = doc[page_idx]
        images = page.get_images(full=True)
        for img_idx, img in enumerate(images):
            xref = img[0]
            try:
                pix = fitz.Pixmap(doc, xref)
                if pix.n - pix.alpha > 3:
                    pix = fitz.Pixmap(fitz.csRGB, pix)
                # Guardar temporal como PNG y convertir a WebP con Pillow
                png_bytes = pix.tobytes("png")
                im = Image.open(__import__("io").BytesIO(png_bytes))
                out_name = f"q{page_idx + 1}-{img_idx}.webp"
                out_path = OUT_DIR / out_name
                im.save(out_path, "WEBP", quality=85, method=6)
                saved += 1
            except Exception as e:
                print(f"ADVERTENCIA: no se pudo recortar pagina {page_idx + 1} imagen {img_idx}: {e}")
            finally:
                pix = None

    doc.close()
    print(f"Recortadas {saved} imagenes -> {OUT_DIR}")


if __name__ == "__main__":
    crop_images()
