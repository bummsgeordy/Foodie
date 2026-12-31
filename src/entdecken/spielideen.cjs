const gardenCrops={
 baum:[
  ['apfel','Im Herbst hängen die reifen Äpfel an den Zweigen.','Ein Stamm und viele Äste tragen diese Früchte.'],
  ['birne','An den Ästen hängen die Birnen meist mit dem schmalen Ende nach oben.','Such zwischen den Blättern einer großen Baumkrone.'],
  ['mandarine','Mandarinen wachsen an immergrünen Bäumen. Sie mögen es warm.','Schau nach einem Stamm mit Ästen.']
 ],
 beet:[
  ['salat','Die grünen Blätter wachsen dicht über der Erde.','Die Blätter brauchen Sonnenlicht.'],
  ['beeren','Die Früchte hängen an niedrigen Pflanzen, oft fast am Boden.','Sie wachsen an kleinen Pflanzen im Stroh.'],
  ['tomate','Tomaten hängen an Stängeln. Im Garten bindet man die Pflanzen oft an Stäbe.','Die Früchte hängen gut sichtbar an der Pflanze.'],
  ['gurke','Gurken ranken am Boden oder an einer Stütze entlang.','Such bei den grünen Ranken.'],
  ['paprika','Paprika wächst an einer buschigen Pflanze. Die Früchte hängen an ihren Trieben.','Du brauchst weder eine Schaufel noch eine Leiter.']
 ],
 boden:[
  ['moehre','Die orange Wurzel holst du aus dem Boden. Nur das grüne Kraut ragt oben heraus.','Das orange Stück versteckt sich unter dem grünen Kraut.'],
  ['kartoffel','Die Knollen wachsen im Boden. Die grünen Beeren oben an der Pflanze darfst du nicht essen.','Hier brauchst du eine kleine Schaufel.'],
  ['radieschen','Die runden Radieschen stecken im Boden. Oben siehst du die grünen Blätter.','Zieh vorsichtig an den grünen Blättern.']
 ]
};
const matches=[
 ['hafer','Haferflocken werden aus platt gewalzten Haferkörnern gemacht.'],
 ['moehre','Möhren knacken. Geraspelt fühlen sie sich ganz anders an.'],
 ['joghurt','Milchsäurebakterien verwandeln Milch in Joghurt.'],
 ['kaese','Auch für Käse braucht man Milch. Er liefert Calcium für die Knochen.'],
 ['gurke','Gurken bestehen zum größten Teil aus Wasser.'],
 ['kicher','Aus gekochten Kichererbsen kannst du Hummus machen.'],
 ['kerne','Aus Kürbiskernen kann man Öl pressen.'],
 ['brot','Für Vollkornbrot wird auch die äußere Schicht des Korns genutzt.'],
 ['beeren','Die kleinen Pünktchen auf der Erdbeere sind ihre eigentlichen Früchte.'],
 ['paprika','Rote Paprika enthält Vitamin C. Das hilft dir, pflanzliches Eisen aufzunehmen.'],
 ['tofu','Die Grundlage für Tofu sind Sojabohnen.'],
 ['apfel','Manche Äpfel schmecken säuerlich, andere ganz süß.']
];
gardenCrops.baum.push(
 ['pfirsich','Die Frucht mit dem großen Stein hängt an einem Ast.','Schau oben zwischen den Blättern nach.'],
 ['orange','Orangen wachsen in einer grünen Krone und brauchen viel Sonne.','Du brauchst Äste und einen Stamm.']);
gardenCrops.beet.push(
 ['erbse','Erbsen liegen wie Perlen nebeneinander in einer grünen Hülse.','Du findest die Hülsen an rankenden Stängeln.'],
 ['brokkoli','Du erntest viele kleine Blütenknospen, bevor sie sich öffnen.','Die grünen Röschen sitzen ganz oben auf einem dicken Stiel.']);
gardenCrops.boden.push(['bete','Die rote Rübe steckt in der Erde. Auch an den Blattstielen kannst du die Farbe erkennen.','Zum Ernten ziehst du am Blattschopf.']);
matches.push(
 ['bete','Schon ein kleines Stück Rote Bete kann einen ganzen Dip rosa färben.'],
 ['linse','Linsen sind Hülsenfrüchte. Rote Linsen werden beim Kochen schnell weich.'],
 ['traube','Die Beeren an einer Weinrebe wachsen in Trauben zusammen.'],
 ['mais','Aus Mais lassen sich Waffeln und Fladen machen.'],
 ['brokkoli','Die kleinen Röschen bestehen aus ganz vielen Blütenknospen.']);
module.exports={gardenCrops,matches};
