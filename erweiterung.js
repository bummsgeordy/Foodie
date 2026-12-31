{
const external={
 productSweet:['WHO · Süßstoffe und Gewicht','https://www.who.int/news/item/15-05-2023-who-advises-not-to-use-non-sugar-sweeteners-for-weight-control-in-newly-released-guideline'],
 productBake:['BfR · Sucralose beim Erhitzen','https://www.bfr.bund.de/mitteilung/sucralose-beim-erhitzen-ueber-120-grad-koennen-sich-gesundheitsschaedliche-stoffe-bilden/'],
 productPolyol:['Verbraucherzentrale · Zuckeralkohole','https://www.lebensmittelklarheit.de/fragen-antworten/wie-gesund-sind-mehrwertige-alkohole'],
 productMeat:['Fleischersatz im deutschen Handel · Produktvergleich','https://pubmed.ncbi.nlm.nih.gov/37764648/'],
 productTraces:['Verbraucherzentrale · Allergene in veganen Produkten','https://www.lebensmittelklarheit.de/fragen-antworten/spuren-von-ei-und-milch-veganem-lebkuchen'],
 productSupplements:['BfR · Nahrungsergänzungsmittel','https://www.bfr.bund.de/veroeffentlichung/fragen-und-antworten-zu-nahrungsergaenzungsmitteln/'],
 productMedication:['NHS · Einnahmebeispiel Levothyroxin','https://www.nhs.uk/medicines/levothyroxine/'],
 productMg:['BfR · Magnesium aus Präparaten','https://www.bfr.bund.de/presseinformation/bfr-bewertet-tageshoechstmenge-fuer-magnesium-in-nahrungsergaenzungsmitteln/'],
 productRenal:['NIH · Magnesium und Nierenfunktion','https://ods.od.nih.gov/factsheets/Magnesium-HealthProfessional/'],
 productIron:['BfR · Eisenpräparate','https://www.bfr.bund.de/veroeffentlichung/fragen-und-antworten-zu-eisen-in-lebensmitteln/'],
 productB6:['EFSA · Obergrenze für Vitamin B6','https://www.efsa.europa.eu/en/efsajournal/pub/8006'],
 productD:['DGE · Vitamin D','https://www.dge.de/gesunde-ernaehrung/faq/vitamin-d/'],
 kitchenHygiene:['BfR · Reste abkühlen und erhitzen','https://www.bfr.bund.de/fragen-und-antworten/thema/lebensmittelinfektionen-im-privathaushalt-quellen-erkennen-risiken-vermeiden'],
 kitchenRice:['BfR · Reis und Bacillus cereus','https://www.bfr.bund.de/lebensmittel-und-futtermittelsicherheit/bewertung-mikrobieller-risiken-von-lebensmitteln/gesundheitliche-bewertung-von-bakterien/bacillus-cereus/'],
 kitchenSalts:['WHO · Salzersatz mit Kalium (2025)','https://www.who.int/publications/i/item/9789240105591'],
 kitchenIron:['DGE · Eisen und Vitamin C','https://www.dge.de/gesunde-ernaehrung/faq/eisen/'],
 kitchenAllergy:['gesund.bund.de · Nahrungsmittelallergie','https://gesund.bund.de/nahrungsmittelallergie'],
 kitchenOils:['DGE · Pflanzliche Öle zum Braten','https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/pflanzliche-oele'],
 kitchenStrength:['gesund.bund.de · Bewegung und Muskelkraft','https://gesund.bund.de/gesund-durch-bewegung'],
 kitchenFull:['Kohanmoo et al. · Eiweiß und Sättigung (2020)','https://pubmed.ncbi.nlm.nih.gov/32768415/'],
 kitchenFiber:['DGE · Ballaststoffe, S. 6','https://www.dge.de/fileadmin/dok/gesunde-ernaehrung/faq/DGE-FAQ-Ballaststoffe-2021.pdf#page=6'],
 kitchenAppetite:['DGEM · Ernährung im Alter, S. 20–21','https://register.awmf.org/assets/guidelines/073-019l_S3_Klinische-Ernaehrung-Hydrierung-im-Alter_2025-09.pdf#page=20'],
 kitchenIodine:['BfR · Jodsalz in der Zutatenliste','https://www.bfr.bund.de/stellungnahme/salz-mit-kalium-oder-natriumjodat-die-vereinfachte-angabe-jodsalz-ist-aus-gesundheitlicher-sicht-ausreichend/'],
 kitchenCarbs:['DDG · Kohlenhydrate und Typ-2-Diabetes, S. 10–11','https://www.ddg.info/fileadmin/user_upload/05_Behandlung/01_Leitlinien/Patientenleitlinien/260430_Patienten_Empfehlungen_Ernaehrung_Typ_2_Diabetes_final.pdf#page=10'],
 labelEU:['EU · Zutatenliste und Zuckerangabe (Art. 18, 32 und Anhang I)','https://eur-lex.europa.eu/legal-content/DE/TXT/PDF/?uri=CELEX%3A32011R1169'],
 position:['DGE · Einordnung der US-Empfehlungen (2026)', 'https://www.dge.de/presse/meldungen/2026/neue-ernaehrungsempfehlungen-der-usa-einordnung-der-dge/'],
 usreview:['USA · Bewertung der Studienlage, Kapitel Protein', 'https://www.realfood.gov/documents/Scientific%20Report_508.pdf#page=57'],
 heartreview:['DGE · Übersichtsarbeit zu Herz-Kreislauf-Erkrankungen (2025)', 'https://pubmed.ncbi.nlm.nih.gov/40802072/'],
 efsa:['EFSA · Mittlerer Bedarf und Referenzwert','https://www.efsa.europa.eu/en/efsajournal/pub/2557'],
 dri:['USA und Kanada · Referenzwerte (EAR und RDA)','https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/reference-values-macronutrients.html'],
 usbase:['USA · Wissenschaftlicher Hintergrund zur Leitlinie','https://www.realfood.gov/documents/Scientific%20Report%20Appendices_FINAL_1.28.26.pdf#page=349'],
 nordic:['Nordische Empfehlungen · Protein, Tabelle 11 (2023)','https://pub.norden.org/nord2023-003/recommendations.html'],
 ahrq:['AHRQ · Systematische Übersicht zum Bedarf (2024)','https://www.ncbi.nlm.nih.gov/books/NBK614621/'],
 methods:['Metaanalyse · Zwei Messmethoden im Vergleich (2025)','https://pubmed.ncbi.nlm.nih.gov/40914512/'],
 isotope:['Stoffwechselstudie · Junge Erwachsene (2026)','https://pubmed.ncbi.nlm.nih.gov/42727777/'],
 muscle:['Metaanalyse · Fettfreie Masse mit und ohne Training oder Diät','https://pmc.ncbi.nlm.nih.gov/articles/PMC7231581/'],
 lifting:['Metaanalyse · Protein und Krafttraining','https://pubmed.ncbi.nlm.nih.gov/28698222/'],
 hunger:['Metaanalyse · Kurzfristige und längerfristige Sättigung','https://pubmed.ncbi.nlm.nih.gov/32768415/'],
 dge:['DGE · Empfehlungen für Erwachsene','https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/'],
 mri:['MRI · BLS 4.0, Lebensmittelwerte (2025, CC BY 4.0)','https://blsdb.de/download'],
 milk:['DGE · Pflanzliche Milchalternativen','https://www.dge.de/gesunde-ernaehrung/faq/pflanzliche-milchalternativen/'],
 veganPlan:['DGE · Vegane Ernährung (2024)','https://www.dge.de/wissenschaft/stellungnahmen-und-positionspapiere/positionen/neubewertung-der-position-zu-veganer-ernaehrung/'],
 espghan:['ESPGHAN · Kinder und Jugendliche (2025)','https://www.espghan.org/dam/jcr%3A26b7ea1d-f994-4636-852b-97a8d5b11bab/JPN3-81-1318.pdf#page=25'],
 iarc:['IARC · Fleisch und Krebsrisiko','https://www.iarc.who.int/wp-content/uploads/2018/07/Monographs-QA_Vol114.pdf'],
 fleischRisiko:['Chan und Team · Darmkrebsrisiko (2011)','https://journals.plos.org/plosone/article?id=10.1371/journal.pone.0020456'],
 vegan:['DGE · Vegane Ernährung und Nährstoffe','https://www.dge.de/gesunde-ernaehrung/faq/faqs-vegane-ernaehrung/'],
 hygiene:['BfR · Lebensmittel kühlen','https://www.bfr.bund.de/fragen-und-antworten/thema/korrektes-kuehlen-von-lebensmitteln-im-privathaushalt/'],
 energyPal:['DGE · Energiebedarf und Aktivitätsfaktoren, Fragen 6–9','https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/'],
 protein:['DGE · Protein, Fragen 5–7','https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-protein-und-unentbehrlichen-aminosaeuren/'],
 sport:['DGE · Protein im Sport','https://www.dge.de/presse/meldungen/2020/positionspapier-zur-proteinzufuhr-im-sport/'],
 us:['US-Ernährungsempfehlungen 2025–2030, S. 3','https://www.realfood.gov/documents/DGA.pdf#page=3'],
 glp:['US-Fachgesellschaften · GLP-1 und Ernährung (2025)','https://pmc.ncbi.nlm.nih.gov/articles/PMC12612741/'],
 espen:['ESPEN · Adipositasmedikation, Tabelle und Fußnote (2026)','https://www.espen.org/images/files/ESPEN-Fact-Sheets/ESPEN-Fact-Sheet-Nutritional-risk-OMM.pdf'],
 study:['Metaanalyse · Protein bei Energiereduktion (2026)','https://pubmed.ncbi.nlm.nih.gov/43119536/'],
 exercise:['Metaanalyse · Krafttraining und Abnehmen (2025)','https://pubmed.ncbi.nlm.nih.gov/40909191/'],
 kidney:['KDIGO · Nierenkrankheit, Kap. 3.3 (2024)','https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf'],
 water:['DGE · Wasser und Getränke','https://www.dge.de/gesunde-ernaehrung/gut-essen-und-trinken/dge-empfehlungen/am-besten-wasser-trinken/'],
 sugar:['WHO · Freie Zucker','https://www.who.int/news-room/fact-sheets/detail/healthy-diet'],
 obesity:['AWMF · S3-Leitlinie Adipositas, S. 142','https://register.awmf.org/assets/guidelines/050-001l_S3_Praevention-Therapie-Adipositas_2024-10.pdf#page=142'],
 cordio:['CORDIOPREV · Randomisierte Studie bei KHK (2022)','https://pubmed.ncbi.nlm.nih.gov/35525255/'],
 salts:['DGE · Speisesalz','https://www.dge.de/gesunde-ernaehrung/faq/speisesalz/'],
 hypo:['diabinfo · Unterzuckerung','https://www.diabinfo.de/leben/info-ecke/haeufige-fragen/im-notfall.html'],
 maintenance:['Übersichtsarbeit · Hunger nach Gewichtsabnahme','https://pubmed.ncbi.nlm.nih.gov/24070803/'],
 emaGlp:['EMA · Warnhinweise am Beispiel von Semaglutid','https://www.ema.europa.eu/en/documents/product-information/wegovy-epar-product-information_en.pdf'],
 giValues:['GI-Tabelle · Atkinson et al. (2008)','https://pmc.ncbi.nlm.nih.gov/articles/PMC2584181/'],
 giMath:['Universität Sydney · GI und GL','https://glycemicindex.com/faqs/'],
 giCans:['Universität Sydney · Hülsenfrüchte','https://glycemicindex.com/2022/01/legumes/'],
 fiberGoal:['DGE · Ballaststoffe','https://www.dge.de/gesunde-ernaehrung/faq/ausgewaehlte-fragen-und-antworten-zu-ballaststoffen/'],
 density:['DGE · Energiedichte','https://www.dge.de/wissenschaft/fachinformationen/niedrige-energiedichte-bei-lebensmitteln/'],
 energyNeed:['DGE · Energiebedarf','https://www.dge.de/gesunde-ernaehrung/faq/energiezufuhr/'],
 tissue:['Hall · Energiegehalt und Gewichtsänderung (2008)','https://pmc.ncbi.nlm.nih.gov/articles/PMC2376744/'],
 hall:['Hall et al. · Gewichtsdynamik, Lancet (2011)','https://pubmed.ncbi.nlm.nih.gov/21872751/'],
 nih:['NIH · Body Weight Planner','https://www.niddk.nih.gov/health-information/weight-management/body-weight-planner/'],
 salt:['Cochrane · Salz und Blutdruck, 34 Studien','https://www.cochrane.org/evidence/CD004937_modest-salt-reduction-lowers-blood-pressure-all-ethnic-groups-all-levels-blood-pressure-without'],
 eatingWindow:['Cochrane · Intervallfasten bei Übergewicht oder Adipositas (2026)','https://pubmed.ncbi.nlm.nih.gov/41692034/'],
 menus:['Dicken et al. · Zwei Speisepläne im Alltag (2025)','https://www.nature.com/articles/s41591-025-03842-0'],
 folic:['Gesund ins Leben · Folsäure, Jod, DHA und Eisen','https://www.gesund-ins-leben.de/fuer-familien/fit-durch-die-schwangerschaft/folsaeure-jod-und-co'],
 geriatrics:['Deutsche Gesellschaft für Geriatrie · Mangelernährung','https://www.dggeriatrie.de/images/Dokumente/251209-dgg-mangelernaehrung.pdf'],
 soya:['Metaanalyse · Soja und Hormone bei Männern','https://pubmed.ncbi.nlm.nih.gov/33383165/'],
 time:['Liu et al. · Essenszeitfenster (2022)','https://pubmed.ncbi.nlm.nih.gov/35443107/'],
 process:['Hall et al. · Verarbeitungsgrad (2019)','https://pubmed.ncbi.nlm.nih.gov/31105044/'],
 sweet:['WHO · Süßungsmittel (2023)','https://www.who.int/news/item/15-05-2023-who-advises-not-to-use-non-sugar-sweeteners-for-weight-control-in-newly-released-guideline'],
 gluten:['DGE · Zöliakie','https://www.dge.de/presse/meldungen/2024/essen-und-trinken-bei-zoeliakie/'],
 pregnancy:['DGE · Schwangerschaft und Stillzeit','https://www.dge.de/gesunde-ernaehrung/gezielte-ernaehrung/ernaehrung-in-schwangerschaft-und-stillzeit/'],
 child:['Gesund ins Leben · Hunger und Sättigung','https://www.gesund-ins-leben.de/fuer-fachkreise/ernaehrung-und-bewegung-fuer-kleinkinder/handlungsempfehlungen/essen-lernen/beachtung-von-hunger-und-saettigung/'],
 diabetes:['diabinfo · Ernährung bei Typ-2-Diabetes','https://www.diabinfo.de/leben/typ-2-diabetes/behandlung/ernaehrung.html'],
 liver:['EASL, EASD und EASO · Leitlinie zur metabolischen Fettleber (2024)','https://easlcampus.eu/sites/default/files/2024-08/EASL_CPGs_management_of_MASLD.pdf#page=21'],
 fatQuality:['IQWiG · Herz, LDL und Fettqualität','https://www.gesundheitsinformation.de/was-kann-ich-selbst-fuer-herz-und-gefaesse-tun.html'],
 wbae:['WBAE · Nachhaltigere Ernährung (2020)','https://www.buel.bmel.de/index.php/buel/article/view/308'],
 cows:['EFSA · Wohlergehen von Milchkühen (2023)','https://www.efsa.europa.eu/de/plain-language-summary/welfare-dairy-cows'],
 amr:['WHO · Antibiotikaresistenzen','https://www.who.int/news-room/fact-sheets/detail/antimicrobial-resistance'],
 health:['WHO · One Health (2026)','https://www.who.int/news-room/fact-sheets/detail/one-health'],
 ifeu:['ifeu · Umweltbilanz, Deutschland (2020)','https://www.umweltbundesamt.de/system/files/medien/6232/dokumente/ifeu_2020_oekologische-fussabdruecke-von-lebensmitteln.pdf'],
 fr:['ADEME · AGRIBALYSE 4.0, Frankreich','https://agribalyse.ademe.fr/'],
 project:['Foodie · Belege und Rechenwege','https://github.com/bummsgeordy/Foodie/blob/main/QUELLEN.md']
};
const renderers={},sourceList={}, intro={}, norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ß','ss');
const fxLink=(id,t)=>`<a href="#${id}">${t} <span aria-hidden="true">→</span></a>`;
const grid=(cards,level=3)=>`<div class="fxGrid">${cards.map(([h,p])=>`<article class="fxCard"><h${level}>${h}</h${level}><p>${p}</p></article>`).join('')}</div>`;
const sectionGrid=cards=>grid(cards,2);
const optsFx=(id,title,items,sel=0)=>`<label>${title}<select id="${id}">${items.map((s,i)=>`<option value="${i}" ${sel===i?'selected':''}>${s}</option>`).join('')}</select></label>`;
const inputFx=(id,title,v,min,max,step=1)=>`<label>${title}<input type="number" id="${id}" value="${v}" min="${min}" max="${max}" step="${step}" inputmode="${step===1?'numeric':'decimal'}" autocomplete="off"></label>`;
const ix=id=>+$(id).value;
const money=x=>F(x,2)+' €', fmt=x=>F(x,Number.isInteger(x)?0:1);
const nameFx=([id,m])=>`${fmt(m)} ${find(id).unit} ${find(id).n}`;
const totalFx=(list,k)=>list.some(([id,m])=>m>0&&find(id)[k]==null&&k!=='cost')?null:list.reduce((s,[id,m])=>s+(m===0?0:k==='cost'?m*rateOf(id)/1000:Materia.contribution(m,find(id)[k])),0);
const foodLine=l=>l.map(nameFx).join(' · ');
const stats=l=>['e','p','b','cost'].map((k,i)=>{let v=totalFx(l,k);return v==null?'offen':F(v,[0,1,1,2][i])+[' kcal',' g Eiweiß',' g Ballaststoffe',' €'][i]}).join(' · ');
const matrix=(headers,rows)=>`<div class="fxScroll" tabindex="0" role="region" aria-label="Vergleichstabelle"><table class="fxTable"><thead><tr>${headers.map(x=>`<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map((x,i)=>i?`<td data-label="${headers[i]}">${x}</td>`:`<th scope="row">${x}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const pageFx=(id,title,answer,content,src,next,draw)=>{
 const el=document.createElement('section');el.id=id;el.hidden=true;el.className='fxPage';
 $('contentStart').append(el);
 intro[id]=answer;sourceList[id]=src;
 el.innerHTML=`<div class="eyebrow">${pageIndex.get(id).group[1]}</div><h1>${title}</h1><p class="oneLine">${answer}</p>${content}<div class="pageTry"><h2>Zum Ausprobieren</h2>${fxLink(...next)}</div>`;
 if(draw){renderers[id]=draw;el.addEventListener('input',e=>{if(!e.target.closest('#swapBasket'))draw()})}
};
const outFx=id=>`<div id="${id}" class="fxOut" aria-live="polite"></div>`;
const directions=[['alltag','Was kann ich jetzt schnell essen?','Unterwegs, bei der Arbeit oder zu Hause'],['einstieg/kapitel/ernaehrung','Grundlagen der Ernährung','Grundlagen für den Alltag'],['klein/bolognese','Wie esse ich weniger Fleisch?','Mit der halben Menge anfangen'],['abnehmen','Wie bleibe ich beim Abnehmen satt?','Mehr Volumen auf dem Teller'],['bedarf','Bekomme ich genug Eiweiß?','Orientierung für deine Situation'],['budget','Wie geht es günstiger?','Vom Kassenbon bis zum Rest'],['umwelt','Was entlastet die Umwelt?','Klima, Wasser und Fläche'],['wirkung','Was ist gut belegt?','Studien und ihre Aussagekraft']];
$('fxEntry').innerHTML=`<h2>Was möchtest du heute verändern?</h2><div class="fxChoices">${directions.map(([id,label,desc],i)=>`<a href="#${id}" class="fxChoice"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${[sitePages[1][3],'M3 19h6v-6h6V7h6M16 3h5v5','M4 8h16l-4-4M20 16H4l4 4',sitePages[4][3],'M4 20V9m8 11V4m8 16v-7','M21 7H3v13h18ZM3 7l14-4v4M21 12h-6v4h6',sitePages[5][3],sitePages[2][3]][i]}"/></svg><strong>${label}</strong><small>${desc} →</small></a>`).join('')}</div><div class="fxQuick">${fxLink('start','Nahrungsmittel finden')}${fxLink('gerichte','Fünf Gerichte in 15 Varianten')}${fxLink('visualisierungen','Visualisierungen')}</div><p class="fine">Im Zutatenfinder startet „Balance“ mit mehreren Kriterien. Ein Schwerpunkt verändert die Reihenfolge. Was dir bei Gesundheit, Umwelt, Genuss und Preis wichtig ist, entscheidest du.</p>`;
const scenes=['Arbeit ohne Kühlschrank','Tankstelle','Bahnhof & Bäckerei','Supermarkt ohne Küche','Büro mit Kühlschrank','Kantine','Lieferdienst','Keine Lust zu kochen','Nur fünf Minuten'];
const plate=[
 ['Brotzeit mit Erdnussmus',[[38110,120],[38559,30],[38147,150],[38211,100]],'Brot zu Hause mit Erdnussmus bestreichen und zusammenklappen. Apfel und Möhre gründlich waschen und im Ganzen mitnehmen. Beachte die Lagerhinweise zum Erdnussmus.',[0,2,3,7,8],true,true,5],
 ['Knusprig und handlich',[[39608,80],[38563,25],[38147,150]],'Dazu Wasser. Falls es kein Vollkornbrötchen gibt, nimm ein einfaches Brötchen. Die Werte ändern sich dann.',[0,1,2,3,5,8],true,true,2],
 ['Kleine Pause',[[38113,65],[38435,25],[38147,130]],'Brötchen, eine kleine Handvoll Walnüsse und ein Apfel. Für mehr Hunger eine zweite Portion Brot dazunehmen.',[0,1,2,3,8],true,true,2],
 ['Brötchen und Skyr',[[39608,80],[38683,200],[38147,150]],'Skyr gekühlt kaufen und direkt essen. An einen Löffel denken.',[1,2,3,4,8],false,false,3],
 ['Bunte Pause',[[45895,125],[38205,150],[39608,80],[38435,20]],'Tomaten gründlich waschen. Kleine Dose mit Ringverschluss erst vor Ort öffnen, abgießen und mit den Tomaten essen. Gabel und ggf. Schüssel einpacken.',[0,3,4,7,8],true,false,5],
 ['Hummusbrötchen',[[39608,90],[43318,50],[38203,100],[37929,75]],'Hummus aus der Kühlung direkt aufstreichen. Gurke und Paprika gründlich waschen und dazu essen.',[2,3,4,5,6,7,8],false,false,5],
 ['Hafer, Soja und Apfel',[[37914,60],[38240,200],[38147,120],[38435,20]],'Joghurtalternative bis zum Essen kühlen, Haferflocken einrühren. Den Apfel dazu essen.',[3,4,7,8],false,false,4],
 ['Kartoffeln, Quark und Rohkost',[[38587,300],[38285,180],[38203,120],[37929,100],[38746,8]],'Pellkartoffeln und Quark wählen. Die Kartoffelmenge gilt vor dem Garen. Ein Teil der Beilage kann auch Gemüse sein.',[5,6],false,false,2],
 ['Linsen und Reis',[[41008,180],[37919,65],[38205,120],[38433,100],[38746,10]],'Dal mit Reis und Gemüse bestellen. Der Reis ist hier vor dem Kochen gewogen. Saucen und Öl verändern die Bilanz.',[5,6,7],false,false,15],
 ['Reis-Bowl mit Tofu',[[37919,75],[37935,130],[38211,100],[38203,100],[38559,20]],'Reis mit Gemüse und Tofu bestellen, Erdnusssauce dazu. Reisgewicht trocken. Nach tierischen Zutaten in der Sauce fragen.',[5,6],false,false,2],
 ['Schnelle Gemüsepfanne',[[37935,150],[38557,150],[38211,80],[38746,10],[38110,80]],'Tofu anbraten. TK-Erbsen und Möhren nach Packungshinweis durchgaren. Brot dazu essen.',[7],false,false,15],
 ['Soja, Brot und Obst',[[38581,200],[38110,100],[38147,150],[38563,20]],'Eine ungekühlt haltbare Einzelpackung Sojadrink erst zum Essen öffnen. Brot, Apfel und Mandeln dazu.',[0,1,2,3,4,7,8],true,true,2]
];
const conditions=['Ohne Kühlung','Ohne Besteck','Bis 5 Minuten'];
const places=['Brotdose','Tankstelle','Bäckerei','Supermarkt','Büro','Kantine','Lieferdienst','Ohne Kochen','Alle Orte'];
const sceneConditions=['ohne-kuehlung','ohne-besteck','5-minuten'];
pageFx('alltag','Unterwegs essen','Was passt in deine Pause? Du kannst mehrere Wünsche kombinieren.',`
<div class="scenePicker">
<div class="fxCheck" role="group" aria-label="Was brauchst du unterwegs?">${[0,2,1].map(i=>`<label><input id="fxCheck${i}" type="checkbox"> <span>${conditions[i]}</span></label>`).join('')}</div>
<div class="sceneCount"><span role="status"><button type="button" id="sceneJump" aria-controls="fxPlates"><strong id="sceneSummary"></strong> ↓</button></span><button id="fxClear" type="button">Zurücksetzen</button></div>
<div class="sceneDetails" id="sceneSettings">
${optsFx('fxScene','Ort oder Situation',places,8)}
${optsFx('fxDiet','Ernährungsweise',['Alle','Vegetarisch','Vegan'])}
</div></div>
<div id="fxPlates" class="fxOut" role="region" aria-label="Passende Ideen"></div>
<p class="fine">Die Minuten meinen die Handgriffe, ohne Warte- oder Lieferzeit. Schätzpreise für verbrauchte Zutaten im Supermarkt. Vor Ort können Preise abweichen. Beispiele für Erwachsene. Prüfe Allergene, Zutaten und Kühlung auf der Packung. Brot und Brötchen können tierische Zutaten enthalten. Restaurantportionen sind Modellrezepte.</p>
<figure id="sceneArt"><img src="brotzeit.webp" loading="lazy" width="1050" height="700" alt="Brot mit Erdnussmus, Apfel, Möhre und Wasser am Schreibtisch"><figcaption>Brotzeit für die Arbeit · KI-Illustration</figcaption></figure>`,'dge hygiene mri',['klein','Ein vertrautes Gericht verändern'],()=>{
 const s=ix('fxScene'),diet=ix('fxDiet'),checked=conditions.map((_,i)=>$('fxCheck'+i).checked);
 const available=plate.filter(([,l,,at])=>(s===8||at.includes(s))&&(!diet||l.every(([id])=>!find(id).animal||diet===1&&[38683,38285].includes(id))));
 const supports=([,,,,cold,tools,min])=>[cold,tools,min<=5];
 const compatible=row=>supports(row).every((v,i)=>!checked[i]||v);
 const chosen=available.filter(item=>compatible(item));
 $('sceneSummary').textContent=chosen.length+(chosen.length===1?' passende Idee':' passende Ideen');
 $('sceneArt').hidden=!chosen.includes(plate[0]);
 const cards=items=>sectionGrid(items.map(row=>{
  const [t,l,how,,,,minutes]=row;
  const i=plate.indexOf(row);
  const recipe=window.kitchenMatch?.(l);
  const photo=recipe?`<a class="pauseRecipe" data-meal="${i}" href="${recipe.href}"><img width="80" height="60" alt="${recipe.title}" src="${recipe.image}"><span>Zum Rezept →</span></a>`:'';
  return [t,`<span class="pauseFacts">${minutes} Min. · ca. ${money(totalFx(l,'cost'))} pro Portion</span>${photo}<span class="pauseFood">${foodLine(l)}</span>${how}<span class="fxResult">${stats(l).split(' · ').slice(0,3).join(' · ')}</span><button type="button" class="pausePlan" data-pause="${i}">+ 1 Portion zum Tagesplan</button>${fxLink('preise/'+l[0][0],'Preisbeispiel zur ersten Zutat')}`];
 }));
 if(chosen.length){
  $('fxPlates').innerHTML=cards(chosen.slice(0,3))+(chosen.length>3?`<details open><summary>Weitere Ideen (${chosen.length-3})</summary>${cards(chosen.slice(3))}</details>`:'');
  for(const a of $('fxPlates').querySelectorAll('a.pauseRecipe')){
   a.onclick=window.kitchenMatch(plate[+a.dataset.meal][1]).open;
  }
 }else{
  const constraints=conditions.map((name,i)=>({name,i})).filter(({i})=>checked[i]);
  const unavailable=constraints.filter(({i})=>available.every(row=>!supports(row)[i]));
  const blocked=unavailable.length?unavailable:constraints.filter(({i})=>available.some(row=>supports(row).every((v,k)=>k===i||!checked[k]||v)));
  $('fxPlates').innerHTML=`<div class="fxNotice"><p>Für diese Auswahl gibt es noch keine Idee. Ändere einen Filter oder wähle eine andere Situation.</p><div class="fxControls">${blocked.map(({name,i})=>`<button data-remove-filter="${i}">„${name}“ entfernen</button>`).join('')}</div></div>`;
 }
});
// Die Ortswahl ist unabhängig von Zeit und Kühlung.
$('fxScene').prepend($('fxScene').querySelector('[value="8"]'));
$('fxScene').value=8;
$('sceneJump').onclick=()=>window.foodReveal($('fxPlates').querySelector('.fxCard h2,.fxNotice')||$('fxPlates'));
$('fxPlates').onclick=e=>{
 const choice=e.target.closest('button[data-pause]');
 if(choice){
  const [title,items]=plate[+choice.dataset.pause];
  const recipe=window.kitchenMatch?.(items);
  if(recipe){
   if(window.addPlanRecipe(recipe.id,recipe))window.openDayPlan();
  }else window.planSwapMeal(title,items);
  return;
 }
 const i=e.target.dataset.removeFilter;
 if(i==null)return;
 $('fxCheck'+i).checked=false;renderers.alltag();$('sceneJump').focus();
};
$('fxClear').onclick=()=>{$('fxScene').value=8;$('fxDiet').value=0;for(let i=0;i<3;i++)$('fxCheck'+i).checked=false;renderers.alltag()};
const unitFx={e:['Energie','kcal',0],p:['Eiweiß','g',1],b:['Ballaststoffe','g',1],s:['Salz','g',2],f:['Gesättigte Fette','g',1],cost:['Zutatenpreis','€',2],c:['Klimaanteil','kg CO₂e',2],ca:['Calcium','mg',0],b12:['Vitamin B₁₂','µg',2],b2:['Vitamin B₂','mg',2],iod:['Iodid','µg',1],fe:['Eisen','mg',2],zn:['Zink','mg',1],epa:['EPA','mg',1],dha:['DHA','mg',1],ala:['ALA','g',3],vd:['Vitamin D','µg',1]};
// Der kurze Blick und die vollständige Tabelle greifen auf dieselben Zellen zu.
const expandedComparisons=new Set(['mixValues','quickValues','exchangeValues','dayValues']);
document.addEventListener('click',event=>{
 const button=event.target.closest('button[data-values]');
 if(!button)return;
 const box=button.closest('.limitValues');
 const expanded=button.getAttribute('aria-expanded')!=='true';
 button.setAttribute('aria-expanded',String(expanded));
 button.textContent=expanded?'Weniger Werte':'Alle Werte';
 const key=button.dataset.values;
 if(key)expanded?expandedComparisons.add(key):expandedComparisons.delete(key);
 const scroller=box.querySelector('.flow,.scroll');
 if(scroller)scroller.scrollLeft=0;
 if(box.id==='table'&&!expanded&&box.querySelector('th.detailColumn[aria-sort]:not([aria-sort="none"])')){
  sort='';page=1;refresh();
 }
});
function fxCompare(a,b,keys,id,basis="Je Portion",focus=['p','b','cost']){
 const expanded=expandedComparisons.has(id);
 const visible=keys.filter(k=>focus.includes(k));
 const quick=visible.length>=2?visible:keys.slice(0,3);
 return `<div class="limitValues"><div class="readBar"><strong>${basis}</strong><button type="button" class="moreValues" data-values="${id}" aria-controls="${id}" aria-expanded="${expanded}">${expanded?'Weniger Werte':'Alle Werte'}</button></div><div class="fxRows" id="${id}"><div><b>Wert</b><b>Bisher</b><b>Variante</b><b>Änderung</b></div>${keys.map(k=>{
 const [title,u,d]=unitFx[k], x=a[k],y=b[k], valid=x!=null&&y!=null,delta=valid?+(y-x).toFixed(d):0;
 const tone=delta?'fxDifference':'';
 const cell=n=>n==null?'offen':n>0&&n<.5*10**-d?'&lt; '+F(10**-d,d):F(n,d);
 return `<div class="${quick.includes(k)?'':'detailRow'}"><span>${title}<small>${u}</small></span>${[x,y].map(n=>`<span>${cell(n)}<i style="width:${valid&&Math.max(x,y)>0?100*n/Math.max(x,y):0}%"></i></span>`).join('')}<b class="${tone}">${valid?(delta>0?'+':'')+F(delta,d):'–'}</b></div>`}).join('')}</div><small>Balken gelten je Zeile. Plus heißt mehr, Minus heißt weniger. Foodie berechnet die Differenz vor dem Runden. Ob eine Menge zu dir passt, hängt von deinem Bedarf ab.</small></div>`
}
const little=[
 ['Spaghetti Bolognese',menus.find(x=>x.slug==='spaghetti').base,[41981,110],[38236,45]],
 ['Brotbelag wechseln',[[38110,100],[38203,70]],[38277,30],[43318,30]],
 ['Reis und Linsen',[[37929,150],[38201,40],[38746,8]],[37919,80],[38575,80]],
 ['Tofu im Curry',menus.find(x=>x.slug==='curry').base,[38867,120],[37935,120]]
];
// Startseite und Tauschregler verwenden dieselbe Mischung und dieselben Preise.
const swapSlugs=['bolognese','brot','reis','curry'];
const gram=m=>m.toLocaleString('de-DE',{maximumFractionDigits:2})+' g';
const product=id=>({22:'Currypulver',37922:'Vollkornspaghetti, trocken',38277:'Gouda',38867:'Hähnchenbrust, roh',46102:'Dosentomaten'})[id]||find(id).n;
const swapNames={38236:'trockenes Sojagranulat',41981:'Rinderhack',38867:'Hähnchenbrust',37935:'Naturtofu',38575:'trockene Linsen',37919:'trockener Reis'};
const amounts=rows=>rows.map(([id,m])=>gram(m)+' '+(swapNames[id]||product(id))).join(' und ');
const changeText=(delta,unit)=>{
 const size=Math.abs(delta);
 if(size<1e-9)return 'unverändert';
 if(size<.005)return unit==='€'?'Preisunterschied unter 1 Cent':'Unterschied unter 0,01 '+unit;
 return F(size,2)+' '+unit+' '+(delta<0?(unit==='€'?'gespart':'weniger'):'mehr');
};
function mixture(i,t){
 const [,base,a,b]=little[i];
 const changed=[[a[0],+(a[1]*(1-t)).toFixed(2)],[b[0],+(b[1]*t).toFixed(2)]].filter(([,m])=>m>0);
 const prev=[a,...base],now=[...changed,...base];
 // Beim Brotbelag stammen beide Faktoren aus derselben französischen Bilanz.
 const fr=isSpreadPair(a[0],b[0]);
 const env=[a,b].map(([id])=>fr?footprintFR[id]:find(id));
 const missing=[a,b].filter((_,j)=>t>0&&env[j]?.c==null).map(([id])=>product(id));
 const emissions=[a,b].map(([,g],j)=>env[j]?.c==null?null:g*env[j].c/1000);
 // Identische Zutaten fallen aus der Differenz heraus.
 const climate=!t?0:missing.length?null:t*(emissions[1]-emissions[0]);
 const parts=rows=>Object.fromEntries(['p','e','b','f','s','ca','cost'].map(k=>[k,totalFx(rows,k)]));
 return {prev,now,changed,missing,climate,fr,env,emissions,x:parts(prev),y:parts(now)};
}
// Ein einziger Mengenansatz für Einkauf, Kochbuch und Tagesplan.
window.foodSwapData=(i,t)=>({changed:mixture(i,t).changed,slug:swapSlugs[i]});
function climateDifference(kg){
 if(kg==null)return 'offen';
 if(Math.abs(kg)<1e-9)return 'unverändert';
 return climateText(Math.abs(kg))+' kg CO₂e '+(kg<0?'weniger':'mehr');
}
function climateNote(m,w=1){
 if(m.climate==null)return 'Für '+m.missing.join(' und ')+' fehlt ein Klimawert. Ob der Tausch Emissionen spart, bleibt offen.';
 return 'Klimamodell für den Tausch · '+(m.fr?changeText(m.climate*w,'kg CO₂e')+' (AGRIBALYSE 4.0, Frankreich)':climateDifference(m.climate*w)+' (ifeu, Deutschland)');
}
function climateSource(m){
 if(!m.fr){
  const proxies=m.env.filter(f=>f?.proxy).map(f=>f.proxy);
  return 'ifeu · Klimawerte bis zur Supermarktkasse.'+(m.climate!=null&&proxies.length?' Näherung über '+proxies.join(' und ')+'.':'');
 }
 return 'ADEME · AGRIBALYSE 4.0, Frankreich. '+m.env.map(a=>`<a href="https://agribalyse.ademe.fr/app/aliments/${a.code}">${a.name}</a> ${F(a.c,2)} kg CO₂e/kg`).join(' · ')+'. Der Wasserwert gewichtet den Verbrauch nach der örtlichen Wasserknappheit. Er lässt sich nicht als Literzahl ablesen.';
}
// Nur die Küchenmengen ins Linkziel übernehmen, auch beim Öffnen in einem neuen Tab.
function kitchenURL(key,people,t){
 const url=urlOf('#'+key);
 setViewParam(url,'portionen',people);
 if(t!=null)setViewParam(url,'tausch',Math.round(t*100));
 return url.href;
}
const kitchenCount=()=>{
 const count=viewParams().get('portionen');
 return /^[1-6]$/.test(count)?Number(count):null;
};
// Der Vergleich behält seine 15 Standardrezepte.
window.foodRecipe=d=>{
 const entry=window.foodReturn?.recipe||{people:kitchenCount()};
 const variant=viewParams().get('variante');
 if(!window.foodReturn?.recipe&&entry.people&&/^[012]$/.test(variant))return {...entry,variant:Number(variant),basis:'portion'};
 const value=viewParams().get('tausch');
 if(!entry.people||!['curry','spaghetti'].includes(d.slug)||!/^\d{1,3}$/.test(value)||+value>100||+value%5)return window.foodReturn?.recipe;
 const t=Number(value)/100;
 const i=d.slug==='curry'?3:0;
 if(!i&&(t===0||t===1))return {...entry,variant:entry.variant??(t?1:2)};
 const rows=mixture(i,t).changed;
 const step=[t<1?d.variants[2][2]:'',t>0?d.variants[1][2]:''].filter(Boolean).join(' ');
 const label=rows.map(([id,m])=>F(m,2).replace(/,00$/,'')+' g '+({38867:'Hähnchen',37935:'Tofu',41981:'Hack',38236:'Sojagranulat'})[id]).join(' + ');
 const extra=['Deine Wahl · '+label,rows,step];
 extra.standard=t>=.5?1:2;
 extra.share=t;
 return {...entry,variant:entry.variant??3,extra};
};
const spreads=new Map();
let previousSpread;
window.foodBread=(cfg,reset)=>{
 const from=topicOrigin();
 const preset=from==='umwelt/wasser'||from==='alltag/rezepte';
 if(cfg[33])spreads.set(previousSpread,cfg[33]);
 previousSpread=preset;
 const saved=spreads.get(preset);
 if(!reset&&saved)cfg[33]={...saved};
 else if(preset)cfg[33]={a:'38277',b:'43318',m:'30',unit:'mass'};
 else delete cfg[33];
};
function offerSwap(count){
 if(!foodLocation.hash.startsWith('#klein'))return;
 const i=ix('fxRecipe'),t=ix('fxBlend')/100;
 const option=window.cookSwap(i,t,count);
 const box=$('swapActions');
 if(!option){
  box.innerHTML='<button type="button">+ 1 Portion zum Tagesplan</button>';
  box.firstChild.onclick=()=>window.planSwapMeal(little[i][0],mixture(i,t).now);
  return;
 }
 box.innerHTML='<a>Zum Rezept →</a><button type="button">+ 1 Portion zum Tagesplan</button>';
 box.firstChild.href=option.href;
 box.firstChild.onclick=option.open;
 box.lastChild.onclick=()=>{if(window.addPlanRecipe(option.id,option))window.openDayPlan()};
}
function setupBasket(root,id){
 root.innerHTML=`<div class="basketHead"><h3>Einkaufsliste</h3><select id="${id}" aria-label="Anzahl der Portionen">${[1,2,3,4,5,6].map(n=>`<option value="${n}">${n} ${n===1?'Portion':'Portionen'}</option>`).join('')}</select></div><p class="fine"><b>Schon zu Hause?</b> Hake ab, wovon du genug hast. Die Häkchen gelten für alle Rezeptlisten bis zum Neuladen.</p><div class="basketRows"></div>`;
 const select=$(id),list=root.querySelector('.basketRows');
 const price=document.createElement('p');
 price.className='basketPrice fine';
 root.querySelector('.basketHead').after(price);
 if(id==='swapCount'){
  select.setAttribute('aria-label','Portionen für den Einkauf');
  price.insertAdjacentHTML('beforebegin','<div id="swapActions"></div>');
 }
 connectBasket(list);
 let rows,lastCount;
 function transfer(n){
  if(id==='swapCount')offerSwap(n);
  else if(foodLocation.hash==='#einstieg/ausprobieren'){
   if(quickIndex===4)window.rememberMeal(rows,n);
   else window.cookSwap(quickIndex,quickRatio,n);
  }
 }
 function update(){
  const n=Number(select.value);
  const next=$(id==='swapCount'?'klein':'quickNext').querySelector(id==='swapCount'?'.pageTry a':'a');
  if(next?.hasAttribute('href')){
   const url=new URL(next.href);
   if(viewParams(url).has('portionen')){setViewParam(url,'portionen',n);next.href=url.href}
  }
  lastCount=n;
  const sum=totalFx(rows,'cost');
  price.textContent=sum==null?'Gesamtpreis offen':'Ca. '+F(sum*n,2)+' € für '+n+(n===1?' Portion':' Portionen');
  transfer(n);
  list.innerHTML=rows.map(([food,m])=>`<label><input type="checkbox" autocomplete="off" data-food="${food}" ${pantry.has(food)?'checked':''}><span>${product(food)}</span><b>${gram(m*n)}</b></label>`).join('');
 }
 select.onchange=update;
 return data=>{
  const same=JSON.stringify(data)===JSON.stringify(rows);
  rows=data;
  if(!same||lastCount!==Number(select.value))update();
  else transfer(lastCount);
 };
}
const quickList=setupBasket($('quickBasket'),'quickCount');
const choices=[[0,'Bolognese','30–40 Min.'],[3,'Curry','25–35 Min.'],[1,'Brotzeit','Ohne Kochen'],[4,'Unterwegs','5 Min.']];
let quickIndex=0,quickRatio=.5;
$('mealChoices').innerHTML=choices.map(([i,label])=>`<button type="button" data-choice="${i}">${label}</button>`).join('');
function selectPath(learn){
 const part=learn?'wissen':'ausprobieren';
 if(location.hash==='#einstieg/'+part)showPath(learn);
 else location.hash='einstieg/'+part;
}
function showPath(learn){
 $('learn').hidden=!learn;
 $('practice').hidden=learn;
 for(const a of document.querySelectorAll('.ways a'))a.hidden=a.getAttribute('aria-controls')===(learn?'learn':'practice');
}
function cookTip(i,t){
 const original=t<1,plant=t>0;
 return [
  [plant?'Sojagranulat nach Packungsangabe einweichen, abgießen und anrösten.':'',original?'Hack vollständig durchbraten, mindestens zwei Minuten bei mindestens 70 °C an allen Stellen.':'','Zwiebel, Möhre und Pilze klein würfeln und mitbraten. Mit Tomaten einkochen, salzen und mit Spaghetti und Basilikum servieren.'],
  [plant?'Hummus auf das Brot streichen.':'',original?'Mit Gouda belegen.':'','Gurkenscheiben darauflegen und nach Geschmack pfeffern.'],
  [plant&&original?'Reis und Linsen je nach Garzeit getrennt kochen.':plant?'Linsen nach Packungsangabe garen.':'Reis kochen.','Zwiebel und Paprika in Öl anbraten und untermischen.'],
  ['Reis kochen.',plant?'Tofu trocken tupfen, grob zupfen und knusprig braten.':'',original?'Hähnchen separat vorbereiten und überall mindestens zwei Minuten auf mindestens 70 °C erhitzen.':'','Zwiebel, Ingwer und Curry in Öl anschwitzen. Tomaten, Erdnussmus und Spinat zugeben und garen.',original?'Hähnchen unterheben.':'',plant?'Tofu zum Schluss dazugeben.':'']
 ][i].filter(Boolean).join(' ');
}
// Alle Balken einer Zeile haben denselben Nullpunkt und Maßstab.
// Die unveränderten Zutaten sind hier wie bei der Klimadifferenz ausgeklammert.
function swapChart(i,m,ratio){
 const [,,a,b]=little[i], steps=[0,.5,1], labels=['Bisher','Hälfte','Ganz'];
 const cell=(t,html)=>`<span class="${t===ratio?'chosen':''}">${html}</span>`;
 function row(key,label,values,environment=false){
  if(values.some(v=>v==null))return '';
  const [x,y]=values,max=Math.max(x,y);
  const bars=steps.map(t=>{
   const value=x*(1-t)+y*t;
   return cell(t,`<i><b style="width:${max?100*value/max:0}%"></b></i>`);
  }).join('');
  const trend=y>x?'mehr als bisher':y<x?'weniger als bisher':'gleich viel wie bisher';
  return `<div class="swapLine${environment?' eco':''}" data-metric="${key}" role="img" aria-label="${label} · Bei halbem und ganzem Tausch ${trend}."><span>${label}</span>${bars}</div>`;
 }
 const keys=i===0?['b','p','f']:i===3?['b','p','ca','f']:['b','p','f','ca'];
 return `<h3>Was verändert sich?</h3>
  <div class="swapLine swapHeader"><span>Nährstoffe</span>${steps.map((t,j)=>cell(t,labels[j])).join('')}</div>
  ${keys.map(k=>row(k,unitFx[k][0],[totalFx([a],k),totalFx([b],k)])).join('')}
  <div class="ecoHeader">Umwelt</div>
  ${row('climate','Treibhausgase',m.emissions,true)}
  ${m.fr?row('water','Wasserknappheit',[a,b].map(([,g],j)=>g*m.env[j].water/1000),true):''}
  <p class="chartKey">Nur die getauschten Zutaten zählen. Innerhalb einer Zeile bedeutet ein längerer Balken mehr vom jeweiligen Nährstoff oder eine höhere Umweltbelastung.</p>`;
}
const swapIdeas={
 0:['das Rinderhack','des Rinderhacks','Sojagranulat','Die Sauce liefert mehr Ballaststoffe und weniger gesättigte Fette. Der Eiweißgehalt bleibt fast gleich.'],
 3:['die Hähnchenbrust','der Hähnchenbrust','Naturtofu','Dieser Tofu liefert Ballaststoffe und mehr Calcium, aber weniger Eiweiß als Hähnchen. Auch die Menge an gesättigten Fetten steigt leicht.'],
 1:['den Gouda','des Goudas','Hummus','Hummus liefert mehr Ballaststoffe, aber weniger gesättigte Fette, Calcium und Eiweiß.']
};
function quickDraw(){
 const i=quickIndex,travel=i===4;
 for(const b of $('mealChoices').children)b.setAttribute('aria-pressed',String(+b.dataset.choice===i));
 $('quickLevels').hidden=travel;
 $('quickVisual').hidden=travel;
 Array.from($('quickLevels').children).forEach((btn,j)=>btn.setAttribute('aria-pressed',String(quickRatio===(j+1)/2)));
 const minutes=!travel&&window.swapMinutes?.(i,quickRatio);
 $('quickTime').textContent=minutes?'ca. '+minutes+' Min.':choices.find(([id])=>id===i)[2];
 $('quickTitle').textContent=travel?'Brotzeit zum Mitnehmen':['Spaghetti Bolognese','Gurkenbrot mit Hummus','','Tomaten-Spinat-Curry'][i];
 if(travel){
  $('quickVisual').replaceChildren();
  const [,rows,tip]=plate[0];
  $('quickText').innerHTML='<p>Vollkornbrot mit Erdnussmus, Apfel und Möhren. Für unterwegs eignet sich ein Mus, das laut Etikett ungekühlt haltbar ist.</p><p class="fxNotice">In fünf Minuten eingepackt. Bei einer Erdnussallergie ist dieses Beispiel ungeeignet.</p>';
  $('quickCook').textContent=tip;
  const complete=rows.every(([id])=>find(id).c!=null);
  const climate=complete?climateText(rows.reduce((v,[id,m])=>v+find(id).c*m/1000,0))+' kg CO₂e':'offen';
  const proxy=complete&&rows.some(([id])=>find(id).proxy);
  $('quickMetrics').innerHTML=stats(rows)+'<p>Klima bis zur Kasse · '+climate+(proxy?' (mit Ersatzwerten)':'')+'.</p>';
  $('quickNext').innerHTML=fxLink('alltag','Weitere Ideen für unterwegs');
  quickList(rows);
  return;
 }
 const m=mixture(i,quickRatio),{prev,changed,x,y}=m;
 const [whole,part,substitute,nutrients]=swapIdeas[i];
 const effect=m.climate==null?climateNote(m):m.climate>=0?'Die Emissionen sinken bei diesem Tausch nicht.':m.fr?'Im französischen Modell sinken die Emissionen, während die Belastung knapper Wasservorräte steigt.':'Bei der Herstellung entstehen weniger Treibhausgase.';
 $('quickText').innerHTML=`<p>Ersetze <strong>${quickRatio===1?whole+' komplett':'die Hälfte '+part}</strong> durch <strong>${substitute}</strong>.</p><p>${nutrients} ${effect}</p>`;
 $('quickVisual').innerHTML=swapChart(i,m,quickRatio);
 $('quickCook').textContent=cookTip(i,quickRatio);
 $('quickMetrics').innerHTML=`<p>Pro Portion verwendest du statt ${amounts(prev.slice(0,1))} <strong>${amounts(changed)}</strong>. Die Tabelle zeigt das ganze Gericht.</p>`+fxCompare(x,y,['p','b','s','f','ca','e'],'quickValues')+`<p>${climateNote(m)}</p><small>${climateSource(m)} Nur veränderte Zutaten zählen für die Differenz. ${y.b==null?'Für Currypulver fehlen Ballaststoffangaben. Die Menge bleibt gleich, deshalb lässt sich der Unterschied trotzdem zeigen. ':''}Differenzen aus ungerundeten Werten. ${fxLink('quellen','Quellen und Rechenwege')}</small>`;
 $('quickNext').innerHTML='<a>Anteil genauer einstellen →</a>';
 $('quickNext').firstChild.href=kitchenURL('klein/'+swapSlugs[i]+(quickRatio===1?'-ganz':''),$('quickCount').value);
 quickList(m.now);
}
function chooseQuick(i){
 quickIndex=i;
 // Beim Wechsel des Beispiels die vom Leser gewählte Ansicht beibehalten.
 quickDraw();
}
$('mealChoices').onclick=e=>{if(e.target.dataset.choice!=null)chooseQuick(+e.target.dataset.choice)};
Array.from($('quickLevels').children).forEach((btn,j)=>btn.onclick=()=>{quickRatio=(j+1)/2;quickDraw()});
for(const btn of document.querySelectorAll('.toDish'))btn.onclick=()=>{
 selectPath(false);quickRatio=.5;chooseQuick(+btn.dataset.quickMeal);
 $('mealChoices').querySelector('[aria-pressed=true]').focus({preventScroll:true});
};
renderers.einstieg=quickDraw;
const swapNext=[
 ['gerichte/spaghetti','Bolognese mit meinen Mengen kochen'],
 ['ersatz/hummus','Gouda und Hummus im Nährstoffvergleich'],
 ['kochen','Tipps zum Garen von Linsen'],
 ['gerichte/curry','Curry mit meinen Mengen kochen']
];
pageFx('klein','Wie viel bringt ein kleiner Tausch?','Was ändert sich bei Eiweiß, Preis und Klima? Verschiebe den Regler für dein Gericht.',`<div id="fxMix"><div id="mixPortion" role="status"></div><div class="fxCard">${optsFx('fxRecipe','Gericht',little.map(x=>x[0]))}<label><span id="fxSwapLabel"></span> · <output id="fxPct" for="fxBlend"></output><input type="range" min="0" max="100" step="5" value="50" id="fxBlend"></label><div class="fxBetween"><span>Wie bisher</span><span>Ganz tauschen</span></div></div><div class="mixWeek">${optsFx('fxOften','Wie viele Portionen pro Woche?',['1','2','3','4','5','6','7'])}<div id="mixWeekResult" role="status"></div></div><div id="mixDetail"></div></div><div class="fxCard" id="swapBasket"></div><p class="fine">Das Gewicht nach dem Kochen kann variieren. Die Wochenrechnung setzt voraus, dass sich sonst nichts ändert.</p>`,'mri ifeu fr',['gerichte/spaghetti','Drei ganze Rezepte vergleichen'],()=>{
 const i=ix('fxRecipe'),[,base,a]=little[i],t=ix('fxBlend')/100,w=ix('fxOften')+1;
 const m=mixture(i,t);
 $('fxPct').textContent=F(t*100,0)+' %';
 $('fxSwapLabel').textContent=['Hack durch Sojagranulat','Gouda durch Hummus','Reis durch Linsen','Hähnchen durch Tofu'][i]+' ersetzen';
 const note=m.fr?'AGRIBALYSE 4.0, Frankreich':'ifeu, Deutschland · bis zur Supermarktkasse'+(m.env.some(f=>f?.proxy)?' · mit Ersatzwerten':'');
 const changes=n=>`<dl class="changes"><dt>Eiweiß</dt><dd>${tradeChange((m.y.p-m.x.p)*n,'g')}</dd>
 <dt>Zutatenpreis</dt><dd>${tradeChange((m.y.cost-m.x.cost)*n,'€',2)}</dd>
 <dt>Klima</dt><dd>${m.climate==null?'offen':m.fr?tradeChange(m.climate*n,'kg CO₂e',2):climateDifference(m.climate*n)}</dd></dl>`;
 $('mixPortion').innerHTML=`<div class="readAnswer"><strong>${little[i][0]} · ${F(t*100,0)} % getauscht</strong><small>Änderung pro Portion</small>
 ${i===0&&t===.5?'<p>Mit halb so viel Hack und 22,5 g trockenem Sojagranulat liefert die Bolognese fast gleich viel Eiweiß und rund 4 g mehr Ballaststoffe.</p>':''}
 ${t?changes(1)+'<small>'+(m.climate==null?climateNote(m):'Klima der getauschten Zutaten · '+note)+'</small>':'Unverändert. Du hast noch nichts getauscht.'}</div>`;
 $('mixWeekResult').innerHTML=t?`<div class="readAnswer"><strong>Pro Woche · ${w} ${w===1?'Portion':'Portionen'}</strong>${changes(w)}</div>`:'';
 $('mixDetail').innerHTML=`<h2>Zutaten für eine Portion</h2>`+grid([['Bisher',nameFx(a)],['Deine Variante',amounts(m.changed)]])+`<p><b>In beiden Portionen</b> · ${foodLine(base)}</p><p>${cookTip(i,t)}</p>${i===3?'<p class="fine">Im Regler bleibt die Einlage bei 120 g. Im Rezeptvergleich ändern sich auch die Portionsmengen.</p>':''}`+fxCompare(m.x,m.y,['p','b','f','s','e','cost'],'mixValues')+`<p class="fine">Bei fehlenden Nährwerten bleibt der Vergleich offen. Für die Klimadifferenz zählen nur die Zutaten, deren Menge sich ändert. Eine Klimasumme für die gesamte Mahlzeit wird hier nicht berechnet. ${climateSource(m)}</p>`;
 swapList(m.now);
 window.foodMixNext?.();
 const next=$('klein').querySelector('.pageTry');
 next.innerHTML='<h2>Zum Ausprobieren</h2>'+fxLink(...swapNext[i]);
 if(i===0||i===3)next.querySelector('a').href=kitchenURL(swapNext[i][0],$('swapCount').value,t);
});
const swapList=setupBasket($('swapBasket'),'swapCount');
const replacements=[
 ['Milch → angereicherter Sojadrink',38263,38969,200,'ca iod b2 b12','Die Anreicherung kann die Calciumzufuhr erhalten. Vergleiche Calcium, Jod, B₂ und B₁₂ einzeln auf der Packung.'],
 ['Milch → Sojadrink ohne Anreicherung',38263,38581,200,'ca iod b2 b12','Für Calcium helfen z. B. angereicherte Drinks oder calciumreiches Mineralwasser. Für Jod auf weitere Quellen achten.'],
 ['Milch → Haferdrink',38263,38136,200,'ca iod b2 b12','Der Haferdrink liefert hier weniger Eiweiß als Milch. Probiere einen angereicherten Sojadrink oder ergänze das Frühstück mit einer Eiweißquelle.'],
 ['Lachs → Tofu',38440,37935,120,'epa dha ala iod vd b12','Lachs liefert langkettige Omega-3-Fettsäuren. Bei dauerhaft fischfreier Ernährung kommen EPA und DHA aus Mikroalgenöl infrage. ALA lässt sich nur begrenzt und variabel umwandeln.'],
 ['Rinderhack → Tofu',41981,37935,120,'fe zn b12','Tofu enthält hier mehr Eisen. Wie viel du aufnimmst, hängt auch von der Eisenform und der Mahlzeit ab. <a href="#einstieg/kapitel/ernaehrung/mikro">Wie Vitamin C hilft →</a> Achte beim Austausch auch auf B₁₂.'],
 ['Gouda → Hummus',38277,43318,30,'ca b12','Für den Rest des Tages eine Calciumquelle vorsehen, z. B. angereicherten Sojadrink. Prüfe den Salzgehalt deines Aufstrichs.'],
 ['Joghurt → Sojajoghurt',38605,38240,150,'ca b12 b2 iod','Je nach Rezeptur unterscheiden sich Anreicherung und Eiweiß. Vergleiche ungesüßte Sorten auf derselben Bezugsmenge.'],
 ['Ei → Tofu',38141,37935,100,'ca b12 iod vd','Verglichen werden die Zutaten vor dem Garen, Ei ohne Schale. Das Calcium im Tofu hängt vom Herstellungsverfahren ab. Für Rührtofu mit Kurkuma und Schnittlauch würzen.'],
 ['Haferdrink → angereicherter Sojadrink',38136,38969,200,'ca iod b2 b12','Beide Drinks sind ungesüßt. Der Sojadrink liefert mehr Eiweiß. Prüfe bei Hafer- und Sojadrinks auf der Packung, welche Nährstoffe zugesetzt wurden.']
];
pageFx('ersatz','Was ändert sich beim Austausch?','Vergleiche gleich schwere Portionen. Welche Nährstoffe solltest du bei einem Wechsel im Blick behalten?',`<div class="readAnswer" role="status" id="exchangeQuick"></div><div class="fxCard"><div class="exchangeSelect">${optsFx('fxReplace','Austausch wählen',replacements.map(x=>x[0]),3)}<span aria-hidden="true" id="exchangeLabel"></span></div><label>Menge je Lebensmittel · <output id="fxAmount"></output><input id="fxEqual" type="range" min="50" max="200" value="100" step="10"></label><button id="fxResetPair">Übliche Portion</button></div>${outFx('fxNutrients')}<h2>Wenn du dauerhaft umstellst</h2>`+grid([['Vitamin B₁₂','Bei veganer Ernährung ist ein Vitamin-B₁₂-Präparat erforderlich. Die passende Versorgung und Kontrolle individuell klären.'],['Jod','Jodsalz anstelle von gewöhnlichem Salz verwenden, ohne die Salzmenge zu erhöhen. Jod in Pflanzendrinks gezielt prüfen.'],['Omega-3','Walnüsse, Leinsamen und Rapsöl liefern ALA. EPA und DHA werden getrennt ausgewiesen. Bei regelmäßigem Verzicht auf Fisch die Versorgung mitbedenken.'],['Was „offen“ bedeutet','Fehlende Angaben, Spuren und Werte unter der Messgrenze ergeben keine belastbare Differenz. Details stehen beim jeweiligen Lebensmittel.']]),'milk vegan mri',['tausch','Andere Zutaten selbst vergleichen'],()=>{
 const [title,a,b,m,ks,hint]=replacements[ix('fxReplace')],g=m*ix('fxEqual')/100;
 $('exchangeLabel').textContent=title;
 $('fxAmount').textContent=fmt(g)+' g';
 $('fxEqual').setAttribute('aria-valuetext',fmt(g)+' Gramm je Lebensmittel');
 const keys=('p b f s '+ks).split(' '), vals=id=>Object.fromEntries(keys.map(k=>[k,totalFx([[id,g]],k)]));
 const first=vals(a),second=vals(b);
 $('exchangeQuick').innerHTML=`<strong>${title} · je ${fmt(g)} g</strong><span>Eiweiß · ${F(first.p,1)} g → ${F(second.p,1)} g</span>`;
 $('fxNutrients').innerHTML=`<p class="fxNotice">${hint}</p>`+fxCompare(first,second,keys,'exchangeValues','Je '+fmt(g)+' g',['p',...ks.split(' ').slice(0,2)])+`<p class="fine">${m===200?'Auch Getränke sind hier gewogen. 200 g entsprechen ungefähr einem kleinen Glas. ':''}Die Werte stammen aus dem Bundeslebensmittelschlüssel und können je nach Marke abweichen. Eine Portion allein zeigt noch nicht, ob du ausreichend versorgt bist.</p>`;
});
$('fxResetPair').onclick=()=>{$('fxEqual').value=100;renderers.ersatz()};
$('fxReplace').oninput=()=>{$('fxEqual').value=100};
pageFx('kochen','Wie wird das richtig lecker?','Magst du es eher knusprig oder cremig? Wie du eine Zutat schneidest, garst und würzt, prägt ihren Geschmack und ihren Biss. Hier findest du Ideen für die Pfanne, für Saucen und Eintöpfe.',sectionGrid([
 ['Tofu · knusprig','Festen Naturtofu trocken tupfen, grob zerreißen und mit etwas Stärke mischen. Mit wenig Öl in einer großen Pfanne anbraten. Erst zum Schluss würzen. Wird er weich? Kleinere Mengen auf einmal braten.'],
 ['Tempeh · nussig','In dünne Scheiben schneiden, nach Packungsangabe durchgaren und mit Ingwer und Limette glasieren. Bei bitterem Geschmack vor dem Braten kurz dämpfen.'],
 ['Seitan · bissfest','Gegarten Seitan quer zur Faser dünn schneiden, scharf anbraten und erst am Schluss in die Sauce geben. Zu langes Braten trocknet ihn aus. Enthält Gluten.'],
 ['Rote Linsen · cremig','Abspülen, nach Packung kochen und in Tomatensauce einrühren. Für eine stückige Sauce Berglinsen vollständig garen und erst zum Schluss untermischen.'],
 ['Bohnen · herzhaft','Vorgegarte Dosenbohnen abspülen, mit Kreuzkümmel und Zitrone erwärmen. Für einen cremigen Eintopf einen Teil zerdrücken. Getrocknete Kidneybohnen 6–12 Stunden einweichen. In frischem Wasser bei 100 °C mindestens 30 Minuten und bis zum Weichwerden kochen. <a href="#einstieg/kapitel/quellen/kueche">Warum das wichtig ist</a>.'],
 ['Sojagranulat · krümelig','Nach Packung quellen lassen, abgießen und ausdrücken. Mit Pilzen und Tomatenmark bräunen. Bei wässriger Sauce erst die Flüssigkeit in der Pfanne verdampfen lassen.']
]),'dge hygiene gluten',['klein','Das Sojagranulat in der Bolognese testen']);


const proteinRefs={
 'Empfehlungen und Energiebedarf':'protein efsa dri us nordic energyPal',
 'Wie DGE und USA die Forschung bewerten':'position usreview usbase heartreview',
 'Wie der Bedarf geschätzt wird':'ahrq methods isotope',
 'Sättigung, Muskelmasse und Training':'hunger muscle lifting sport study',
 'Besondere Situationen und Lebensmitteldaten':'glp espen kidney mri'
};
// Wie im Nährstoffatlas deckt PAL den ganzen Tag einschließlich Training ab.
const prActivities=[
 ['Meist im Sitzen',1.4],['Sitzen und Gehen',1.6],
 ['Viel auf den Beinen',1.8],['Schwere Arbeit',2.1]
];
const prBounds={age:[19,110],cm:[120,230],kg:[30,300]};
function dailyEnergy(profile){
 const {age,cm,kg,sex,activity,training}=profile;
 if(!Object.entries(prBounds).every(([key,[lo,hi]])=>Number.isFinite(profile[key])&&profile[key]>=lo&&profile[key]<=hi))return null;
 if(!Number.isInteger(age)||![0,1].includes(sex)||!Number.isInteger(activity)||!prActivities[activity]||![0,1].includes(training))return null;
 const result=Materia.calculate(Materia.normalized({...profile,sex:1-sex},'atlas'));
 if(result.ok)return result;
 // Materia unterstützt einen kleineren technischen Eingabebereich.
 // Nur für bisher gültige Randfälle bleibt der alte Foodie-Rechenweg erhalten.
 if(age<=95&&cm>=130&&cm<=220&&kg>=35&&kg<=220)return null;
 const rest=(.047*kg+(sex===0?1.009:0)-.01452*age+3.21)*239;
 const raw=rest*prActivities[activity][1];
 return {rest,raw,kcal:Math.round(raw/10)*10,scope:'Tagesmodell',foodie:true};
}
function energyAnswer({rest,raw,kcal,scope}){
 return `<div class="prAnswer prKcal"><span>${scope==='Tagesmodell'?'Energie pro Tag':scope}</span>
 <strong id="prDaily">ca. ${F(kcal,0)} kcal</strong>
 <small>In Ruhe ${F(rest,0)} kcal × <span id="prPal">PAL ${F(raw/rest,1)}</span></small></div>`;
}
function compareProtein(w,age){
 const rates=Materia.protein(1,age),amounts=w?Materia.protein(w,age):null;
 const scale=(name,caption,from,amount,to=from,prefer=false)=>{
  const left=from/1.8*100,width=(to-from)/1.8*100;
  const grams=w?`<b>${F(amount,0)}${from===to?'':'–'+F(w*to,0)} g</b>`:'';
  return `<div class="prLine${prefer?' prPreferred':''}"><div><span>${name}</span>${grams}</div><small>${caption}</small><div class="prTrack" aria-hidden="true"><i style="left:${left}%;width:${width}%"></i></div></div>`;
 };
 return `<section class="prComparison" aria-labelledby="prCompareTitle"><h2 id="prCompareTitle">Empfehlungen aus Deutschland, Europa und USA vergleichen</h2>
  <p>${w?`Für ${fmt(w)} kg Körpergewicht, jeweils pro Tag.`:'Allgemeine Werte pro Kilogramm und Tag. Bei Übergewicht hängt die passende Bezugsgröße von der individuellen Situation ab.'} Deutschland und Europa nennen Referenzwerte. Die USA geben eine Spanne für die Planung der Ernährung an.</p>
  <div class="prScales">`+
  scale('Deutschland · DGE',(rates.type==='est'?'Schätzwert ab 65 Jahren':'Empfohlene Zufuhr')+' · '+F(rates.dge,1)+' g/kg',rates.dge,amounts?.dge)+
  scale('Europa · EFSA','Referenzwert für Erwachsene · '+F(rates.efsa,2)+' g/kg',rates.efsa,amounts?.efsa)+
  scale('USA · Ernährungsleitlinien','Planungsziel 2025–2030 · 1,2–1,6 g/kg',1.2,w*1.2,1.6,true)+
  `</div><p class="prOpinion"><b>Meine persönliche Orientierung</b><br>Ich plane für mich mit 1,2 g Eiweiß pro kg Körpergewicht am Tag. Das ist der untere Wert der US-Leitlinien. Für gesunde, normalgewichtige Erwachsene von 19 bis 64 Jahren halte ich ihn für eine sinnvolle Alternative. Was für dich passt, hängt auch von deiner Gesundheit, deinem Energiebedarf und deinem Training ab. ${window.foodieDay.atlasLink}</p>
  <small>Alle Skalen beginnen bei null. Der Punkt zeigt einen Einzelwert, die Linie einen Bereich. Die DGE sieht für gesunde Erwachsene keinen belegten allgemeinen Zusatznutzen einer dauerhaft höheren Eiweißzufuhr.</small>
  <p class="fine">${link(external.protein[1],'DGE')} · ${link(external.efsa[1],'EFSA')} · ${link(external.us[1],'USA, S. 3')} · ${link(external.position[1],'Einordnung der DGE')}</p></section>`;
}
function proteinComparison(){
 const {choice,dge,author}=window.foodieDay.get();
 if(!choice)return '';
 // Ein gemeinsamer Nullpunkt und Maßstab für Gramm pro Tag.
 const row=(id,name,rate,total)=>`<button type="button" class="prScaleRow${id==='author'?' prAuthor':''}" data-protein-basis="${id}" aria-pressed="${choice===id}" aria-describedby="prHealth">
   <span>${name} · <span class="prRate">${rate} g/kg</span></span> <b>${total} g</b>
   <i aria-hidden="true"><span style="width:${100*total/author}%"></span></i></button>`;
 return `<div class="prDailyCompare" role="group" aria-labelledby="prChoiceTitle">
  <strong id="prChoiceTitle">Eiweißziel für den Tag wählen</strong>
  ${row('dge','DGE-Empfehlung','0,8',dge)}
  ${row('author','Richtwert des Autors','1,2',author)}
  <small id="prHealth"><b>Nur für gesunde Erwachsene von 19 bis 64 Jahren mit Normalgewicht.</b> Bei Erkrankungen können andere Empfehlungen gelten. Kläre deinen Bedarf besonders bei fortgeschrittener Nierenschwäche mit deinem Behandlungsteam.</small>
  <small>Ich plane für mich mit dem unteren Wert der US-Leitlinien. ${window.foodieDay.atlasLink}</small>
 </div>`;
}
function proteinBoard({w,age,sport,lo,hi,caption,insight,normal,energy}){
 const {choice}=window.foodieDay.get();
 const other=window.foodieDay.proteinPlan();
 const authorChosen=choice==='author';
 const sportHint='Beruf, Freizeit und Training zählen gemeinsam. Der Trainingshaken ändert nur den Eiweißvergleich.';
 return `<div class="prReadout${authorChosen?' prAuthorChosen':''}"><div class="prPair">
  <div class="prAnswer"><span>Eiweiß pro Tag</span><strong>${F(lo,0)}${hi>lo?'–'+F(hi,0):''} g</strong><small>${caption}</small></div>
  ${energyAnswer(energy)}</div>
  <div class="prCarry">
   ${proteinComparison()}
   <p><b>${window.foodieDay.get().example?'Beispielprofil':'Deine Angaben'}</b> · ${choice?'Deine Auswahl und der Energiewert':'Diese Werte'} gelten automatisch für <a href="#kochbuch">Rezepte</a>, die <a href="#tagesplanung">Tagesplanung</a> und <a href="#teller/tagesziel">eigene Mahlzeiten</a>.</p>
   <small>Die Schätzung enthält keinen Abzug zum Abnehmen.</small>
   ${energy.foodie?'<p class="fine">Die Energie ist hier nach der bisherigen Foodie-Formel geschätzt. Deine Angaben liegen außerhalb des Eingabebereichs von Materia.</p>':''}
  </div>

  ${lo===hi&&normal&&lo/3<=140?`<div class="prMeal">
   <span>Bei drei gleichen Anteilen wären das rund <b>${Math.round(lo/3)} g Eiweiß je Mahlzeit</b>${other?(authorChosen?' nach meinem Richtwert':' nach DGE')+' und <b>'+Math.round(other.lo/3)+' g</b>'+(authorChosen?' nach DGE':' nach meinem Richtwert'):''}. Du kannst die Mengen auch anders verteilen.</span>
   <button type="button" class="link" data-meal-protein="${Math.round(lo/3)}">Was liefert ${Math.round(lo/3)} g Eiweiß? →</button>
   ${other?`<button type="button" class="link prOtherMeal" data-meal-protein="${Math.round(other.lo/3)}">Und ${Math.round(other.lo/3)} g? →</button>`:''}
  </div>`:''}
  <div class="prInterpret"><p>${insight}</p>
  <p class="fine">${sportHint} ${link(external.energyPal[1],'PAL bei der DGE')}</p>
  ${fxLink('muskeln','Kraft und Versorgung erhalten')}</div></div>
  ${compareProtein(normal?w:null,age)}`;
}
function moreProtein(){
 const oat=find(38136),soy=find(38969);
 return `<h2>Wie sieht das im Alltag aus?</h2>`+grid([
 ['Beim Frühstück tauschen',`Ein Beispiel fürs Müsli mit jeweils 200 g ungesüßtem Pflanzendrink.</p>
 <div class="prSwap"><span>Haferdrink</span><b>${F(oat.p*2,1)} g Eiweiß</b><span>${F(oat.e*2,0)} kcal</span>
 <span>Sojadrink, angereichert</span><b>${F(soy.p*2,1)} g Eiweiß</b><span>${F(soy.e*2,0)} kcal</span></div>
 <p><b>Rund ${F((soy.p-oat.p)*2,0)} g mehr Eiweiß</b> bei fast gleicher Energie. Prüfe auf der Packung auch Calcium, Jod und Vitamin B₁₂.</p><p>${fxLink('ersatz/drinks','Beide Drinks vergleichen')}`],
 ['Wie viel Eiweiß entspricht 15 % der Tagesenergie?',`<strong>Eigenständiges Rechenbeispiel</strong> · Hier zählt nur die Tagesenergie am Regler. Deine Angaben oben fließen nicht ein.</p>
 <p>Die ${link(external.nordic[1],'nordischen Empfehlungen')} verwenden für die Essensplanung bei Erwachsenen einen Eiweißanteil von 15 %. Ein Gramm Eiweiß liefert rund 4 kcal.</p>
 <label>Tagesenergie · <output id="prEnergy" for="proteinEnergyRange"></output><input id="proteinEnergyRange" type="range" min="2000" max="3400" step="100" value="2000"></label>
 <p id="prExample" aria-live="polite"></p><small>Rechenbeispiel für gesunde Erwachsene. Bei geringer Energiezufuhr oder im höheren Alter kann ein größerer Anteil sinnvoll sein.</small><p>${fxLink('tage','Ganze Tagesmenüs vergleichen')}`]
 ])+`<h2>Warum unterscheiden sich die Zahlen?</h2>`+grid([
 ['Den Bedarf decken','Die Europäische Behörde für Lebensmittelsicherheit (EFSA) schätzt den durchschnittlichen Bedarf auf 0,66 g/kg. Ihr Referenzwert von 0,83 g/kg soll fast alle gesunden Erwachsenen abdecken. Die DGE nennt ab 65 Jahren einen Schätzwert von 1,0 g/kg.'],
 ['Mahlzeiten planen','Auch in den USA liegt der klassische Referenzwert (RDA) bei 0,8 g/kg. Die US-Ernährungsleitlinien 2025–2030 setzen für die Lebensmittelauswahl ein höheres Ziel. Sie gewichten mögliche Vorteile für den Muskelerhalt stärker. Ein genereller Vorteil von dauerhaft mehr Eiweiß ist für gesunde Erwachsene laut DGE nicht belegt.'],
 ['Was neuere Messungen zeigen','Eine Metaanalyse fand bei Menschen, die in den Studien nicht als Sportler eingestuft waren, einen mittleren Bedarf von 0,64 g/kg mit der klassischen Stickstoffbilanz und 0,88 g/kg mit einer Methode, die den Abbau markierter Aminosäuren misst. Solche Kurzzeitmessungen lassen offen, welche Menge langfristig am gesündesten ist.'],
 ['Was du davon merkst','Bei gleicher Energie kann mehr Eiweiß kurzfristig besser sättigen. Ob das dauerhaft anhält, ist offen. Ohne Kaloriendefizit und ohne Krafttraining zeigte sich in kontrollierten Studien kein klarer Zusatznutzen für die fettfreie Körpermasse.'],
 ['Krafttraining und Abnehmen','Beim Krafttraining kann mehr Eiweiß den Muskelaufbau unterstützen. Bei einer energiereduzierten Ernährung kann es Menschen mit Übergewicht helfen, fettfreie Masse zu erhalten. Der durchschnittliche zusätzliche Effekt auf die fettfreie Masse ist klein und variiert zwischen den Studien. Für mehr als fünf Stunden Sport pro Woche nennt die DGE je nach Ziel und Belastung 1,2 bis 2,0 g/kg.'],
 ['Welches Gewicht zählt?','Bei Übergewicht rechnet die DGE mit einem Gewicht im Normalbereich. Für die Abnahme ist die passende Bezugsgröße nicht abschließend geklärt. Für eine ärztlich begleitete Gewichtsabnahme mit Medikamenten nennt ein ESPEN-Merkblatt 1,0 bis 1,5 g je kg angepasstem Gewicht und mindestens 60 g täglich. Das Behandlungsteam kann andere Ziele setzen. Das Merkblatt ist eine Orientierung für die Versorgung und ersetzt keine individuelle Verordnung.']
 ]);
}
pageFx('bedarf','Wie viel Eiweiß/Energie brauche ich?','Passe das Beispiel an. Deine Tageswerte gelten dann auch für Rezepte und die Tagesplanung.',`
<div class="fxSplit proteinCalc">
 <div class="fxCard">
  <h2>Deine Angaben <span id="daySaved" hidden>Gespeichert ✓</span></h2>
  <button type="button" class="link" id="prJump" aria-controls="fxProtein"></button>
  <div class="fxFields">
   ${inputFx('fxAge','Alter (J.)',40,...prBounds.age)}
   ${inputFx('fxHeight','Größe (cm)',175,...prBounds.cm)}
   ${inputFx('fxMass','Gewicht (kg)',70,...prBounds.kg,0.1)}
  </div>
  <div class="prSettings">
   ${optsFx('fxSex','Geschlecht (Energie)',['Mann','Frau'])}
   ${optsFx('fxActivity','Alltag einschließlich Sport (PAL)',prActivities.map(([title,pal])=>title+' · '+F(pal,1)))}
  </div>
  <label class="prCheck"><input type="checkbox" id="fxTraining" autocomplete="off"><span>Ich trainiere mehr als 5 Stunden pro Woche.<small>Je nach Alter und Gewicht kann sich der Eiweißbereich ändern. Der Sport ist im Aktivitätsfaktor (PAL) schon enthalten.</small></span></label>
  <div id="prSpecialGoal" hidden>
   <label class="prCheck" hidden><input type="checkbox" id="fxSkipModel" autocomplete="off"><span>Mein höheres Gewicht beruht vor allem auf Muskulatur oder ich nehme Medikamente zur Gewichtsabnahme.</span></label>
   <label>Eiweiß bei höherem Körpergewicht<select id="fxGoal">
    <option value="0">Allgemeine Orientierung</option>
    <option value="1">Gewichtsabnahme</option>
    <option value="3">Ärztlich begleitete Adipositasmedikation</option>
   </select></label>
  </div>
  <fieldset class="prConditions"><legend>Trifft etwas davon auf dich zu?</legend>
   <label class="prCheck"><input type="checkbox" id="fxDiabetes" autocomplete="off"><span>Typ-2-Diabetes</span></label>
   <label class="prCheck"><input type="checkbox" id="fxRisk" autocomplete="off"><span>Besonderer Bedarf<small>Schwangerschaft oder Stillzeit, Nierenkrankheit, Muskelschwund, Magenverkleinerung oder -bypass, Aufnahmestörung, Essstörung, ungewollter Gewichtsverlust oder sonstiger medizinischer Ernährungsbedarf.</small></span></label>
  </fieldset>
  <button type="button" class="link" id="dayReset" hidden>Zum Beispielprofil zurückkehren</button>
 </div>
 ${outFx('fxProtein')}
  <div class="prStorage">
   <input type="hidden" id="fxProteinBasis" value="dge">
   <div class="prActions">
    <button type="button" id="daySave" aria-describedby="dayStorageNote">Auf diesem Gerät speichern</button>
    <button type="button" class="link" id="dayRestore" hidden>Gespeicherte Angaben laden</button>
    <button type="button" class="link" id="dayForget" hidden>Gespeicherte Angaben löschen</button>
   </div>
   <small id="dayStorageStatus" role="status"></small>
   <small id="dayStorageNote">Deine Eiweißwahl gehört zum Profil. Wer diesen Browser mit dir nutzt, kann die gespeicherten Angaben sehen.</small>

   <details class="prFiles">
    <summary>Profil als Datei sichern oder laden</summary>
    <small id="dayFileNote">Foodie verarbeitet deine Angaben nur auf deinem Gerät. Die Datei ist unverschlüsselt. Wähle vor dem Speichern einen lokalen Downloadordner ohne Cloud-Synchronisierung.</small>
    <div class="prActions">
     <button type="button" class="link" id="dayExport" aria-describedby="dayFileNote">Datei speichern</button>
     <button type="button" class="link" id="dayImport" aria-describedby="dayFileNote">Datei laden</button>
     <input id="dayFile" type="file" accept=".json,application/json" hidden>
    </div>
    <small id="dayFileStatus" role="status"></small>
   </details>
  </div>
</div>
<details class="prMethods"><summary>Wie berechnet Foodie den Energiebedarf?</summary>
 <p>Auch in Ruhe brauchst du Energie, etwa für Herzschlag und Atmung. Der <a href="${external.energyPal[1]}">Rechenweg der DGE</a> verwendet dafür Gewicht, Alter und Geschlecht. Die Größe hilft hier, das Gewicht für den Eiweißvergleich einzuordnen.</p>
 <p>Für Frauen rechnet Foodie mit (0,047 × Gewicht in kg − 0,01452 × Alter in Jahren + 3,21) × 239. Bei Männern kommen innerhalb der Klammer 1,009 hinzu.</p>
 <p>Wie im Nährstoffatlas wählst du deine durchschnittliche Bewegung in Beruf, Freizeit und Sport gemeinsam. Foodie multipliziert den Ruheverbrauch mit diesem Aktivitätsfaktor und rundet erst am Ende auf zehn Kilokalorien. Als Beispiele dienen Büroarbeit mit wenig Bewegung (1,4), zeitweises Stehen und Gehen (1,6), überwiegend gehende und stehende Tätigkeiten (1,8) und körperlich schwere Arbeit (2,1). Muskeln, Arbeitswege und Trainingsbelastung können den Verbrauch verändern. Der Wert ist eine grobe Orientierung.</p>
 <p>Bei Typ-2-Diabetes bleibt die Eiweißmenge zur persönlichen Klärung offen. Bei chronischer Nierenkrankheit kommt es unter anderem auf das Stadium an. ${link("https://kdigo.org/wp-content/uploads/2024/03/KDIGO-2024-CKD-Guideline.pdf#page=93","KDIGO · Abschnitt 3.3.1")}</p>
 <small>Energieformel und Aktivitätsfaktoren geprüft am 23.12.2026 · ${link(external.energyPal[1],'DGE · Fragen 6 bis 9')}</small>
</details>
<p class="fine">Für gesunde Erwachsene mit Normalgewicht empfiehlt die Deutsche Gesellschaft für Ernährung (DGE) von 19 bis 64 Jahren täglich 0,8 g je kg Körpergewicht. Ab 65 Jahren gilt ein Schätzwert von 1,0 g je kg. Die Empfehlung für 19- bis 64-Jährige enthält bereits einen Zuschlag für individuelle Unterschiede. Sie ist weder Mindestmenge noch Obergrenze. Foodie zeigt bei einem BMI unter 18,5 oder über 60 und ab 65 Jahren auch bei einem BMI unter 20 vorsichtshalber keinen Wert an. Diese Grenzen sind eine Entscheidung für diesen Rechner. ${link(external.protein[1],'DGE · Referenzwerte')} · ${link(external.position[1],'Einordnung der US-Ziele')}</p>`+moreProtein(),Object.values(proteinRefs).join(' '),['tage','Eiweiß an einem ganzen Tag ansehen'],(validate=false)=>{
 if(validate!==true){
  const kcal=ix('proteinEnergyRange'),grams=kcal*.15/4;
  $('prEnergy').textContent=F(kcal,0)+' kcal';
  $('prExample').innerHTML=`<b>15 % von ${F(kcal,0)} kcal ergeben ${fmt(grams)} g Eiweiß.</b> Bei einem festen Beispielgewicht von 70 kg sind das rund ${F(grams/70,2)} g/kg.`;
 }
 const target=$('fxProtein');
 const jump=$('prJump');
 const preference=$('fxProteinBasis');
 const example=()=>profileInputs.every(field=>field.type==='checkbox'?!field.checked:
  field.tagName==='SELECT'?field.selectedIndex===0:field.valueAsNumber===Number(field.defaultValue));

 const msg=t=>{
  if(validate===true)return false;
  window.foodieDay.set(null);
  profileMemory.update();
  target.innerHTML=`<div class="fxNotice"><b>Individuell einordnen</b><p>${t}</p><small>In Rezepten und im Tagesplan bleiben die persönlichen Tagesanteile deshalb offen.</small></div>`;
 };
 const [a,cm,w]=['fxAge','fxHeight','fxMass'].map(id=>$(id).validity.valid?$(id).valueAsNumber:NaN);
 const h=cm/100,bmi=Materia.bodyMassIndex(w,cm),adj=25*h*h+.25*(w-25*h*h);
 const special=$('prSpecialGoal');
 if(validate!==true){
  const protectedProfile=$('fxRisk').checked||$('fxDiabetes').checked;
  special.hidden=!(bmi>=25)||protectedProfile;
  $('fxSkipModel').closest('label').hidden=!(bmi>=30)||$('fxGoal').value!=='0'||protectedProfile;
  if(Number.isFinite(bmi)&&bmi<25)$('fxGoal').value='0';
  $('fxTraining').closest('label').hidden=protectedProfile||$('fxGoal').value!=='0';
  jump.textContent='Hinweis zu deinen Angaben ↓';
  $('dayReset').hidden=example()&&preference.value==='dge';
 }
 if($('fxRisk').checked)return msg('In besonderen Lebensphasen und bei Erkrankungen gelten teils andere Empfehlungen, insbesondere bei fortgeschrittener Nierenschwäche. Besprich deinen Energie- und Eiweißbedarf mit deinem Behandlungsteam.');
 if(![a,cm,w].every(Number.isFinite))return msg('Prüfe Alter, Größe und Gewicht. Dieses Beispiel ist für Erwachsene ab 19 Jahren gedacht.');
 const [sex,activity,goal]=['fxSex','fxActivity','fxGoal'].map(id=>$(id).value.trim()?ix(id):NaN);
 const sport=Number($('fxTraining').checked);
 if(![0,1].includes(sex)||!prActivities[activity]||![0,1,3].includes(goal))return msg('Prüfe die Auswahl für Geschlecht, Bewegung und Eiweiß.');
 const pause=Materia.weightHold({kg:w,cm,age:a});
 if(pause)return msg(pause);
 const energy=dailyEnergy({age:a,cm,kg:w,sex,activity,training:sport});
 if(!energy)return msg('Für diese Angaben konnte der Energiebedarf nicht berechnet werden. Prüfe bitte die Auswahl.');
 if($('fxDiabetes').checked){
  if(validate===true)return false;
  window.foodieDay.set(null);
  profileMemory.update();
  target.innerHTML=`<div class="fxNotice"><b>Typ-2-Diabetes</b><p>Geschätzter Verbrauch inklusive Sport · ca. ${F(energy.kcal,0)} kcal pro Tag. Das ist kein Ernährungsziel.</p><p>Welche Eiweißmenge passt, hängt unter anderem von deiner Nierenfunktion ab. Besprich das mit deinem Behandlungsteam. Die persönlichen Tagesanteile bleiben offen.</p><a href="#einstieg/kapitel/gesundheit/diabetes">Typ-2-Diabetes und Ernährung →</a></div>`;
  return;
 }
 let ref=w,lo,hi,how='',coef;
 if(goal===3){
 if(bmi<25)return msg('Diese Rechenhilfe ist für Erwachsene mit Übergewicht oder Adipositas unter ärztlich begleiteter Adipositastherapie ausgelegt.');
 ref=adj;lo=Math.max(60,ref);hi=Math.max(60,1.5*ref);coef='1,0–1,5';
 how=`ESPEN · Gewicht bei BMI 25 (${F(25*h*h,1)} kg) plus ein Viertel des Mehrgewichts. Das ist eine Rechengröße, kein Zielgewicht. Die errechneten Grenzen werden auf mindestens 60 g angehoben. ${link(external.espen[1],'ESPEN · Tabelle und Fußnote')}`;
 }else if(goal===1){
 if(bmi<25||a>=65)return msg('Eine beabsichtigte Abnahme bei Normalgewicht oder ab 65 Jahren zuerst individuell einordnen. Kraft, Funktion und ausreichende Versorgung sind besonders wichtig.');
 if(bmi>=30)return msg('Bei Adipositas kann das aktuelle Gewicht den Bedarf überschätzen. Lege mit einer Fachkraft fest, welches Bezugsgewicht und welche Spanne zu dir passen.');
 ref=w;coef='1,2–1,6';lo=1.2*ref;hi=1.6*ref;how='Beispiel für die aktive Abnahme mit dem aktuellen Gewicht. US-Fachgesellschaften diskutieren diesen Bereich. Eine allgemeingültige Bezugsgröße ist nicht gesichert. Dies ist kein individuelles Mindestziel. '+link(external.glp[1],'Fachgesellschaften · Eiweiß beim Abnehmen');
  }else if(bmi>=25){
  // Frühere gültige BMI-22-Beispiele als Eingaben öffnen, ohne das frühere Tagesziel zu setzen.
  if(validate===true)return bmi<30&&!sport&&preference.value==='dge';
  const model=Materia.adjustedProteinWeight({age:a,kg:w,cm,sex:1-sex,activity,skipModel:$('fxSkipModel').checked});
  const consumption='Geschätzter Energieverbrauch einschließlich Sport · ca. '+F(energy.kcal,0)+' kcal pro Tag. ';
  if(!model)return msg(consumption+(bmi<30?'Bei einem BMI von 25 bis unter 30 lege ich kein pauschales Bezugsgewicht für Eiweiß fest. Die DGE bezieht ihre Empfehlung auf Normalgewicht.':'Bei hohem Muskelanteil, Medikamenten zur Gewichtsabnahme oder außerhalb des Modellbereichs bleibt das Eiweißbeispiel offen.')+' Bitte kläre individuell, welches Gewicht als Grundlage passt.');
  const amounts=Materia.protein(model.adjusted,a);
  return msg(consumption+'<br><b>Atlas-Modell ab BMI 30 · Rechenbeispiel</b><br>Zum Robinson-Gewicht von etwa '+F(model.base,1)+' kg kommen 40 % des Mehrgewichts. Mit rund '+F(model.adjusted,1)+' kg ergeben sich pro Tag etwa '+F(amounts.dge,0)+' g Eiweiß (DGE/ÖGE-Faktor '+F(a>=65?1:.8,1)+' g/kg) und '+F(amounts.efsa,0)+' g (EFSA-Faktor 0,83 g/kg). Die Kombination ist eine Modellannahme. Plane die Menge individuell. '+link('https://naehrstoffatlas.engert.me/#protein-bezugsgewicht','Rechenweg und Quellen im Nährstoffatlas'));
 }else if(sport===1&&a>=65){
 how='Ab 65 Jahren zeige ich den allgemeinen Schätzwert. Die DGE nennt für Sport je nach Belastung und Ziel 1,2–2,0 g/kg. Für ältere Sporttreibende nennt sie keine eigene Spanne. '+link(external.sport[1],'DGE · Protein im Sport');
 }else if(sport===1){
 if(bmi>=25)return msg('Bei höherem BMI oder im höheren Alter spielen Muskelmasse, Trainingsumfang und Versorgung eine besondere Rolle. Lass das Bezugsgewicht und den Bereich individuell festlegen.');
 lo=w*1.2;hi=w*2;coef='1,2–2,0';how='DGE · Sport über fünf Stunden pro Woche. Die Spanne hängt vom Training ab. '+link(external.sport[1],'DGE · Protein im Sport');
 } else how=a>=65?'Ab 65 Jahren nennt die DGE einen Schätzwert. Auch Kraft, Appetit und eine ausreichende Energiezufuhr zählen.':'Die DGE-Empfehlung enthält bereits einen Zuschlag für individuelle Unterschiede. Dein genauer Bedarf kann davon abweichen.';
 if(lo===undefined){
  lo=hi=Materia.protein(ref,a).dge;
  coef=F(Materia.protein(1,a).dge,1);
 }
 let basis=goal===3?'ESPEN':goal===1?'Beispiel':sport===1&&a<65?'DGE · Sport':a>=65?'DGE · Schätzwert':'DGE';
 // Die Wahl gilt nur im regulären Vergleich. Gespeicherte Kombinationen
 // vor dem Anwenden prüfen, ohne das laufende Profil zu verändern.
 const eligible=basis==='DGE'&&bmi<25;
 if(validate===true)return preference.value==='dge'||(eligible&&preference.value==='author');
 if(!eligible||preference.value!=='author')preference.value='dge';
 const choice=eligible?preference.value:null;
 const dge=eligible?Math.round(lo):null,author=eligible?Math.round(1.2*w):null;
 if(choice==='author'){
  basis='Autor · 1,2 g/kg';
  lo=hi=author;
  how='Du planst mit meinem persönlichen Richtwert. Die DGE empfiehlt in diesem Beispiel '+dge+' g täglich. Ein höherer Wert bietet nicht allen einen Vorteil.';
 }
 const caption=choice==='author'?`${basis} × ${fmt(ref)} kg`:`${basis==='DGE'?'DGE-Empfehlung':basis} · ${coef} g/kg × ${fmt(ref)} kg`;
 const insight=how+(goal===3||goal===1?' Sportbereiche werden nicht dazuaddiert.':'');
 // Dieselben gerundeten Tageswerte, die auf dem Rechner stehen. Bereiche bleiben Bereiche.
 window.foodieDay.set({example:example(),choice,dge,author,kcal:energy.kcal,lo:Math.round(lo),hi:Math.round(hi),basis,scope:energy.scope,foodie:!!energy.foodie});
 profileMemory.update();
 jump.textContent=(example()?'Beispiel':'Pro Tag')+' · '+F(energy.kcal,0)+' kcal · '+F(lo,0)+(hi>lo?'–'+F(hi,0):'')+' g Eiweiß ↓';
 target.innerHTML=proteinBoard({w,age:a,sport,lo,hi,caption,insight,normal:bmi<25,energy});
});
const profileInputs=[...$('bedarf').querySelectorAll('.proteinCalc input:not([type="file"]):not([type="hidden"]),.proteinCalc select')];
const profileMemory=initProfileMemory(renderers.bedarf);
$('prJump').onclick=()=>{
 const answer=$('fxProtein').querySelector('.prPair,.fxNotice');
 if(answer){
  answer.tabIndex=-1;
  answer.focus({preventScroll:true});
  if(window.foodReveal)window.foodReveal(answer);
  else answer.scrollIntoView({block:'start'});
 }
};
function resetProfile(){
 $('fxProteinBasis').value='dge';
 for(const field of profileInputs){
  if(field.type==='checkbox')field.checked=false;
  else if(field.tagName==='SELECT')field.selectedIndex=0;
  else field.value=field.defaultValue;
 }
 renderers.bedarf();
}
$('dayReset').onclick=()=>{
 profileMemory.edited();
 resetProfile();
 $('fxAge').focus();
};
// Auch beim Einstieg direkt ins Rezept die gespeicherten Angaben mit den
// heutigen Regeln prüfen. Bei unzulässigen Kombinationen das Beispiel laden.
if(profileMemory.hasProfile()&&!renderers.bedarf(true)){
 profileMemory.damaged();
 resetProfile();
}else renderers.bedarf();
// Der Vergleich bleibt für frei gewählte Beispielmengen nutzbar.
// Weder das Tagesergebnis noch die Eingaben gehören in den Link.
$('fxProtein').addEventListener('click',event=>{
 const choice=event.target.closest('[data-protein-basis]');
 if(choice){
  const value=choice.dataset.proteinBasis,field=$('fxProteinBasis');
  if(value===field.value||!['dge','author'].includes(value))return;
  field.value=value;
  field.dispatchEvent(new Event('input',{bubbles:true}));
  $('fxProtein').querySelector(`[data-protein-basis="${value}"]`)?.focus({preventScroll:true});
  return;
 }
 const button=event.target.closest('[data-meal-protein]');
 if(!button)return;
 $('domain').value='auto';
 $('target').max=140;
 $('target').value=button.dataset.mealProtein;
 compare();
 visit('#vergleich');
});
pageFx('muskeln','Wie bleibe ich beim Abnehmen kräftig?','Beim Abnehmen kann der Körper neben Fett auch Muskelmasse verlieren. Wie du deine Muskeln beanspruchst und wie viel Eiweiß du aufnimmst, spielt dabei eine Rolle.',sectionGrid([
 ['Was kann ich heute tun?','Plane zu einer Mahlzeit eine Eiweißquelle ein, etwa Bohnen, Tofu, Joghurt oder Fisch. Überlege, wann ein Krafttraining in deine Woche passt. Fällt dir das Aufstehen vom Stuhl mit der Zeit leichter?'],
 ['Was bringt Krafttraining?','In einer <a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12406911/">Übersicht randomisierter Studien</a> verloren Erwachsene mit Übergewicht oder Adipositas mit Krafttraining im Mittel weniger fettfreie Masse als mit einer Diät allein. Dazu zählen auch Muskeln. In Studien ab sechs Monaten war der Unterschied unsicher. Auf der Waage zeigte sich insgesamt kein klarer zusätzlicher Effekt.'],
 ['Was bringt mehr Eiweiß?','Eine <a href="https://pubmed.ncbi.nlm.nih.gov/43119536/">Übersicht über 33 Studien</a> mit 2.135 Menschen mit Übergewicht oder Adipositas verglich Diäten mit höherer und üblicher Eiweißzufuhr. Mit mehr Eiweiß blieben im Mittel 0,26 kg mehr fettfreie Masse erhalten (95-%-Konfidenzintervall 0,04 bis 0,48 kg). Dazu zählen auch Wasser und Organe. Wie viel Muskelkraft die einzelne Person behält, lässt sich daraus nicht ableiten.'],
 ['Wie viel brauche ich?','Beispiele für gesunde Erwachsene findest du im <a href="#bedarf">Eiweißrechner</a>. Bei Nierenerkrankungen oder einer medizinischen Ernährungstherapie kläre dein Ziel im Behandlungsteam.'],
 ['Wenig Appetit unter einem GLP-1-Medikament?','Kleinere Mahlzeiten können angenehmer sein. Probiere etwa Joghurt oder eine Sojaalternative mit Haferflocken und Obst. Achte auf Flüssigkeit, Ballaststoffe und die Nährstoffvielfalt. Bei Übelkeit langsam essen und Verträglichkeit beachten.'],
 ['Wann Hilfe holen?','Anhaltendes Erbrechen, unzureichendes Trinken, Schwindel oder zunehmende Schwäche zeitnah ärztlich abklären. Bei schwerer Austrocknung oder starken anhaltenden Bauchschmerzen sofort medizinische Hilfe holen. Medikamente mit dem Behandlungsteam abstimmen.']
])+`<p class="fxNotice">Für alle Menschen unter GLP-1-Therapie lässt sich kein einheitliches Eiweißziel pro Kilogramm ableiten. Bei Adipositas ist auch wichtig, welches Gewicht für die Rechnung verwendet wird.</p>`,'exercise study glp espen emaGlp kidney',['beratung/kraft','Küchenfragen zum Muskelerhalt']);
pageFx('halten','Wie halte ich mein Gewicht?','Nach einer Gewichtsabnahme braucht der Körper oft weniger Energie. Gleichzeitig kann der Hunger zunehmen. Welche Gewohnheit würde dir auch in einer stressigen Woche helfen?',sectionGrid([
 ['Wenn der Hunger zurückkommt','Dass dir das Halten schwerfällt, sagt wenig über deine Willenskraft aus. Beobachte, nach welchen Mahlzeiten du dich angenehm satt fühlst.'],
 ['Pausen vorbereiten','Lege für zwei Arbeitstage eine sättigende Pausenmahlzeit fest. Plane auch eine Alternative, wenn der Termin länger dauert.'],
 ['Die Umgebung mitgestalten','Stell Wasser griffbereit hin und richte einen Snack auf einem Teller an. Iss in Ruhe und prüfe vor dem Nachnehmen, ob du noch Hunger hast.'],
 ['Schlaf und Stress','Beobachte eine Woche lang, wann Müdigkeit oder Anspannung deine Ernährung beeinflussen. Eine frühere Pause oder ein vorbereitetes Abendessen kann helfen.'],
 ['Was bleibt machbar?','Beurteile über mehrere Wochen auch Kraft, Wohlbefinden und Essverhalten. Eine einzelne Gewichtsschwankung ist wenig aussagekräftig.'],
 ['Unterstützung nutzen','Bei anhaltendem Hunger, Essanfällen oder Sorgen um das Gewicht früh Unterstützung suchen. Behandlung und Medikamente gemeinsam mit dem Behandlungsteam planen.']
]),'obesity maintenance hall',['alltag','Eine Alternative für stressige Tage finden']);
// Die Wochenbilanz und das dynamische Beispiel bleiben getrennt. Nur auf Wunsch wird ein Wert übertragen.
let weekAverage=null;
const drawModel=()=>{
 const panel=$('weightEstimate'),control=$('modelInput'),daily=control.valueAsNumber;
 if(!Number.isFinite(daily)||daily<0||daily>500){
  panel.innerHTML='<p>Bitte wähle für dieses Beispiel einen Wert zwischen 0 und 500 kcal pro Tag. Größere Änderungen bildet Foodie hier nicht ab.</p>';return;
 }
 if(!daily){panel.textContent='Bei unveränderter Energiezufuhr ergibt sich im Modell keine zusätzliche Gewichtsänderung.';return}
 // Fester Maßstab beim Ändern der Eingabe. Das größte Beispiel ergibt nach drei Jahren rund 19,9 kg.
 const kg=daily*4.184/100,scaleKg=20;
 const label=v=>v<.05?'unter 0,1':F(v,1);
 panel.innerHTML=`<h2>Modell für Erwachsene mit Übergewicht</h2><p>Angenommen, das Gewicht war zuvor stabil und die Energiezufuhr bleibt dauerhaft um ${F(daily,2)} kcal pro Tag niedriger.</p>`+
 [[1,.5],[3,.95]].map(([yrs,x])=>`<div class="fxBar">Nach ${yrs===1?'einem Jahr':'drei Jahren'} <b>ca. ${label(kg*x)} kg weniger</b><span aria-hidden="true"><i style="width:${100*kg*x/scaleKg}%"></i></span></div>`).join('')+
 `<p>Die Skala reicht von 0 bis ${scaleKg} kg. Beide Balken zeigen die Änderung gegenüber dem Ausgangsgewicht. Addiere sie nicht. Nach einem Jahr ist im Modell etwa die Hälfte der langfristigen Änderung erreicht, nach drei Jahren rund 95 %. Das ist keine persönliche Prognose.</p>`;
};
$('modelInput').oninput=drawModel;
$('useWeek').onclick=()=>{
 $('modelInput').value=weekAverage==null?'':String(Math.round(weekAverage*100)/100);
 drawModel();
 if(weekAverage==null||weekAverage<0)$('weightEstimate').textContent='Prüfe die Wochenbilanz. Das Beispiel braucht eine gleichbleibende oder geringere Energiezufuhr.';
};
drawModel();
window.foodBalance=daily=>{
 weekAverage=daily;
 const b=$('useWeek');
 b.textContent=daily==null?'Wochenbilanz prüfen':daily<0?'Wochenbilanz ergibt mehr Energie':'Aus der Wochenbilanz übernehmen · '+F(daily,1)+' kcal/Tag';
 b.disabled=daily==null||daily<0||daily>500;
 if(daily>500)b.textContent='Wochenbilanz über 500 kcal/Tag · außerhalb des Modells';
};
$('abnehmen').querySelector('.wdGoal').insertAdjacentHTML('afterend',`<div class="fxQuick">${fxLink('muskeln','Kraft und Muskeln')}${fxLink('bedarf','Eiweißbedarf')}${fxLink('halten','Gewicht halten')}</div>`);
$('dayTarget').insertAdjacentHTML('afterbegin',fxLink('bedarf','Eiweißbedarf einordnen'));


const foodDays=[
 ['Mischkost',[[37914,65],[38263,200],[38147,150],[38435,20]],[[38110,120],[38903,60],[38277,30],[38203,150]],[[37922,90],[41981,110],[46102,180],[38211,100],[38746,10]],[[38683,150],[38563,25]]],
 ['Kleine Änderungen',[[37914,65],[38263,200],[38147,150],[38435,20]],[[38110,120],[43318,55],[38277,30],[38203,150]],[[37922,90],[41981,55],[38236,22.5],[46102,180],[38211,100],[38746,10]],[[38683,150],[38563,25]]],
 ['Flexitarisch',[[37914,70],[38969,200],[38147,150],[38435,20]],[[38110,120],[43318,70],[38203,150],[37929,100]],[[38587,300],[38440,120],[38192,200],[38746,10]],[[38285,150],[38563,25]]],
 ['Vegetarisch',[[37914,70],[38683,200],[38147,150],[38435,20]],[[38110,120],[43318,70],[38203,150],[37929,100]],[[37922,90],[38575,45],[38277,25],[46102,180],[38211,100],[38746,10]],[[38263,200],[38563,25]]],
 ['Vegan',[[37914,70],[38969,200],[38147,150],[38435,20]],[[38110,120],[43318,70],[38203,150],[37929,100]],[[37919,90],[37935,160],[38192,200],[38559,20],[38746,10]],[[38240,200],[38563,25]]],
 ['Training',[[37914,85],[38683,250],[38147,150],[38435,20]],[[38110,140],[43318,70],[38203,150],[37929,100]],[[37919,100],[37935,200],[38192,200],[38559,25],[38746,10]],[[38285,200],[38563,25],[38147,150]]],
 ['Weniger Energie',[[37914,50],[38683,180],[38147,150]],[[38110,90],[43318,60],[38203,200],[37929,150]],[[38587,270],[37935,150],[38192,240],[38746,10]],[[38285,150],[38435,20]]],
 ['Preisbewusst',[[37914,70],[38581,200],[38147,150],[38559,20]],[[37919,80],[38575,65],[38211,100],[46102,140],[38746,10]],[[38587,300],[38557,150],[38285,150],[38746,10]],[[38110,80],[38559,20]]]
];
const dayLabels=['Frühstück','Mittagessen','Abendessen','Zwischendurch'];
const dayDesc=([name,...plates])=>`<h2>${name}</h2>`+plates.map((l,i)=>`<p><b>${dayLabels[i]}</b><br>${foodLine(l)}</p>`).join('');
pageFx('tage','Wie sieht ein ganzer Tag aus?','Vergleiche Energie, Nährstoffe und Kosten für je vier Mahlzeiten. Dein eigener Tagesplan bleibt unverändert.',`<div class="fxFields">${['Beispiel A','Beispiel B'].map((l,i)=>optsFx('fxDay'+i,l,foodDays.map(x=>x[0]),i)).join('')}</div>${outFx('fxDays')}<p class="fine">Wasser als Getränk. Getreide, Kartoffeln und frisches Gemüse vor dem Garen gewogen. Jeweils die aufgeführten Zutaten ohne weiteres Salz und Gewürze. Die Beispieltage liefern unterschiedlich viel Energie und sind nicht auf deinen Bedarf abgestimmt. Bei veganer Ernährung Vitamin B₁₂ supplementieren. Ein einzelner Tag zeigt keine langfristige Versorgung.</p>`,'mri dge vegan',['ersatz','Nährstoffunterschiede einordnen'],()=>{
 const days=['fxDay0','fxDay1'].map(id=>foodDays[ix(id)]),keys=['e','p','b','f','s','ca','iod','b12','cost'];
 const sums=days.map(d=>Object.fromEntries(keys.map(k=>[k,totalFx(d.slice(1).flat(),k)])));
 $('fxDays').innerHTML=fxCompare(...sums,keys,'dayValues','Je Tag',['e','p','cost'])+`<div class="fxGrid">${days.map(d=>`<div class="fxCard">${dayDesc(d)}</div>`).join('')}</div>`+
 days.map(d=>{
  const items=d.slice(1).flat().filter(([,m])=>m>0);
  const missing=items.filter(([id])=>keys.some(k=>k!=='cost'&&find(id)[k]==null));
  if(!missing.length)return '';
  const limited=items.some(([id])=>find(id).flags?.s==='unquantified-sodium');
  const salt=items.filter(([id])=>find(id).s!=null);
  const note=limited?' Bei Natrium unter der Messgrenze bleibt der Salzbeitrag offen.'+(salt.length?' Teilsumme der bekannten Salzwerte · '+F(totalFx(salt,'s'),2)+' g.':''):'';
  return `<p class="fine">${d[0]} · Lücken bei ${[...new Set(missing.map(([id])=>find(id).n))].join(', ')}.${note} Die Tabelle vergleicht nur vollständige Summen.</p>`;
 }).join('');
});
const weekSets=[
 [['Haferbrei mit Apfel',[[37914,70],[38581,200],[38147,150],[38559,20]]],['Linsenreis',[[37919,90],[38575,70],[38211,120],[46102,150],[38746,10]]],['Pellkartoffeln und Erbsen',[[38587,320],[38557,120],[38285,135],[38746,10]]],['Brot mit Erdnussmus',[[38110,70],[38559,15]]]],
 [['Müsli',[[37914,70],[38969,200],[38147,150],[38435,25]]],['Vollkornnudeln mit Linsen',[[37922,90],[38575,60],[46102,150],[38211,100],[38746,10]]],['Tofu und Brokkoli',[[37919,80],[37935,130],[38192,200],[38746,10]]],['Rohkost und Erdnussmus',[[38211,100],[38559,30]]]],
 [['Apfelquark',[[37914,60],[38285,200],[38147,150],[38435,25]]],['Gemüsepfanne',[[37919,80],[38557,120],[37935,125],[38211,100],[38746,10]]],['Kartoffel-Linsen-Teller',[[38587,280],[46106,135],[37929,130],[38205,130],[38746,10]]],['Brot und Nüsse',[[38110,70],[38563,25]]]]
];
pageFx('budget','Was zahle ich wirklich an der Kasse?','An der Kasse zahlst du ganze Packungen. Was kostet dein Wochenplan und was bleibt übrig?',`<div id="fxCash" role="status"></div><div class="fxFields">${optsFx('fxBasket','Warenkorb',['Einfach','Mehr Auswahl','Abwechslungsreich'],1)}${inputFx('fxLimit','Budget für alle in €',50,1,1000,.01)}${inputFx('fxPersons','Personen',1,1,10)}</div>${outFx('fxBill')}<p class="fine">Sieben Tage mit je vier Mahlzeiten, ohne Vorräte. Das ist ein Kostenbeispiel. Die Pläne sind nicht auf deinen Nährstoffbedarf abgestimmt. Verglichen werden Lebensmittel für zu Hause, ohne Gewürze, Getränke, Anfahrt und Energie. Gewichte beziehen sich auf die Rechengröße, z. B. Abtropfgewicht. Geschätzte Preise verschiedener Geschäfte in Deutschland, Dezember 2026. Eigene Grundpreise gelten auch für die modellierte Packung.</p>`,'project',['preise','Eigene Preise eintragen'],()=>{
 if(['fxLimit','fxPersons'].some(k=>!$(k).value||!$(k).validity.valid)){$('fxCash').textContent='';$('fxBill').textContent='Bitte Budget und Personenzahl prüfen.';return}
 const sequences=[[0,0,0,0,0,0,0],[0,1,0,1,0,1,0],[0,1,2,0,1,2,1]],seq=sequences[ix('fxBasket')], quantities=new Map();
 for(const n of seq)for(const [,l] of weekSets[n])for(const [id,m] of l)quantities.set(id,(quantities.get(id)||0)+m*ix('fxPersons'));
 let cash=0,used=0;
 const rows=[...quantities].map(([id,m])=>{
 const p=priceBook[id],line=packageLine(id,m),{packs}=line;
 cash+=line.cash;used+=line.used;
 return [`${fxLink('preise/'+id,find(id).n)}<small>${p.product} · ${personal(id)?'Eigener Preis':vendor(id)}</small>`,`${packs} × ${p.grams} g`,m+' g',line.rest+' g',money(line.cash)]});
 const gap=(Math.round(ix('fxLimit')*100)-Math.round(cash*100))/100;
 $('fxCash').innerHTML=`<div class="fxHighlight"><span>${$('fxBasket').selectedOptions[0].textContent} · An der Kasse für ${ix('fxPersons')} ${ix('fxPersons')===1?'Person':'Personen'} · 7 Tage</span><strong>${money(cash)}</strong>${Math.abs(gap)<.005?'Genau im Budget':money(Math.abs(gap))+(gap<0?' über':' unter')+' deinem Budget'}</div>`;
 $('fxBill').innerHTML=`<p>Im Wochenplan verwendest du Zutaten für <b>${money(used)}</b>. Der Rest ist etwa <b>${money(cash-used)}</b> wert.</p><h2>Was steckt im Warenkorb?</h2>`+
 grid([...new Set(seq)].map(n=>[seq.map((v,i)=>v===n?['Mo','Di','Mi','Do','Fr','Sa','So'][i]:'').filter(Boolean).join(' · '),weekSets[n].map(([t,l])=>`<b>${t}</b><br>${foodLine(l)}`).join('<br>')]))+
 `<p>Je Person und Tag. Der einfache Warenkorb wiederholt denselben Beispieltag zur Kostenrechnung. Wechsle Gemüse, Eiweißquellen und Beilagen für mehr Vielfalt.</p>`+matrix(['Produkt','Einkauf','Verbrauch','Rest','Kasse'],rows)+`<p class="fxNotice">Tomatenreste passen in die nächste Sauce, Gemüse in eine Suppe. Teile Brot zum Einfrieren auf. Kühle geöffnete Produkte nach Packungshinweis. Haltbare Vorräte reduzieren den nächsten Einkauf.</p>`;
});
const heartRows=[['Mediterran',87,502],['Fettarm',111,500]];
const heartBars=heartRows.map(([name,count,total])=>{
 const pct=100*count/total;
 return `<div class="outcome"><span>${name}</span><b>${count} von ${total} · ${F(pct)} %</b><div aria-hidden="true"><i style="width:${pct}%"></i></div></div>`;
}).join('');
pageFx('wirkung','Was bringt eine mediterrane Ernährung bei KHK?','Zur mediterranen Ernährung gehören viel Gemüse, Hülsenfrüchte, Vollkorn und Olivenöl. In einer Studie zur koronaren Herzkrankheit (KHK) erlitten damit weniger Betroffene ein schweres Herz-Kreislauf-Ereignis als mit fettarmer Ernährung.',`
<figure id="heartStudy"><h2>Wie viele Menschen waren in sieben Jahren betroffen?</h2>${heartBars}
<figcaption>Jeder Balken steht für eine Gruppe. Der farbige Teil zeigt den Anteil der Menschen mit mindestens einem Ereignis.</figcaption></figure>
<p>In der mediterranen Gruppe waren rund fünf Menschen weniger je 100 betroffen. Gezählt wurden beispielsweise Herzinfarkte und Schlaganfälle durch einen Gefäßverschluss.</p>
<details open><summary>Was wurde untersucht und wie sicher ist das Ergebnis?</summary>
<p>Der Zufall entschied, welche Ernährung die 1.002 Teilnehmenden empfohlen bekamen. Beide Gruppen erhielten Ernährungsberatung. Zum Studienergebnis zählten Herzinfarkt, ischämischer Schlaganfall, eine periphere arterielle Verschlusskrankheit, ein Eingriff zur Wiederherstellung der Durchblutung oder Tod durch eine Herz-Kreislauf-Erkrankung.</p>
<p>Die beobachteten Anteile unterscheiden sich um 4,9 Prozentpunkte. Bezogen auf die fettarme Gruppe sind das rund 22 % weniger. Beide Zahlen beschreiben denselben Unterschied. Die Studie verglich außerdem, wie häufig ein erstes Ereignis im Zeitverlauf bei den bis dahin nicht Betroffenen eintrat. Je nach statistischer Anpassung lag dieses Verhältnis (Hazard Ratio) zwischen 0,719 (95-%-Konfidenzintervall 0,541 bis 0,957) und 0,753 (0,568 bis 0,998).</p>
<p>Die <a href="${external.cordio[1]}">CORDIOPREV-Studie</a> stammt aus einem Zentrum in Spanien. Rund 83 % waren Männer. Sie verglich ganze Ernährungsweisen bei bestehender KHK. Der Vorteil lässt sich weder einer Zutat zuordnen noch als persönliches Risiko vorhersagen. Zu den Geldgebern gehörten öffentliche Stellen und Stiftungen aus dem Olivenölbereich.</p></details>
<p>Eine Idee für die Küche ist ein Bohnensalat mit Gemüse und Olivenöl. Die Ernährung ergänzt die ärztliche Behandlung.</p>
<p>${fxLink('wirkung/blutdruck','Wie wirkt weniger Salz auf den Blutdruck?')}</p>
<section id="saltStudyPanel"><h2>Was bringt weniger Salz für den Blutdruck?</h2>
<p class="oneLine">Weniger Salz kann den Blutdruck senken. Wie groß der Unterschied ausfällt, hängt auch vom Ausgangsblutdruck ab. Die Grafik vergleicht eine salzärmere Ernährung mit der üblichen Salzmenge.</p>
<figure class="pressure"><h3>Unterschied beim oberen Blutdruckwert</h3>
<strong>−4,2 mmHg im Mittel</strong>
<div class="ci" aria-hidden="true"><i></i></div><div class="ticks" aria-hidden="true"><span>−6</span><span>−4</span><span>−2</span><span>0</span></div>
<figcaption>Die Linie zeigt das 95-%-Konfidenzintervall von −5,2 bis −3,2 mmHg. Es beschreibt die Unsicherheit des Mittelwerts. Bei einzelnen Menschen kann die Wirkung anders ausfallen.</figcaption></figure>
<p>Die 34 randomisierten Studien mit 3.230 Teilnehmenden dauerten mindestens vier Wochen. Der Unterschied zwischen den Gruppen entsprach im Mittel etwa 4,4 g Salz pro Tag, geschätzt aus der Natriumausscheidung im Urin. Diese Menge ist kein Tagesziel.</p>
<details open><summary>Welche Rolle spielt der Ausgangsblutdruck?</summary>
<p>In der <a href="${external.salt[1]}">Cochrane-Übersicht</a> lag der obere Wert mit weniger Salz im Mittel um folgende Beträge niedriger als mit der üblichen Menge.</p>
<ul><li>Bei Bluthochdruck um 5,4 mmHg (95-%-Konfidenzintervall 4,2 bis 6,6)</li><li>Bei normalem Blutdruck um 2,4 mmHg (1,3 bis 3,6)</li></ul>
<p>Das sind Mittelwerte aus verschiedenen Studiengruppen. Die tatsächliche Salzreduktion war nicht überall gleich. Untersucht wurde hier der Blutdruck. Wie viele Herzinfarkte vermieden wurden, lässt sich daraus nicht ablesen.</p></details>
<p>Vergleiche beim Einkauf zwei Brote oder Aufstriche je 100 g und rechne auf deine Portion um. Wie sich 0,3 g weniger Salz auf einem Brot auf deinen Blutdruck auswirken, lässt sich daraus nicht berechnen.</p>
<p>${fxLink('wirkung','Zur Studie über mediterrane Ernährung bei KHK')}</p></section>`,'cordio fatQuality salt salts dge',['visualisierungen/salz','Salz in der Mahlzeit entdecken']);
// Jede kurze Antwort hat ihren Beleg direkt bei der Aussage.
const evidenceGrid=cards=>sectionGrid(cards.map(([question,answer,keys])=>[question,
 answer+'<br><small>'+keys.split(' ').map(key=>link(external[key][1],external[key][0])).join(' · ')+'</small>']));
pageFx('fragen','Was ist dran?','Bei Ernährungstipps lohnt es sich, nach Menge, Zeitraum und Vergleich zu fragen. Hier findest du kurze Antworten zu Soja, Süßstoffen, Essenszeiten und mehr. Die Quellen stehen bei jeder Antwort.',evidenceGrid([
 ['Senkt Soja das Testosteron?','Eine Metaanalyse von 41 klinischen Studien fand bei Männern keinen statistisch belastbaren Einfluss von Soja oder Isoflavonen auf die untersuchten Testosteron- und Östrogenspiegel. Das lässt sich nicht auf jede Hormonfrage übertragen.','soya'],
 ['Ist Verarbeitung immer ungünstig?','In einer Klinik aßen 20 Erwachsene mit hochverarbeiteter Kost rund 500 kcal täglich mehr als mit unverarbeiteter Kost (je zwei Wochen). Eine zweite Studie verglich zwei Speisepläne nach britischen Ernährungsempfehlungen. Nach je acht Wochen sank das Gewicht mit beiden, mit weniger verarbeiteter Kost im Mittel stärker. Daraus lässt sich kein Urteil über einzelne Lebensmittel wie Dosenbohnen ableiten.','process menus'],
 ['Sind Süßstoffe eine Abnehmstrategie?','Beim Ersatz von Zucker lassen sich Kalorien sparen. Für langfristige Gewichtskontrolle rät die WHO bedingt von Süßstoffen als Strategie ab. Die Empfehlung nimmt Menschen mit bestehendem Diabetes aus. Wasser ist eine einfache erste Wahl.','sweet'],
 ['Muss ich Obst wegen Fruktose meiden?','Ganze Früchte gehören zu einer abwechslungsreichen Ernährung. Sie liefern Ballaststoffe und müssen gekaut werden. Zucker in Säften zählt bei der WHO zu den freien Zuckern, der in ganzen Früchten nicht. Bei Unverträglichkeit individuell anpassen.','dge sugar'],
 ['Muss ich abends aufhören zu essen?','Ein Essensfenster von 8 bis 16 Uhr brachte Erwachsenen mit Adipositas zusätzlich zum Kaloriendefizit nach zwölf Monaten keinen gesicherten Gewichtsvorteil. Auch eine Cochrane-Übersicht fand beim Abnehmen mit Intervallfasten gegenüber üblicher Ernährungsberatung wenig bis keinen Unterschied. Die Sicherheit dieser Schätzung ist gering.','time eatingWindow'],
 ['Brauche ich Eiweißpulver?','Wenn Lebensmittel den Bedarf bereits decken, ist ein Pulver dafür entbehrlich. Bei wenig Zeit kann es praktisch sein. Prüfe zunächst die ganze Tagesmenge. '+fxLink('bedarf','Eiweißbedarf einordnen'),'sport'],
 ['Ist glutenfrei für alle besser?','Bei Zöliakie ist eine strikt glutenfreie Ernährung notwendig. Ohne entsprechende Erkrankung liefert das Etikett „glutenfrei“ allein keinen Maßstab für die Ernährungsqualität.','gluten']
]),'soya process menus sweet dge sugar time eatingWindow sport gluten',['wirkung','Den Effekt einer Studie einordnen']);


pageFx('leben','Wenn sich der Bedarf verändert','Was dein Körper braucht, kann sich mit dem Alter, beim Sport oder durch eine Erkrankung ändern. Hier kannst du nachlesen, worauf es in deiner Situation ankommt und wann sich eine Beratung lohnt.',evidenceGrid([
 ['Im höheren Alter','Bei ungewolltem Gewichtsverlust, wenig Appetit oder nachlassender Kraft früh beraten lassen. Kleine energiereiche Mahlzeiten können dann hilfreicher sein als große Portionen mit wenig Energie. '+fxLink('bedarf','Referenzwerte'),'geriatrics'],
 ['Kraftsport','Belastung und Erholung zusammen planen. Eine Mahlzeit mit Kohlenhydraten und Eiweiß kann z. B. aus Reis, Tofu und Gemüse bestehen. '+fxLink('tage','Beispieltage'),'sport'],
 ['Schwangerschaft und Stillzeit','Schon bei Schwangerschaftsplanung Folsäure zusätzlich einnehmen. Wer erst kurz vor oder während der Schwangerschaft beginnt, sollte die passende Menge frühzeitig klären. Auch Jod, Eisen, die Omega-3-Fettsäure DHA und sichere Lebensmittel mit der betreuenden Praxis besprechen.','folic pregnancy'],
 ['Kinder','Biete regelmäßig verschiedene Lebensmittel an und achte auf Hunger und Sättigung. Bei Kleinkindern Konsistenz und Stückgröße anpassen. Erwachsenenrechner und Abnehmziele passen hier nicht.','child'],
 ['Vegan in besonderen Lebensphasen','Gesunde Erwachsene können sich mit guter Planung und einem Vitamin-B₁₂-Präparat ausgewogen vegan ernähren. Für Schwangerschaft, Stillzeit, Kindheit, Jugend und höheres Alter sind die Daten begrenzt. Die DGE spricht sich daher weder eindeutig für noch gegen vegane Ernährung aus. Eine Unterversorgung kann bleibende Schäden verursachen. Wichtig sind qualifizierte Ernährungsberatung, ein dauerhaftes B₁₂-Präparat und regelmäßige ärztliche Kontrollen.','veganPlan vegan'],
 ['Vegan im Kindes- und Jugendalter','Wie sich vegane Ernährung auf das Wachstum auswirkt, ist noch nicht sicher geklärt. Gib täglich ein altersgerechtes B₁₂-Präparat. Lass Wachstum und Nährstoffversorgung regelmäßig in der Kinderarztpraxis prüfen. Besonders bei raschem Wachstum oder möglicher Unterversorgung sind B₁₂-Bluttests sinnvoll.','espghan'],
 ['Diabetes','Die Menge verfügbarer Kohlenhydrate, Ballaststoffe und die ganze Mahlzeit betrachten. Bei Insulin oder Medikamenten mit Unterzuckerungsrisiko größere Ernährungsänderungen mit dem Behandlungsteam planen.','diabetes'],
 ['Chronische Nierenkrankheit','Eiweißziele hängen unter anderem vom Stadium, einer Dialyse und dem Ernährungszustand ab. Kalium und Phosphat nur nach individuellem Befund begrenzen.','kidney']
]),'protein geriatrics sport folic pregnancy child veganPlan vegan espghan diabetes kidney',['beratung','Küchenfragen zu Portionen und Zutaten']);
pageFx('onehealth','Was verbindet unseren Teller mit One Health?','„One Health“ beschreibt, wie eng die Gesundheit von Menschen, Tieren, Pflanzen und ihren Lebensräumen zusammenhängt. Schon bei einer Mahlzeit lohnt deshalb ein Blick auf die Herkunft der Zutaten.',`<div class="fxHighlight"><h2>Was lässt sich an einer Bolognese erkennen?</h2>Wenn du die Hälfte des Rinderhacks durch Sojagranulat ersetzt, kannst du die Nährwerte beider Varianten vergleichen. Wie die Tiere gelebt haben, bleibt offen. ${fxLink('einstieg/kapitel/alltag/bolognese/halb','Beispiel ansehen')}</div>`+grid([
 ['Menschen','Sojagranulat bringt Ballaststoffe ins Gericht. Wie sich ein Tausch langfristig auswirkt, hängt von der übrigen Ernährung ab. '+fxLink('klein','Mengen verändern')],
 ['Tiere','Platz, Beschäftigung, Gesundheit und Transport sind verschiedene Fragen. Ein Label kann Vorgaben zur Haltung belegen. Für Aussagen über Verletzungen oder Erkrankungen braucht es zusätzliche Beobachtungen. '+fxLink('gesellschaft','Tierwohl prüfen')],
 ['Ökosysteme','Futteranbau und Tierhaltung brauchen Fläche, Wasser und Energie. Trockenheit vor Ort beeinflusst, wie schwer der Wasserbedarf wiegt. '+fxLink('umwelt','Umweltwirkungen')],
 ['Gesellschaft','Bezahlbarkeit, verfügbare Zeit und Arbeitsbedingungen in der Lieferkette prägen unsere Wahl. Ein hoher Preis verrät wenig darüber, wie viel bei den Beschäftigten ankommt. '+fxLink('budget','Kassenbon ansehen')]
])+`<h2>Ein gemeinsames Risiko</h2><p>Werden Antibiotika zu häufig oder falsch eingesetzt, können sich resistente Bakterien leichter durchsetzen. Sie können sich zwischen Menschen, Tieren und Umwelt verbreiten. Infektionen vorbeugen, Tiere gesund halten und Antibiotika gezielt einsetzen gehören deshalb zusammen. Aus einer einzelnen Portion lässt sich keine persönliche Resistenzgefahr berechnen.</p>`,'health amr cows wbae ifeu mri',['gesellschaft','Eine Lieferkette ansehen']);
/* Küchenfragen */
pageFx('beratung','Küchenfragen','Kleinere Portionen, weniger Salz oder günstiger kochen? Probier die Beispiele direkt im Rezept aus.',kitchenAdvice(),'dge fatQuality diabetes hypo obesity exercise liver vegan salt',['kochbuch','Rezepte entdecken']);
const kitchenAdvicePage=setupKitchenAdvice();
pageFx('produktfragen','Produktfragen','Was steckt in Zero-Getränken, Fleischersatz und Nahrungsergänzungsmitteln? Beispiele für Erwachsene zum Vergleichen und Nachrechnen.',productAdvice(),'productSweet productBake productPolyol productMeat productTraces productSupplements productMedication productMg productRenal productIron kitchenIron productB6 vegan productD',['etikett','Etikett prüfen']);
pageFx('autor',`@@BOOK_foodieÜber Foodie`,'Wie kann ich mich gesund ernähren, die Umwelt schonen und dabei mit Genuss kochen? Aus dieser Frage ist Foodie entstanden.',`
<div class="aboutStory">
 <h2>Was du hier ausprobieren kannst</h2>
 <p>Ich wollte verlässliche Angaben zur Menge und Qualität pflanzlicher Proteine mit Umweltdaten vergleichen. Mit den Grafiken und Rechnern kannst du das selbst ausprobieren. Wie verändern sich Nährwerte, Preis und Klimabilanz, wenn du in einer <a href="#einstieg/kapitel/alltag/bolognese/halb">Bolognese die Hälfte des Hackfleischs durch Soja ersetzt</a>?</p>
 <p>Mich interessiert auch, unter welchen Bedingungen Menschen unsere Lebensmittel herstellen. Was bedeutet unsere Ernährung für Tiere und andere Lebewesen? Und für Böden, Wasser und Klima?</p>
 <h2>Wer hinter Foodie steht</h2>
 <p>Ich bin Facharzt für Innere Medizin, Diabetologie und Endokrinologie. Foodie ist mein unabhängiges, privates Hobbyprojekt. Ich teile es mit allen, die sich für Ernährung interessieren. Die Seite verfolgt keine kommerziellen oder journalistischen Ziele.</p>
 <a class="aboutHome" href="https://engert.me/" target="_blank" rel="noopener">@@BOOK_engert<span><strong>Gesundheit und gutes Leben</strong>Meine Projekte auf engert.me ↗</span></a>
 <h2>Wie ich die Angaben prüfe</h2>
 <p>Ich nutze Empfehlungen von Fachgesellschaften, systematische Übersichten und Originaldaten. Dabei unterscheide ich zwischen Referenzwerten, Studienergebnissen und Rechenbeispielen. Nährwerte können schwanken, Preise sind Momentaufnahmen. Foodie ersetzt keine medizinische Beratung.</p>
 <p>Konzept und Inhalte stammen von mir. Bei der Programmierung und Aufbereitung unterstützt mich Codex. Die KI-Bilder dienen der Veranschaulichung. Fürs Kochen gelten die Mengen im Rezept.</p>
 <h2>Was auf deinem Gerät bleibt</h2>
 <p>Die Rechner arbeiten in deinem Browser. Mengen und Preise speichert Foodie nur auf Wunsch. Im <a href="#bedarf">Bedarfsrechner</a> kannst du deine Angaben in diesem Browser speichern, wieder laden oder löschen. Wer dasselbe Browserprofil nutzt, kann sie sehen. Du kannst dein Profil auch als Datei sichern und wieder öffnen. Foodie liest sie nur auf deinem Gerät. Speichere sie außerhalb von Cloud-Ordnern. Wenn du das Profil im Browser löschst, bleibt die Datei erhalten.</p>
</div>
<div class="aboutFeedback">
 <h2>Hast du eine Frage oder einen Fehler entdeckt?</h2>
 <p>Schreib mir gerne, auf welcher Seite dir etwas aufgefallen ist. Bei einem technischen Problem helfen mir auch der Browser und das Gerät, das du verwendest.</p>
 <a href="https://github.com/bummsgeordy/Foodie/issues" target="_blank" rel="noopener">Frage stellen oder Fehler auf GitHub melden ↗</a>
 <small>Die Beiträge sind öffentlich. Bitte teile dort keine persönlichen Gesundheitsdaten.</small>
</div>`,'project mri',['quellen','Daten und Methoden prüfen']);
$('etikettMuesli').insertAdjacentHTML('beforeend',fxLink('ersatz/drinks','Drinks vergleichen'));
$('tausch').querySelector('.panel').insertAdjacentHTML('afterend',`<div class="fxQuick">${fxLink('ersatz','Nährstoffe bei gleicher Menge vergleichen')}${fxLink('klein','Nur einen Teil ersetzen')}</div>`);

intro.einstieg='Fragen aus dem Alltag und ein schneller Vergleich von Zutaten, Nährwerten und Umweltwirkungen.';
intro.kochbuch='Wähle ein Rezept und folge den Zutaten Schritt für Schritt. Vergleiche Nährwerte, Kosten und Klimawirkung pro Portion.';
intro.etikett='So liest du Nährwertangaben und Zutatenlisten. Am Ende kannst du zwei Produkte für deine Portion vergleichen.';
const dailySources={
 kochbuch:'rezepte',etikett:'packung',
 gerichte:'rezepte',kochen:'rezepte',alltag:'rezepte',klein:'tauschen',tausch:'tauschen',portionen:'tauschen',
 tagesplanung:'planen',tage:'planen',teller:'planen',preise:'einkaufen',einkauf:'einkaufen',budget:'einkaufen'
};
function dailyLinks(id){
 const section=dailySources[id];
 if(!section)return '';
 if(section==='packung')return fxLink('etikett/etikettRecht','Kennzeichnung, Regeln und Quellen')+
  fxLink('einstieg/kapitel/quellen/rezeptdaten','Nährwerte und Bezugsgrößen');
 const links=[['einstieg/kapitel/alltag/'+section,'Zurück zum Alltagsthema']];
 if(['kochbuch','gerichte','kochen','alltag','klein','budget','tage'].includes(id))links.push(['einstieg/kapitel/quellen/kueche','Zubereitung und Hygiene']);
 if(['kochen','gerichte','alltag'].includes(id))links.push(['kochbuch','Alle Rezepte mit Kochmodus']);
 if(id==='kochen'||id==='alltag')links.push(['gerichte','Fünf Gerichte in 15 Varianten']);
 if(section!=='einkaufen')links.push(['einstieg/kapitel/quellen/rezeptdaten','Nährwerte und Bezugsgrößen']);
 if(id!=='kochen')links.push(['einstieg/kapitel/quellen/preisbeleg','Preise und Mengen']);
 return '<p>Abgleich am 19.12.2026</p>'+links.map(pair=>fxLink(...pair)).join(' ');
}
const oldSources={tagesplanung:'dge mri labelEU',preiswert:'dge mri ifeu vegan',naehrstoffquellen:'dge mri vegan milk',etikett:'labelEU dge mri',kochbuch:'mri ifeu',einstieg:'dge mri ifeu fr',abnehmen:'obesity hall nih exercise',start:'mri ifeu',ernaehrung:'dge mri vegan',umwelt:'ifeu fr',gesellschaft:'wbae cows',mix:'protein mri',gesundheit:'dge obesity',gerichte:'mri ifeu',portionen:'fr mri',einkauf:'dge milk labelEU',preise:'project',quellen:'project',atlas:'mri ifeu fr',fleisch:'dge mri hygiene iarc fleischRisiko'};
for(const [id] of pageIndex){
 if(id==='autor'){
  $(id).querySelector('.pageTry').outerHTML='<div class="projectLinks fxSources"><a href="#einstieg/kapitel/quellen">Quellen</a><a href="#quellen">Daten und Rechenwege</a><a href="#atlas">Lebensmitteldaten</a></div>';
  continue;
 }
 const keys=(sourceList[id]||oldSources[id]||'mri ifeu').split(' ');
 const el=$(id);
 if(!intro[id])intro[id]=el.querySelector('.oneLine')?.textContent.replace('Das Wichtigste in einem Satz','')||el.querySelector('p')?.textContent||pageIndex.get(id).page[2];
 const listLinks=list=>list.map(k=>link(external[k][1],external[k][0])).join(' ');
 const kitchenEvidence=id==='produktfragen'?
  '<p>Beispiele vom 31.12.2026. Rezepturen können sich ändern. Prüfe deshalb deine Packung.</p><h3>Verwendete Etiketten</h3>'+productData.labels.map(([name,url])=>link(url,name)).join(' ')+'<h3>Fachquellen</h3>':id==='beratung'?
  '<p>Küchenfragen · geprüft am 31.12.2026</p>'+listLinks('kitchenHygiene kitchenRice kidney kitchenSalts kitchenAllergy kitchenCarbs kitchenIron kitchenIodine kitchenFiber kitchenAppetite kitchenOils kitchenStrength kitchenFull'.split(' '))+' ':'';
 const sources=['fragen','leben'].includes(id)?'<p>Die Belege stehen direkt bei der jeweiligen Antwort.</p>':id==='bedarf'?Object.entries(proteinRefs).map(([h,v])=>`<h3>${h}</h3>${listLinks(v.split(' '))}`).join(''):listLinks(keys);
 el.insertAdjacentHTML('beforeend',`<div class="fxSources"><h2>Quellen und Datenstand</h2>${dailySources[id]&&!['tagesplanung','etikett'].includes(id)||['atlas','start','quellen','preiswert'].includes(id)?'<p>Preisbeispiele vom 12. und 13. Dezember 2026. Die Angebote können sich ändern.</p>':''}${['bedarf','mix','ernaehrung','vergleich','ersatz','fragen','leben','fleisch'].includes(id)?'<p>Quellenabgleich am 19.12.2026 · <a href="#einstieg/kapitel/quellen/belege-ernaehrung">Grundlagen der Ernährung und Quellen</a></p>':''}${['gesundheit','abnehmen','wirkung','halten','muskeln'].includes(id)?'<p>Fachlicher Abgleich am 19.12.2026 · <a href="#einstieg/kapitel/quellen/belege-gesundheit">Gesundheit und Quellen</a></p>':''}${id==='onehealth'?'<p>Abgleich am 19.12.2026 · '+fxLink('einstieg/kapitel/quellen/'+('sozialbeleg'),'Belege im Kapitel Umwelt und Gesellschaft')+'</p>':''}${dailyLinks(id)}${kitchenEvidence}${sources}${id!=='quellen'?fxLink('quellen','Daten und Rechenwege'):''}</div>`);
}
// Fachquellen im eigenen Abschnitt am Seitenende bündeln. Belege in Detailkarten bleiben zugänglich.
for(const id of ['abnehmen','gesundheit','ernaehrung','fleisch','einkauf']){
 const source=$(id).querySelector('.fxSources'),urls=new Set([...source.querySelectorAll('a')].map(a=>a.href));
 for(const a of $(id).querySelectorAll('p a[href^="https://"]')){
  if(a.closest('details,.fxSources,table,.pageTry')||!a.textContent.trim())continue;

  if(!urls.has(a.href)){
   const original=a.cloneNode(true);
   const text=a.textContent.trim();
   original.textContent=({'in Studien':'Lebensmitteltausch und Herz-Kreislauf-Risiko · Metaanalyse','schont meist Klima und Böden':'DGE · Pflanzliche Ernährung und Umwelt'})[text]||text;
   source.append(original);urls.add(a.href)
  }
  a.replaceWith(document.createTextNode(a.textContent));
 }
}
const terms={produktfragen:'süßstoff süßstoffe sucralose sorbit xylit cola zero fleischersatz fleischersatzprodukte nahrungsergänzungsmittel präparate omega-3 vitamine b12 b6 d mineralien mineralstoffe calcium magnesium eisen',alltag:'tankstelle büro arbeit ungekuhlt kuhlung kühlschrank kalt bahnhof kantine bäckerei lieferdienst schnell unterwegs zeit',bedarf:'protein eiweiß eiweiss sport tagesziel rechner dge efsa usa minimum sättigung',ersatz:'epa dha omega jod b12 fisch haferdrink soja tofu',kochen:'tofu tempeh seitan linsen',muskeln:'glp-1 glp1 muskeln diät kraft',klein:'bolognese hack tauschen',fragen:'soja süßstoff gluten zucker hormone',gesellschaft:'tierwohl',beratung:'küchenfragen fragen aus dem alltag küche salz sojasauce eiweiß tofu blutdruck ldl diabetes fettleber sättigung muskelerhalt jod einkauf linsen reis beilage eisen kraft portion teilen',umwelt:'saisonkalender wasser co2',leben:'schwangerschaft kinder alter nieren sport diabetes',budget:'billig kosten sparen geld'};
// Dieselben Begriffe und Filter für die Suche und die älteren Direkteinstiege.
const plainFoodSearch=value=>norm(value).replace(/([aou])e/g,'$1');
function mealSearch(value){
 const query=plainFoodSearch(value).replace(/\bkein(?:e|en|em)?\b/g,'ohne').replace(/\bfunf\b/g,'5').replace(/\b(5)\s*min(?:ute[n]?)?\b/g,'5 minuten');
 const words=query.split(/[^a-z0-9]+/).filter(w=>w&&!['wie','das','der','und','was','kann','ich','viel','brauche','die','ist','mit','man','eine','etwas','in','zu','fur','zum','mich','mein','mir','es','nur','bei','am','habe','gibt','als','ein','einen','sich','beim','nach','dem','meinem','so','meine'].includes(w));
 const quick=query.includes('5 minuten')||words.includes('schnell');
 const cold=/kuhlschrank|kuhlung|ungekuhlt|einpacken|mitnehmen|pausenbrot|brotdose|lunchbox/.test(query)&&!/\bmit (?:einem )?kuhl/.test(query);
 const scene=/bahnhof|backerei/.test(query)?'bahnhof':/tankstelle/.test(query)?'tankstelle':/supermarkt/.test(query)?'supermarkt':
   /kantine/.test(query)?'kantine':/mit (?:einem )?kuhlschrank/.test(query)?'buero':/ohne kochen/.test(query)?'ohne-kochen':'';
 const hints=[scene,cold?'ohne-kuehlung':'',quick?'5-minuten':'',words.includes('besteck')&&!/mit besteck/.test(query)?'ohne-besteck':'',
   words.includes('vegan')?'vegan':words.includes('vegetarisch')?'vegetarisch':''].filter(Boolean);
 const travel=hints.length?'alltag/'+hints.join('/'):'';
 const onTheGo=cold||quick||scene||/unterwegs|mittagspause|erdnussmus|besteck/.test(query);
 return {query,words,cold,quick,travel,onTheGo};
}
const sceneSlugs=['arbeit','tankstelle','bahnhof','supermarkt','buero','kantine','lieferdienst','ohne-kochen','5-minuten'];
const shortcuts=[
 ['klein/bolognese','Spaghetti Bolognese','Weniger Fleisch · halb so viel Hack','Sojagranulat'],
 ['klein/brot','Brotbelag wechseln','Gouda und Hummus auf Vollkornbrot','Pausenbrot Käse'],
 ['klein/reis','Reis und Linsen','Eine Beilage schrittweise tauschen'],
 ...menus.map(d=>['gerichte/'+d.slug,d.title,'Gericht · drei Varianten',d.name+' '+d.variants.map(v=>v[0]).join(' ')+' vegan vegetarisch ohne Fleisch']),
 ['klein/curry','Tofu im Curry','Hähnchen schrittweise tauschen'],
 ['budget','Wochenbudget','Günstig einkaufen und Reste einplanen','günstiger preiswert günstig essen'],
 ['ersatz/hafer','Milch und Haferdrink','Calcium und Jod vergleichen','Hafermilch'],
 ...scenes.map((scene,i)=>['alltag/'+sceneSlugs[i],scene,'Alltag · passende Mahlzeiten',['Erdnussmus Pausenbrot mitnehmen einpacken ohne Kühlung ungekühlt','','Baeckerei','Kichererbsen ohne Küche','Buero','','','ohne Kochen Gemüsepfanne','5 Minuten schnell'][i]]),
 ['einstieg/wissen','Fragen aus dem Alltag','Sättigung, Trinken und Fettqualität','Vollkorn Frühstück Öl Ballaststoffe'],
 ['einstieg/ausprobieren','Schneller Vergleich','Bolognese, Curry und Brotzeit']
];
const searchItems=[
 ...shortcuts.map(([id,name,hint,extra=''])=>({page:[id,name,hint],words:norm([name,hint,extra].join(' '))})),
 ...Array.from(pageIndex,([id,{page}])=>({page,words:norm([...page.slice(1,3),terms[id],intro[id]].join(' '))}))
];
$('fxQuery').oninput=()=>{
 const {query:q,words,cold,quick,travel}=mealSearch($('fxQuery').value.trim());$('siteLinks').hidden=!!q;
 const seen=new Set();
 const hits=searchItems.filter(item=>{
  const id=item.page[0];
  if(seen.has(id)||!words.every(w=>plainFoodSearch(item.words).includes(w)))return false;
  seen.add(id);return true;
 });
 if(cold&&quick&&words.every(w=>plainFoodSearch('5 Minuten schnell mitnehmen unterwegs Arbeit ohne Kühlung Kühlschrank Pausenbrot Brotdose Lunchbox ungekühlt Büro einpacken Essen Snack vegan vegetarisch ohne Besteck').includes(w))){
  hits.unshift({page:[travel,'Unterwegs essen','Ohne Kühlung · Bis 5 Minuten']});
 }
 $('fxMatches').innerHTML=!q?'':hits.map(x=>mapLink(x.page)).join('')||'<p>Kein Treffer. Probiere einen kürzeren Begriff.</p>';
};
window.foodVisit=(id,part)=>{
 if(id==='beratung')kitchenAdvicePage.enter(window.foodReturn?.questions);
 if(id==='einstieg'){
  showPath(part==='wissen');
  if(part==='folgen')$('impactDish').value=homeChoice;
 }
 if(id==='ersatz'&&!window.foodReturn){
  const pair={drinks:8,hack:4,hafer:2,hummus:5,lachs:3};
  if(Object.hasOwn(pair,part)){$('fxReplace').value=pair[part];$('fxEqual').value=100}
 }
 if(id==='alltag'&&!window.foodReturn){
  const hints=foodLocation.hash.split('/').slice(1);
  const place=sceneSlugs.indexOf(part);
  $('fxScene').value=place<0?8:place;
  sceneConditions.forEach((key,i)=>$('fxCheck'+i).checked=hints.includes(key)||part==='arbeit'&&i===0);
  $('fxDiet').value=hints.includes('vegan')?2:hints.includes('vegetarisch')?1:0;
 }
 if(id==='abnehmen'&&window.foodReturn)drawModel();
 if(id==='klein'&&part&&!window.foodReturn){
  if(kitchenCount())$('swapCount').value=kitchenCount();
  const i=swapSlugs.indexOf(part.replace(/-(ganz|bisher)$/,''));
  if(i>=0){
   $('fxRecipe').value=i;
   const pct=viewParams().get('tausch');
   $('fxBlend').value=/^\d{1,3}$/.test(pct)&&+pct<=100&&+pct%5===0?+pct:part.endsWith('-ganz')?100:part.endsWith('-bisher')?0:50;
  }
 }
 window.cookVisit?.(id,part);
 if(id==='etikett')window.foodieEtikett?.(part);
 renderers[id]?.();
 $('fxQuery').value='';$('fxQuery').oninput();
 const summary=(id==='wirkung'&&part==='blutdruck'?$('saltStudyPanel').querySelector('.oneLine').textContent:intro[id]).trim();
 const cut=summary.slice(0,170).match(/^.{25,}[.!?](?=\s|$)/u);
 describePage(summary.length<=170?summary:cut?.[0]||summary.slice(0,167).replace(/\s+\S*$/u,'')+'…');
};

/* Alltagswerkzeuge */
/* Orientierung */
}
