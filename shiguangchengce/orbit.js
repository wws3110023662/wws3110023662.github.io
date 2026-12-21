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
let completed=false,shown=false,delay,letterFrame;
try{JSON.parse(localStorage.getItem(memKey)||'[]').forEach(x=>viewed.add(x));shown=localStorage.getItem(memKey+'-shown')==='1'}catch{}
function seenPhoto(i,k){
 if(!albums[i].base[k])return;
 const key=albums[i].id+'/'+k;
 if(!viewed.has(key)){
  viewed.add(key);try{localStorage.setItem(memKey,JSON.stringify([...viewed]))}catch{}
 }
 checkEnd()
}
function checkEnd(){
 completed=albums.every(a=>a.base.every((_,k)=>viewed.has(a.id+'/'+k)));
 $('future').classList.toggle('lit',completed);
 if(completed&&!shown&&!delay&&!ending.open){
  delay=setTimeout(()=>{delay=null;if(!shown)messagePage()},2400)
 }
}
function messagePage(){
 if(ending.open)return;
 if(completed){shown=true;try{localStorage.setItem(memKey+'-shown','1')}catch{}}
 $('line').textContent=completed?'关于你的故事，\n我的相机里，还有很多空白页。':'下一页，\n留给下一次见面。';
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
$('future').onclick=messagePage;$('returnHall').onclick=()=>ending.close();
ending.onclose=()=>cancelAnimationFrame(letterFrame);
checkEnd()
