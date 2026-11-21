#!/usr/bin/env python3
"""Ejecuta el pipeline completo de la Fase 1: extraer, enriquecer, recortar imagenes."""
import subprocess
import sys
from pathlib import Path

SCRIPTS_DIR = Path(__file__).resolve().parent

STEPS = [
    ("Extraer tablas del PDF", ["python3", str(SCRIPTS_DIR / "extract_bank.py")]),
    ("Enriquecer y detectar flags", ["python3", str(SCRIPTS_DIR / "enrich_flags.py")]),
    ("Recortar imagenes de preguntas", ["python3", str(SCRIPTS_DIR / "crop_images.py")]),
]

def main():
    print("=== Pipeline Fase 1: Datos del balotario MTC ===\n")
    for name, cmd in STEPS:
        print(f"[1/{len(STEPS)}] {name}...")
        result = subprocess.run(cmd, cwd=SCRIPTS_DIR.parent.parent)
        if result.returncode != 0:
            print(f"ERROR en paso: {name}")
            sys.exit(result.returncode)
        print(f"OK: {name}\n")

    print("=== Fase 1 completada ===")
    print("Siguiente: revisar reports/data-quality.md y src/data/bank.v1.json")


if __name__ == "__main__":
    main()
