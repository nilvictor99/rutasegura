#!/usr/bin/env python3
"""Limpia el banco crudo, detecta flags y genera bank.v1.json listo para la app."""
import json
import re
import sys
from pathlib import Path

RAW_PATH = Path(__file__).resolve().parent.parent / "src" / "data" / "bank.raw.json"
OUT_PATH = Path(__file__).resolve().parent.parent / "src" / "data" / "bank.v1.json"
REPORT_PATH = Path(__file__).resolve().parent.parent / "reports" / "data-quality.md"

NEGATION_RE = re.compile(
    r"incorrecta|no es|no está|no debe|no está obligado|no constituye|ninguna", re.IGNORECASE
)
ALL_OR_NONE_RE = re.compile(r"todas las alternativas|ninguna de las alternativas|todas son correctas", re.IGNORECASE)
COMBO_RE = re.compile(r"\b[a-d] y [a-d] son correctas\b", re.IGNORECASE)
FILL_BLANK_RE = re.compile(r"_{3,}")
SIGN_CODE_RE = re.compile(r"\b([RPI])-?\d+[A-Za-z]?(?:-\d)?\b")

# Topicos provisionales (se refinan con revision manual)
TOPIC_MAP = {
    "semáforo": "semaforos",
    "señal reglamentaria": "senales_reglamentarias",
    "señal preventiva": "senales_preventivas",
    "señal informativa": "senales_informativas",
    "marca": "marcas_pavimento",
    "velocidad": "limites_velocidad",
    "preferencia": "preferencia_paso",
    "adelantamiento": "adelantamiento_carriles",
    "documento": "documentos_soat",
    "licencia": "licencias_puntos_sanciones",
    "alcohol": "alcohol_drogas_somnolencia",
    "luz": "luces_bocina_maniobra",
    "estacionamiento": "estacionamiento_detencion",
    "vía": "definiciones_via",
    "seguro": "conduccion_segura",
    "accidente": "accidentes_emergencias",
}


def assign_topic(statement: str) -> str:
    s = statement.lower()
    for key, topic in TOPIC_MAP.items():
        if key in s:
            return topic
    return "general"


def detect_flags(statement: str, options: dict) -> dict:
    all_text = statement + " " + " ".join(options.values())
    return {
        "negation": bool(NEGATION_RE.search(statement)),
        "allOrNone": bool(ALL_OR_NONE_RE.search(all_text)),
        "combo": bool(COMBO_RE.search(all_text)),
        "fillBlank": bool(FILL_BLANK_RE.search(statement)),
    }


def enrich():
    if not RAW_PATH.exists():
        print(f"ERROR: bank.raw.json no encontrado. Ejecuta primero extract_bank.py")
        sys.exit(1)

    with open(RAW_PATH, "r", encoding="utf-8") as f:
        raw = json.load(f)

    enriched = {}
    quality_issues = []

    for qid_str, q in sorted(raw.items(), key=lambda x: int(x[0])):
        qid = int(qid_str)
        statement = q.get("statement", "")
        options = q.get("options", {})
        correct = q.get("correct", "")

        # Normalizar opciones a lista ordenada a-d
        option_list = [{"id": k, "text": options.get(k, "")} for k in ["a", "b", "c", "d"]]

        # Deducir correct si falta
        if not correct and q.get("raw_cells"):
            correct = q["raw_cells"][-1].strip().lower() if q["raw_cells"] else ""

        flags = detect_flags(statement, {o["id"]: o["text"] for o in option_list})
        shuffle_safe = not (flags["allOrNone"] or flags["combo"] or flags["fillBlank"])

        # Calidad de datos
        data_quality = "ok"
        for o in option_list:
            if o["text"].endswith(("a velocidad no mayor a", "siempre y")) or len(o["text"]) < 3:
                data_quality = "incompleta"
                quality_issues.append(f"P{qid}: alternativa '{o['id']}' truncada")
        if "¿" in statement or "¿" in " ".join(o["text"] for o in option_list):
            data_quality = "revisar"
            quality_issues.append(f"P{qid}: caracteres corruptos posibles")

        enriched[qid_str] = {
            "id": qid,
            "statement": statement,
            "options": option_list,
            "correct": correct if correct in ["a", "b", "c", "d"] else "a",
            "topic": assign_topic(statement),
            "tags": [],
            "signCode": None,
            "signFamily": None,
            "images": [],
            "difficulty": 2,
            "shuffleSafe": shuffle_safe,
            "flags": flags,
            "explanation": None,
            "dataQuality": data_quality,
            "notes": None,
            "source": "MTC-balotario-AI",
        }

    OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(OUT_PATH, "w", encoding="utf-8") as f:
        json.dump(enriched, f, ensure_ascii=False, indent=2)

    REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
    with open(REPORT_PATH, "w", encoding="utf-8") as f:
        f.write("# Reporte de calidad de datos\n\n")
        f.write(f"Total preguntas: {len(enriched)}\n")
        f.write(f"Problemas detectados: {len(quality_issues)}\n\n")
        if quality_issues:
            f.write("## Pendientes\n")
            for issue in quality_issues:
                f.write(f"- {issue}\n")

    print(f"Enriquecidas {len(enriched)} preguntas -> {OUT_PATH}")
    print(f"Reporte de calidad -> {REPORT_PATH}")
    if quality_issues:
        print(f"ADVERTENCIA: {len(quality_issues)} problemas detectados (ver reporte)")


if __name__ == "__main__":
    enrich()
