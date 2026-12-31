// Küchengruppen für die gemeinsame Leseansicht und die ausführlichen Bildlisten.
// Die Schlüssel verweisen auf Beispielwerte in BLS 4.0, Ausnahme BZfE siehe README.
// Die ersten sechs Bildnummern je Gruppe sind die dauerhaft sichtbare Auswahl.
const groups=[];
function group(id,title,info,selection){
 groups.push({id,title,info,selection,sections:[]});
}
function section(title,notice){
 groups.at(-1).sections.push({title,notice,items:[]});
}
function food(pic,name,fact,code,field,tip='',alias=''){
 groups.at(-1).sections.at(-1).items.push({pic,name,fact,code,field,tip,alias});
}

group('gemuese','Gemüse','Mal essen wir Blätter, mal Wurzeln oder Früchte. In ihnen stecken Vitamine und Ballaststoffe, die dem Darm helfen.',[8,14,17,16,9,49]);
section('Blätter und Salate','Manche Blätter knacken beim Kauen. Andere werden beim Kochen ganz weich.');
food(16,'Spinat','Spinat schmeckt leicht erdig und enthält Folat, ein Vitamin, das du zum Wachsen brauchst.','G210132','FOL','Verfolge die Adern im Blatt. Durch sie gelangt Wasser bis zur Spitze.');
food(50,'Kopfsalat','Seine zarten Blätter schmecken mild und bestehen fast ganz aus Wasser.','G105100','WATER','','Blattsalat');
food(201,'Radicchio','Dieser rote Salat schmeckt etwas bitter und liefert Vitamin K.','G106100','VITK');
food(202,'Mangold','Mangold schmeckt würzig wie Spinat und enthält Kalium.','G230132','K');

section('Wurzeln und Rüben','Der essbare Teil wächst im Boden. Die Farben verstecken sich oft unter der Schale.');
food(8,'Möhre','Die süße Möhre enthält einen orangefarbenen Stoff, aus dem dein Körper Vitamin A macht.','G620100','CARTB','Probier sie geraspelt und am Stück. Was schmeckt dir besser?','Karotte Mohrrübe gelbe Rübe');
food(51,'Radieschen','Radieschen knacken, schmecken ein bisschen scharf und enthalten Vitamin C.','G691100','VITC');
food(73,'Rote Bete','Unter der dunklen Schale steckt eine süßlich-erdige Rübe mit dem Vitamin Folat.','G613132','FOL','','Rote Rübe');
food(207,'Pastinake','Die helle Wurzel schmeckt süßlich und enthält Ballaststoffe für deinen Darm.','G640132','FIBT');

section('Kohlgemüse','Blätter, dicke Stängel und Blütenknospen können alle zur Kohlfamilie gehören.');
food(14,'Brokkoli','Die kleinen grünen Röschen schmecken mild und liefern Vitamin C.','G312132','VITC','Siehst du die vielen winzigen Knospen an einem Röschen?','Broccoli');
food(203,'Blumenkohl','Gekochter Blumenkohl schmeckt leicht nussig und enthält Vitamin C.','G311132','VITC');
food(204,'Rotkohl','Die würzigen Blätter des Rotkohls schmecken leicht süß und liefern Ballaststoffe.','G341100','FIBT','','Blaukraut Rotkraut');
food(205,'Rosenkohl','Die kleinen Kohlköpfe schmecken oft leicht bitter und stecken voller Vitamin C.','G332132','VITC');
food(206,'Kohlrabi','Knackiger Kohlrabi schmeckt fast süß und enthält Vitamin C.','G331100','VITC');
food(200,'Grünkohl','Die krausen Blätter schmecken kräftig und liefern Calcium für deine Knochen.','G322132','CA');
food(29,'Sauerkraut','Aus Weißkohl wird durch Fermentieren säuerliches Sauerkraut mit Ballaststoffen.','G345032','FIBT');

section('Fruchtgemüse','Sie wachsen aus einer Blüte und haben Kerne. In der Küche zählen sie zum Gemüse.');
food(17,'Tomate','In reifen Tomaten stecken viel süßsäuerlicher Saft und der Mineralstoff Kalium.','G561100','K','Schau dir eine aufgeschnittene Tomate an. Wo verstecken sich die Samen?');
food(9,'Gurke','Gurken schmecken frisch, knacken beim Reinbeißen und bestehen fast ganz aus Wasser.','G520100','WATER','Vergleiche eine dünne Scheibe mit einem dicken Stück. Was knackt lauter?','Salatgurke');
food(49,'Paprika','Die rote Paprika schmeckt süß und liefert viel Vitamin C.','G543100','VITC','Schau in eine halbierte Paprika. Wie sind die hellen Kerne befestigt?');
food(19,'Kürbis','Kürbis schmeckt gekocht oft süßlich und enthält einen Farbstoff, aus dem dein Körper Vitamin A machen kann.','G581132','CARTB');
food(211,'Zucchini','Zucchini schmecken mild und enthalten Wasser und Kalium.','G582132','K');
food(212,'Aubergine','Gegarte Auberginen schmecken feinherb und enthalten Ballaststoffe.','G510172','FIBT','','Eierfrucht');

section('Stangen und Knollen','Hier knabbern wir zum Beispiel an Blattstielen oder jungen Trieben.');
food(209,'Staudensellerie','Die saftigen Stangen schmecken würzig und enthalten Kalium.','G220100','K','','Stangensellerie Bleichsellerie');
food(210,'Spargel','Grüner Spargel hat einen feinen nussigen Geschmack und liefert Folat.','G450132','FOL');
food(213,'Fenchel','Die helle Knolle schmeckt ein bisschen nach Anis und liefert Kalium.','G430100','K');

section('Lauchgemüse und Kräuter','Oft reichen schon ein paar Stückchen für viel Geschmack.');
food(18,'Zwiebel','Zwiebeln schmecken roh scharf, gekocht süßlich und enthalten Ballaststoffe.','G480100','FIBT','','Speisezwiebel');
food(208,'Lauch','Lauch schmeckt milder als Zwiebeln und bringt Ballaststoffe mit.','G470132','FIBT','','Porree');
food(81,'Schnittlauch','Die grünen Röhrchen schmecken leicht scharf und enthalten Vitamin K.','G081100','VITK');
food(288,'Petersilie','Die würzigen Blätter schmecken frisch und enthalten Vitamin C.','G250100','VITC');
food(289,'Basilikum','Basilikum duftet süßlich, schmeckt würzig und enthält Vitamin K.','G061000','VITK');

section('Pilze aus der Küche','Pilze sind keine Pflanzen. Wir kochen oft mit ihnen wie mit Gemüse. Nehmt zum Probieren Pilze aus dem Laden und gart sie mit Erwachsenen.');
food(214,'Champignon','Gegarte Champignons schmecken herzhaft und enthalten das Vitamin B2.','K701132','RIBF');
food(290,'Austernpilz','Die milden Austernpilze schmecken gebraten herzhaft und enthalten Ballaststoffe.','K740152','FIBT','','Austernseitling');
food(291,'Pfifferling','Pfifferlinge schmecken leicht pfeffrig und liefern Ballaststoffe.','K713152','FIBT','','Eierschwammerl');


group('obst','Obst','Äpfel wachsen am Baum, Erdbeeren nah am Boden. Beide enthalten Vitamine und Ballaststoffe. Je nach Jahreszeit sind andere Früchte reif.',[11,10,31,53,54,76]);
section('Kernobst','In der Mitte findest du ein Gehäuse mit kleinen Kernen.');
food(11,'Apfel','Süße und saure Äpfel liefern beide Ballaststoffe, auch in der Schale.','F110100','FIBT','Probier zwei Apfelsorten. Welche ist knackiger?','Äpfel');
food(54,'Birne','Eine reife Birne schmeckt saftig süß und liefert Ballaststoffe für deinen Darm.','F130100','FIBT','Fühlst du die kleinen Körnchen im Fruchtfleisch?');
food(229,'Quitte','Die Quitte schmeckt als Mus süßsäuerlich und enthält Ballaststoffe.','F140132','FIBT','Lasst euch die feste Frucht von Erwachsenen weich kochen.');

section('Steinobst','Jede Frucht hat einen harten Stein in der Mitte. Den lasst ihr beim Essen übrig.');
food(216,'Kirsche','Süßkirschen schmecken fruchtig und liefern Kalium.','F211100','K');
food(217,'Aprikose','In der süßsauren Frucht steckt ein Farbstoff, aus dem dein Körper Vitamin A bildet.','F201100','CARTB','','Marille');
food(77,'Pfirsich','Reife Pfirsiche schmecken süß und sind dank des vielen Wassers richtig saftig.','F203100','WATER');
food(218,'Pflaume','Unter der oft säuerlichen Schale steckt süßes Fruchtfleisch mit Ballaststoffen.','F220100','FIBT','','Zwetschge');

section('Beeren und Trauben','So nennen wir diese kleinen Früchte in der Küche. In der Pflanzenkunde teilt man sie anders ein.');
food(10,'Erdbeeren','Reife Erdbeeren schmecken süß und enthalten viel Vitamin C.','F301100','VITC','Zerdrücke ein paar mit der Gabel. Fertig ist die Fruchtsoße für dein Müsli.');
food(74,'Himbeeren','Himbeeren schmecken süßsäuerlich und liefern viele Ballaststoffe.','F302100','FIBT');
food(55,'Heidelbeeren','Die kleinen blauen Früchte schmecken mild und enthalten Ballaststoffe.','F304100','FIBT','','Blaubeeren');
food(220,'Brombeeren','Die süßsauren Brombeeren haben viele kleine Kerne und liefern Ballaststoffe.','F303100','FIBT');
food(219,'Johannisbeeren','Rote Johannisbeeren schmecken ziemlich sauer und liefern Vitamin C.','F321100','VITC','','Ribisel');
food(76,'Trauben','Trauben schmecken süß und enthalten von Natur aus Traubenzucker.','F310100','GLUS','Welche schmecken saurer, die hellen oder die dunklen?','Weintrauben');

section('Zitrusfrüchte','Unter der Schale liegen kleine saftige Stücke, die du oft leicht trennen kannst.');
food(31,'Mandarine','Die Mandarine schmeckt meist milder als eine Zitrone und liefert Vitamin C.','F606100','VITC','Zählt die Stückchen von zwei Mandarinen. Sind es gleich viele?');
food(75,'Orange','In den süßsauren Orangenstücken stecken Vitamin C und Ballaststoffe.','F603100','VITC','','Apfelsine');
food(221,'Zitrone','Zitronen schmecken sauer und enthalten Vitamin C.','F601100','VITC');
food(222,'Limette','In der herben Limette stecken viel saurer Saft und Vitamin C.','F602100','VITC');

section('Früchte aus warmen Gegenden','Viele davon mögen viel Sonne. Schau einmal nach, wo eure Früchte gewachsen sind.');
food(53,'Banane','Eine reife Banane schmeckt süß und bringt Kalium für deine Muskeln mit.','F503100','K','Was verändert sich am Geschmack, wenn die Schale braune Punkte bekommt?');
food(56,'Kiwi','Eine Kiwi schmeckt oft angenehm sauer und enthält viel Vitamin C.','F514100','VITC');
food(224,'Ananas','Die süße Ananas prickelt manchmal auf der Zunge und liefert Vitamin C.','F501100','VITC');
food(223,'Mango','Das orange Fruchtfleisch schmeckt süß und liefert deinem Körper eine Vorstufe von Vitamin A.','F516100','CARTB');
food(225,'Feige','Frische Feigen schmecken honigsüß und liefern Ballaststoffe.','F505100','FIBT');
food(228,'Granatapfel','Die süßsauren Kerne knacken beim Draufbeißen und enthalten Ballaststoffe.','F506100','FIBT');
food(46,'Avocado','Die Avocado schmeckt leicht nussig und ihr Fett ist größtenteils ungesättigt.','F502100','FAMS');

section('Melonen','Die Pflanzen ranken über den Boden und sind mit Gurken verwandt.');
food(226,'Wassermelone','Die süße Wassermelone ist besonders saftig, weil sie fast nur aus Wasser besteht.','F535100','WATER');
food(227,'Honigmelone','Die Honigmelone schmeckt süß und liefert neben Wasser auch Kalium.','F533100','K');

section('Trockenfrüchte','Beim Trocknen geht viel Wasser verloren. Zurück bleibt der süße Geschmack auf kleinerem Raum.');
food(230,'Datteln','Getrocknete Datteln schmecken fast wie Karamell und liefern Ballaststoffe.','F504400','FIBT');
food(231,'Rosinen','Rosinen sind getrocknete Trauben mit viel natürlichem Zucker und schmecken deshalb sehr süß.','F840100','SUGAR','','Sultaninen');


group('beilage','Getreide und Kartoffeln','Sie liefern Stärke für Kopf und Muskeln. In Vollkornbrot steckt auch die äußere Schicht des Korns mit vielen Ballaststoffen.',[23,2,20,66,70,0]);
section('Körner vom Feld','Hafer, Weizen und ihre Verwandten gehören zu den Gräsern. Man kann ihre Körner mahlen oder zu Flocken walzen.');
food(23,'Weizen','Weizenkörner schmecken gekocht mild und enthalten Stärke, die dir Energie gibt.','C111032','STARCH','Eine Nudel und ein Brötchen können aus derselben Getreidesorte sein. Steht auf eurer Nudelpackung Weizen?');
food(2,'Hafer','Haferflocken schmecken nussig und enthalten Ballaststoffe, die im Wasser aufquellen.','C133000','FIBT','Die Körner sind platt gewalzt. Wie weich werden sie im Joghurt?','Haferflocken Müsli');
food(232,'Roggen','Roggen schmeckt kräftig und liefert als ganzes Korn viele Ballaststoffe.','C121032','FIBT');
food(234,'Dinkel','Gekochte Dinkelkörner schmecken nussig und enthalten auch Eiweiß.','C236032','PROT625');
food(233,'Gerste','Die milden Gerstenkörner enthalten Ballaststoffe.','C141032','FIBT','','Graupen');
food(235,'Hirse','Die kleinen Hirsekörner schmecken leicht nussig und enthalten Eisen.','C334032','FE');

section('Reis und Mais','Reis gibt es zum Beispiel als helle oder braune Körner. Aus Mais wird sogar Popcorn.');
food(66,'Reis','Weißer Reis schmeckt mild und steckt voller Stärke.','C352032','STARCH','Wie schmeckt Reis mit etwas Zimt, wie mit Gemüse?');
food(239,'Naturreis','Naturreis schmeckt nussiger als weißer Reis und enthält in seinen Randschichten Ballaststoffe.','C351032','FIBT','','Vollkornreis brauner Reis');
food(70,'Mais','In den süßen, knackigen Maiskörnern stecken Stärke und Ballaststoffe.','G570902','STARCH','Vergleiche ein Maiskorn mit einem Stück Popcorn. Wie fühlt sich das an?','Zuckermais');
food(294,'Popcorn','Popcorn schmeckt leicht nach geröstetem Mais und liefert Ballaststoffe.','C533000','FIBT');
food(295,'Polenta','Der goldgelbe Brei aus Mais schmeckt leicht süßlich und liefert Stärke.','C526000','STARCH','','Maisgrieß');

section('Körner, die wie Getreide schmecken','Quinoa, Amaranth und Buchweizen wachsen an anderen Pflanzen als Weizen. In der Küche kannst du sie wie Getreide verwenden.');
food(236,'Buchweizen','Buchweizen schmeckt kräftig nach Nüssen und liefert Stärke.','C320032','STARCH');
food(237,'Quinoa','Die kleinen Körner schmecken leicht nussig und enthalten auch Eiweiß.','C118032','PROT625');
food(238,'Amaranth','Winzig kleine Amaranthkörner schmecken erdig und enthalten Magnesium.','C335032','MG');

section('Brot und Brötchen','Aus gemahlenen Körnern entsteht Mehl für sehr unterschiedliche Brote.');
food(0,'Vollkornbrot','Vollkornbrot schmeckt oft kräftig und liefert Ballaststoffe aus dem ganzen Korn.','B101000','FIBT','Schau dir eine Brotscheibe an. Manchmal ist das ganze Korn so fein gemahlen, dass du es kaum siehst.','Stulle');
food(42,'Vollkornbrötchen','Die Brötchen schmecken leicht nussig und liefern Ballaststoffe aus dem ganzen Korn.','B401000','FIBT','','Semmel Weck');
food(43,'Knäckebrot','Das herzhafte Knäckebrot aus vollem Roggen knuspert beim Kauen und liefert Ballaststoffe.','B6A2100','FIBT');
food(292,'Dinkelbrot','Das milde Dinkelbrot enthält Stärke und pflanzliches Eiweiß.','B710500','PROT625');
food(293,'Pumpernickel','Dieses dunkle Roggenbrot schmeckt leicht süß und ist reich an Ballaststoffen.','B780500','FIBT');

section('Aus Mehl und Grieß','Aus Hartweizen entstehen viele kleine und große Formen.');
food(67,'Nudeln','Nudeln schmecken mild, nehmen Soße gut auf und liefern Stärke.','E401032','STARCH','','Pasta Penne');
food(68,'Couscous','Die feinen Kügelchen aus Hartweizen schmecken wie milde Nudeln und enthalten Stärke.','C119232','STARCH');

section('Kartoffeln und andere Knollen','Diese wachsen im Boden. Die Süßkartoffel ist trotz ihres Namens keine Kartoffel.');
food(20,'Kartoffeln','Gekochte Kartoffeln schmecken mild und liefern Kalium für deine Muskeln.','K110132','K','Probier warme Kartoffeln mit kühlem Kräuterquark. Wie fühlt sich das an?','Erdäpfel');
food(215,'Süßkartoffel','In der süßlichen orangefarbenen Knolle steckt ein Farbstoff, aus dem dein Körper Vitamin A bildet.','K420132','CARTB','','Batate');

group('huelsen','Hülsenfrüchte','In einer Hülse wachsen Samen wie Bohnen oder Erbsen. Sie liefern Eiweiß und Ballaststoffe. Lasst sie von Erwachsenen gut durchkochen oder nehmt fertig gegarte aus der Dose.',[21,22,27,52,15,243]);
section('Erbsen und Schoten','Gekocht schmecken sie ganz unterschiedlich. Manche kannst du sogar mit der Hülle essen.');
food(21,'Erbsen','Grüne Erbsen schmecken etwas süß und enthalten Eiweiß.','G760132','PROT625','Zerdrücke gekochte Erbsen mit einer Gabel. Wie grün wird der Brotaufstrich?');
food(244,'Schälerbsen','Die milden Schälerbsen machen Suppe cremig und liefern Ballaststoffe.','G760432','FIBT','','gelbe Erbsen');
food(261,'Zuckerschoten','Die flachen Schoten schmecken auch gegart süß und bringen Ballaststoffe mit.','G761032','FIBT','','Zuckererbsen Kaiserschoten');

section('Linsen','Linsen sind klein und flach. Je nach Sorte bleiben sie beim Kochen fest oder zerfallen.');
food(22,'Braune Linsen','Braune Linsen schmecken erdig und enthalten Eisen.','H730132','FE','Probier sie mit Paprika. Das Vitamin C hilft deinem Körper, das pflanzliche Eisen aufzunehmen.','Tellerlinsen');
food(245,'Rote Linsen','Die geschälten Linsen schmecken mild, werden schnell weich und liefern Eiweiß.','H730032','PROT625');
food(246,'Grüne Linsen','Grüne Linsen schmecken nussig und enthalten Ballaststoffe.','H730132','FIBT');

section('Bohnen','Von manchen Bohnen essen wir die ganze gekochte Hülse, bei anderen nur die gekochten Kerne.');
food(27,'Kidneybohnen','Die roten Bohnen schmecken mild, sind innen cremig und liefern Eiweiß.','H742132','PROT625','Zerdrücke gekochte Bohnen mit etwas Öl und Zitronensaft. Wie schmeckt das auf deinem Brot?','rote Bohnen');
food(240,'Weiße Bohnen','Die weichen, leicht süßlichen Bohnen enthalten Ballaststoffe.','H740132','FIBT');
food(241,'Schwarze Bohnen','Schwarze Bohnen schmecken würzig und liefern pflanzliches Eiweiß.','H740132','PROT625');
food(242,'Grüne Bohnen','Gut durchgekochte grüne Bohnen schmecken mild und enthalten Ballaststoffe.','G710132','FIBT','','Stangenbohnen Buschbohnen');
food(262,'Dicke Bohnen','Dicke Bohnen schmecken leicht herb und bringen Eiweiß mit.','G730132','PROT625','','Ackerbohnen Saubohnen');
food(247,'Mungbohnen','Die kleinen Mungbohnen schmecken leicht nussig und enthalten Eiweiß.','H770132','PROT625');

section('Kichererbsen und ihre Gerichte','Aus den runden Samen lassen sich ein cremiger Aufstrich und knusprige Bällchen machen.');
food(52,'Kichererbsen','Gekochte Kichererbsen schmecken nussig und enthalten Eiweiß und Ballaststoffe.','G770432','PROT625','Zerdrücke weiche Kichererbsen. Wie fühlt sich das im Vergleich zu Hummus an?');
food(4,'Hummus','Der cremige Aufstrich schmeckt oft nach Zitrone und liefert Ballaststoffe aus Kichererbsen.','H960000','FIBT');
food(47,'Falafel','Die würzigen Bällchen haben eine knusprige Hülle und liefern pflanzliches Eiweiß.','Y9A1050','PROT625');

section('Sojabohnen und ihre Verwandlung','Junge grüne Sojabohnen heißen Edamame. Aus reifen Bohnen kann man Tofu oder Tempeh machen.');
food(243,'Edamame','Die jungen Sojabohnen schmecken leicht süß und enthalten Eiweiß.','G750902','PROT625','Drück die gegarten Bohnen aus der Hülse. Die Hülse bleibt übrig.');
food(263,'Sojabohnen','Die reifen Bohnen schmecken gekocht leicht nussig und sind reich an Eiweiß.','G750432','PROT625');
food(15,'Tofu','Naturtofu schmeckt mild, nimmt Gewürze gut an und liefert Eiweiß.','H861000','PROT625','Lass dir ein Stück anbraten. Wie unterscheiden sich die knusprige Außenseite und die weiche Mitte?');
food(30,'Tempeh','Gebratener Tempeh schmeckt nussig und liefert Eiweiß aus fermentierten Sojabohnen.','BZFE-Tempeh','PROT625');

section('Erdnüsse und Lupinen','Auch diese Pflanzen tragen Hülsen. Bei Allergien klärt ihr mit Erwachsenen, was für euch passt.');
food(248,'Erdnüsse','Die gerösteten Erdnüsse schmecken kräftig und enthalten Eiweiß und ungesättigte Fette.','H110600','PROT625');
food(260,'Lupinenbohnen','Fertig zubereitete Lupinenbohnen schmecken mild und enthalten Eiweiß.','BZFE-Lupine','PROT625','Nur essfertige Bohnen aus dem Laden verwenden. Niemals Lupinen aus dem Garten essen.','Süßlupinen');


group('fette','Nüsse, Kerne und Öle','Viele Nüsse und Kerne liefern ungesättigte Fette. Aus Samen lässt sich Öl pressen. Probier nur, was du verträgst.',[252,249,253,48,79,13]);
section('Nüsse und Knabberkerne','Was zusammen in der Nussmischung landet, wächst an ganz verschiedenen Bäumen.');
food(252,'Walnüsse','Walnüsse schmecken etwas herb und enthalten Omega-3-Fettsäuren.','H120100','FAPUN3','Vergleiche ein Stück Walnuss mit fein gemahlenen Walnüssen im Müsli.','Walnuss');
food(249,'Mandeln','Süße Mandeln schmecken mild und enthalten Vitamin E.','H210100','VITE','Schau dir eine Mandel von der Seite an. Wo wäre ihre Spitze?');
food(253,'Haselnüsse','Geröstete Haselnüsse schmecken besonders kräftig und liefern ungesättigte Fette.','H130100','FAMS','Vergleiche gemahlene Haselnüsse und Mandeln im Joghurt.','Haselnuss');
food(250,'Cashews','Cashewkerne sind weich, schmecken fast süß und liefern Magnesium.','H170100','MG');
food(251,'Pistazien','Die grünen Kerne schmecken nussig und enthalten Eiweiß.','H250100','PROT625');

section('Kerne und Samen','Sie sind klein, aber in ihnen steckt der Vorrat für den Start einer neuen Pflanze.');
food(48,'Kürbiskerne','Die grünen Kerne schmecken würzig und enthalten Magnesium.','H310100','MG','Streue geschälte Kürbiskerne auf eine cremige Suppe. Was hörst du beim Kauen?');
food(79,'Sonnenblumenkerne','Die milden Kerne knuspern im Brot und liefern Vitamin E.','H430100','VITE','Hast du schon einmal gesehen, wie die Kerne in einer Sonnenblume sitzen?');
food(254,'Sesam','Die winzigen Körner schmecken nussig und enthalten ungesättigte Fette.','H420100','FAPU');
food(255,'Leinsamen','Die kleinen braunen Samen schmecken mild und enthalten Ballaststoffe.','H410100','FIBT');
food(256,'Chiasamen','Die milden Samen enthalten Ballaststoffe und quellen in Flüssigkeit stark auf.','H480100','FIBT');

section('Öle aus Pflanzen','Öl kannst du zum Beispiel in einem Dressing mit Zitronensaft mischen.');
food(13,'Rapsöl','Rapsöl schmeckt meist mild und enthält unter anderem Omega-3-Fettsäuren.','Q180000','FAPUN3','Aus den gelben Rapsblüten entstehen Schoten mit kleinen Samen. Aus denen wird das Öl gepresst.');
food(257,'Olivenöl','Olivenöl kann fruchtig oder etwas bitter schmecken und liefert ungesättigte Fette.','Q120000','FAMS');
food(258,'Sonnenblumenöl','Das meist milde Öl aus Sonnenblumenkernen liefert Vitamin E.','Q320000','VITE');
food(259,'Leinöl','Frisches Leinöl schmeckt nussig und ist reich an Omega-3-Fettsäuren.','Q160000','FAPUN3');

group('milch','Milch und Milchprodukte','Aus Milch kann man Joghurt und Käse machen. Alle drei liefern Eiweiß und Calcium. Bei pflanzlichen Alternativen ist das unterschiedlich.',[24,6,7,264,80,268]);
section('Milch und Sauermilch','Milchsäurebakterien verwandeln den Zucker aus Milch. So entsteht der säuerliche Geschmack.');
food(24,'Milch','Milch schmeckt ein wenig süß und liefert Calcium für deine Knochen.','M111300','CA','Bei Pflanzendrinks kannst du mit einem Erwachsenen nachlesen, ob Calcium zugesetzt ist.');
food(268,'Buttermilch','Die frische Buttermilch schmeckt säuerlich und enthält Calcium.','M150000','CA','Wie riecht Buttermilch im Vergleich zu Milch?');
food(269,'Kefir','Kefir schmeckt leicht säuerlich, prickelt manchmal und enthält Eiweiß.','M130300','PROT625');

section('Zum Löffeln','Beim Rühren siehst du, wie unterschiedlich fest diese Milchprodukte sind.');
food(6,'Naturjoghurt','Naturjoghurt ist cremig, schmeckt leicht säuerlich und enthält Calcium.','M141300','CA','Zerdrück ein paar Beeren darin. Welche Farbe entsteht?','Joghurt Jogurt');
food(271,'Sahnejoghurt','Sahnejoghurt schmeckt besonders cremig und enthält mehr Fett als normaler Vollmilchjoghurt.','M141500','FAT');
food(264,'Quark','Quark schmeckt leicht säuerlich und liefert viel Eiweiß.','M713300','PROT625','Was passiert, wenn du einen kleinen Schluck Sprudel hineinrührst?','Topfen');
food(266,'Skyr','Skyr ist dick und cremig, schmeckt frisch und enthält viel Eiweiß.','M710100','PROT625');

section('Käse','Je länger eine Käsesorte reift, desto kräftiger kann sie schmecken.');
food(7,'Gouda','Gouda enthält viel Calcium und schmeckt mit der Zeit immer würziger.','M402600','CA','Vergleiche zwei Sorten, die ihr zu Hause habt. Welche riecht kräftiger?','Schnittkäse Hartkäse Käse');
food(80,'Mozzarella','Der weiche Käse schmeckt milchig und enthält Eiweiß.','M032100','PROT625','Zupfe ein Stück auseinander. Entdeckst du feine Fäden?');
food(265,'Feta','Der würzige Feta schmeckt salzig und enthält Calcium.','M012200','CA','','Schafskäse');
food(267,'Körniger Frischkäse','Dieser Frischkäse schmeckt mild und seine weichen Körnchen enthalten viel Eiweiß.','M711300','PROT625','','Hüttenkäse');
food(270,'Camembert','Dieser Weichkäse wird mit der Zeit würziger und liefert Calcium.','M602600','CA');

group('tier','Fisch, Eier und Fleisch','Sie liefern Eiweiß. Je nach Tier kommen unterschiedliche Fette oder Mineralstoffe dazu. Auch Tage ohne Fleisch passen gut. Lasst euch beim Garen helfen.',[26,272,5,25,275,276]);
section('Fisch aus Meer und Fluss','Manche Fischarten enthalten mehr Fett als andere. Lasst euch die Gräten entfernen.');
food(26,'Lachs','Das saftige Lachsfleisch schmeckt mild und liefert Omega-3-Fettsäuren.','T410072','FAPUN3','Wie zerfällt ein Stück gut gegarter Lachs unter der Gabel?');
food(272,'Kabeljau','Der zarte Fisch schmeckt mild und enthält Jod für deine Schilddrüse.','T204152','ID','Vergleiche das helle Fleisch mit dem rosa Fleisch vom Lachs.','Dorsch');
food(273,'Forelle','Forelle schmeckt fein und enthält Eiweiß.','T420162','PROT625');
food(274,'Makrele','Die Makrele schmeckt kräftig und liefert Omega-3-Fettsäuren.','T107172','FAPUN3');
food(278,'Sardinen','Die kleinen, würzigen Fische liefern Eiweiß.','T105702','PROT625');

section('Eier und Geflügel','Aus dem Ei essen wir sowohl das Eigelb als auch das Eiweiß.');
food(5,'Ei','Gekochte Eier schmecken mild und liefern Eiweiß im weißen und im gelben Teil.','E111132','PROT625','Zerdrücke ein hart gekochtes Ei mit der Gabel. Hält es so besser auf deinem Brot als in Scheiben?','Hühnerei Eier');
food(25,'Hähnchen','Hähnchen schmeckt mild und liefert Eiweiß für deine Muskeln.','Y562032','PROT625','Probiert durchgegartes Hähnchen im Wrap. Ein anderes Mal könnt ihr Bohnen hineinrollen.','Huhn Hühnerfleisch');
food(275,'Pute','Das helle Fleisch der Pute schmeckt mild und enthält Eiweiß.','Y583212','PROT625','Welche Kräuter magst du dazu?','Truthahn');

section('Fleisch von Rind und Schwein','Wenn ihr Fleisch esst, könnt ihr beim Einkauf auch fragen, wie die Tiere gelebt haben.');
food(276,'Rind','Rindfleisch schmeckt herzhaft und liefert Eisen für dein Blut.','Y134022','FE','Wie schmeckt eure Nudelsoße mal mit Rindfleisch und mal mit Linsen?','Rindfleisch Steak');
food(277,'Schwein','Schweinefilet schmeckt eher mild und enthält Vitamin B1.','U611162','THIA','','Schweinefleisch');

section('Meeresfrüchte','Im Meer leben auch Krebse. Zu ihnen gehören die Garnelen.');
food(279,'Garnelen','Gegarte Garnelen schmecken leicht süßlich und enthalten Eiweiß.','T753132','PROT625','','Shrimps');

group('wasser','Getränke','Wasser und ungesüßter Tee löschen den Durst. Dein Körper braucht Wasser, um Nährstoffe zu transportieren und sich beim Schwitzen abzukühlen. Denk an Trinkpausen.',[32,34,281,280,282,287]);
section('Wasser','Je nach Quelle schmeckt Wasser ein wenig anders. Probiere mal mit und mal ohne Bläschen.');
food(32,'Wasser','Leitungswasser schmeckt meist neutral und kann Mineralstoffe wie Calcium enthalten.','N110000','CA','Gib gewaschene Gurkenscheiben, Beeren oder ein paar Minzblätter ins Wasser. Was schmeckt dir am besten?','Leitungswasser Trinkwasser');
food(34,'Sprudel','Das prickelnde Mineralwasser kann leicht salzig schmecken und Magnesium enthalten.','N127000','MG','Hör genau hin, wenn du Sprudel eingießt. Wie lange hörst du die Bläschen?','Mineralwasser Sprudelwasser');
food(39,'Wasser mit Obst','Mit ein paar Beeren schmeckt Wasser leicht fruchtig und du stillst deinen Durst.','N110000','WATER','','Infused Water');

section('Tee ohne Zucker','Lasst euch beim Aufgießen helfen und wartet, bis der Tee abgekühlt ist.');
food(281,'Früchtetee','Früchtetee schmeckt oft säuerlich und versorgt dich vor allem mit Wasser.','N710000','WATER','Wie schmeckt er warm und wie kalt?');
food(280,'Minztee','Minztee schmeckt frisch und liefert dir Wasser, auch ohne Zucker.','N721000','WATER','Fühlt sich dein Mund nach dem Trinken kühl an?','Pfefferminztee');
food(282,'Rooibos','Rooibos schmeckt etwas süßlich und besteht als Tee fast ganz aus Wasser.','N601000','WATER','Erkennst du die rotbraune Farbe in einer hellen Tasse?','Rotbuschtee');
food(287,'Kamillentee','Kamillentee duftet nach Blüten, schmeckt mild und versorgt dich mit Wasser.','N720100','WATER','Riech vorsichtig am abgekühlten Tee. Was erinnert dich an eine Wiese?','Kräutertee');

section('Saft und Schorle','Ein Mix aus viel Wasser und etwas Saft heißt Schorle. Zum Durstlöschen passt besonders gut Wasser.');
food(283,'Apfelschorle','Apfelschorle schmeckt fruchtig und enthält Zucker aus dem Apfelsaft.','N256000','SUGAR','','Apfelsaftschorle');
food(284,'Orangensaft','Der süßsaure Saft liefert Vitamin C und enthält auch Zucker aus der Orange.','F603600','VITC','','O-Saft');
food(286,'Tomatensaft','Tomatensaft schmeckt herzhaft und enthält Kalium.','G560600','K');

section('Etwas zum Frühstück','Kakao mit Milch ist eher ein Teil des Frühstücks als ein Durstlöscher.');
food(285,'Kakao','Kakao schmeckt schokoladig und die Milch darin liefert Calcium.','M206200','CA','','Trinkschokolade');

module.exports=groups;
