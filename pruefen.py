"""Prüft die Daten aus foodie.in und erzeugt das Register. Python 3.9+, offline."""
import argparse
import subprocess
import csv
import io
import json
import re
from collections import Counter
from pathlib import Path
from urllib.parse import urlparse

ROOT = Path(__file__).resolve().parent
IFEU = "https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf"
# Schlüssel = Tabelle-Nummer. Werte = Kategorie, Seite, kg CO2e/kg und ggf.
# Tab. 7 Nr., Fläche, Wasser. Reinhardt, Gärtner und Wagner (2020), Bezugsjahr 2019.
BELEGE = {
    '1-49': ['Mais, Dose', 9, 1.2],
    '1-63': ['Salatgurke, ohne Plastikfolienverpackung', 10, 0.4],
    '1-66': ['Salatmischung, gewaschen', 10, 0.4],
    '1-78': ['Tomaten, passiert, Dose', 10, 1.8],
    '1-86': ['Zwiebeln', 10, 0.2],
    '3-5': ['Fisch, Aquakultur', 13, 5.1, 8, 3, 15000],
    '3-9': ['Hähnchen, Durchschnitt', 13, 5.5, 10, 4, 20000],
    '3-14': ['Rindfleisch, Durchschnitt', 13, 13.6, 26, 7, 20000],
    '3-16': ['Rinder-Hackfleisch', 13, 9.2, 25, 5, 15000],
    '3-19': ['Schweinefleisch, Durchschnitt', 13, 4.6],
    '3-27': ['Wurst, Bratwurst, Thüringer Rostbratwurst', 14, 2.9],
    '3-29': ['Wurstaufschnitt vom Rind, Aufschnitt', 14, 7.9, 34, 4, 10000],
    '4-3': ['Brötchen, Weißbrot', 15, 0.7],
    '3-16 + 3-19': ['Modell, je 50 % Rinderhack und Schweinefleisch', 13, 6.9],

    "1-19": ["Brokkoli, frisch",9,0.3],
    "1-21": ["Champignons, frisch, hell oder dunkel",9,1.3],
    "1-24": ["Erbsen, getrocknet",9,2.3],
    "1-25": ["Erbsen, gefroren",9,1.2],
    "1-37": ["Karotten",9,0.1],
    "1-38": ["Kartoffeln, frisch",9,0.2,12,0.1,100],
    "1-41": ["Kichererbsen, Dose",9,1.3],
    "1-45": ["Leinsamen",9,1.4],
    "1-46": ["Linsen, getrocknet",9,1.2],
    "1-48": ["Linsen, Dose",9,1.7],
    "1-5": ["Apfel, Durchschnitt",8,0.3,1,0.1,1500],
    "1-51": ["Paprika",9,0.6],
    "1-69": ["Spinat, frisch",10,0.2],
    "1-71": ["Tomaten, frisch, Durchschnitt",10,0.8,33,0.1,1000],
    "2-10": ["Käse, Frischkäse",11,5.5],
    "2-12": ["Käse, Feta",11,7],
    "2-13": ["Käse, Hartkäse, wie Emmentaler",11,6],
    "2-15": ["Käse-Ersatz, veganer Käse, auf Basis von Kokosfett",11,2],
    "2-16": ["Milch, ESL, Vollmilch, Verbundkarton",11,1.4,15,0.5,2000],
    "2-22": ["Milch-Ersatz, Hafermilch",12,0.3,16,0.2,300],
    "2-24": ["Milch-Ersatz, Sojamilch",12,0.4,17,0.3,3000],
    "2-27": ["Quark, Magerquark, 10 % Fett",12,2.4],
    "2-3": ["Ei",11,3,5,3,900],
    "2-4": ["Joghurt, natur, Kunststoffbecher papierummantelt",11,1.7],
    "2-7": ["Joghurt-Ersatz, Soja, Kunststoffbecher papierummantelt",11,0.6,11,0.3,3000],
    "2-8": ["Käse, Durchschnitt",11,5.7,13,1.5,6000],
    "3-13": ["Lupinenmehl",13,0.4],
    "3-22": ["Seitan",14,2.5,28,2,3000],
    "3-23": ["Sojagranulat, Textured Vegetable Protein (TVP)",14,1,29,2,30000],
    "3-24": ["Tempeh",14,0.7],
    "3-25": ["Tofu",14,1,32,0.5,7000],
    "4-1": ["Brot, Mischbrot",15,0.6,2,0.3,600],
    "4-10": ["Haferflocken",15,0.6],
    "4-16": ["Nudeln",15,0.7,18,0.4,600],
    "4-21": ["Rapsöl, Glaseinwegflasche",16,3.3,23,2,800],
    "4-22": ["Reis",16,3.1,24,0.7,60000],
    "4-24": ["Sonnenblumenkerne",16,1.5,30,0.5,7000],
    "4-4": ["Bulgur",15,0.6],
    "4-7": ["Erdnussbutter",15,2],
}
# Zuordnung je Lebensmittel. Der zweite Wert verweist auf Tabelle 7.
FUNDSTELLEN = {
    41981: ('3-16', 25),
    43896: ('3-16 + 3-19', None),
    39213: ('3-14', 26),
    38867: ('3-9', 10),
    39116: ('3-9', 10),
    39114: ('3-9', 10),
    38825: ('3-19', None),
    38440: ('3-5', 8),
    43119: ('3-27', None),
    43597: ('3-29', 34),
    38648: ('2-8', 13),
    38113: ('4-3', None),
    38201: ('1-86', None),
    38529: ('1-66', None),
    38203: ('1-63', None),
    46102: ('1-78', None),
    38207: ('1-49', None),

    1: ("3-25", None),
    6: ("3-24", None),
    7: ("3-25", None),
    15: ("2-15", None),
    19: ("4-1", 2),
    20: ("2-10", None),
    37914: ("4-10", None),
    37919: ("4-22", 24),
    37922: ("4-16", 18),
    37929: ("1-51", None),
    37935: ("3-25", 32),
    38002: ("2-12", None),
    38110: ("4-1", 2),
    38136: ("2-22", 16),
    38141: ("2-3", 5),
    38147: ("1-5", 1),
    38192: ("1-19", None),
    38205: ("1-71", 33),
    38211: ("1-37", None),
    38230: ("1-45", None),
    38232: ("4-24", 30),
    38236: ("3-23", 29),
    38240: ("2-7", 11),
    38256: ("1-21", None),
    38263: ("2-16", 15),
    38277: ("2-8", 13),
    38285: ("2-27", None),
    38433: ("1-69", None),
    38557: ("1-25", None),
    38559: ("4-7", None),
    38575: ("1-46", None),
    38576: ("1-24", None),
    38581: ("2-24", 17),
    38587: ("1-38", 12),
    38596: ("2-16", None),
    38605: ("2-4", None),
    38606: ("2-4", None),
    38618: ("2-13", None),
    38746: ("4-21", 23),
    38917: ("4-4", None),
    38959: ("3-13", None),
    38969: ("2-24", 17),
    40199: ("3-22", 28),
    45895: ("1-41", None),
    46106: ("1-48", None),
}
HINWEISE = {
    41981: '100 g für eine Sauce, 125 g für ein Patty oder 150 g für ein großes Patty.',
    45117: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    44480: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    43896: '100 g pro Portion Bolognese oder 125–150 g Hack für Frikadellen.',
    46093: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    39213: '150 g kleines Steak, 200 g als Hauptstück oder 250 g als großes Steak.',
    41307: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    39798: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    42627: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    38867: '120 g für ein Curry, 150 g für die Pfanne oder 200 g als großes Filet.',
    42636: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    41675: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    41493: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    41255: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    39116: '100–200 g essbarer Anteil mit Haut. Den Knochen vor dem Wiegen abziehen.',
    42020: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    39114: '100 g Streifen im Salat, 150 g als Schnitzel ohne Panade, 200 g als großes Filet.',
    42372: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    38825: 'Ein, zwei oder drei kleine Medaillons zu je 60 g.',
    39702: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    39343: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    38440: 'Ballaststoffe unter Nachweisgrenze. 100 g in einer Bowl, 125 g als halbe 250-g-Packung oder 180 g großes Filet.',
    41398: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    42704: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
    43119: 'Eine kleine Wurst à 80 g, eine à 100 g oder zwei à 75 g.',
    46038: 'Gegart gewogen. Für die Klimarechnung das Einkaufsgewicht separat wählen.',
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
# ifeu Tab. 7 je kg. Reihenfolge Phosphatgestein (g Äq.), Primärenergie (kWh Äq.)
UMWELT = {
    8: [20, 15],
    10: [60, 10],
    25: [50, 6],
    26: [70, 8],
    34: [60, 6],
1: [1, 0.8], 2: [30, 2], 5: [10, 6], 11: [1, 3], 12: [6, 2], 13: [60, 8], 15: [20, 2], 16: [8, 3], 17: [8, 1.5], 18: [40, 2], 23: [150, 5], 24: [30, 5], 28: [200, 5], 29: [15, 3], 30: [70, 2], 32: [3, 3], 33: [2, 1.5]}

def pruefe(ok, fehler):
    if not ok:
        raise ValueError(fehler)

PROFIL_SPALTEN = ["Portionsvergleich_Gruppe", "Vergleichsmenge_g", "AGRIBALYSE32_Code",
    "FR_EF_mPt_pro_kg", "FR_Klima_kg_CO2e_pro_kg", "FR_Wasser_m3_depriv_pro_kg",
    "FR_Fossile_Energie_MJ_pro_kg", "FR_Suesswasser_kg_P_Aeq_pro_kg", "FR_DQR",
    "FR_Umweltquelle", "FR_Zuordnung"]

def pruefe_gruppen(html, foods):
    def daten(k):
        return json.JSONDecoder().raw_decode(html.split("const "+k+" = ",1)[1])[0]
    gruppen = daten("portionGroups")
    modelle = {int(i):a for i,a in daten("footprintFR").items()}
    ids = {x["id"]:x for x in foods}
    alle = [i for g in gruppen.values() for i in g["ids"]]
    pruefe(len(alle)==len(set(alle))==56 and set(alle)==set(modelle), "Portionsgruppen prüfen")
    pruefe(sum(bool(a["code"]) for a in modelle.values())==54, "Anzahl französischer Modelle")
    for f in foods:
        f["profil"] = [""]*len(PROFIL_SPALTEN)
    for k,g in gruppen.items():
        pruefe(g["m"] in g["sizes"] and min(g["sizes"])>0, f"{k} Portionsmenge")
        pruefe(len(set(g["pair"]))==2 and set(g["pair"])<=set(g["ids"]), f"{k} Tausch")
        for i in g["ids"]:
            f,a = ids[i],modelle[i]
            pruefe(f["unit"]=="g" and f["p"]>0, f"{i} Protein und Einheit")
            # Räuchertofu hat als Hauptzutat eine andere Verwendung als beim Brotbelag.
            pruefe(f["m"]==g["m"] or (i==1 and k=="brot" and g["m"]==30), f"{i} Menge")
            url = ""
            if a["code"]:
                pruefe(all(0<a[j] for j in ("ef","c","water","mj","eut")) and 1<=a["dqr"]<=5,
                       f"{i} EF, Wirkungen oder Datenqualität")
                url = "https://agribalyse.ademe.fr/app/aliments/"+a["code"]
            else:
                pruefe(i in {38683,38681} and "ef" not in a, f"{i} fehlender Umweltwert")
            f["profil"] = [g["label"],g["m"],a["code"] or "",
                *[zahl(a.get(j)) for j in ("ef","c","water","mj","eut","dqr")],
                url,a.get("note",a.get("label",""))]
    print(f"{len(gruppen)} Gruppen mit {len(alle)} Lebensmitteln und 54 Umweltzuordnungen geprüft.")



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
        fn = FUNDSTELLEN.get(i, (None, None))[1]
        pruefe([x["rock"],x["prim"]] == UMWELT.get(fn,[None,None]), f"{i} Phosphat/Energie")
        if x.get("url"):
            pruefe(x["url"].startswith("https://"), f"{i} URL")
        else:
            pruefe(x.get("orig") and re.fullmatch(r"[A-Z0-9]{7}", x["code"]), f"{i} BLS-Code")
        if i not in FUNDSTELLEN:
            pruefe(not x["proxy"] and all(x[k] is None for k in ["page", "land", "water"]), f"{i} Umweltfelder")
            continue
        key, nr = FUNDSTELLEN[i]
        beleg = BELEGE[key]
        pruefe([x["page"], x["c"]] == beleg[1:3] and x["unit"] == "g", f"{i} CO₂-Quelle")
        pruefe(not x.get("url") or i==6 or x["proxy"], f"{i} Produkt braucht Ersatzwert-Markierung")
        umwelt = [nr, x["land"], x["water"]]
        pruefe(umwelt == ([None] * 3 if nr is None else beleg[3:]), f"{i} Tabelle 7")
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
        kategorie = BELEGE[key][0] if key else ""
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
        if notiz:
            detail += ". " + notiz
        gruppen.setdefault(x["g"], []).append(f'| {x["n"]} | {beleg} | {kompakt(x["p"])} / {x["e"]} | {co} | {umwelt} | {detail} |')
    for row in csv.DictReader(io.StringIO(out.getvalue()), delimiter=";"):
        i = int(row["ID"])
        pruefe(row["ifeu_Tabelle_Nr"] == FUNDSTELLEN.get(i, ("", None))[0], f"{i} ifeu-Quelle in CSV")
        if row["BLS_Code"] == "G103100":
            pruefe(row["Phenylalanin_g"] == "" and "in Prüfung" in row["Hinweis"], "Phenylalanin im Export")
    basis = "https://" + (ROOT / "CNAME").read_text().strip() + "/"
    wege = json.loads((ROOT / "wege.json").read_text(encoding="utf-8"))
    intro = f"""# Belegregister für {len(foods)} Lebensmittel

[Zur Website]({basis}) · [Anleitung](README.md) · [Methodik](METHODIK.md) · [Quellen](QUELLEN.md) · [Alle Daten als CSV](daten.csv)

**So liest du eine Zeile.** Die erste Verknüpfung führt zum BLS- oder USDA-Datensatz oder zur Produktdeklaration. Die Zahlen daneben zeigen Gramm Protein und kcal je 100 g, bei vly je 100 ml. Die Proteinwerte sind hier auf eine Nachkommastelle gerundet. Die CSV enthält die gespeicherten Werte, den vollständigen BLS-Namen und die Portionsannahmen.

**Portionsvergleich.** Für 56 Einträge nennt die CSV eine gemeinsame Menge je Gruppe. Die 54 französischen Modelle von ADEME, AGRIBALYSE® 3.2 (2024), stehen in eigenen Spalten. [Vergleich öffnen]({basis}{wege['portionen']}) · [Zuordnung und Grenzen](QUELLEN.md#portionsvergleich)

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
    return {"LEBENSMITTEL.md":"\n\n".join(teile)+"\n", "daten.csv":"\ufeff"+out.getvalue()}

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--schreiben", action="store_true", help="Register und CSV neu erzeugen")
    args = parser.parse_args()
    foods = lesen()
    for name, inhalt in erzeugen(foods).items():
        datei = ROOT / name
        if args.schreiben:
            datei.write_bytes(inhalt.encode("utf-8"))
        else:
            pruefe(datei.read_bytes() == inhalt.encode("utf-8"), f"{name} weicht ab")
    print(f"{len(foods)} Lebensmittel geprüft. Register und CSV sind konsistent.")
