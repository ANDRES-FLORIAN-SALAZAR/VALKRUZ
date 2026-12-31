// AQUÍ PERSONALIZAS VALKRUZ.
// Libros numerados de 0 (Génesis) a 65 (Apocalipsis).
var NIVELES=[
 {nombre:['Semilla'],para:['Para empezar'],desc:['Voz más lenta, letra grande y retos fáciles de 2 preguntas.'],preguntas:2,opciones:2,ritmo:0.88,letra:1.15},
 {nombre:['Discípulo'],para:['Para cada día'],desc:['Voz a ritmo normal, letra normal y retos de 3 preguntas.'],preguntas:3,opciones:3,ritmo:1,letra:1},
 {nombre:['Maestro'],para:['Para estudiar a fondo'],desc:['Voz algo más rápida, letra más pequeña y retos de 4 preguntas.'],preguntas:4,opciones:4,ritmo:1.05,letra:0.95}
];
var RANGOS=[[0,['Caminante']],[100,['Aprendiz']],[400,['Siervo']],[1000,['Guardián']],[2500,['Atalaya']],[6000,['Sabio']]];
// Portada propia por libro (si no hay, se dibuja). Pon tus archivos en la carpeta arte/.
var PORTADAS={};for(var i=0;i<66;i++)PORTADAS[i]='arte/b'+i+'.webp';PORTADAS[63]='arte/b62.webp';
// Sagas automáticas: cada vez que se abre la app salen otros libros de los 66 (ver descubrir() en app.js).
