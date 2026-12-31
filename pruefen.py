"""Prüft die Daten aus foodie.in und erzeugt das Register. Python 3.9+, offline."""
import argparse
import hashlib
import subprocess
import csv
import io
import json
import re
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
# Dieselbe projektgebundene Auswahl wie im Materia-Modul. Unabhängige Kontrolle am CSV-Ergebnis.
IFEU_DATA = json.loads((ROOT / "src/materia/ifeu-2020.json").read_text(encoding="utf-8"))
IFEU = IFEU_DATA["url"]
EIGENE = json.loads((ROOT / "src/materia/klima-beispiele.json").read_text(encoding="utf-8"))["foods"]
FUNDSTELLEN = {int(i): (r["reference"], r["table7"]) for i, r in {**IFEU_DATA["foods"], **EIGENE}.items()}
IFEU_FIELDS = (
    "ID Lebensmittel Beispielportion Einheit Klima_Status CO2e_kg_pro_kg ifeu_Kategorie Ersatzgrund "
    "ifeu_Tabelle_Nr ifeu_CO2_URL Flaeche_m2a_Aeq_pro_kg Wasser_L_Aeq_pro_kg ifeu_Tabelle7_Nr "
    "ifeu_Umwelt_URL Phosphatgestein_g_Aeq_pro_kg Primaerenergie_kWh_Aeq_pro_kg"
).split()
IFEU_ORIGINAL = "36f93fc258210b1eaefa1e60a95bef969d5e2171e73048145dbc49c89922f2bc"
# Prüfsumme über die 16 Spalten der bestätigten Foodie-Zuordnungen vom 31.12.2026.
IFEU_HASH = "135f49c696c598cd9e23c3e370fcf6b850621549a019d9c8e8379d11dd91007a"
HINWEISE = {
    41981: '100 g für eine Sauce, 125 g für ein Patty oder 150 g für ein großes Patty.',
    45117: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    44480: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    43896: '100 g pro Portion Bolognese oder 125–150 g Hack für Frikadellen.',
    46093: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    39213: '150 g kleines Steak, 200 g als Hauptstück oder 250 g als großes Steak.',
    41307: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    39798: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    42627: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    38867: '120 g für ein Curry, 150 g für die Pfanne oder 200 g als großes Filet.',
    42636: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    41675: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    41493: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    41255: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    39116: '100–200 g essbarer Anteil mit Haut. Den Knochen vor dem Wiegen abziehen.',
    42020: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    39114: '100 g Streifen im Salat, 150 g als Schnitzel ohne Panade, 200 g als großes Filet.',
    42372: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    38825: 'Ein, zwei oder drei kleine Medaillons zu je 60 g.',
    39702: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    39343: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    38440: 'Ballaststoffe unter Nachweisgrenze. 100 g in einer Bowl, 125 g als halbe 250-g-Packung oder 180 g großes Filet.',
    41398: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    42704: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    43119: 'Eine kleine Wurst à 80 g, eine à 100 g oder zwei à 75 g.',
    46038: 'Gegart gewogen. Das deutsche Klimamodell benötigt das separate Einkaufsgewicht.',
    38903: 'Eine bis drei Scheiben à 20 g.',
    43597: 'Eine, zwei oder vier Scheiben à 10 g.',
    38648: 'Für vegetarische Gerichte auf mikrobielles Lab achten.',
    38113: 'Vitamin B12 und Cholesterin unter der Nachweisgrenze.',
    38763: 'Salz aus Natrium gemäß BLS. Keine Energie, daher keine Angabe je kcal.',
    46102: 'Mit Saft gewogen.',
    38207: 'Nährwerte abgetropft.',
    22: 'Foodie & Friends, GTIN 4260404393283. Ballaststoffe fehlen.',

    4: "Mix mit 33 % Ackerbohnen, auch Mandeln und Kichererbsen",
    5: "Gewürzter Snack mit Ackerbohnen",
    8: "Salz unter 0,01 g, daher kein exakter Wert",
    1: "Zucker unter 0,5 g",
    7: "Kohlenhydrate und Zucker jeweils unter 0,5 g",
    9: "Ballaststoffe laut Grünem Boten",
    12: "Aufstrich mit 23 % weißen Bohnen",
    13: "Je 100 ml, nicht auf Gewicht umgerechnet",
    17: "Angabe für eine aromatisierte Variante",
    18: "Pulver, unzubereitet. Aminosäuren laut Hersteller Naduria.",
    21: "Abtropfgewicht",
    38002: "Ballaststoffe unter Nachweisgrenze",
    38570: "Ackerbohne, auch Favabohne genannt",
    45895: "Nährwerte abgetropft",
    46106: "Nährwerte abgetropft",
    45370: "Nährwerte abgetropft",
    38969: "Mit Vitaminen und Calcium angereichert",
    38435: "ifeu nennt Nüsse mit Schale, hier nur Kerne",
    38437: "ifeu nennt Nüsse mit Schale, hier geröstete Kerne",
    38192: "Rohgewicht",
    41008: "Gekochte rote Linsen, kein Faktor aus Trockenware übernommen",
}
HAENDLER = {4, 12, 16}
FELDER = ["p", "e", "s", "f", "b", "ca", "fe"]

# BLS 4.0 pro 100 g, in der CSV steht ug für Mikrogramm.
EXTRA = {
    "fat": "Fett_g",
    "kh": "Kohlenhydrate_verfuegbar_g",
    "sugar": "Zucker_gesamt_g",
    "vd": "Vitamin_D_ug",
    "b2": "Vitamin_B2_mg",
    "fol": "Folat_Aequivalente_ug",
    "b12": "Vitamin_B12_ug",
    "na": "Natrium_mg",
    "kal": "Kalium_mg",
    "mg": "Magnesium_mg",
    "ph": "Phosphor_mg",
    "zn": "Zink_mg",
    "iod": "Iodid_ug",
    "epa":"EPA_mg","dha":"DHA_mg","vitc":"Vitamin_C_mg","mono":"MUFA_g","poly":"PUFA_g",
    "ala": "Alpha_Linolensaeure_g",
    "chol": "Cholesterin_mg",
    "cys": "Cystein_g",
    "his": "Histidin_g",
    "ile": "Isoleucin_g",
    "leu": "Leucin_g",
    "lys": "Lysin_g",
    "met": "Methionin_g",
    "phe": "Phenylalanin_g",
    "thr": "Threonin_g",
    "trp": "Tryptophan_g",
    "tyr": "Tyrosin_g",
    "vln": "Valin_g"
}
def pruefe(ok, fehler):
    if not ok:
        raise ValueError(fehler)

PROFIL_SPALTEN = ["Portionsvergleich_Gruppe", "Vergleichsmenge_g", "AGRIBALYSE40_Code", "FR_Status", "FR_Klima_kg_CO2e_pro_kg", "FR_Wasser_m3_depriv_pro_kg",
    "FR_Nicht_erneuerbare_Energie_MJ_pro_kg", "FR_Suesswasser_kg_P_Aeq_pro_kg", "FR_Meer_kg_N_Aeq_pro_kg", "FR_DQR",
    "FR_Umweltquelle", "FR_Zuordnung"]

def pruefe_gruppen(html, foods):
    def daten(k):
        return json.JSONDecoder().raw_decode(html.split("const "+k+" = ",1)[1])[0]
    gruppen = daten("portionGroups")
    modelle = {int(i):a for i,a in json.loads(subprocess.check_output(
        ["node", "src/materia/daten.cjs", "--fr"], cwd=ROOT)).items()}
    ids = {x["id"]:x for x in foods}
    alle = [i for g in gruppen.values() for i in g["ids"]]
    pruefe(len(alle)==len(set(alle))==56 and set(alle)<=set(modelle)<=set(ids), "Portionsgruppen prüfen")
    pruefe(len(modelle)==97 and sum(bool(a["code"]) for a in modelle.values())==65, "Französische Zuordnungen")
    pruefe(sum(bool(modelle[i]["code"]) for i in alle)==51, "Gruppenauswahl prüfen")
    pruefe({i for i,a in modelle.items() if a["status"]=="detail"}=={38240,38285,46106,14,42704}, "Nur Detail")
    for f in foods:
        f["profil"] = [""]*len(PROFIL_SPALTEN)
    for k,g in gruppen.items():
        pruefe(g["m"] in g["sizes"] and min(g["sizes"])>0, f"{k} Portionsmenge")
        pruefe(len(set(g["pair"]))==2 and set(g["pair"])<=set(g["ids"]), f"{k} Tausch")
        for i in g["ids"]:
            f = ids[i]
            pruefe(f["unit"]=="g" and f["p"]>0, f"{i} Protein und Einheit")
            # Räuchertofu hat als Hauptzutat eine andere Verwendung als beim Brotbelag.
            pruefe(f["m"]==g["m"] or (i==1 and k=="brot" and g["m"]==30), f"{i} Menge")
            f["profil"][:2]=[g["label"],g["m"]]
    # Einzelmodelle dürfen weder eine Portionsgruppe noch eine Vergleichsmenge erfinden.
    for i,a in modelle.items():
        f=ids[i]
        url=""
        if a["code"]:
            pruefe(f["unit"]=="g" and a["status"] in ("model","example"), f"{i} Modellbezug")
            pruefe(all(0<a[j] for j in ("c","water","mj","eut","marine")) and 1<=a["dqr"]<=5,
                   f"{i} Wirkungen oder Datenqualität")
            url = "https://agribalyse.ademe.fr/app/aliments/"+a["code"]
        else:
            pruefe(a["status"] in ("missing","detail") and a["note"] and "c" not in a, f"{i} fehlender Umweltwert")
        f["profil"][2:] = [a["code"] or "",
            {"model":"Modell","example":"Näherung","detail":"Nur im Detail","missing":"offen"}[a["status"]],
            *[zahl(a.get(j)) for j in ("c","water","mj","eut","marine","dqr")],
            url," · ".join(filter(None,[a.get("example"),a.get("note")]))]
    print(f"{len(gruppen)} Gruppen mit {len(alle)} Lebensmitteln, insgesamt 65 französische Vergleiche und fünf Detailmodelle geprüft.")


def preisdaten(html, foods):
    eintraege, _ = json.JSONDecoder().raw_decode(html.split("const priceBook = ", 1)[1])
    preise = {int(i):p for i,p in eintraege.items()}
    artikel = {f["id"]:f for f in foods}
    stand = html.split("const priceDate='",1)[1].split("'",1)[0]
    pruefe(set(preise) == set(artikel), "Preise unvollständig")
    pruefe(stand == '12.12.2026', "Preisstand auch im Quellenverzeichnis prüfen")
    pruefe(Counter(p["type"] for p in preise.values()) == Counter(e=23,w=55,a=1,o=17,m=3,g=20),
           "Anzahl pro Preisquelle hat sich geändert")
    def cent(zaehler, nenner):
        return (zaehler * 2 + nenner) // (nenner * 2)
    for i, p in preise.items():
        basis = p.get("base", i)
        quelle = preise[basis]
        pruefe(quelle["type"] in "ewamo" and "base" not in quelle, f"{i} Kette von Schätzungen")
        pruefe(quelle["url"].startswith("https://") and "sid=" not in quelle["url"] and quelle["source"] and quelle["product"], f"{i} Preisquelle")
        pruefe(all(isinstance(quelle[k],int) and quelle[k]>0 for k in ("cents","grams")), f"{i} Packung")
        c = cent(quelle["cents"]*1000, quelle["grams"])
        hinweis = quelle.get("note","")
        if p["type"] == "g":
            pruefe(basis != i and p["raw"] > 0 and p["cooked"] > 0, f"{i} Ausgangsgewicht")
            roh, fertig = artikel[basis], artikel[i]
            if "cut" in fertig:
                pruefe(roh["cut"] == fertig["cut"] and p["raw"] >= p["cooked"] == fertig["m"], f"{i} Garannahme")
            else:
                pruefe(p["raw"] == 100 and p["cooked"] == {(38575,41008):270, (38579,42409):210, (38571,40096):240}.get((basis,i)), f"{i} Kochgewicht")
            c = cent(c*p["raw"], p["cooked"])
            hinweis = (hinweis+" · " if hinweis else "")+f"Annahme {p['raw']} g Ausgangsware ≈ {p['cooked']} g gegart"
        f = artikel[i]
        f["preisfelder"] = [quelle.get("date", stand), "EUR/l" if f["unit"]=="ml" else "EUR/kg", zahl(c/100),
            zahl(round(c*f["m"]/100000,6)), zahl(round(c/100/f["p"],6)) if f["p"] else "",
            basis, quelle["product"], zahl(quelle["cents"]/100), quelle["grams"],
            quelle["source"] + (" über Wolt" if quelle["type"]=="w" else ""), quelle["url"], hinweis]
    print(f"{len(preise)} Grundpreise mit Belegen und Umrechnung geprüft.")



def lesen():
    html = (ROOT / "foodie.in").read_text(encoding="utf-8")
    # Dieselben statusgeprüften Werte wie in der Web-App und im Kochbuch.
    foods = json.loads(subprocess.check_output(["node", "src/materia/daten.cjs"], cwd=ROOT))
    ids = {x["id"] for x in foods}
    pruefe(len(foods) == len(ids), "Doppelte Lebensmittel-ID")
    pruefe({x["id"] for x in foods if x["c"] is not None} == set(FUNDSTELLEN), "CO₂-Zuordnung fehlt oder ist veraltet")
    pruefe(len(set(x["code"] for x in foods if x.get("code"))) == sum(bool(x.get("code")) for x in foods), "Doppelter BLS-Code")
    for x in foods:
        i = x["id"]
        pruefe(bool(x.get("code")) != bool(x.get("url")), f"{i} Nährwertquelle")
        pruefe(x["unit"] in ("g", "ml") and (x["e"] > 0 or i == 38763 and x["e"] == x["p"] == 0) and x["m"] > 0 and 0 <= x["p"] <= 100, f"{i} Basis")
        pruefe(all(x[k] is None or x[k] >= 0 for k in FELDER), f"{i} Negativer Nährwert")
        if x.get("code") or i==6:
            pruefe(all(k in x and (x[k] is None or isinstance(x[k],(float,int)) and x[k]>=0) for k in EXTRA), f"{i} BLS-Ergänzung")
            pruefe(bool(x.get('aaSource')), f"{i} Herkunft Aminosäuren")
        else:
            # Nur die in der jeweiligen Deklaration nachgewiesenen Zusatzwerte zulassen.
            erlaubt = {"fat", "kh", "sugar"} - ({1:{"sugar"},7:{"kh","sugar"}}.get(i,set()))
            if i==18:
                erlaubt.update("his ile leu lys met cys phe tyr thr trp vln".split())
                pruefe("Naduria" in x.get("aaSource",""), "Herstellerprofil Whey")
            erlaubt.update({13:{"mono","poly","vd","b12"},15:{"b12"}}.get(i,set()))
            pruefe(set(x).intersection(EXTRA) == erlaubt and all(isinstance(x[k],(float,int)) and x[k]>=0 for k in erlaubt), f"{i} Produktdeklaration prüfen")
            pruefe(x.get("sugar",0)<=x.get("kh",0) and x.get("fat",100)>=x["f"],f"{i} Teilmengen prüfen")
        nr = FUNDSTELLEN.get(i, (None, None))[1]
        factors = IFEU_DATA["resources"][str(nr)] if nr else {}
        for field in ("land", "water", "rock", "prim"):
            pruefe(x[field] == factors.get(field), f"{i} Tabelle 7 · {field}")
        if x.get("url"):
            pruefe(x["url"].startswith("https://"), f"{i} URL")
        else:
            pruefe(x.get("orig") and re.fullmatch(r"[A-Z0-9]{7}", x["code"]), f"{i} BLS-Code")
        if i not in FUNDSTELLEN:
            pruefe(not x["proxy"] and all(x[k] is None for k in ["page", "land", "water"]), f"{i} Umweltfelder")
            continue
        key, nr = FUNDSTELLEN[i]
        beleg = IFEU_DATA["climate"][key]
        pruefe([x["page"], x["c"]] == [beleg["page"], beleg["kgCO2e"]] and x["unit"] == "g", f"{i} CO₂-Quelle")
        pruefe(not x.get("url") or i==6 or x["proxy"], f"{i} Produkt braucht Ersatzwert-Markierung")
    aa = list(EXTRA)[-11:]
    print("Zusatzwerte",sum(x.get(k) is not None for x in foods for k in EXTRA))
    print("Auswertbare Profile",sum(x["p"]>0 and all(x.get(k) is not None for k in aa) for x in foods))
    beispiele = re.search(r"const examples=\{(.*?)\};", html).group(1)
    rezepte = json.loads("{" + re.sub(r"([a-z]+):", r'"\1":', beispiele) + "}")
    daten = {x["id"]: x for x in foods}
    for name, zutaten in rezepte.items():
        def summe(k):
            if any(daten[i][k] is None for i, _ in zutaten):
                return None
            return round(sum(daten[i][k]*m for i, m in zutaten) / (1 if k == "c" else 100), 5)
        print(name, dict((k, summe(k)) for k in ["p", "e", "c", "s", "b"]))
    pruefe_gruppen(html, foods)
    preisdaten(html, foods)
    return foods

def zahl(v):
    return "" if v is None else str(v).replace(".", ",")

def kompakt(v):
    return f"{v:.1f}".replace(".", ",")

def franzoesische_quellen(rows):
    # Derselbe Export speist das Quellenregister. Detailbeispiele tragen keine Vergleichswerte.
    text = (ROOT / "QUELLEN.md").read_text(encoding="utf-8")
    start, ende = "<!-- materia-fr:start -->", "<!-- materia-fr:end -->"
    pruefe(text.count(start) == text.count(ende) == 1 and text.index(start)<text.index(ende), "Quellenblock fehlt")
    tabelle = ["| Gruppe | Lebensmittel | Gramm | Modell 4.0 | DQR | Einordnung |",
               "|---|---|---:|---|---:|---|"]
    for row in sorted(rows, key=lambda x:(x["Portionsvergleich_Gruppe"], x["Lebensmittel"])):
        if not row["FR_Status"]:
            continue
        r = row["FR_Status"]
        if row["AGRIBALYSE40_Code"]:
            quelle = f'[{row["AGRIBALYSE40_Code"]}]({row["FR_Umweltquelle"]})'
            dqr = f'{float(row["FR_DQR"].replace(",", ".")):.2f}'.replace(".", ",")
        else:
            pruefe(not any(row[k] for k in PROFIL_SPALTEN[4:11]), "Zahlenwert ohne Umweltmodell")
            quelle, dqr = "–", "–"
        hinweis = " · ".join(filter(None,[r,row["FR_Zuordnung"]]))
        felder = [row['Portionsvergleich_Gruppe'] or 'Einzelprüfung',row['Lebensmittel'],row['Vergleichsmenge_g'] or '–',quelle,dqr,hinweis]
        tabelle.append("| " + " | ".join(x.replace("|","&#124;") for x in felder) + " |")
    pruefe(len(tabelle) == 99, "Quellennachweise für alle 97 französischen Prüfungen")
    return text.split(start)[0] + start + "\n" + "\n".join(tabelle) + "\n" + ende + text.split(ende)[1]


def erzeugen(foods):
    out = io.StringIO(newline="")
    writer = csv.writer(out, delimiter=";", lineterminator="\n")
    writer.writerow(["ID","Lebensmittel","Gruppe","Basis","Beispielportion","Einheit",
        "Protein_g","Energie_kcal","Salz_g","gesaettigte_Fettsaeuren_g","Ballaststoffe_g","Calcium_mg","Eisen_mg",
        "Naehrwertquelle","BLS_Code","Originalbezeichnung","Naehrwert_URL","Klima_Status","CO2e_kg_pro_kg",
        "ifeu_Kategorie","Ersatzgrund","ifeu_Tabelle_Nr","ifeu_CO2_URL","Flaeche_m2a_Aeq_pro_kg",
        "Wasser_L_Aeq_pro_kg","ifeu_Tabelle7_Nr","ifeu_Umwelt_URL","Hinweis","Datenherkunft",
        *EXTRA.values(),"Aminosaeuren_Herkunft","Phosphatgestein_g_Aeq_pro_kg","Primaerenergie_kWh_Aeq_pro_kg",
        "Preis_Abruf","Grundpreis_Einheit","Grundpreis_geschaetzt","EUR_Beispielportion",
        "EUR_je_10_g_Protein","Preis_Basis_ID","Preisbeispiel","Bezugspreis_EUR",
        "Bezugsmenge_g_oder_ml","Preisquelle","Preis_URL","Preishinweis",*PROFIL_SPALTEN,"EPA_Methode","DHA_Methode","Messgrenzen"])
    gruppen = {}
    counts = Counter()
    for x in sorted(foods, key=lambda x:x["n"].casefold()):
        i, unit = x["id"], x["unit"]
        code = x.get("code", "")
        quelle = "USDA" if i==6 else "BLS" if code else "Handel" if i in HAENDLER else "Produkt"
        url = x.get("url", f"https://blsdb.de/food?foodId={i}")
        status = "fehlt" if x["c"] is None else "Ersatz" if x["proxy"] else "passend"
        counts[status] += 1
        counts[quelle] += 1
        key, nr = FUNDSTELLEN.get(i, ("", None))
        kategorie = IFEU_DATA["climate"][key]["name"] if key else ""
        c_url = f'{IFEU}#page={x["page"]}' if key else ""
        u_url = f"{IFEU}#page={19 if nr <= 18 else 20}" if nr else ""
        if nr:
            counts["umwelt"] += 1
        notiz = "Ballaststoffe geschätzt · BLV 7.1, ID 14251 · https://webapp.prod.blv.foodcase-services.com/de/downloads/ · Cystin als Cystein" if i==6 else HINWEISE.get(i,"")
        for field, chapter in x.get("revision", {}).items():
            if not chapter:
                name = {'vln': 'Valin', 'cys': 'Cystein'}[field]
                notiz = (notiz + f" {name} im BLS 0 g je 100 g, eigene Plausibilitätsprüfung, Wert offen.").strip()
                continue
            grund = {"e": "Energie neu geschätzt", "ca": "Calcium berichtigt", "phe": "Phenylalanin in Prüfung"}[field]
            notiz = (notiz + f" {grund} (BLS-Korrekturen 08/2026, Abschnitt {chapter}, https://blsdb.de/bls).").strip()
        if x.get("flags", {}).get("s") == "unquantified-sodium":
            notiz = (notiz + " Salz offen, da Natrium unter der Messgrenze liegt.").strip()
        herkunft = "Max Rubner-Institut 2025, BLS 4.0, CC BY 4.0, Auswahl und Kurzbezeichnungen bearbeitet" if code else urlparse(url).hostname
        writer.writerow([i,x["n"],x["g"],"100 "+unit,x["m"],unit,*[zahl(x[k]) for k in FELDER],quelle,code,x.get("orig",""),url,
            status,zahl(x["c"]),kategorie,x["proxy"],key,c_url,zahl(x["land"]),zahl(x["water"]),nr,u_url,notiz,herkunft,
            *[zahl(round(x[k], 12) if k == 'zn' and code and x.get(k) is not None else x.get(k)) for k in EXTRA],x.get("aaSource",""),zahl(x["rock"]),zahl(x["prim"]),*x["preisfelder"],*x["profil"],*x.get("omegaMethod",["",""]),", ".join(k+" "+v for k,v in x.get("flags",{}).items())])
        beleg = f"[{code or quelle}]({url})"
        co = f'[{key}]({c_url}) · {zahl(x["c"])}' if key else "–"
        umwelt = f"[7-{nr}]({u_url})" if nr else "–"
        detail = x["proxy"] or ("Passend" if key else "Offen")
        if i in (38277, 43318):
            profil = dict(zip(PROFIL_SPALTEN, x["profil"]))
            detail = (detail if key else "Ohne ifeu-Wert") + f'. [Brotbelag · AGRIBALYSE FR]({profil["FR_Umweltquelle"]}) · {profil["FR_Klima_kg_CO2e_pro_kg"]} kg CO₂e/kg'
        elif x['profil'][3]:
            profil = dict(zip(PROFIL_SPALTEN, x["profil"]))
            status_fr = profil["FR_Status"]
            zeile = f'[Frankreich]({profil["FR_Umweltquelle"]})' if profil["FR_Umweltquelle"] else 'Frankreich'
            detail += f'. {zeile} · {status_fr} · {profil["FR_Zuordnung"]}'
        if notiz:
            detail += ". " + notiz
        gruppen.setdefault(x["g"], []).append(f'| {x["n"]} | {beleg} | {kompakt(x["p"])} / {x["e"]} | {co} | {umwelt} | {detail} |')
    rows = list(csv.DictReader(io.StringIO(out.getvalue()), delimiter=";"))
    pruefe(sum(bool(r["ifeu_Tabelle_Nr"] or r["AGRIBALYSE40_Code"]) for r in rows)==93, "Abdeckung ohne Doppelzählung")
    pruefe(sum(bool(r["ifeu_Tabelle_Nr"] and r["AGRIBALYSE40_Code"]) for r in rows)==37, "Überschneidung")
    basis = sorted([[r[k] for k in IFEU_FIELDS] for r in rows if r["ID"] in IFEU_DATA["foods"]])
    original = json.dumps(basis, ensure_ascii=False, indent=2) + "\n"
    pruefe(hashlib.sha256(original.encode()).hexdigest() == IFEU_ORIGINAL, "ifeu · ursprüngliche Auswahl verändert")
    selected = sorted([[r[k] for k in IFEU_FIELDS] for r in rows if r["ifeu_Tabelle_Nr"]])
    canonical = json.dumps(selected, ensure_ascii=False, indent=2) + "\n"
    pruefe(hashlib.sha256(canonical.encode()).hexdigest() == IFEU_HASH,
           "Foodie · Klima-Näherungen und Ausgangsdaten prüfen")
    for row in rows:
        i = int(row["ID"])
        pruefe(row["ifeu_Tabelle_Nr"] == FUNDSTELLEN.get(i, ("", None))[0], f"{i} ifeu-Quelle in CSV")
        if row["BLS_Code"] == "G103100":
            pruefe(row["Phenylalanin_g"] == "" and "in Prüfung" in row["Hinweis"], "Phenylalanin im Export")
    basis = "https://" + (ROOT / "CNAME").read_text().strip() + "/"
    wege = json.loads((ROOT / "wege.json").read_text(encoding="utf-8"))
    intro = f"""# Belegregister für {len(foods)} Lebensmittel

[Zur Website]({basis}) · [Anleitung](README.md) · [Methodik](METHODIK.md) · [Quellen](QUELLEN.md) · [Alle Daten als CSV](daten.csv)

**So liest du eine Zeile.** Die erste Verknüpfung führt zum BLS- oder USDA-Datensatz oder zur Produktdeklaration. Die Zahlen daneben zeigen Gramm Protein und kcal je 100 g, bei vly je 100 ml. Die Proteinwerte sind hier auf eine Nachkommastelle gerundet. Die CSV enthält die gespeicherten Werte, den vollständigen BLS-Namen und die Portionsannahmen.

**Portionsvergleich.** Für 56 Einträge nennt die CSV eine gemeinsame Menge je Gruppe. 51 davon und 14 weitere Lebensmittel in der Einzelansicht haben französische Werte aus [ADEME, AGRIBALYSE® 4.0, Dezember 2026](https://www.data.gouv.fr/datasets/agribalyse-4) in eigenen Spalten. Fünf verwandte Beispiele bleiben auf die Details beschränkt. Für 27 weitere Einträge erklärt die CSV, warum die französische Zuordnung offen bleibt. Ein leeres Statusfeld bedeutet, dass dafür kein französischer Eintrag im Register vorliegt. Bearbeitung umfasst Auswahl und Zuordnung. [Nutzungsbedingungen](https://doc.agribalyse.fr/documentation/utiliser-agribalyse/precautions-et-conditions-dusage). [Vergleich öffnen]({basis}{wege['portionen']}) · [Zuordnung und Grenzen](QUELLEN.md#portionsvergleich)

**Preise.** Die [Preisseite]({basis}{wege['preise']}) und die [Belegliste](QUELLEN.md#preisquellen) nennen die Preisbeispiele vom 12. und 13. Dezember 2026. Die CSV enthält Grundpreis, Kosten je Beispielportion und je 10 g Protein. Die Bezugsmenge ist in Gramm angegeben, bei vly in Millilitern. Für gegarte Zutaten steht die Ausgangsware in der Spalte Preis_Basis_ID.

**Korrekturen.** Für sieben Lebensmittel gelten die [BLS-Korrekturen vom August 2026](https://blsdb.de/bls). Fünf Energieangaben sind Näherungen aus gerundeten Werten. Bei Mandeln wurde Calcium berichtigt. Bei Eisbergsalat bleibt Phenylalanin offen. Bei Hummus (Valin) und körnigem Frischkäse (Cystein) bleiben zwei Nullangaben nach eigener Prüfung vorsorglich offen. Die [Herleitung und die Abschnitte im Original](src/materia/DATEN.md) erläutern die Änderungen.

**Neue Messgrößen.** Die zusätzlichen Nährstoffe und Aminosäuren in der CSV stammen je nach Eintrag aus BLS, USDA oder der verlinkten Produktdeklaration. Für Tempeh im USDA-Download „SR Legacy“ nach FDC-ID 174272 suchen. Dort bedeutet ug Mikrogramm. Ein leeres Feld kann auch für Spuren oder einen Wert unterhalb der Nachweis- oder Bestimmungsgrenze stehen. Der Quelllink zeigt die Methode je Messgröße. Die persönliche Portionsauswahl im Browser verändert diese Datei nicht.

**Die Nummern führen zum ifeu-PDF.** Bei Tofu bedeutet 3-25 die Tabelle 3, Nr. 25. Hinter dem Punkt steht der Klimafaktor in kg CO₂e je kg. Bei Fläche, Wasser, Phosphatgestein und Primärenergie verweist 7-32 auf Tabelle 7, Nr. 32. Falls der PDF-Betrachter die Sprungmarke ignoriert, suche nach Tabelle und Nummer.

**Passend** steht für eine passende Lebensmittelkategorie. Ein anderer Kategoriename oder ein Hinweis auf die zugrunde gelegte Verpackung, Zubereitung oder Bezugsmasse markiert einen **Ersatzwert**. **Offen** bedeutet, dass der Atlas keinen Klimafaktor ansetzt. Ein Strich steht immer für eine Lücke. Die Zuordnung gilt für den Klimafaktor, unabhängig von der Qualität der Nährwertquelle.

| Datenart | Einträge |
|---|---:|
| BLS 4.0 | {counts['BLS']} |
| USDA · [Ballaststoffe nach BLV 7.1, ID 14251](https://webapp.prod.blv.foodcase-services.com/de/downloads/) | {counts['USDA']} |
| Produkt- und Handelsseiten | {counts['Produkt']+counts['Handel']} |
| Passende Klimakategorie | {counts['passend']} |
| Klima-Ersatzwert | {counts['Ersatz']} |
| Ohne ifeu-Klimawert | {counts['fehlt']} |
| Mit fünf Umweltwerten | {counts['umwelt']} |

## Nach Lebensmittelgruppe

"""
    teile = [intro + " · ".join(f"[{g}](#gruppe-{j})" for j,g in enumerate(sorted(gruppen),1))]
    for j,g in enumerate(sorted(gruppen),1):
        teile.append(f'<a name="gruppe-{j}"></a>\n\n## {g}\n\n| Lebensmittel | Nährwerte | g / kcal | CO₂e | Weitere Umweltwerte | Zuordnung und Hinweise |\n|---|---|---:|---|---|---|\n' + "\n".join(gruppen[g]))
    teile.append("""## Herkunft und Nutzung

Max Rubner-Institut (2025), [Bundeslebensmittelschlüssel 4.0](https://blsdb.de/download), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Namen wurden gekürzt, Werte ausgewählt, für diese Anzeige gerundet und mit Umweltangaben verknüpft. Für Produktdaten und die ifeu-Studie gelten die jeweiligen Quellenbedingungen. Der Ballaststoffwert für Wheaty stammt ergänzend vom [Grünen Boten](https://www.gruener-bote.de/Produkte/?showProduct=WHE13). Weitere Angaben zu Herkunft, Grenzen und Rechenwegen stehen unter [Quellen](QUELLEN.md) und [Methodik](METHODIK.md).""")
    return {"QUELLEN.md":franzoesische_quellen(rows), "LEBENSMITTEL.md":"\n\n".join(teile)+"\n", "daten.csv":"\ufeff"+out.getvalue()}

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--schreiben", action="store_true", help="Register, französischen Quellenblock und CSV neu erzeugen")
    args = parser.parse_args()
    foods = lesen()
    for name, inhalt in erzeugen(foods).items():
        datei = ROOT / name
        if args.schreiben:
            datei.write_bytes(inhalt.encode("utf-8"))
        else:
            pruefe(datei.read_bytes() == inhalt.encode("utf-8"), f"{name} weicht ab")
    print(f"{len(foods)} Lebensmittel geprüft. Register, französischer Quellenblock und CSV sind konsistent.")
