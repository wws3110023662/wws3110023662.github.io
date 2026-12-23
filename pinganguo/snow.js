const $=s=>document.querySelector(s),gift=$('#gift'),action=$('#action'),sound=$('#sound'),canvas=$('canvas'),ctx=canvas.getContext('2d'),rand=Math.random
let w,h,opened=false,ac,music,muted=false,index=0,particles=[],timers=[]
function resize(){w=innerWidth;h=innerHeight;canvas.width=w;canvas.height=h}
resize();window.onresize=resize
let snow=Array.from({length:70},()=>[rand(),rand(),rand()*2+.4])
function burst(x,y){
let hue=[39,36,20,47][Math.floor(rand()*4)]
for(let i=0;i<100;i++){
let a=i*2.4,v=(.5+rand())*Math.min(w,h)/235
particles.push({x,y,u:Math.cos(a)*v,v:Math.sin(a)*v,t:1,c:'hsl('+hue+' 100% '+(65+rand()*33)+'%)'})
}}
let last=performance.now()
function draw(now){
let d=Math.min(2,(now-last)/16.67);last=now
ctx.clearRect(0,0,w,h)
for(let a of snow){
a[1]=(a[1]+d*a[2]*.00031)%1
ctx.globalAlpha=.1+.12*a[2];ctx.fillStyle='white';ctx.beginPath();ctx.arc(w*a[0]+14*Math.sin(now/1800+a[0]*15),h*a[1],a[2],0,7);ctx.fill()
}
for(let p of particles){
ctx.globalAlpha=p.t;ctx.strokeStyle=p.c;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(p.x-3*p.u,p.y-3*p.v);p.x+=p.u*d;p.y+=p.v*d;p.u*=.982**d;p.v=p.v*.982**d+.031*d;p.t-=.012*d;ctx.lineTo(p.x,p.y);ctx.stroke()
}
particles=particles.filter(p=>p.t>0)
paint(now)
requestAnimationFrame(draw)}
requestAnimationFrame(draw)
function tone(n,vol){
let o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime
o.frequency.value=440*2**((n-69)/12);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.012);g.gain.exponentialRampToValueAtTime(.0001,t+1.8);o.connect(g);g.connect(ac.destination);o.start();o.stop(t+2)
}
function play(){
try{
ac??=new (window.AudioContext||window.webkitAudioContext)()
if(muted){ac.suspend();clearInterval(music);music=null}
else{ac.resume();if(!music){
let notes=[76,76,76,0,76,76,76,0,76,79,72,74,76,0,0,0,77,77,77,77,77,76,76,76,76,74,74,76,74,0,79,0,76,76,76,0,76,76,76,0,76,79,72,74,76,0,0,0,77,77,77,77,77,76,76,76,79,79,77,74,72,0,0,0]
function beat(){let n=notes[index];if(n){tone(n,.042);tone(n+12,.013)}if(index%2===0)tone([48,48,48,48,53,48,55,55,48,48,48,48,53,48,55,48][index>>2]+(index%4?7:0),.046);index=(index+1)%notes.length}
beat();music=setInterval(beat,345)
}}
sound.classList.toggle('on',!muted);sound.setAttribute('aria-label',muted?'开启音乐':'关闭音乐')
}catch{sound.hidden=true}
}
sound.onclick=()=>{muted=!!music;play()}
const main=$('main'),scenes=[...document.querySelectorAll('.scene')],veil=$('#veil')
const headers=['平安夜的礼物','一颗苹果慕斯','平安喜乐，岁岁常甜'],labels=['拆开礼物','切开蛋糕','再拆一次'],hints=['','划过苹果，切下第一口','这一块，留给你。'],icons=['M3 8h18v4H3zM5 12v9h14v-9M12 8v13M12 8C1 8 6-4 12 8C18-4 23 8 12 8','M14 8L3 19Q7 22 12 17L17 11ZM14 8L20 2Q23 1 22 4L16 10','M4 10A8 8 0 1 1 5 17M4 4v6h6']
let phase=0,busy=false,start,stroke=[],auto=0
function paint(now){
 ctx.save();ctx.globalCompositeOperation='lighter'
 let radius=Math.min(w*.16,h*.15)
 if(phase===1&&!busy&&!start){
 let p=(now%3900)/2200
 if(p<1){let x=w*.5+radius*(.28-p*.63),y=h*.55+radius*(p*1.55-.7)
 ctx.globalAlpha=Math.sin(Math.PI*p)*.85;ctx.fillStyle='#ffdfa5'
 ctx.beginPath();ctx.moveTo(x,y-12);ctx.quadraticCurveTo(x+1,y-1,x+9,y);ctx.quadraticCurveTo(x+1,y+1,x,y+12);ctx.quadraticCurveTo(x-1,y+1,x-9,y);ctx.quadraticCurveTo(x-1,y-1,x,y-12);ctx.fill()}
 }
 if(auto){
 let t=(now-auto)/450
 if(t>1)auto=0
 else if(t>=0)stroke.push([w/2+radius*(.55-1.1*t),h*.54+radius*(2*t-1),now])
 }
 stroke=stroke.filter(a=>now-a[2]<410)
 ctx.shadowColor='#ffb53d';ctx.shadowBlur=13;ctx.strokeStyle='#ffeaad';ctx.lineCap='round'
 for(let j=1;j<stroke.length;j++){
 let [x,y,t]=stroke[j];ctx.globalAlpha=Math.max(0,1-(now-t)/410);ctx.lineWidth=4*ctx.globalAlpha
 ctx.beginPath();ctx.moveTo(...stroke[j-1].slice(0,2));ctx.lineTo(x,y);ctx.stroke()
 }
 ctx.restore()
}
function later(f,t){timers.push(setTimeout(f,t))}
function advance(manual=false){
 if(busy)return
 busy=true;start=null;timers.forEach(clearTimeout);timers=[]
 if(!muted)play()
 let next=(phase+1)%3
 if(next===2&&!manual)auto=performance.now()
 main.classList.add('busy')
 const delay=auto?390:60
 later(()=>{
 veil.classList.add('flash')
 if(next!==0){
 burst(w*.5,h*.54)
 if(ac&&!muted)[79,83,86,91].forEach((n,i)=>later(()=>tone(n,.038),i*135))
 }
 },delay)
 later(()=>{
 scenes.forEach((s,i)=>s.classList.toggle('active',i===next))
 phase=next;opened=phase>0
 $('h1').textContent=headers[phase];$('#hint').textContent=hints[phase]
 $('#action span').textContent=labels[phase];$('#action path').setAttribute('d',icons[phase])
 gift.setAttribute('aria-label',phase===2?'放烟花':labels[phase])
 },delay+180)
 later(()=>{
 main.classList.remove('busy');busy=false;veil.classList.remove('flash')
 if(phase===2){burst(w*.18,h*.31);later(()=>burst(w*.81,h*.29),470);later(()=>$('#hint').textContent='轻点画面，放一朵烟花',4800)}
 },delay+1260)
}
gift.onpointerdown=e=>{
 if(busy||phase!==1)return
 gift.setPointerCapture(e.pointerId);start=[e.clientX,e.clientY];stroke=[[...start,performance.now()]]
}
gift.onpointermove=e=>{
 if(!start)return
 stroke.push([e.clientX,e.clientY,performance.now()])
 if(Math.hypot(e.clientX-start[0],e.clientY-start[1])>Math.min(90,w*.16))advance(true)
}
gift.onpointerup=gift.onpointercancel=()=>start=null
action.onclick=()=>advance()
gift.onclick=()=>{if(phase!==2)advance()}
main.onclick=e=>{if(phase===2&&!busy&&!e.target.closest('#action,#sound'))burst(e.clientX||w/2,e.clientY||h/2)}
