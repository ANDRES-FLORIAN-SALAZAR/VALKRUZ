// Cine de Valkruz: convierte las imágenes de las tarjetas en planos en movimiento, con efectos, que siguen el relato.
var Cine=(function(){
var box,cv,g,layers,top_,raf,last,paused,parts=[],fx,book,base,seed,prevShot,insert,n;
// Planos: [escalaInicial,x,y, escalaFinal,x,y] (x, y en % de desplazamiento)
var SHOTS=[[1,0,0,1.18,0,1],[1.3,0,6,1.12,0,2],[1.22,-7,2,1.22,7,2],[1.22,7,2,1.22,-7,2],[1.16,0,-5,1.3,0,7],[1.34,4,9,1.2,-3,6],[1.04,0,0,1.28,-4,8],[1.3,-6,8,1.3,3,3]];
// Palabras del versículo → imagen que entra como plano de apoyo
var CUES=[[/\b(arca|diluvio|paloma)\b/i,'arte/b0.webp'],[/\b(zarza)\b/i,'arte/b1.webp'],[/\b(candelero|tabern[aá]culo)\b/i,'arte/b2.webp']];
var MOOD=[[/\b(fuego|llamas?)\b/i,'brasas'],[/\b(lluvia|diluvio|tempestad)\b/i,'lluvia'],[/\b(mar|aguas|r[ií]o)\b/i,'agua'],[/\b(noche|estrellas?)\b/i,'estrellas'],[/\b(desierto|polvo)\b/i,'polvo'],[/\b(gloria|luz|cielos?)\b/i,'rayos']];
var AIR=['rayos','polvo','brasas','polvo','polvo','brasas','brasas','polvo','rayos','polvo','rayos','brasas','polvo','rayos','polvo','polvo','rayos','lluvia','rayos','polvo','polvo','petalos','rayos','lluvia','brasas','brasas','brasas','lluvia','polvo','polvo','polvo','lluvia','estrellas','lluvia','lluvia','brasas','polvo','rayos','rayos','estrellas','polvo','estrellas','rayos','brasas','rayos','rayos','rayos','rayos','rayos','rayos','rayos','estrellas','estrellas','rayos','brasas','rayos','rayos','rayos','polvo','brasas','brasas','rayos','petalos','rayos','brasas','estrellas'];
function rnd(k){var x=Math.sin(seed*9973+k*131)*43758.5453;return x-Math.floor(x)}
function mood(m){if(m===fx)return;fx=m;parts=[];for(var i=0;i<(m==='lluvia'?70:m==='rayos'?6:38);i++)parts.push({x:Math.random(),y:Math.random(),v:.4+Math.random(),r:Math.random()})}
function paint(t){raf=requestAnimationFrame(paint);if(paused||t-(last||0)<40)return;var dt=Math.min(.08,(t-(last||t))/1000);last=t;
 var W=cv.width,H=cv.height;g.clearRect(0,0,W,H);
 for(var i=0;i<parts.length;i++){var p=parts[i],x,y,a;
  if(fx==='rayos'){x=W*(.15+i*.15)+Math.sin(t/2600+i)*18;a=.05+.05*Math.sin(t/1400+i*2);g.fillStyle='rgba(255,226,160,'+a.toFixed(3)+')';g.beginPath();g.moveTo(x-6,0);g.lineTo(x+14,0);g.lineTo(x+70+p.r*40,H*.8);g.lineTo(x-20,H*.8);g.fill();continue}
  if(fx==='lluvia'){p.y+=dt*(1.1+p.v*.6);p.x-=dt*.12}else if(fx==='brasas'){p.y-=dt*.12*p.v;p.x+=Math.sin(t/700+i)*dt*.04}else if(fx==='polvo'){p.x+=dt*.05*p.v;p.y+=Math.sin(t/900+i)*dt*.02}else if(fx==='agua'){p.y-=dt*.2*p.v;p.x+=dt*.07}else if(fx==='petalos'){p.y+=dt*.09*p.v;p.x+=Math.sin(t/800+i)*dt*.07}
  if(p.y>1)p.y=0;if(p.y<0)p.y=1;if(p.x>1)p.x=0;if(p.x<0)p.x=1;x=p.x*W;y=p.y*H;
  if(fx==='lluvia'){g.strokeStyle='rgba(190,215,255,.35)';g.lineWidth=1;g.beginPath();g.moveTo(x,y);g.lineTo(x-3,y+14+p.r*8);g.stroke();continue}
  a=fx==='estrellas'?.25+.75*Math.abs(Math.sin(t/800+i*3)):.3+.5*p.r;
  g.fillStyle=(fx==='brasas'?'rgba(255,'+(130+p.r*90|0)+',50,':fx==='agua'?'rgba(215,240,255,':fx==='petalos'?'rgba(255,190,190,':'rgba(255,232,185,')+a.toFixed(2)+')';
  g.beginPath();g.arc(x,y,fx==='petalos'?3+p.r*2:.6+p.r*1.8,0,7);g.fill()}}
function show(src,shot,flash){var el=layers[n^=1],old=layers[n^1],s=SHOTS[shot];
 el.src=src;el.style.transition='none';el.style.opacity=0;el.style.transform='scale('+s[0]+') translate('+s[1]+'%,'+s[2]+'%)';el.offsetWidth;
 el.style.transition='opacity .9s,transform 11s linear';el.style.opacity=1;el.style.transform='scale('+s[3]+') translate('+s[4]+'%,'+s[5]+'%)';el.style.zIndex=1;old.style.zIndex=0;old.style.opacity=0;
 top_.className='flash';if(flash){top_.offsetWidth;top_.className='flash on'}}
return{
 start:function(el,o){this.stop();box=el;book=o.book;base=o.img;seed=o.book*200+o.chapter+1;prevShot=-1;insert=false;n=0;paused=false;fx=null;
  var hue=[0,0,-12,14,-20,8][Math.floor(rnd(1)*6)];
  box.innerHTML='<img class="back" src="'+base+'" alt=""><div class="stage"><img class="front" alt=""><img class="front" alt=""></div><div class="tinte"></div><canvas></canvas><div class="flash"></div><div class="titulo"><b></b><small></small></div>';
  var im=box.getElementsByTagName('img');layers=[im[1],im[2]];cv=box.querySelector('canvas');g=cv.getContext('2d');top_=box.querySelector('.flash');
  cv.width=360;cv.height=Math.round(360*(box.clientHeight||800)/(box.clientWidth||400));
  box.querySelector('.tinte').style.background='hsla('+((35+hue*9+360)%360)+',75%,50%,.55)';
  box.querySelector('.titulo b').textContent=o.title;box.querySelector('.titulo small').textContent=o.sub;
  mood(AIR[book]);raf=requestAnimationFrame(paint)},
 shot:function(text,v){if(!box)return;var src=base,i,k;
  if(!insert)for(i=0;i<CUES.length;i++)if(CUES[i][0].test(text)){if(CUES[i][1]!==base)src=CUES[i][1];break}
  insert=src!==base;
  k=Math.floor(rnd(v+7)*SHOTS.length);if(k===prevShot)k=(k+1)%SHOTS.length;prevShot=k;
  var m=AIR[book];for(i=0;i<MOOD.length;i++)if(MOOD[i][0].test(text)){m=MOOD[i][1];break}
  mood(m);show(src,k,/(Dijo Dios|dijo Jehová)/i.test(text))},
 pause:function(p){paused=p;if(box)box.classList.toggle('quieto',p)},
 stop:function(){cancelAnimationFrame(raf);box=null;parts=[]}
}})();
