// Die Geschichten beziehen sich auf einzelne Gerichte. Die kleinen Versuche
// sind eigene Anregungen und bewusst keine Anleitungen für ein Originalrezept.
const stops=[];
function stop(key,land,meal,short,story,action,question,left,right,extra,source,url){
 stops.push({key,land,meal,short,story,action,question,left,right,extra,source,url,pic:82+stops.length});
}
stop('japan','Japan','Washoku','Reis mit kleinen Beilagen',
 'Washoku ist ein Name für die traditionelle japanische Küche. Zu einer Schale Reis kommen zum Beispiel Suppe und mehrere kleine Beilagen. So wechselt der Geschmack von Bissen zu Bissen.',
 'Stellt Gurkenscheiben und Stücke von einem durchgegarten Omelett in zwei Schälchen zu frisch gekochtem Reis. Wechselt zwischen weich und knackig.',
 'Womit würdet ihr anfangen?','Gurke','Omelett','Macht eine Runde in umgekehrter Reihenfolge. Ändert sich etwas?',
 'Japanisches Landwirtschaftsministerium · Washoku','https://www.maff.go.jp/j/shokusan/gaisyoku/pamphlet/pdf/washoku_english.pdf#page=5');
stop('mexiko','Mexiko','Tacos','Maisfladen mit Bohnen',
 'Mais und Bohnen gehören in Mexiko seit langer Zeit zusammen. Aus Mais kann man dünne runde Fladen backen. Sie heißen Tortillas. Mit Füllung zusammengeklappt könnt ihr sie als Tacos essen.',
 'Füllt zwei kleine Maisfladen mit Tomate und Avocado. Gebt in einen ganze gekochte Bohnen, in den anderen die gleiche Sorte zerdrückt.',
 'Was bleibt besser im Taco?','Ganze Bohnen','Bohnencreme','Nehmt die Creme als Kleber für die ganzen Bohnen. Klappt das?',
 'UNESCO · Traditionelle mexikanische Küche','https://ich.unesco.org/en/RL/traditional-mexican-cuisine-ancestral-ongoing-community-culture-the-michoacan-paradigm-00400');
stop('indien','Indien','Dal und Roti','Linsen mit Fladenbrot',
 'Dal kann ein Gericht aus Linsen oder anderen Hülsenfrüchten sein. In Indien gibt es viele Varianten. Manche kochen zum Beispiel Bockshornkleeblätter mit. Dazu passt Roti, ein flaches Brot.',
 'Verteilt gekochte rote Linsen auf zwei Schälchen. Gebt in eins etwas Kreuzkümmel, ins andere mildes Currypulver. Riecht erst und tunkt dann Brot hinein.',
 'Welcher Duft gefällt euch?','Kreuzkümmel','Mildes Curry','Lasst euch die Schälchen mit geschlossenen Augen hinhalten. Erkennt ihr den Duft?',
 'Swasthi Shreekanth · Methi Dal','https://www.indianhealthyrecipes.com/menthi-kura-pappu-methi-dal/');
stop('italien','Italien','Pasta e ceci','Nudeln mit Kichererbsen',
 '„Ceci“ heißt auf Italienisch Kichererbsen. Bei Pasta e ceci kommen Nudeln und Kichererbsen zusammen in den Topf. Auch kurze Röhrchennudeln passen dazu.',
 'Probiert gekochte Kichererbsen in einer Nudelsoße. Zerdrückt die Hälfte in einer zweiten Schale. Was passiert mit der Soße?',
 'Wie mögt ihr die Kichererbsen?','Cremig','Mit Biss','Versucht, mit einer Nudel ein bisschen Creme aufzunehmen.',
 'La Cucina Italiana · Pasta e ceci','https://www.lacucinaitaliana.com/recipe/pasta/penne-with-chickpeas');
stop('korea','Südkorea','Bibimbap','Reis zum Mischen',
 'In der Stadt Jeonju hat Bibimbap viele Farben. Die Zutaten liegen nebeneinander auf Reis. Erst vor dem Essen wird gemischt.',
 'Legt Streifen von Möhre und Gurke und ein durchgegartes Ei auf warmen Reis. Kostet eine Ecke. Mischt dann alles mit einem Löffel.',
 'Wie schmeckt es euch besser?','Getrennt','Gemischt','Welche Farbe fehlt noch? Findet ein Gemüse, das sie mitbringt.',
 'Korea Tourism Organization · Jeonju Bibimbap','https://english.visitkorea.or.kr/svc/contents/contentsView.do?vcontsId=231469');
stop('vietnam','Vietnam','Gỏi cuốn','Frische Sommerrollen',
 'Durch das dünne Reispapier schimmern die Zutaten hindurch. In Vietnam stecken zum Beispiel Kräuter, Reisnudeln und Garnelen in diesen frischen Rollen.',
 'Für eure Gemüseversion weicht ihr Reispapier nach Anleitung ein. Rollt Salat und Möhrenstreifen ein. Gebt in eine Rolle Minze.',
 'Welche Rolle duftet stärker?','Mit Minze','Ohne Minze','Schaut euch die Rolle von außen an. Erkennt ihr jedes Blatt?',
 'Vietnam Tourism · Frische Rollen','https://vietnam.travel/things-to-do/10-delicious-vietnamese-rolls/');
stop('libanon','Libanon','Hummus','Kichererbsencreme',
 '„Hummus“ ist das arabische Wort für Kichererbsen. Im Libanon und in weiteren Ländern der Region werden sie ganz unterschiedlich gegessen, etwa als Creme oder in Falafel.',
 'Probiert den gleichen Hummus einmal mit einem weichen Stück Fladenbrot und einmal mit einem knackigen Gurkenstück.',
 'Womit dippt ihr lieber?','Fladenbrot','Gurke','Hört beim Kauen genau hin. Womit ist der Biss lauter?',
 'Food Heritage Foundation · Kichererbsen im Libanon','https://food-heritage.org/chickpeas-tasteflavors/');
stop('tuerkei','Türkei','Mercimek çorbası','Linsensuppe mit Zitrone',
 '„Çorba“ bedeutet Suppe. Eine beliebte türkische Suppe wird aus Linsen gekocht. Auf dem Tisch liegt oft ein Zitronenstück zum Auspressen bereit.',
 'Nehmt zwei Löffel lauwarme Linsensuppe. Gebt auf einen davon einen Tropfen Zitronensaft. Was ändert sich?',
 'Was schmeckt euch besser?','Mit Zitrone','Ohne Zitrone','Probiert es mit zwei Tropfen. Wo wird es euch zu sauer?',
 'Go Türkiye · Türkische Suppen','https://goturkiye.com/gastronomy/blog/the-delicious-starters');
stop('marokko','Marokko','Couscous','Körnchen mit Gemüse',
 'Couscous gehört auch in Algerien, Mauretanien und Tunesien zur Esskultur. Traditionell werden die kleinen Körnchen von Hand gerollt und über Dampf gegart. Dazu gibt es zum Beispiel Gemüse.',
 'Lasst Couscous nach Packungsangabe quellen. Lockert ihn mit einer Gabel. Probiert weiche Möhren mit den Körnchen und gebt etwas Gemüsebrühe dazu.',
 'Welche Mischung mögt ihr?','Locker','Mit mehr Brühe','Wartet einen Moment. Was passiert mit der Flüssigkeit?',
 'UNESCO · Gemeinsam gelebte Couscous-Traditionen','https://ich.unesco.org/en/RL/knowledge-know-how-and-practices-pertaining-to-the-production-and-consumption-of-couscous-01602');
stop('aethiopien','Äthiopien','Injera','Ein Fladen als Löffel',
 'Injera ist ein weiches, leicht säuerliches Fladenbrot mit vielen kleinen Löchern. Oft wird es aus dem Getreide Teff gemacht. Mit abgezupften Stücken lässt sich Eintopf aufnehmen.',
 'Zupft ein Stück Injera oder zum Ausprobieren ein anderes weiches Fladenbrot ab. Nehmt damit einen Klecks abgekühlten Linseneintopf auf.',
 'Was funktioniert besser?','Brot falten','Brot rollen','Schaut euch die Poren an. Bleibt die Soße darin hängen?',
 'Äthiopische Botschaft · Injera und Eintöpfe','https://ethiopianembassy.org/culture/');
stop('ghana','Ghana','Red Red','Bohnen mit Kochbanane',
 'Augenbohnen haben einen kleinen dunklen Fleck. In Ghana werden sie im Gericht Red Red als Eintopf gegessen. Dazu passen gebratene Kochbananen.',
 'Schaut euch eine Augenbohne genau an. Probiert eine weich gekochte Bohne mit einem Stück gegarter reifer Kochbanane. Mit einer süßen Banane könnt ihr den Kontrast auch testen.',
 'Was fällt euch zuerst auf?','Süße Frucht','Würzige Bohnen','Versucht den nächsten Bissen mit mehr Bohnen. Schmeckt ihr jetzt etwas anderes?',
 'FAO · Augenbohnen und Red Red','https://www.fao.org/fileadmin/user_upload/inpho/docs/Post_Harvest_Compendium_-_Cowpeas.pdf#page=31');
stop('aegypten','Ägypten','Koshary','Reis und Nudeln zusammen',
 'Reis oder Nudeln? In Ägypten kommen bei Koshary beide auf den Teller. Dazu gibt es zum Beispiel Linsen, Tomatensoße und knusprige Zwiebeln. Jede Familie kann anders würzen.',
 'Mischt frisch gekochte Nudeln, Reis und Linsen mit Tomatensoße. Streut ein paar Röstzwiebeln erst im letzten Moment auf die Hälfte.',
 'Wie mögt ihr den Biss?','Mit Knuspern','Ganz weich','Lasst ein paar Zwiebeln in der Soße liegen. Was verändert sich?',
 'UNESCO · Koshary im Alltag','https://ich.unesco.org/en/RL/koshari-everyday-dish-and-associated-practices-02278');
stop('peru','Peru','Choclo con queso','Maiskolben und Käse',
 'In Cusco in den Anden gibt es diesen Snack an Straßenständen. An den Maiskolben sitzen besonders große Körner. „Queso“ heißt auf Spanisch Käse.',
 'Legt ein Stück milden Käse zu warmem, vollständig gegartem Mais. Ihr könnt auch abgetropften Mais aus der Dose benutzen.',
 'Was schmeckt ihr zuerst?','Süßen Mais','Salzigen Käse','Teilt die Käsewürfel noch einmal. Wie schmeckt es jetzt?',
 'PROMPERÚ · Unterwegs in Cusco','https://www.peru.travel/attractions/historic-center-of-cusco');
stop('brasilien','Brasilien','Pão de queijo','Kleine Käsebrötchen',
 'Die runden Käsebrötchen sind eine Spezialität aus Minas Gerais in Brasilien. In den Teig kommt Stärke aus der Maniokwurzel. Die Brötchen haben außen eine Kruste und sind innen weich.',
 'Wenn ihr keines findet, könnt ihr den Unterschied mit einem anderen knusprigen Brötchen erkunden. Brecht es auf und probiert Kruste und Inneres einzeln.',
 'Was mögt ihr am liebsten?','Außen knusprig','Innen weich','Hört, wie das Brötchen beim Aufbrechen klingt.',
 'Stadt Belo Horizonte · Pão de queijo','https://prefeitura.pbh.gov.br/sites/default/files/estrutura-de-governo/belotur/2023/blt_guia_miolo_web.pdf#page=11');
stop('spanien','Spanien','Pa amb tomàquet','Tomatenbrot aus Katalonien',
 'In Katalonien wird reife Tomate direkt auf eine Scheibe Brot gerieben. Dazu kommt Olivenöl. Der Name „Pa amb tomàquet“ ist Katalanisch und bedeutet Brot mit Tomate.',
 'Lasst eine reife Tomate halbieren. Reibt eine Hälfte über geröstetes Brot. Belegt eine zweite Scheibe mit Tomatenscheiben. Gebt auf beide etwas Olivenöl.',
 'Wie mögt ihr die Tomate?','Eingerieben','In Scheiben','Vergleicht die Brote nach ein paar Minuten. Welches ist weicher?',
 'Turisme de Barcelona · Tomatenbrot','https://bid.barcelonaturisme.com/wv3/en/enjoy/8/the-sacred-principles-of-pa-amb-tomaquet.html?categoria=2');
stop('finnland','Finnland','Karjalanpiirakka','Reis im Roggenteig',
 'Karelische Piroggen sind in Finnland sehr beliebt. Die Füllung aus Reisbrei schaut oben heraus. Den Rand des dünnen Roggenteigs drückt man mit den Fingern in viele kleine Falten.',
 'Faltet einen Papierkreis wie ein kleines Boot und drückt den Rand in Wellen. Schaut euch dann das Gebäck auf dem Bild an. Was würdet ihr zuerst kosten?',
 'Womit würdet ihr anfangen?','Roggenrand','Reisfüllung','Erfindet eine eigene Form. Wie viel Platz bleibt für die Füllung?',
 'ThisisFINLAND · Rezepte aus Karelien','https://finland.fi/life-society/rolling-out-pies-rye-bread-and-other-essential-eastern-finnish-recipes/');
module.exports=stops;
