const spread=$('spread'),stage=$('stage'),orbit=$('orbit');
let cards=[],angle=0,goal=0,anim,drag,unit;
for(let i=0;i<46;i++){
 let s=document.createElement('i');s.className='spark';s.textContent='✦';
 s.style.cssText='left:'+(35+Math.random()*30)+'%;--wind:'+(Math.random()*64-32)+'vw;font-size:'+(5+Math.random()*11)+'px;animation-delay:-'+Math.random()*4+'s';
 stage.insertBefore(s,orbit)
}
function openAlbum(i){
 current=i;page=angle=goal=0;drag=null;cancelAnimationFrame(anim);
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
 let W=stage.clientWidth,H=stage.clientHeight,N=cards.length,R=Math.min(W*.354,H*.64),Y=H*(W<H?.225:.172);
 unit=Math.min(W*.215,H*.34);$('track').style.width=2*R+'px';$('track').style.height=2*Y+'px';
 cards.forEach((b,i)=>{
 let d=i-angle;d-=N*Math.round(d/N);let dist=Math.abs(d);
 b.hidden=dist>=4.5;if(b.hidden)return;
 let t=d*Math.PI/4,z=(1+Math.cos(t))/2,im=b.firstChild,ratio=im.naturalWidth/im.naturalHeight||.667;
 let height=Math.min(H*.445,W*.65,W*.65/ratio),scale=.42+.58*z**4;
 let x=R*Math.sin(t),y=Y*Math.cos(t);
 b.style.width=height*ratio+'px';b.style.height=height+'px';
 b.style.transform='translate(-50%,-50%) translate('+x+'px,'+y+'px) perspective(850px) rotateY('+(-Math.sin(t)*32)+'deg) rotateZ('+(Math.sin(t)*7)+'deg) scale('+scale+')';
 b.style.zIndex=Math.round(z*100)+1;b.style.opacity=(.72+.28*z)*(N>8?Math.min(1,4.5-dist):1);
 b.classList.toggle('front',dist<.5);b.tabIndex=dist<.5?0:-1
 });
 let num=((Math.round(angle)%N)+N)%N+1;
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
