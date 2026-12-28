"""Vergleicht den Materia-Rohdatenauszug mit der deutschen Original-XLSX. Nur lesend."""
import argparse
import hashlib
import json
from pathlib import Path

import openpyxl


def pruefen(datei):
    db = json.loads((Path(__file__).parent / "src/materia/stand/bls.json").read_text(encoding="utf-8"))
    if hashlib.sha256(datei.read_bytes()).hexdigest() != db["sha256"]:
        raise ValueError("Die Arbeitsmappe gehört nicht zum festgelegten BLS-Stand.")
    auszug = {r[0]: r for r in db["rows"]}
    if len(auszug) != len(db["rows"]) or len(auszug) != 97:
        raise ValueError("Unerwartete oder doppelte BLS-Codes im Auszug.")
    quelle = openpyxl.load_workbook(datei, read_only=True)
    try:
        zeilen = quelle.active.values
        kopf = next(zeilen)
        if list(kopf[3:-1:3]) != db["headers"] or len(db["headers"]) != 138:
            raise ValueError("BLS-Spalten oder Einheiten abweichend.")
        for row in zeilen:
            if row[0] not in auszug:
                continue
            code, de, en, werte, belege, ende = auszug.pop(row[0])
            if [de, en, ende] != [row[1], row[2], row[-1]] or not len(werte) == len(belege) == 138:
                raise ValueError(f"{code} · Zeilenzuordnung prüfen")
            for j, (wert, beleg) in enumerate(zip(werte, belege)):
                i = 3 + j * 3
                if wert != row[i] or db["provenance"][beleg] != list(row[i+1:i+3]):
                    raise ValueError(f"{code} · {kopf[i]} · Rohwert oder Herkunft abweichend")
    finally:
        quelle.close()
    if auszug:
        raise ValueError(f"Fehlende Zeilen {list(auszug)}")
    print("97 × 138 BLS-Rohwerte einschließlich Einheiten, Status und Herkunft geprüft.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("datei", type=Path)
    parser.add_argument("--pruefen", action="store_true", help="Kompatibler Aufruf, Prüfung erfolgt immer ohne Schreibzugriff.")
    pruefen(parser.parse_args().datei)
