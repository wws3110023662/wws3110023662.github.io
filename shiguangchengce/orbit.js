const spread=$('spread'),stage=$('stage'),orbit=$('orbit');
let cards=[],angle=0,goal=0,anim,drag,unit;
function season(i){
 spread.className=i?'winter':'autumn';
 $('season').replaceChildren(...Array.from({length:i?54:14},()=>{
 const flake=document.createElement('i'),size=(i?1.2:7)+Math.random()*(i?3:10);
 flake.style.cssText='left:'+Math.random()*100+'%;width:'+size+'px;height:'+size+'px;--duration:'+(9+Math.random()*16)+'s;animation-delay:-'+Math.random()*25+'s';return flake
 }))
}
function openAlbum(i){
 season(i);current=i;page=angle=goal=0;drag=null;cancelAnimationFrame(anim);
 $('chapter').textContent=albums[i].name;spread.showModal();buildRing();drawNight()
}
function drawNight(){
 let c=$('night');c.width=innerWidth;c.height=innerHeight;
 landscape(c.getContext('2d'),c.width,c.height,0)
}
function buildRing(){
 let a=albums[current];cards.forEach(c=>c.remove());
 cards=a.base.concat(a.photos).map((src,i)=>{
 let b=document.createElement('button'),im=new Image();b.className='print';im.alt='第 '+(i+1)+' 张照片';im.draggable=false;im.onload=paint;im.src=src;b.append(im);orbit.append(b);
 b.onclick=e=>{if(!e.detail)activate(i)};return b
 });paint()
}
function paint(){
 if(!spread.open)return;
 let W=stage.clientWidth,H=stage.clientHeight,N=cards.length,R=Math.min(W*.378,H*.69),Y=H*(W<H?.19:.15);
 unit=Math.min(W*.215,H*.34);$('track').style.width=2*R+'px';$('track').style.height=2*Y+'px';
 cards.forEach((b,i)=>{
 let d=i-angle;d-=N*Math.round(d/N);let dist=Math.abs(d);
 b.hidden=dist>=4.5;if(b.hidden)return;
 let t=d*Math.PI/4,z=(1+Math.cos(t))/2,im=b.firstChild,ratio=im.naturalWidth/im.naturalHeight||.667;
 let height=Math.min(H*.57,W*.84,W*.81/ratio),scale=.37+.63*z**5;
 let x=R*Math.sin(t),y=Y*Math.cos(t);
 b.style.width=height*ratio+'px';b.style.height=height+'px';
 b.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px) perspective(850px) rotateY('+(-Math.sin(t)*32)+'deg) rotateZ('+(Math.sin(t)*7)+'deg) scale('+scale+')';
 b.style.filter='blur('+((1-z)**2*3)+'px)';b.style.zIndex=Math.round(z*100)+1;b.style.opacity=(.72+.28*z)*(N>8?Math.min(1,4.5-dist):1);
 b.classList.toggle('front',dist<.5);b.tabIndex=dist<.5?0:-1
 });
 let num=((Math.round(angle)%N)+N)%N+1;
 if(!drag&&Math.abs(angle-Math.round(angle))<.001){let src=cards[num-1].firstChild.src;if($('tint').dataset.key!==current+'-'+num){$('tint').dataset.key=current+'-'+num;$('tint').style.setProperty('--tone','url("'+src+'")')}seenPhoto(current,num-1);}
 $('indexText').textContent=String(num).padStart(2,'0')+'  /  '+String(N).padStart(2,'0')
}
function turn(to){
 cancelAnimationFrame(anim);goal=to;let start=performance.now(),from=angle;
 function frame(now){let t=calm.matches?1:Math.min(1,(now-start)/420);angle=goal+(from-goal)*(1-t)**3;paint();if(t<1)anim=requestAnimationFrame(frame)}
 anim=requestAnimationFrame(frame)
}
function activate(i){
 let d=i-angle;d-=cards.length*Math.round(d/cards.length);
 if(Math.abs(d)>.48)return turn(Math.round(angle+d));
 cancelAnimationFrame(anim);angle=goal=page=i;paint();show();$('viewer').showModal()
}
$('viewer').addEventListener('close',()=>{if(spread.open){angle=goal=page;buildRing()}});
$('exitBook').onclick=()=>spread.close();
$('backOne').onclick=()=>turn(goal-1);$('forwardOne').onclick=()=>turn(goal+1);
spread.onkeydown=e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)){e.preventDefault();turn(goal+(e.key==='ArrowRight'?1:-1))}};
stage.onpointerdown=e=>{
 if(!e.isPrimary||e.button!==0)return;
 cancelAnimationFrame(anim);drag={id:e.pointerId,x:e.clientX,a:angle,i:cards.indexOf(e.target.closest('.print')),moved:false};stage.setPointerCapture(e.pointerId)
};
stage.onpointermove=e=>{if(drag?.id!==e.pointerId)return;let dx=e.clientX-drag.x;if(Math.abs(dx)>5)drag.moved=true;if(drag.moved){angle=drag.a-dx/unit;paint()}};
stage.onpointerup=e=>{if(drag?.id!==e.pointerId)return;let g=drag;drag=null;
 if(!g.moved&&g.i>=0)return activate(g.i);
 let delta=(g.x-e.clientX)/unit;
 turn(Math.round(g.a+(Math.abs(delta)>.18&&Math.abs(delta)<1?Math.sign(delta):delta)))};
stage.onpointercancel=()=>{drag=null;turn(Math.round(angle))};
let wheelTime=0;stage.onwheel=e=>{e.preventDefault();if(performance.now()-wheelTime>300){wheelTime=performance.now();turn(goal+Math.sign(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY))}};
addEventListener('resize',()=>{if(spread.open){drawNight();paint()}});
let paperAudio;
function rustle(){
 if(quiet)return;
 try{
  const ac=paperAudio??=new AudioContext();ac.resume();
  const len=Math.round(ac.sampleRate*.68),buf=ac.createBuffer(1,len,ac.sampleRate),samples=buf.getChannelData(0);
  for(let i=0;i<len;i++){let t=i/len;samples[i]=(Math.random()*2-1)*(.14*Math.exp(-90*(t-.33)**2)+.061*Math.exp(-280*(t-.55)**2)+.045*Math.exp(-430*(t-.74)**2))}
  const src=ac.createBufferSource(),bp=ac.createBiquadFilter();bp.type='bandpass';bp.frequency.value=800;bp.frequency.exponentialRampToValueAtTime(3600,ac.currentTime+.32);bp.frequency.exponentialRampToValueAtTime(460,ac.currentTime+.66);src.buffer=buf;src.connect(bp).connect(ac.destination);src.start()
 }catch{}
}
const viewed=new Set(),ending=$('ending'),memKey='beyond-lens-v1';
const unlocked=new Set(),queue=[];
let completed=false,delay,letterFrame,advance,part=-1;
try{JSON.parse(localStorage.getItem(memKey)||'[]').forEach(x=>viewed.add(x))}catch{}
const finished=i=>albums[i].base.every((_,k)=>viewed.has(albums[i].id+'/'+k));
const previous=albums.map((_,i)=>finished(i)),thisVisit=new Set();
function statusGifts(){
 completed=albums.every((_,i)=>finished(i));
 $('future').classList.toggle('lit',completed);
 $('future').querySelector('span').textContent=completed?'重看终章':'未完待续';
 $('souvenir').hidden=!finished(current);
 $('souvenir').previousElementSibling.hidden=finished(current)
}
function seenPhoto(i,k){
 if(!albums[i].base[k])return;
 let key=albums[i].id+'/'+k;
 if(!viewed.has(key)){
  viewed.add(key);try{localStorage.setItem(memKey,JSON.stringify([...viewed]))}catch{}
 }
 statusGifts();
 thisVisit.add(key);
 if(finished(i)&&!unlocked.has(i)&&(!previous[i]||albums[i].base.every((_,k)=>thisVisit.has(albums[i].id+'/'+k)))){
  unlocked.add(i);
  queue.push(i);
  if(completed&&!unlocked.has(2)&&(!previous.every(Boolean)||albums.every((_,j)=>unlocked.has(j)))){unlocked.add(2);queue.push(2)}
  scheduleGift()
 }
}
function scheduleGift(){
 if(delay||ending.open||!queue.length)return;
 delay=setTimeout(()=>{
  delay=null;
  if(document.hidden||drag||ending.open){scheduleGift();return}
  messagePage(queue.shift())
 },1550)
}
const notes=[
 ['11.14　秋日来信','那天的秋天，\n被你夹进了书里。'],
 ['11.28　冬日序章','山风有点冷，\n好在，阳光刚好落在你身上。'],
 ['镜头之外','关于你的故事，\n我的相机里，还有很多空白页。'],
 ['未完待续','下一页，\n留给下一次见面。']
];
function messagePage(n){
 if(ending.open)return;
 part=n;ending.dataset.part=n;
 $('postmark').textContent=notes[n][0];$('line').textContent=notes[n][1];
 const scene=$('postcard');scene.replaceChildren();
 if(n<2){
  let im=new Image();im.src=albums[n].base[n?3:0];im.alt='';scene.append(im)
 }
 for(let k=0;k<(n===0?16:68);k++){
  let mote=document.createElement('i'),size=n===0?10+Math.random()*14:1+Math.random()*3;
  mote.style.cssText='left:'+Math.random()*100+'%;width:'+size+'px;height:'+size+'px;--time:'+(6+Math.random()*10)+'s;animation-delay:-'+Math.random()*16+'s';scene.append(mote)
 }
 const next=queue[0]===2&&n<2;
 $('returnHall').textContent=next?'翻开终章':'继续翻阅';
 if(next)advance=setTimeout(()=>{if(ending.open&&part===n)ending.close()},6800);
 ending.showModal();
 const c=$('letters'),ctx=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight;
 if(calm.matches)return;
 const lines=$('line').textContent.split('\n'),style=getComputedStyle($('line'));
 ctx.font=style.fontSize+' '+style.fontFamily;ctx.letterSpacing=style.letterSpacing;ctx.textAlign='center';ctx.textBaseline='middle';
 lines.forEach((l,i)=>ctx.fillText(l,W/2,H/2+(i-.5)*parseFloat(style.lineHeight)));
 let points=[],pixels=ctx.getImageData(0,0,W,H).data;
 for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2)if(pixels[4*(y*W+x)+3]>60)points.push([x,y,Math.random()*W,Math.random()*H]);
 const time=performance.now();
 function gather(t){
  let r=Math.min(1,(t-time)/2300),f=(1-Math.min(1,r*1.36))**3;
  ctx.clearRect(0,0,W,H);ctx.globalAlpha=Math.min(.8,3*(1-r));
  for(const [x,y,u,v] of points)dot(ctx,x+(u-x)*f,y+(v-y)*f,.93,'#ffdfae');
  if(r<1)letterFrame=requestAnimationFrame(gather)
 }
 letterFrame=requestAnimationFrame(gather)
}

$('future').onclick=()=>{if(queue.length)messagePage(queue.shift());else messagePage(completed?2:3)};
$('souvenir').onclick=()=>{if(queue[0]===current)queue.shift();messagePage(current)};
$('returnHall').onclick=()=>ending.close();
ending.onclose=()=>{
 clearTimeout(advance);cancelAnimationFrame(letterFrame);
 if(queue[0]===2&&part<2){queue.shift();messagePage(2)}else scheduleGift()
};
statusGifts();
const butterfly=$('morpho'),skyTrail=$('flight');
let flying,landing,trailTimer;
function flutter(path,ms,finish){
 clearInterval(trailTimer);flying?.cancel();butterfly.classList.remove('rest');
 if(calm.matches||!butterfly.animate)return;
 flying=butterfly.animate(path.map(([x,y,r,z,opacity=1])=>({
  transform:'translate('+x+'px,'+y+'px) translate(-50%,-50%) rotate('+r+'deg) scale('+z+')',opacity
 })),{duration:ms,fill:'forwards',easing:'ease-in-out'});
 trailTimer=setInterval(()=>{
  const b=butterfly.getBoundingClientRect(),point=document.createElement('i');
  point.style.left=b.left+b.width/2+(Math.random()-.5)*13+'px';
  point.style.top=b.top+b.height/2+'px';skyTrail.append(point);
  point.animate([{opacity:.85},{opacity:0,transform:'translate('+((Math.random()-.5)*30)+'px,32px) scale(.2)'}],850).onfinish=()=>point.remove()
 },45);
 flying.onfinish=()=>{clearInterval(trailTimer);finish?.()}
}
function arrive(){
 const W=innerWidth,H=innerHeight;
 const aim=$('cover').getBoundingClientRect(),x=aim.left+aim.width*.79,y=aim.top+aim.height*.22;
 const path=[];
 for(let i=0;i<=80;i++){
  const u=i/80,v=1-u;
  path.push([x*u+(-85)*v+W*.31*Math.sin(Math.PI*u),H*.71*v+y*u-H*.175*Math.sin(u*Math.PI*3)*v-H*.115*Math.sin(u*Math.PI),45+Math.sin(u*10)*34-66*u,.88+.32*Math.sin(u*5.3)])
 }
 flutter(path,3650,()=>butterfly.classList.add('rest'))
}
function enterBook(){
 const b=butterfly.getBoundingClientRect(),x=b.left+b.width/2,y=b.top+b.height/2;
 const W=innerWidth,H=innerHeight;
 flutter([[x,y,-16,.65],[x-W*.05,y-H*.09,-48,.97],[W*.46,H*.28,-92,1.08],[W*.40,H*.40,-185,.7],[W*.5,H*.49,-220,.18,.7],[W*.52,H*.49,-245,.02,0]],1250)
}
$('book').addEventListener('click',enterBook);
$('hint').addEventListener('click',enterBook);
$('again').addEventListener('click',()=>{clearTimeout(landing);landing=setTimeout(()=>{if(start===null)arrive()},1350)});
addEventListener('resize',()=>{if(start===null){clearTimeout(landing);landing=setTimeout(()=>{if(start===null)arrive()},320)}});
arrive()
