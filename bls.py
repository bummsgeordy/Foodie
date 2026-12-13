"""BLS 4.0, Originaldatei DE als erstes Argument. Benötigt openpyxl."""
from pathlib import Path
import json,sys
import openpyxl
p=Path(__file__).with_name('foodie.in')
before,raw=p.read_text().split("const foods = ",1)
foods,end=json.JSONDecoder().raw_decode(raw)
keys=dict(e=6,p=12,fat=15,kh=18,b=21,vd=48,b2=87,fol=105,b12=114,vitc=117,s=120,na=123,kal=129,ca=132,mg=135,ph=138,fe=144,zn=147,iod=150,sugar=219,f=246,mono=288,poly=309,ala=315,epa=321,dha=327,chol=354,cys=369,his=378,ile=381,leu=384,lys=387,met=390,phe=393,thr=402,trp=405,tyr=408,vln=411)
wanted={x['code'] for x in foods if x.get('code')}
rows=openpyxl.load_workbook(sys.argv[1],read_only=True).active.values
h=next(rows)
assert h[321].startswith('F20:5CN3') and h[327].startswith('F22:6CN3') and 'g/100g' in h[321]
data={row[0]:row for row in rows if row[0] in wanted}
assert len(data)==len(wanted)==97
for x in foods:
    if x.get('code'):
        r=data[x['code']]
        flags={}
        for k,i in keys.items():
            n=r[i] if isinstance(r[i],(float,int)) else None
            if n is None and r[i]!='-': flags[k]=r[i]
            if k in ['vitc','mono','poly','epa','dha']:
                x[k]=round(n*1000,6) if n!=None and k in ('epa','dha') else n
            elif x[k]!=n: print(x['n'],k,x[k],n)
        x['flags']=flags
        x['omegaMethod']=[r[i] for i in [322,328]]
    elif x['id']==6:
        x.update(vitc=0,mono=3.205,poly=4.3,epa=None,dha=None)  # USDA SR Legacy 174272
p.write_text(before+'const foods = [\n'+',\n'.join(json.dumps(f,ensure_ascii=False,separators=(',',':')) for f in foods)+'\n]'+raw[end:])
