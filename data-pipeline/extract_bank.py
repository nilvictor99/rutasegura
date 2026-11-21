#!/usr/bin/env python3
"""Extrae tablas del balotario MTC con pdfplumber y guarda bank.raw.json."""
import json
import re
import sys
from pathlib import Path

PDF_PATH = Path(__file__).resolve().parent / "source" / "CLASE_A_CATEGORIA_I_NUEVO.pdf"
OUT_PATH = Path(__file__).resolve().parent.parent / "src" / "data" / "bank.raw.json"

try:
    import pdfplumber
except ImportError:
    print("ERROR: pdfplumber no instalado. Ejecuta: pip install pdfplumber")
    sys.exit(1)

ALT_RE = re.compile(r"^\s*([a-d])\s*[\)\.]\s*(.+)$", re.IGNORECASE)
LETTER_RE = re.compile(r"^[a-d]$", re.IGNORECASE)

KNOWN_HEADERS = {
    "materias generales", "ai", "ai-i", "ai-ii", "materias generales;",
    "reglamento de transito y manual de dispositivos de control de transito",
    "reglamento de tránsito y manual de dispositivos de control de tránsito",
}


def clean_text(t: str) -> str:
    if not t:
        return ""
    t = t.replace("¿…¿", "“…”").replace("¿", "“").replace("?", "”")
    t = re.sub(r"\s+", " ", t).strip()
    return t


def is_option(ct: str) -> bool:
    return bool(ALT_RE.match(ct))


def is_letter(ct: str) -> bool:
    return bool(LETTER_RE.match(ct))


def parse_row(cells):
    """Convierte una fila de la tabla en un diccionario de pregunta cruda."""
    cleaned = [clean_text(c) for c in cells]

    # Encontrar el numero de pregunta (primera celda numerica)
    qid_idx = None
    for i, c in enumerate(cleaned):
        if c.isdigit():
            qid_idx = i
            break
    if qid_idx is None:
        return None
    qid = int(cleaned[qid_idx])

    # Encontrar donde empiezan las opciones
    first_opt_idx = None
    opts = {}
    correct = ""
    for i in range(qid_idx + 1, len(cleaned)):
        ct = cleaned[i]
        if not ct:
            continue
        m = ALT_RE.match(ct)
        if m:
            if first_opt_idx is None:
                first_opt_idx = i
            opts[m.group(1).lower()] = m.group(2)
        elif is_letter(ct) and not correct:
            correct = ct.lower()

    if not opts or len(opts) < 4:
        return None

    # El statement es la celda no vacia justo antes de la primera opcion,
    # que no sea un encabezado conocido
    statement = ""
    for i in range(qid_idx + 1, first_opt_idx if first_opt_idx else len(cleaned)):
        ct = cleaned[i]
        if not ct:
            continue
        if ct.lower() in KNOWN_HEADERS:
            continue
        statement = ct
        break

    if not statement:
        return None

    return {
        "id": qid,
        "statement": statement,
        "options": opts,
        "correct": correct,
        "raw_cells": [c for c in cleaned if c],
    }


def extract():
    if not PDF_PATH.exists():
        print(f"ERROR: PDF no encontrado: {PDF_PATH}")
        sys.exit(1)

    questions = {}
    with pdfplumber.open(PDF_PATH) as pdf:
        for page_num, page in enumerate(pdf.pages, start=1):
            tables = page.extract_tables()
            for table in tables:
                for row in table:
                    parsed = parse_row(row)
                    if parsed:
                        qid = parsed["id"]
                        if qid in questions:
                            print(f"ADVERTENCIA: pregunta {qid} duplicada en pagina {page_num}")
                        questions[qid] = parsed

    ordered = {str(k): questions[k] for k in sorted(questions.keys())}
    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(ordered, f, ensure_ascii=False, indent=2)

    print(f"Extraídas {len(ordered)} preguntas -> {OUT_PATH}")
    return ordered


if __name__ == "__main__":
    extract()
