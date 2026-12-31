(function(){
var KEY='lumbrera.v1';
var S={version:'rv',name:'Peregrino',level:null,style:'ver',lang:'es',voice:'natural',gender:'hombre',assistantSetupDone:false,autoQuiz:true,xp:0,quiz:{},notes:{},music:true,rate:1,done:{},pos:{},favs:[],lists:[],last:null,history:[]};
try{var saved=JSON.parse(localStorage.getItem(KEY));if(saved)for(var k in saved)S[k]=saved[k]}catch(e){}
S.lang='es';
S.voice='natural';
if(typeof S.assistantSetupDone!=='boolean')S.assistantSetupDone=false;
var warnedVoice=false;
var META=METAS.es,LI=0;
var DIC={};TXT.forEach(function(r){DIC[r[0]]=r[LI]});
function T(x){return DIC[x]!==undefined?DIC[x]:x}
document.documentElement.lang='es';
var GROUPS=[['Pentateuco',0,5],['Libros históricos',5,17],['Poéticos y sabiduría',17,22],['Profetas mayores',22,27],['Profetas menores',27,39],['Evangelios',39,43],['Historia de la Iglesia',43,44],['Cartas de Pablo',44,57],['Cartas generales',57,65],['Profecía',65,66]];
var TOTAL=META.reduce(function(a,m){return a+m[1].length},0);
var LOGROS=[
 ['Primer capítulo','Termina de escuchar tu primer capítulo.',20,function(){return Object.keys(S.done).length>=1}],
 ['Diez capítulos','Termina diez capítulos.',50,function(){return Object.keys(S.done).length>=10}],
 ['Primer reto perfecto','Responde bien todas las preguntas de un reto.',30,function(){return Object.keys(S.quiz).some(function(i){return S.quiz[i].perfect})}],
 ['Primer libro completo','Termina todos los capítulos de un libro.',100,function(){return bookLevel()>=1}],
 ['Los cuatro Evangelios','Termina Mateo, Marcos, Lucas y Juan.',150,function(){return [39,40,41,42].every(function(b){return doneIn(b)===META[b][1].length})}],
 ['Diez libros completos','Termina diez libros de la Biblia.',300,function(){return bookLevel()>=10}],
 ['Toda la Biblia','Termina los 66 libros.',1000,function(){return bookLevel()>=66}]
];
function checkLogros(){if(!S.logros)S.logros={};var nuevo=null;LOGROS.forEach(function(l){if(!S.logros[l[0]]&&l[3]()){S.logros[l[0]]=1;S.xp+=l[2];nuevo=l}});if(nuevo){save();toast('✦ '+T('Logro')+': '+T(nuevo[0])+' +'+nuevo[2]+' '+T('puntos'))}}
function vname(){return S.version==='vbl'?'Biblia Libre':'Reina-Valera 1909'}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
function svg(d){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>'}
var IC={home:'M3 11 12 3l9 8M5 10v10h5v-6h4v6h5V10',lib:'M7 3h12v14a3 3 0 0 1-3 3H6M7 3a2 2 0 0 0-2 2v12M3 17h11v1a2 2 0 0 1-4 2H6a3 3 0 0 1-3-3M9 8h6M9 12h6',saga:'M5 3h14v18l-7-4-7 4zM12 7v6M9 9h6',me:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M4 21c0-4 4-6 8-6s8 2 8 6',heart:'M12 20S4 15 4 9a4 4 0 0 1 8-2 4 4 0 0 1 8 2c0 6-8 11-8 11z',share:'M14 5l7 6-7 6v-4C8 13 5 15 3 19c0-7 4-10 11-10z',note:'M4 5h16v11H9l-5 4z',plus:'M12 5v14M5 12h14',grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',music:'M9 18V5l11-2v13M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0M20 16a3 3 0 1 1-6 0 3 3 0 0 1 6 0',book:'M12 6C9 4 6 4 3 5v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1zM12 6v14',style:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6'};
var NAV=[['home',IC.home,'Inicio'],['library',IC.lib,'Biblioteca'],['saga',IC.saga,'Descubre'],['me',IC.me,'Perfil']];
var ABR=META.map(function(m){var n=m[0].replace(' ','');return n.slice(0,/^\d/.test(n)?4:3)});
var sagas=META.map(function(m,b){var eps=[];for(var c=0;c<m[1].length;c++)eps.push(b+':'+c);return{name:m[0],img:PORTADAS[b],scene:'light',eps:eps}});
var _desc=null;
function shuf(l){for(var i=l.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=l[i];l[i]=l[j];l[j]=t}return l}
/* Cada vez que se abre la app salen otros 6 libros de los 66; no se repiten hasta recorrerlos todos */
function descubrir(){if(_desc)return _desc;var out=[],g=0,todo=bookLevel()>=66;if(!S.cola)S.cola=[];
 while(out.length<6&&g++<600){if(!S.cola.length){var all=[];for(var b=0;b<66;b++)all.push(b);S.cola=shuf(all)}var b=S.cola.shift();if(out.indexOf(b)<0&&(todo||doneIn(b)<META[b][1].length))out.push(b)}
 save();_desc=out;return out}
var STYLES={ver:T('Ver y escuchar'),leer:T('Solo leer'),oir:T('Solo escuchar')};
var testament=0,filter=-1;
function level(){return NIVELES[S.level===null?1:S.level]}
function rank(){var r=RANGOS[0][1],next=null;RANGOS.forEach(function(x){if(S.xp>=x[0])r=x[1];else if(!next)next=x});return{name:r[LI],next:next}}
function bookLevel(){var n=0;for(var b=0;b<66;b++)if(doneIn(b)===META[b][1].length)n++;return n}
function nextBook(){for(var b=0;b<66;b++)if(doneIn(b)<META[b][1].length)return b;return 0}
function sagaDone(g){return g.eps.filter(function(i){return S.done[i]}).length}
function sagaNext(g){for(var k=0;k<g.eps.length;k++)if(!S.done[g.eps[k]])return k;return 0}
var KEY='lumbrera.v1';
var $=function(i){return document.getElementById(i)};
var view=$('view'),nav=$('nav'),player=$('player'),modal=$('modal');
var route=['home'],stack=[],P=null;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function id(b,c){return b+':'+c}
function split(i){return i.split(':').map(Number)}
function title(i){var a=split(i);return META[a[0]][0]+' '+(a[1]+1)}
function doneIn(b){var n=0;for(var c=0;c<META[b][1].length;c++)if(S.done[id(b,c)])n++;return n}
function toast(t){var e=$('toast');e.textContent=t;e.className='on';clearTimeout(toast.t);toast.t=setTimeout(function(){e.className=''},2600)}
function load(b,cb){if(BIBLE[b])return cb();var s=document.createElement('script');s.src='b/'+(S.version==='vbl'?'vbl':'es')+'/'+b+'.js';s.onload=cb;s.onerror=function(){toast('No se pudo abrir el libro')};document.body.appendChild(s)}

/* ---------- pantallas ---------- */
function art(img,key){if(img)return '<img src="'+img+'" alt="">';var n=+key.slice(1);return '<span class="plate">'+(key.charAt(0)==='b'?EMB.book(n):EMB.saga(sagas[n].scene))+'</span>'}
function bar(a,b){return '<div class="bar"><i style="width:'+(100*a/b)+'%"></i></div>'}
function back_(){return '<button class="f btn" data-a="back">'+T('‹ Volver')+'</button>'}
function card(b){var n=META[b][1].length,d=doneIn(b);return '<button class="f card" data-a="series" data-v="'+b+'"><span class="pic">'+art(PORTADAS[b],'b'+b,180,244)+'<span class="t"><b'+(/[^ ]{11}/.test(META[b][0])?' class="long"':'')+'>'+META[b][0]+'</b></span>'+(d===n?'<em>'+T('✓ Vista')+'</em>':'')+'</span><small>'+T('Cap.')+' '+d+'/'+n+'</small><i class="mini"><u style="width:'+(100*d/n)+'%"></u></i></button>'}
function sagaCard(n){var g=sagas[n],d=sagaDone(g);return '<button class="f card" data-a="sagaview" data-v="'+n+'"><span class="pic">'+art(g.img,'s'+n,180,244)+'<span class="t"><b>'+g.name+'</b></span></span><small>'+T('Cap.')+' '+d+'/'+g.eps.length+'</small><i class="mini"><u style="width:'+(100*d/g.eps.length)+'%"></u></i></button>'}
function slide(n){var g=sagas[n];return '<button class="f slide" data-a="sagaview" data-v="'+n+'">'+art(g.img,'s'+n,480,270)+'<span class="t"><b>'+g.name+'</b><small>'+g.eps.length+' '+T('capítulos')+' · '+META[split(g.eps[0])[0]][0]+'</small></span></button>'}
function paint(){}
function books(a,z){var h='';for(var b=a;b<z;b++)h+=card(b);return h}
function levelBox(){var n=bookLevel(),b=nextBook();return '<button class="f row lvl" data-a="page" data-v="path"><span class="num">'+n+'</span><span class="g">'+T('Nivel')+' '+n+' '+T('de')+' 66<small>'+(n===66?T('¡Completaste toda la Biblia!'):T('Siguiente meta')+': '+META[b][0]+' '+doneIn(b)+'/'+META[b][1].length)+'</small>'+bar(n,66)+'</span></button>'}
function row(i,extra){var a=split(i);return '<div class="wrap"><button class="f row" data-a="play" data-v="'+i+'"><span class="g">'+title(i)+'<small>'+(S.done[i]?'✓':S.pos[i]?(S.pos[i]+1)+' / '+META[a[0]][1][a[1]]:META[a[0]][1][a[1]])+'</small></span>▶</button>'+(extra||'')+'</div>'}
function nextUp(){var l=S.last;if(!l)return '0:0';if(!S.done[l])return l;var a=split(l),b=a[0],c=a[1]+1;if(c>=META[b][1].length){b=(b+1)%66;c=0}return id(b,c)}
function sagaPage(n,sub_){var g=sagas[n],d=sagaDone(g),k=sagaNext(g);
 var h=(sub_?back_():'<h2>'+T('Para descubrir hoy')+'</h2>')+'<div class="hero">'+art(g.img,'s'+n,640,360)+'<div class="t"><h3>'+g.name+'</h3><small>'+g.eps.length+' '+T('capítulos')+'</small></div></div><button class="f btn gold wide" data-a="sagaplay" data-v="'+n+'|'+k+'">▶ '+(d===0?T('Comenzar el libro'):d===g.eps.length?T('Ver de nuevo'):T('Continuar en el capítulo')+' '+(k+1))+'</button><h2>'+(d===g.eps.length?T('✦ Saga completada'):T('Progreso')+': '+d+' '+T('de')+' '+g.eps.length)+'</h2>'+bar(d,g.eps.length);
 h+=g.eps.map(function(i,e){return '<button class="f row" data-a="sagaplay" data-v="'+n+'|'+e+'"><span class="num'+(S.done[i]?' ok':'')+'">'+(S.done[i]?'✓':e+1)+'</span><span class="g">'+T('Capítulo')+' '+(e+1)+'<small>'+title(i)+'</small></span>▶</button>'}).join('');return h}
function lessonBox(b){var l=LECCIONES[b];return '<div class="lesson"><h2>'+T('Lo que aprenderás')+'</h2><p>'+l[0]+'</p><small>'+T('Versículo clave')+' · '+META[b][0]+' '+l[1]+'</small><p class="key" id="key"></p></div>'}
function fillKey(b){load(b,function(){var p=LECCIONES[b][1].split(':'),e=$('key');if(e&&BIBLE[b][p[0]-1])e.textContent='«'+(BIBLE[b][p[0]-1][p[1]-1]||'')+'»'})}
var screens={
home:function(){var n=nextUp(),h='<header class="top"><img class="logo" src="arte/logo.png" alt="Valkruz"><button class="f chip on" data-a="levels">'+level().nombre[LI]+'</button></header>';
 h+='<div class="carousel">'+descubrir().map(slide).join('')+'</div>';
 h+='<button class="f row resume" data-a="play" data-v="'+n+'"><span class="g"><small>'+(S.last?T('Continuar viendo'):T('Comienza el camino'))+'</small>'+title(n)+'</span><span class="num">▶</span></button>'+levelBox();
 h+='<div class="chips">'+[['Todo',-1]].concat(GROUPS.map(function(g,i){return[g[0],i]})).map(function(c){return '<button class="f chip'+(filter===c[1]?' on':'')+'" data-a="filter" data-v="'+c[1]+'">'+T(c[0])+'</button>'}).join('')+'</div>';
 if(filter<0){GROUPS.forEach(function(g,i){if(i===0)h+='<h1 class="test">'+T('Antiguo Testamento')+'</h1>';if(i===5)h+='<h1 class="test">'+T('Nuevo Testamento')+'</h1>';h+='<h2>'+T(g[0])+'</h2><div class="grid">'+books(g[1],g[2])+'</div>'})}
 else h+='<h2>'+T(GROUPS[filter][0])+'</h2><div class="grid">'+books(GROUPS[filter][1],GROUPS[filter][2])+'</div>';
 return h},
library:function(){var h='<h1>'+T('Biblioteca')+'</h1><input class="f" id="q" placeholder="'+T('Buscar libros…')+'" autocomplete="off"><div id="res"></div><div id="lib"><div class="tabs"><button class="f'+(testament===0?' on':'')+'" data-a="testament" data-v="0">'+T('Antiguo Testamento')+'</button><button class="f'+(testament===1?' on':'')+'" data-a="testament" data-v="1">'+T('Nuevo Testamento')+'</button></div><div class="icons">';
 for(var b=testament?39:0;b<(testament?66:39);b++)h+='<button class="f book'+(doneIn(b)===META[b][1].length?' ok':'')+'" data-a="series" data-v="'+b+'" aria-label="'+META[b][0]+'">'+(PORTADAS[b]?'<img src="'+PORTADAS[b]+'" alt="">':EMB.book(b))+'<small>'+META[b][0]+'</small></button>';
 return h+'</div></div>'},
saga:function(){var d=descubrir();return sagaPage(d[0])+'<h2>'+T('Más para descubrir')+'</h2><div class="grid">'+d.slice(1).map(sagaCard).join('')+'</div>'},
sagaview:function(n){return sagaPage(+n,true)},
series:function(b){b=+b;var v=META[b][1],d=doneIn(b),first=0;while(first<v.length&&S.done[id(b,first)])first++;if(first>=v.length)first=0;
 var h=back_()+'<div class="hero">'+art(PORTADAS[b],'b'+b,640,360)+'<div class="t"><h3>'+META[b][0]+'</h3><small>'+T('Libro')+' '+(b+1)+' '+T('de')+' 66 · '+v.length+' '+T('capítulos')+'</small></div></div><button class="f btn gold wide" data-a="play" data-v="'+id(b,first)+'">▶ '+(d===0?T('Comenzar'):d===v.length?T('Ver de nuevo'):T('Continuar en el capítulo')+' '+(first+1))+'</button>'+lessonBox(b);
 h+='<h2>'+(d===v.length?T('✦ Serie completada'):T('Progreso')+': '+d+' '+T('de')+' '+v.length)+'</h2>'+bar(d,v.length)+'<button class="f btn" data-a="markbook" data-v="'+b+'">'+(d===v.length?T('Reiniciar progreso'):T('Marcar toda como vista'))+'</button><h2>'+T('Capítulos')+'</h2><div class="eps">';
 v.forEach(function(n,c){var i=id(b,c);h+='<button class="f ep'+(S.done[i]?' done':S.pos[i]!==undefined?' part':'')+'" data-a="play" data-v="'+i+'">'+(c+1)+'</button>'});
 return h+'</div>'},
path:function(){var n=bookLevel(),h=back_()+'<h1>'+T('Tu camino por la Biblia')+'</h1><p class="sub">'+T('Cada libro que terminas sube un nivel.')+'</p>'+levelBox().replace('data-a="page" data-v="path"','data-a="series" data-v="'+nextBook()+'"')+'<div class="path">';
 for(var b=0;b<66;b++){var full=doneIn(b)===META[b][1].length;h+='<button class="f node'+(full?' ok':b===nextBook()?' next':'')+'" data-a="series" data-v="'+b+'"><i>'+(full?'✓':b+1)+'</i><small>'+META[b][0]+'</small></button>'}return h+'</div>'},
favs:function(){var h=back_()+'<h1>'+T('Favoritos')+'</h1>';if(!S.favs.length)return h+'<div class="empty">'+T('Toca «Me gusta» en un capítulo para guardarlo aquí.')+'</div>';return h+S.favs.map(function(i){return row(i,'<button class="f x" data-a="unfav" data-v="'+i+'">✕</button>')}).join('')},
lists:function(){var h=back_()+'<h1>'+T('Mis listas')+'</h1><button class="f btn gold" data-a="newlist">'+T('＋ Nueva lista')+'</button><div style="margin-top:14px">';
 if(!S.lists.length)h+='<div class="empty">'+T('Crea listas como «Para dormir» o «Fe y esperanza».')+'</div>';
 S.lists.forEach(function(l,n){h+='<div class="wrap"><button class="f row" data-a="list" data-v="'+n+'"><span class="g">'+esc(l.name)+'<small>'+l.items.length+' '+T('capítulos')+'</small></span>›</button><button class="f x" data-a="dellist" data-v="'+n+'">✕</button></div>'});return h+'</div>'},
list:function(n){var l=S.lists[+n];if(!l)return screens.lists();var h=back_()+'<h1>'+esc(l.name)+'</h1>';if(!l.items.length)return h+'<div class="empty">'+T('Lista vacía. Usa «Lista» mientras ves un capítulo.')+'</div>';
 return h+l.items.map(function(i){return row(i,'<button class="f x" data-a="unlist" data-v="'+n+'|'+i+'">✕</button>')}).join('')},
notes:function(){var h=back_()+'<h1>'+T('Mis notas')+'</h1>',k=Object.keys(S.notes);if(!k.length)return h+'<div class="empty">'+T('Usa «Comentar» en un capítulo para escribir lo que aprendiste.')+'</div>';
 return h+k.map(function(i){return '<button class="f row" data-a="play" data-v="'+i+'"><span class="g">'+title(i)+'<small>'+esc(S.notes[i])+'</small></span>▶</button>'}).join('')},
me:function(){var eps=Object.keys(S.done).length,full=[],prog=[];for(var b=0;b<66;b++){var d=doneIn(b);if(d===META[b][1].length)full.push(b);else if(d)prog.push(b)}
 var r=rank(),gosp=[39,40,41,42].every(function(b){return doneIn(b)===META[b][1].length});
 var h='<div class="me"><button class="f avatar" data-a="avatar" aria-label="Avatar"><img src="'+(S.avatar||'arte/simbolo.png')+'" alt=""></button><br><small>'+T('Toca la imagen para cambiarla')+'</small><h1>'+esc(S.name)+'</h1><small>'+r.name+' · '+S.xp+' '+T('puntos')+(r.next?' · '+T('faltan')+' '+(r.next[0]-S.xp)+' '+T('para')+' '+r.next[1][LI]:'')+'</small><br><button class="f btn" data-a="rename">'+T('Cambiar nombre')+'</button></div>'+levelBox();
 h+='<h2>'+T('Mi biblioteca')+'</h2><div class="tiles">'+[['favs',IC.heart,'Favoritos',S.favs.length],['lists',IC.grid,'Mis listas',S.lists.length],['notes',IC.note,'Mis notas',Object.keys(S.notes).length]].map(function(t){return '<button class="f" data-a="page" data-v="'+t[0]+'">'+svg(t[1])+'<b>'+t[3]+'</b>'+T(t[2])+'</button>'}).join('')+'</div>';
 
 checkLogros();h+='<h2>'+T('Logros')+'</h2><p class="sub">'+T('Cada logro te da puntos una sola vez. Los puntos suben tu rango: Caminante, Aprendiz, Siervo, Guardián, Atalaya y Sabio.')+'</p>'+LOGROS.map(function(l){var ok=!!(S.logros&&S.logros[l[0]]);return '<div class="row logro'+(ok?' on':'')+'"><span class="g">'+(ok?'✦ ':'○ ')+T(l[0])+'<small>'+T(l[1])+'</small></span><b>+'+l[2]+'</b></div>'}).join('')+'<p class="sub">'+T('Puntos: 5 por capítulo nuevo, 10 por cada respuesta correcta en un reto y 50 al terminar un libro.')+'</p>';
 h+='<h2>'+T('Mi recorrido')+': '+(100*eps/TOTAL).toFixed(1)+'% · '+full.length+'/66 '+T('libros')+'</h2>'+bar(eps,TOTAL);
 if(full.length)h+='<h2>'+T('Series completadas')+'</h2><div class="grid">'+full.map(card).join('')+'</div>';
 if(prog.length)h+='<h2>'+T('En progreso')+'</h2><div class="grid">'+prog.map(card).join('')+'</div>';
 if(S.history.length)h+='<h2>'+T('Visto recientemente')+'</h2>'+S.history.slice(0,6).map(function(i){return row(i)}).join('')+'<button class="f btn" data-a="clearhist">'+T('Borrar historial')+'</button>';
 return h+'<p class="sub" style="margin-top:22px">Valkruz 5.7 · '+vname()+'.<br>'+(S.version==='vbl'?'Versión Biblia Libre © 2018–2020 Jonathan Gallagher y Shelly Barrios de Avila, licencia CC BY-SA 4.0 (ebible.org). Se quitaron las notas al pie.<br>':'')+T('Sin anuncios, pagos ni registro. Funciona sin Internet.')+'</p>'},
settings:function(){var h=back_()+'<div class="settings-page-title"><span class="gear-large">⚙</span><div><h1>Configuración</h1><p class="sub">Personaliza VALKRUZ a tu manera.</p></div></div>';
 h+='<section class="settings-section"><h2>Asistente de voz</h2><p class="sub">El asistente seleccionado leerá los capítulos y te acompañará en VALKRUZ.</p>'+['hombre','mujer'].map(function(g){var n=g==='mujer'?'Lucía':'Marcos';return '<button class="f row assistant-setting'+(S.gender===g?' selected':'')+'" data-a="gender" data-v="'+g+'"><span class="g"><b>'+n+'</b><small>Voz '+(g==='mujer'?'femenina':'masculina')+'</small></span><span>'+(S.gender===g?'✓':'○')+'</span></button>'}).join('')+'<button class="f btn gold wide" data-a="testvoice">▶ Escuchar asistente seleccionado</button></section>';
 h+='<section class="settings-section"><h2>Lectura bíblica</h2><button class="f btn'+(S.version!=='vbl'?' on':'')+'" data-a="version" data-v="rv">Reina-Valera 1909</button><button class="f btn'+(S.version==='vbl'?' on':'')+'" data-a="version" data-v="vbl">Biblia Libre</button><button class="f row" data-a="levels"><span class="g">Modo de estudio<small>'+level().nombre[LI]+' · Toca para cambiar</small></span>›</button><button class="f row" data-a="style"><span class="g">Estilo de lectura<small>'+STYLES[S.style]+' · Toca para cambiar</small></span>›</button></section>';
 h+='<section class="settings-section"><h2>Experiencia</h2><button class="f btn'+(S.music?' on':'')+'" data-a="music">Música ambiental: '+T(S.music?'sí':'no')+'</button><button class="f btn'+(S.autoQuiz?' on':'')+'" data-a="autoquiz">Reto automático: '+T(S.autoQuiz?'sí':'no')+'</button></section>';
 h+='<p class="sub">Los cambios se guardan automáticamente en este dispositivo.</p>';return h}
};
function render(keep){var y=keep?window.pageYOffset:0,fa=keep&&document.activeElement,sel=fa&&fa.getAttribute&&fa.getAttribute('data-a')?'[data-a="'+fa.getAttribute('data-a')+'"][data-v="'+fa.getAttribute('data-v')+'"]':null;
 view.innerHTML=screens[route[0]](route[1]);paint();if(route[0]==='series')fillKey(+route[1]);
 var tab={series:'library',path:'me',sagaview:'saga',favs:'me',lists:'me',list:'me',notes:'me',settings:'settings'}[route[0]]||route[0];
 nav.innerHTML='<img class="logo" src="arte/logo.png" alt="Valkruz">'+NAV.map(function(n){return '<button class="f'+(n[0]===tab?' on':'')+'" data-a="tab" data-v="'+n[0]+'">'+svg(n[1])+'<span>'+T(n[2])+'</span></button>'}).join('');
 window.scrollTo(0,y);if($('q'))$('q').oninput=search;
 var t=sel&&document.querySelector(sel);(t||view.querySelector('.f.gold')||view.querySelector('.f:not(input)')||nav.querySelector('.f.on')).focus({preventScroll:true})}
function go(r,tab){if(tab)stack=[];else stack.push([route,window.pageYOffset]);route=r;render()}
function norm(s){return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g,'').trim()}
function search(){var q=norm($('q').value),m=q.match(/^(.*?)\s*(\d+)?$/),name=m[1],ch=+m[2]||0,h='';
 if(q&&/^\d$/.test(q))name=q,ch=0;
 var hits=[];META.forEach(function(x,b){if(name&&norm(x[0]).indexOf(name)>=0)hits.push(b)});
 var found=[];
 if(ch)h=hits.filter(function(b){return ch<=META[b][1].length}).map(function(b){return row(id(b,ch-1))}).join('');
 else h='<div class="grid">'+found.map(sagaCard).join('')+hits.map(card).join('')+'</div>';
 $('lib').hidden=!!q;$('res').innerHTML=!q?'':hits.length||found.length?h:'<div class="empty">'+T('Sin resultados')+'</div>';paint()}

/* ---------- ventanas ---------- */
function closeModal(){modal.hidden=true;modal.innerHTML='';if(P)focusPlayer();else render(true)}
function open(html){modal.innerHTML='<div class="box">'+html+'<button class="f btn" data-a="close">'+T('Cerrar')+'</button></div>';modal.hidden=false;modal.querySelector('.f').focus()}
function ask(label,value,cb){open('<h2 style="margin-top:0">'+label+'</h2><input class="f" id="ask" maxlength="30" value="'+esc(value)+'"><button class="f btn gold" data-a="ok">'+T('Guardar')+'</button>');
 ask.cb=function(){var v=$('ask').value.trim();if(!v)return toast(T('Escribe un nombre'));modal.hidden=true;cb(v)};$('ask').onkeydown=function(e){if(e.key==='Enter'){e.preventDefault();e.stopPropagation();ask.cb()}}}
function pickList(i){open('<h2 style="margin-top:0">'+T('Guardar en')+' · '+title(i)+'</h2>'+S.lists.map(function(l,n){return '<button class="f row" data-a="addto" data-v="'+n+'|'+i+'"><span class="g">'+esc(l.name)+'</span>'+(l.items.indexOf(i)>=0?'✓':'＋')+'</button>'}).join('')+'<button class="f btn gold" data-a="newwith" data-v="'+i+'">'+T('＋ Nueva lista')+'</button>')}

/* ---------- música ambiental generada ---------- */
var AC=null,master=null,chordTimer=null;
var Music={start:function(){if(!S.music||chordTimer)return;try{if(!AC){AC=new (window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.connect(AC.destination)}AC.resume();master.gain.value=.03;
 var chords=[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,196,246.9]],n=0;
 var play=function(){var t=AC.currentTime;chords[n++%4].forEach(function(f){var o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.4,t+2);g.gain.linearRampToValueAtTime(0,t+7);o.connect(g);g.connect(master);o.start(t);o.stop(t+7.1)})};
 play();chordTimer=setInterval(play,5500)}catch(e){}},
 stop:function(){clearInterval(chordTimer);chordTimer=null;if(AC)AC.suspend()}};

/* ---------- reproductor: escenas actuadas ---------- */
var uid=0,mouth=0,mouthAt=0,warned=false;
function native_(){return window.Android}
function play(i,sg){var a=split(i);load(a[0],function(){
 var verses=BIBLE[a[0]][a[1]],start=S.pos[i]&&S.pos[i]<verses.length?S.pos[i]:0,g=sg===undefined?null:sagas[sg];
 P={i:i,b:a[0],c:a[1],v:start,verses:verses,paused:false,ended:false,saga:g?sg:undefined,seg:0};
 S.last=i;S.history=[i].concat(S.history.filter(function(x){return x!==i})).slice(0,30);save();
 player.hidden=false;player.className='st-'+S.style;document.body.style.overflow='hidden';
 function btn(a_,ic,label,idd){return '<button class="f act" data-a="'+a_+'"'+(idd?' id="'+idd+'"':'')+'>'+svg(ic)+'<small>'+T(label)+'</small></button>'}
 var name=g?g.name:META[P.b][0],num=g?g.eps.indexOf(i)+1:P.c+1,total=g?g.eps.length:META[P.b][1].length;
 var pic=P.saga!==undefined?sagas[P.saga].img:PORTADAS[P.b];
 player.innerHTML='<div class="photo" id="cine"></div>'+'<div class="shade" data-a="toggle"></div><div class="ptop"><button class="f ico" data-a="close-player">‹</button><div class="g"><span id="who"></span></div><button class="f chip" data-a="style" id="sty"></button></div><div class="verse" id="verse"></div>'+
 '<div class="side">'+btn('fav',IC.heart,'Me gusta','fav')+btn('share',IC.share,'Compartir')+btn('note',IC.note,'Comentar')+btn('addlist',IC.plus,'Lista')+btn('episodes',IC.grid,'Capítulos')+btn('music',IC.music,'Música','mus')+'</div>'+
 '<div class="sheet"><div class="bar"><i id="prog"></i></div><p><small>'+T('Viendo:')+'</small> '+esc(name.toUpperCase())+' | '+T('Cap.')+' '+num+'<small> '+T('de')+' '+total+'</small></p><div class="ctl"><button class="f ico" data-a="prev-ep">⏮</button><button class="f ico" data-a="prev-v">‹</button><button class="f ico" id="pp" data-a="toggle">❚❚</button><button class="f ico" data-a="next-v">›</button><button class="f ico" data-a="next-ep">⏭</button></div><button class="f btn gold wide" data-a="passage">'+svg(IC.book)+' '+T('Ver pasaje fuente')+' ('+title(i)+')</button></div>';
 flags();if(native_())Android.keepOn(true);Music.start();Cine.start($('cine'),{img:pic,book:P.b,chapter:P.c,title:g?g.name:META[P.b][0],sub:T('Capítulo')+' '+(g?g.eps.indexOf(P.i)+1:P.c+1)});
 showVerse();focusPlayer()})}

/* quién habla en cada versículo */
var W='A-Za-zÀ-ÖØ-öø-ÿ';
var NAMES=[['god',/(Jehová|JEHOVÁ|Dios|Señor Jehová)/],['jesus',/(Jesús)/],['moises',/(Moisés)/],['aaron',/(Aarón)/],['abraham',/(Abraham|Abram)/],['noe',/(Noé)/],['jose',/(José|Joseph)/],['david',/(David|Davi)/],['salomon',/(Salomón|Solomon|Salomão)/],['rey',/(Saúl|Saul|Faraón|Pharaoh|Faraó|[Ee]l rey|[Tt]he king|[Oo] rei)/],['samuel',/(Samuel)/],['josue',/(Josué|Joshua)/],['sanson',/(Sansón|Samson|Sansão)/],['rut',/(Ruth|Rute|Rut)/],['ester',/(Esther|Ester)/],['job',/(Job|Jó)/],['daniel',/(Daniel)/],['elias',/(Elías|Elijah|Elias|Eliseo|Elisha|Eliseu)/],['isaias',/(Isaías|Isaiah)/],['jonas',/(Jonás|Jonah|Jonas)/],['pedro',/(Pedro|Peter)/],['pablo',/(Pablo|Paul|Paulo|Saulo)/],['juan',/(Juan|John|João)/],['maria',/(María|Mary|Maria)/],['nehemias',/(Nehemías|Nehemiah|Neemias)/],['adan',/(Adam|Adán|Adão)/],['mujer',/([Ll]a mujer|[Tt]he woman|[Aa] mulher)/],['pueblo',/([Ee]l pueblo|[Tt]he people|[Oo] povo)/]];
var VERB=/(dijo|dijeron|respondió|respondieron|diciendo|preguntó|decía|dice|clamó)/;
function findName(t,last){var best=null,pos=last?-1:1e9;NAMES.forEach(function(n){var re=new RegExp('(^|[^'+W+'])'+n[1].source+'(?![A-Za-zà-öø-ÿ])','g'),m;while((m=re.exec(t))){var p=m.index;if(last?p>pos:p<pos){pos=p;best=n[0]}}});return best}
function speakerIn(intro){var m=intro.match(VERB);if(!m)return findName(intro,false);var before=intro.slice(Math.max(0,m.index-28),m.index);return findName(before,true)||findName(intro.slice(m.index),false)||findName(intro,false)}
/* devuelve trozos [hablante, texto, personaje] */
function segments(verses,v){var text=verses[v],out=[],i;
 var re=/^(.{0,150}?(?:dijo|dijeron|respondió|respondieron|diciendo|preguntó|decía|dice|clamó)[^:]{0,70}:)\s*(.+)$/i,m=text.match(re);
 if(m)return[[0,m[1],null],[1,m[2],speakerIn(m[1])]];
 if(v>0&&/:$/.test(verses[v-1]))return[[1,text,speakerIn(verses[v-1])]];
 return[[0,text,null]]}
function cast(segs){var talk=segs.filter(function(s){return s[0]===1})[0];
 var el=$('who');if(!el)return;var who=talk?talk[2]:null,label='';
 if(talk){var m=who&&who!=='god'?P.verses[Math.max(0,P.v-1)]+' '+P.verses[P.v]:'';var found=null;if(m){NAMES.forEach(function(n){if(n[0]===who){var r=m.match(n[1]);if(r)found=r[1]}})}label=T('Habla')+': '+(who==='god'?T('Dios'):found||'…')}else label=T('Narrador');
 el.textContent=label==='Habla: …'?'':label}
function focusPlayer(){var e=document.querySelector('#end .f')||$('pp');if(e)e.focus()}
function flags(){if(!P)return;$('fav').className='f act'+(S.favs.indexOf(P.i)>=0?' on':'');$('mus').className='f act'+(S.music?' on':'');$('sty').textContent=STYLES[S.style];$('pp').textContent=P.paused?'▶':'❚❚'}
function silence(){uid++;mouth=0;if(P)clearTimeout(P.timer);if(native_())Android.stop()}
function showVerse(){silence();var text=P.verses[P.v],el=$('verse');
 if(!text){var me0=uid;P.timer=setTimeout(function(){advance(me0)},50);return}
 var segs=P.segs=segments(P.verses,P.v),n=0;
 el.style.fontSize=Math.round((text.length>330?17:text.length>200?19:23)*level().letra*(S.style==='leer'?1.1:1))+'px';
 el.innerHTML='<sup>'+(P.v+1)+'</sup>'+segs.map(function(s){return s[1].split(' ').map(function(w){return '<span class="'+(s[0]?'say':'')+'" style="animation-delay:'+(n++*.08).toFixed(2)+'s">'+esc(w)+' </span>'}).join('')}).join('');
 Cine.shot(text,P.v);cast(segs);$('prog').style.width=(100*(P.v+1)/P.verses.length)+'%';
 S.pos[P.i]=P.v;save();speak()}
function clean(t){var m={'á':'a','é':'e','í':'i','ó':'o','ú':'u','Á':'A','É':'E','Í':'I','Ó':'O','Ú':'U'},f=function(x,a,b){return a+m[b]};
 t=(t.normalize?t.normalize('NFC'):t).replace(/[âêîôû]/g,function(c){return{'â':'a','ê':'e','î':'i','ô':'o','û':'u'}[c]});
 t=t.replace(/(^|[^A-Za-zÀ-ÿ])([áéíóúÁÉÍÓÚ])(?![A-Za-zÀ-ÿ])/g,f).replace(/(^|[^A-Za-zÀ-ÿ])([áéíóúÁÉÍÓÚ])(?![A-Za-zÀ-ÿ])/g,f);
 t=t.replace(/[A-ZÁÉÍÓÚÜÑ]{2,}/g,function(m){return m.charAt(0)+m.slice(1).toLowerCase()});
 t=t.replace(/[\[\]\(\)¶«»"“”]/g,'').replace(/\s*—\s*/g,', ').replace(/\s+/g,' ').trim();
 t=t.replace(/:\s+(?=[a-záéíóúñ])/g,', ');
 if(!/[.!?;:,…]$/.test(t))t+='.';
 return t}
function applyVoice(){if(native_())Android.setMaleVoice(S.gender!=='mujer')}
function assistantName(){return S.gender==='mujer'?'Lucía':'Marcos'}
function speakAssistant(text){if(!native_())return;applyVoice();warnedVoice=false;Android.say(JSON.stringify([[0,text]]),S.lang,0.95,'0')}
function assistantSetup(){
 var h='<div class="welcome-mark">✦</div><p class="welcome-kicker">BIENVENIDO A</p><h1 class="welcome-title">VALKRUZ</h1><p class="welcome-copy">Tu camino por las Escrituras comienza aquí. Elige quién te acompañará y leerá los capítulos contigo. Podrás cambiarlo cuando quieras desde el engranaje de configuración.</p>';
 h+='<h2>ELIGE TU ASISTENTE DE VOZ</h2><div class="assistant-options">';
 h+='<button class="f assistant-option'+(S.gender==='hombre'?' selected':'')+'" data-a="selectassistant" data-v="hombre"><span class="assistant-avatar">♂</span><b>Marcos</b><small>Voz masculina · cálida y serena</small><span class="assistant-actions"><span data-a="previewassistant" data-v="hombre">▶ Escuchar</span><strong>'+(S.gender==='hombre'?'✓ Seleccionado':'Elegir')+'</strong></span></button>';
 h+='<button class="f assistant-option'+(S.gender==='mujer'?' selected':'')+'" data-a="selectassistant" data-v="mujer"><span class="assistant-avatar">♀</span><b>Lucía</b><small>Voz femenina · suave y cercana</small><span class="assistant-actions"><span data-a="previewassistant" data-v="mujer">▶ Escuchar</span><strong>'+(S.gender==='mujer'?'✓ Seleccionada':'Elegir')+'</strong></span></button></div>';
 h+='<button class="f btn gold wide" data-a="finishassistant">Comenzar mi camino</button><p class="welcome-foot">La voz elegida narrará las lecturas y podrá cambiarse en cualquier momento.</p>';
 modal.innerHTML='<div class="box welcome-box">'+h+'</div>';modal.hidden=false;
}
function assistantSettings(){
 open('<div class="settings-heading"><span class="gear-large">⚙</span><div><h2 style="margin:0">Configuración</h2><small>Asistente de voz</small></div></div><p class="sub">El asistente seleccionado leerá los capítulos y te acompañará en VALKRUZ.</p>'+['hombre','mujer'].map(function(g){var n=g==='mujer'?'Lucía':'Marcos';return '<button class="f row assistant-setting'+(S.gender===g?' selected':'')+'" data-a="gender" data-v="'+g+'"><span class="g"><b>'+n+'</b><small>Voz '+(g==='mujer'?'femenina':'masculina')+'</small></span><span>'+(S.gender===g?'✓':'○')+'</span></button>'}).join('')+'<button class="f btn gold wide" data-a="testvoice">▶ Escuchar asistente seleccionado</button><p class="sub">La preferencia se guarda automáticamente en este dispositivo.</p>');
}
function playWelcome(){var text=S.gender==='mujer'?'¡Hola, '+S.name+'! Qué alegría tenerte aquí. Soy Lucía y estaré encantada de acompañarte en tu camino por las Escrituras.':'Hola, '+S.name+'. Bienvenido a VALKRUZ. Soy Marcos y estaré aquí para acompañarte en tu camino por las Escrituras.';speakAssistant(text)}
function voiceSegs(segs){return JSON.stringify(segs.map(function(s){return[s[0],clean(s[1])]}))}
function curRate(){return 1}
function speak(){if(!P||P.paused)return;var me=++uid,text=P.verses[P.v],rate=curRate(),wait=Math.max(3500,text.length*75/rate);
 if(S.style!=='leer'&&native_()){
  if(Android.say(voiceSegs(P.segs),S.lang,rate,String(me))){
   if(!warned){warned=true;toast(T('Preparando la voz…'))}
   if(P.v+1<P.verses.length&&P.verses[P.v+1])Android.prefetch(voiceSegs(segments(P.verses,P.v+1)),S.lang,rate);
   P.timer=setTimeout(function(){advance(me)},wait*3+30000);return}
  missingVoice()}
 P.timer=setTimeout(function(){advance(me)},wait)}
function missingVoice(){if(warnedVoice)return;warnedVoice=true;if(P)toggle(true);toast('La voz no pudo iniciar')}
window.onMouth=function(){};
window.onNeuralFailed=function(i,why){if(warnedVoice)return;warnedVoice=true;if(P)toggle(true);open('<h2 style="margin-top:0">'+T('La voz natural no pudo iniciar')+'</h2><p class="q">'+T('Toma una foto de este mensaje y envíamela.')+'</p><p class="sub">'+esc(String(why))+'</p>')};
function advance(me){if(!P||P.paused||me!==uid)return;clearTimeout(P.timer);
 if(P.v<P.verses.length-1){P.v++;showVerse()}else finish()}
window.onSpeechDone=function(i){var me=+i;if(P&&me===uid){clearTimeout(P.timer);P.timer=setTimeout(function(){advance(me)},450)}};
function finish(){silence();var first=!S.done[P.i],before=bookLevel();S.done[P.i]=1;delete S.pos[P.i];if(first)S.xp+=5;save();
 var g=P.saga===undefined?null:sagas[P.saga],whole=g?sagaDone(g)===g.eps.length:doneIn(P.b)===META[P.b][1].length,up=bookLevel()>before,n=bookLevel();
 P.ended=true;if(up)S.xp+=50,save();checkLogros();
 var d=document.createElement('div');d.className='end';d.id='end';
 var head=up?'<div class="medal">'+n+'</div><h3>'+T('¡Subiste de nivel!')+'</h3><p>'+(n===66?T('¡Completaste toda la Biblia!'):T('Nivel')+' '+n+' '+T('de')+' 66')+'</p><p class="sub">'+T('Aprendiste')+': '+LECCIONES[P.b][0]+'</p>':'<h3>'+(whole&&first?T(g?'✦ ¡Saga completada! ✦':'✦ ¡Serie completada! ✦'):T('Capítulo completado ✓'))+'</h3><p class="sub">'+title(P.i)+(first?' · +5 '+T('puntos'):'')+'</p>';
 d.innerHTML=head+'<button class="f btn gold" data-a="quiz">'+T('Reto')+' · '+level().nombre[LI]+'</button><button class="f btn" data-a="next-ep">'+T('Siguiente ▶')+'</button><button class="f btn" data-a="replay">'+T('Repetir')+'</button><p class="sub" id="auto"></p>';
 player.appendChild(d);d.querySelector('.f').focus();
 var last=g?g.eps.indexOf(P.i)===g.eps.length-1:P.c===META[P.b][1].length-1,me=uid;
 if(up||(whole&&first))return;
 if(S.autoQuiz&&first){P.timer=setTimeout(function(){if(P&&me===uid&&modal.hidden)quiz()},1500);return}
 if(!last){$('auto').textContent=T('El siguiente comienza en unos segundos');P.timer=setTimeout(function(){if(P&&me===uid&&modal.hidden)step(1)},7000)}}
function step(d){if(!P)return;
 if(P.saga!==undefined){var g=sagas[P.saga],k=g.eps.indexOf(P.i)+d;if(k<0)return toast(T('Es el primer capítulo'));if(k>=g.eps.length)return toast(T('Fin del libro'));var sg=P.saga;silence();return play(g.eps[k],sg)}
 var b=P.b,c=P.c+d;if(c<0){if(b===0)return toast(T('Es el primer capítulo'));b--;c=META[b][1].length-1}if(c>=META[b][1].length){if(b===65)return toast(T('¡Llegaste al final de la Biblia!'));b++;c=0}silence();play(id(b,c))}

/* ---------- retos de aprendizaje: preguntas sacadas del propio capítulo ---------- */
var WORD=/[A-Za-zÀ-ÖØ-öø-ÿ]+/g,Q=null;
function mix(a){for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t}return a}
function short_(t){var w=t.split(' ');return w.length>9?w.slice(0,9).join(' ')+'…':t}
function makeQuiz(verses,lv){
 var pool={},qs=[];verses.forEach(function(v){(v.match(WORD)||[]).forEach(function(w){if(w.length>4&&w===w.toLowerCase())pool[w]=1})});pool=Object.keys(pool);
 var order=mix(verses.map(function(v,i){return i}).filter(function(i){return verses[i]}));
 if(lv.opciones===4&&verses.length>4){var n=order.filter(function(i){return i<verses.length-1&&verses[i+1]})[0],right=short_(verses[n+1]),opts=[right];
  order.forEach(function(i){var o=short_(verses[i]);if(opts.length<4&&i!==n&&opts.indexOf(o)<0)opts.push(o)});
  if(n!==undefined)qs.push({q:T('¿Qué versículo sigue a este?')+' «'+verses[n]+'»',opts:mix(opts),a:right,ref:n+2})}
 order.forEach(function(i){if(qs.length>=lv.preguntas)return;
  var words=(verses[i].match(WORD)||[]).filter(function(w){return w.length>4&&w===w.toLowerCase()});if(!words.length)return;
  var right=words[Math.floor(Math.random()*words.length)];
  var others=mix(pool.filter(function(w){return w!==right})).slice(0,lv.opciones-1);if(others.length<lv.opciones-1)return;
  var re=new RegExp('(^|[^A-Za-zÀ-ÖØ-öø-ÿ])'+right+'(?![A-Za-zÀ-ÖØ-öø-ÿ])');
  qs.push({q:T('Completa el versículo')+' '+(i+1)+': «'+verses[i].replace(re,'$1_____')+'»',opts:mix(others.concat(right)),a:right,ref:i+1})});
 return qs}
function quiz(){silence();Q={list:makeQuiz(P.verses,level()),n:0,ok:0};if(!Q.list.length)return toast(T('Este capítulo es muy corto para un reto'));ask_()}
function ask_(){var q=Q.list[Q.n];open('<small class="sub">'+T('Pregunta')+' '+(Q.n+1)+' '+T('de')+' '+Q.list.length+'</small><p class="q">'+esc(q.q)+'</p>'+q.opts.map(function(o,k){return '<button class="f row" data-a="answer" data-v="'+k+'"><span class="g">'+esc(o)+'</span></button>'}).join(''))}
function result(){var n=Q.list.length,old=S.quiz[P.i]||{best:0},gain=Math.max(0,Q.ok-old.best)*10;S.xp+=gain;S.quiz[P.i]={best:Math.max(Q.ok,old.best),perfect:old.perfect||Q.ok===n};save();checkLogros();
 open('<h2 style="margin-top:0">'+(Q.ok===n?'✦ ¡Perfecto!':'Reto terminado')+'</h2><p class="q">'+Q.ok+' de '+n+' correctas'+(gain?' · +'+gain+' puntos':'')+'</p><button class="f btn gold" data-a="quiz">Intentar otra vez</button>')}
function chooseLevel(){open('<h2 style="margin-top:0">¿Cómo quieres aprender?</h2><p class="sub">Elige el modo de estudio. Cambia el tamaño de la letra y cuántas preguntas tiene cada reto. Puedes cambiarlo cuando quieras.</p>'+NIVELES.map(function(l,n){return '<button class="f row'+(S.level===n?' sel':'')+'" data-a="setlevel" data-v="'+n+'"><span class="g">'+l.nombre[LI]+' · '+l.para[LI]+'<small>'+l.desc[LI]+'</small></span></button>'}).join(''))}
function verse(d){if(!P||P.ended)return;var n=P.v+d;if(n<0)return;if(n>=P.verses.length)return finish();P.v=n;showVerse()}
function toggle(force){if(!P||P.ended)return;P.paused=force===undefined?!P.paused:force;Cine.pause(P.paused);if(P.paused){silence();Music.stop()}else{Music.start();speak()}flags()}
function closePlayer(){if(!P)return;silence();Cine.stop();Music.stop();P=null;player.hidden=true;player.innerHTML='';document.body.style.overflow='';if(native_())Android.keepOn(false);render(true)}
window.onAppPause=function(){if(!P)return;if(P.ended){silence();Music.stop()}else toggle(true)};

/* ---------- acciones ---------- */
function flip(a,x){var n=a.indexOf(x);if(n>=0)a.splice(n,1);else a.unshift(x);return n<0}
var actions={
 tab:function(v){go([v],true)},series:function(v){go(['series',v])},list:function(v){go(['list',v])},back:back,play:function(v){play(v)},
 page:function(v){go([v])},sagaview:function(v){go(['sagaview',v])},sagaplay:function(v){var p=v.split('|');play(sagas[+p[0]].eps[+p[1]],+p[0])},
 filter:function(v){filter=+v;render(true)},testament:function(v){testament=+v;render(true)},
 levels:chooseLevel,setlevel:function(v){S.level=+v;save();toast(NIVELES[+v].nombre[LI]);closeModal()},
 gender:function(v){
  S.gender=v;S.voice='natural';applyVoice();save();if(!modal.hidden)assistantSettings();else render(true);toast(v==='hombre'?'Asistente Marcos seleccionado':'Asistente Lucía seleccionado')},
 settings:function(){go(['settings'])},
 selectassistant:function(v){S.gender=v;applyVoice();save();assistantSetup();speakAssistant(v==='mujer'?'Hola, soy Lucía. Me alegra acompañarte.':'Hola, soy Marcos. Estoy aquí para acompañarte.')},
 previewassistant:function(v){S.gender=v;applyVoice();save();assistantSetup();speakAssistant(v==='mujer'?'Hola, soy Lucía. Me alegra acompañarte en tu camino por las Escrituras.':'Hola, soy Marcos. Estoy aquí para acompañarte en tu camino por las Escrituras.')},
 finishassistant:function(){S.assistantSetupDone=true;save();closeModal();playWelcome();if(S.level===null)chooseLevel()},
 testvoice:function(){var txt='Jehová es mi pastor; nada me faltará.';warnedVoice=false;
  if(!native_())return;toast(T('Preparando la voz…'));if(!Android.say(JSON.stringify([[0,txt]]),S.lang,0.95,'0'))missingVoice()},
 autoquiz:function(){S.autoQuiz=!S.autoQuiz;save();render(true)},
 quiznext:function(){modal.hidden=true;modal.innerHTML='';step(1)},
 style:function(){var k=Object.keys(STYLES);S.style=k[(k.indexOf(S.style)+1)%k.length];save();if(P){player.className='st-'+S.style;toast(STYLES[S.style]);flags();if(!P.paused&&!P.ended){silence();showVerse()}}else render(true)},
 share:function(){var t='«'+P.verses[P.v]+'» — '+title(P.i)+':'+(P.v+1)+' ('+vname()+') · Valkruz';toggle(true);if(native_()&&Android.share)Android.share(t);else toast(t)},
 note:function(){toggle(true);var i=P.i;open('<h2 style="margin-top:0">'+T('Mi nota de')+' '+title(i)+'</h2><input class="f" id="ask" maxlength="200" value="'+esc(S.notes[i]||'')+'"><button class="f btn gold" data-a="ok">'+T('Guardar')+'</button>');ask.cb=function(){var v=$('ask').value.trim();if(v)S.notes[i]=v;else delete S.notes[i];save();toast(T('Nota guardada en tu perfil'));closeModal()}},
 passage:function(){toggle(true);open('<h2 style="margin-top:0">'+title(P.i)+'</h2><div class="passage">'+P.verses.map(function(v,n){return '<p class="f" tabindex="0"><sup>'+(n+1)+'</sup> '+esc(v)+'</p>'}).join('')+'</div>')},
 episodes:function(){toggle(true);var g=P.saga===undefined?null:sagas[P.saga],l=g?g.eps:META[P.b][1].map(function(n,c){return id(P.b,c)});open('<h2 style="margin-top:0">'+(g?g.name:META[P.b][0])+'</h2><div class="eps">'+l.map(function(i,k){return '<button class="f ep'+(S.done[i]?' done':'')+(i===P.i?' part':'')+'" data-a="jump" data-v="'+k+'">'+(k+1)+'</button>'}).join('')+'</div>')},
 jump:function(v){var sg=P.saga,i=sg===undefined?id(P.b,+v):sagas[sg].eps[+v];modal.hidden=true;silence();play(i,sg)},
 quiz:quiz,answer:function(v){var q=Q.list[Q.n],good=q.opts[+v]===q.a;if(good)Q.ok++;toast(good?T('¡Correcto!'):T('Era:')+' '+q.a);Q.n++;if(Q.n<Q.list.length)ask_();else result()},
 unfav:function(v){flip(S.favs,v);save();render()},
 fav:function(){toast(T(flip(S.favs,P.i)?'Guardado en favoritos':'Quitado de favoritos'));save();flags()},
 addlist:function(){toggle(true);pickList(P.i)},
 addto:function(v){var p=v.split('|'),l=S.lists[+p[0]];toast(T(flip(l.items,p[1])?'Añadido a':'Quitado de')+' '+l.name);save();pickList(p[1])},
 newlist:function(){ask(T('Nueva lista'),'',function(n){S.lists.push({name:n,items:[]});save();closeModal()})},
 newwith:function(v){ask(T('Nueva lista'),'',function(n){S.lists.push({name:n,items:[v]});save();toast(T('Añadido a')+' '+n);closeModal()})},
 dellist:function(v){open('<h2 style="margin-top:0">'+T('¿Borrar?')+' «'+esc(S.lists[+v].name)+'»</h2><button class="f btn gold" data-a="delyes" data-v="'+v+'">'+T('Borrar')+'</button>')},
 delyes:function(v){S.lists.splice(+v,1);save();closeModal()},
 unlist:function(v){var p=v.split('|');flip(S.lists[+p[0]].items,p[1]);save();render()},
 markbook:function(v){var b=+v,all=doneIn(b)===META[b][1].length;META[b][1].forEach(function(n,c){var i=id(b,c);delete S.pos[i];if(all)delete S.done[i];else S.done[i]=1});save();render(true)},
 avatar:function(){var ids=[0,1,3,4,6,7,8,9,16,18,19,21,22,26,38,39,40,41,42,43,48,49,53,56,62,64];
  open('<h2 style="margin-top:0">'+T('Elige tu avatar')+'</h2><div class="avs">'+ids.map(function(n){return '<button class="f av" data-a="setav" data-v="arte/b'+n+'.webp"><img src="arte/b'+n+'.webp" alt=""></button>'}).join('')+'</div><button class="f btn" data-a="photo">'+T('Usar una foto mía')+'</button><button class="f btn" data-a="setav" data-v="">'+T('Volver al símbolo')+'</button><input type="file" accept="image/*" id="pf" hidden>');
  var f=$('pf');f.onchange=function(){var r=new FileReader();r.onload=function(){var im=new Image();im.onload=function(){var c=document.createElement('canvas'),k=Math.min(im.width,im.height);c.width=c.height=160;c.getContext('2d').drawImage(im,(im.width-k)/2,(im.height-k)/2,k,k,0,0,160,160);S.avatar=c.toDataURL('image/jpeg',.85);save();closeModal();render(true)};im.src=r.result};if(f.files[0])r.readAsDataURL(f.files[0])}},
 photo:function(){$('pf').click()},
 setav:function(v){S.avatar=v||null;save();closeModal();render(true)},
 clearhist:function(){S.history=[];S.last=null;save();render(true);toast(T('Historial borrado'))},
 rename:function(){ask(T('Tu nombre'),S.name,function(n){S.name=n;save();closeModal()})},
 music:function(){S.music=!S.music;save();if(!S.music)Music.stop();else if(P&&!P.paused)Music.start();if(P)flags();else render(true)},
 version:function(v){if(S.version===v)return;S.version=v;BIBLE.length=0;save();render(true);toast(T('Versión')+': '+vname())},
 rate:function(){S.rate={'0.8':1,'1':1.2,'1.2':1.5,'1.5':0.8}[S.rate]||1;save();render(true)},
 ok:function(){ask.cb()},close:closeModal,
 'close-player':closePlayer,toggle:function(){toggle()},'prev-v':function(){verse(-1)},'next-v':function(){verse(1)},'prev-ep':function(){step(-1)},'next-ep':function(){step(1)},replay:function(){S.pos[P.i]=0;play(P.i,P.saga)}
};
function back(){if(!modal.hidden)return closeModal();if(P)return closePlayer();
 if(stack.length){var s=stack.pop();route=s[0];render();window.scrollTo(0,s[1]);return}
 if(route[0]!=='home')return go(['home'],true);
 if(native_())Android.exit()}
document.addEventListener('click',function(e){if(swiped){swiped=false;return}var t=e.target.closest('[data-a]');if(t)actions[t.getAttribute('data-a')](t.getAttribute('data-v'))});

/* ---------- gestos táctiles ---------- */
var sx=0,sy=0,swiped=false;
document.addEventListener('touchstart',function(e){document.body.classList.add('touch');swiped=false;sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
player.addEventListener('touchend',function(e){var dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(Math.max(Math.abs(dx),Math.abs(dy))<60||!modal.hidden)return;swiped=true;setTimeout(function(){swiped=false},350);
 if(Math.abs(dy)>Math.abs(dx))step(dy<0?1:-1);else verse(dx<0?1:-1)},{passive:true});

/* ---------- control remoto / teclado ---------- */
function move(dir){var root=!modal.hidden?modal:P?player:document.body,cur=document.activeElement,els=Array.prototype.filter.call(root.querySelectorAll('.f'),function(e){return e.offsetParent!==null||getComputedStyle(e.parentNode).position==='fixed'}).filter(function(e){return e.getClientRects().length&&(root!==document.body||!player.contains(e))});
 if(!cur||els.indexOf(cur)<0){if(els[0])els[0].focus();return}
 var a=cur.getBoundingClientRect(),ax=a.left+a.width/2,ay=a.top+a.height/2,best=null,score=1e12;
 els.forEach(function(e){if(e===cur)return;var r=e.getBoundingClientRect(),dx=r.left+r.width/2-ax,dy=r.top+r.height/2-ay,main,off;
  if(dir==='ArrowRight'){main=dx;off=dy}else if(dir==='ArrowLeft'){main=-dx;off=dy}else if(dir==='ArrowDown'){main=dy;off=dx}else{main=-dy;off=dx}
  if(main<6)return;var s=main+Math.abs(off)*3;if(s<score){score=s;best=e}});
 if(best){best.focus();if(!P||!modal.hidden)best.scrollIntoView({block:'center',inline:'nearest'})}}
function key(k){
 document.body.classList.remove('touch');
 if(k==='Back')return back();
 if(P&&modal.hidden){
  if(k==='PlayPause')return toggle();
  if(k==='NextShort')return step(1);if(k==='PrevShort')return step(-1);
  /* En el reproductor: arriba/abajo cambian de short salvo cuando el foco está en la columna lateral */
  var cur=document.activeElement,side=cur&&cur.closest&&cur.closest('.side'),end=$('end');
  if(!side&&!end&&(k==='ArrowUp'||k==='ArrowDown'))return step(k==='ArrowDown'?1:-1);
  if(cur&&cur.closest('.side')&&k==='ArrowLeft')return focusPlayer();
 }
 if(k.indexOf('Arrow')===0)return move(k);
 if(k==='Enter'){var e=document.activeElement;if(!e)return;if(e.tagName==='INPUT'){if(native_()&&Android.keyboard)Android.keyboard();return}e.click()}}
window.onKey=key;
document.addEventListener('keydown',function(e){var k=e.key;if(k==='Escape')k='Back';if(e.target.tagName==='INPUT'&&(k==='ArrowLeft'||k==='ArrowRight'||k==='Enter'))return;
 if(k.indexOf('Arrow')===0||k==='Enter'||k==='Back'){e.preventDefault();key(k)}});
applyVoice();
render();
if(!S.assistantSetupDone)assistantSetup();else if(S.level===null)chooseLevel();

})();
