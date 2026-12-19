"""BLS 4.0, Originaldatei DE als erstes Argument. Benötigt openpyxl."""
from pathlib import Path
import argparse, json, math
import openpyxl
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('datei',type=Path)
parser.add_argument('--pruefen',action='store_true',help='Werte und Messgrenzen vergleichen, ohne die Vorlage zu ändern')
args=parser.parse_args()
p=Path(__file__).with_name('foodie.in')
before,raw=p.read_text().split("const foods = ",1)
foods,end=json.JSONDecoder().raw_decode(raw)
keys=dict(e=6,p=12,fat=15,kh=18,b=21,vd=48,b2=87,fol=105,b12=114,vitc=117,s=120,na=123,kal=129,ca=132,mg=135,ph=138,fe=144,zn=147,iod=150,sugar=219,f=246,mono=288,poly=309,ala=315,epa=321,dha=327,chol=354,cys=369,his=378,ile=381,leu=384,lys=387,met=390,phe=393,thr=402,trp=405,tyr=408,vln=411)
wanted={x['code'] for x in foods if x.get('code')}
rows=openpyxl.load_workbook(args.datei,read_only=True).active.values
h=next(rows)
assert h[321].startswith('F20:5CN3') and h[327].startswith('F22:6CN3') and 'g/100g' in h[321]
data={row[0]:row for row in rows if row[0] in wanted}
assert len(data)==len(wanted)==97
errors=[]
for x in foods:
    if x.get('code'):
        r=data[x['code']]
        flags={}
        for k,i in keys.items():
            n=r[i] if isinstance(r[i],(float,int)) else None
            if n is None and r[i]!='-': flags[k]=r[i]
            expected=round(n*1000,6) if n is not None and k in ('epa','dha') else n
            if args.pruefen:
                same=(k in x and x[k] is None) if expected is None else (
                    type(x.get(k)) in (int,float) and math.isclose(x[k],expected,rel_tol=0,abs_tol=1e-10))
                if not same: errors.append((x['code'],k,x.get(k,'fehlt'),expected))
            elif k in ['vitc','mono','poly','epa','dha']:
                x[k]=expected
            elif x[k]!=n: print(x['n'],k,x[k],n)
        for key,value in [('flags',flags),('omegaMethod',[r[322],r[328]])]:
            if args.pruefen:
                if x.get(key)!=value: errors.append((x['code'],key,x.get(key),value))
            else: x[key]=value
    elif not args.pruefen and x['id']==6:
        x.update(vitc=0,mono=3.205,poly=4.3,epa=None,dha=None)  # USDA SR Legacy 174272
if args.pruefen:
    if errors:
        for error in errors: print(*error)
        raise SystemExit(f'{len(errors)} Abweichungen zur BLS-Datei')
    print(f'{len(data)} BLS-Lebensmittel mit je {len(keys)} Feldern, Messgrenzen und Omega-3-Methoden geprüft')
else:
    p.write_text(before+'const foods = [\n'+',\n'.join(json.dumps(f,ensure_ascii=False,separators=(',',':')) for f in foods)+'\n]'+raw[end:])
