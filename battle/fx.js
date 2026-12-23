// 画面特效：八种招式，全部画在一张画布上
window.FX=(()=>{
const cv=document.getElementById('fx'),g=cv.getContext('2d'),still=matchMedia('(prefers-reduced-motion:reduce)').matches;let L=[],on=false,W=1,H=1
const size=()=>{const b=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);W=b.width;H=b.height;cv.width=W*d;cv.height=H*d;g.setTransform(d,0,0,d,0,0)};size();addEventListener('resize',size)
const R=(a=1,b=0)=>b+Math.random()*(a-b),go=()=>{if(!on){on=true;requestAnimationFrame(tick)}}
let last=0
function tick(t){const d=Math.min(.04,(t-(last||t))/1000);last=t;g.clearRect(0,0,W,H);g.globalCompositeOperation='lighter';L=L.filter(o=>(o.t+=d)<o.life);for(const o of L)if(o.t>0){g.save();o.draw(o.t/o.life,o);g.restore()}
 if(L.length)requestAnimationFrame(tick);else{on=false;last=0;g.clearRect(0,0,W,H)}}
const add=(life,draw,wait=0,x={})=>{if(!still||x.must)L.push({t:-wait,life,draw,...x});go()}
const glow=(c,b)=>{g.shadowColor=c;g.shadowBlur=b}
function burst(x,y,n,c,pow=1){for(let i=0;i<n;i++){const a=R(6.28),v=R(260,60)*pow,s=R(5,1.5),col=c[i%c.length];add(R(.8,.35),k=>{const q=1-(1-k)**2;g.globalAlpha=1-k;g.fillStyle=col;g.beginPath();g.arc(x+Math.cos(a)*v*q,y+Math.sin(a)*v*q+60*k*k,s*(1-k*.6),0,7);g.fill()})}}
const ring=(x,y,c,r=120,life=.45)=>add(life,k=>{g.globalAlpha=1-k;g.lineWidth=16*(1-k);g.strokeStyle=c;g.beginPath();g.arc(x,y,r*k**.6,0,7);g.stroke()})
const slash=(x,y,a,len,c,wait=0,w=16)=>add(.28,k=>{const q=Math.min(1,k*2.6),f=k<.4?1:1-(k-.4)/.6;g.translate(x,y);g.rotate(a);g.globalAlpha=f;glow(c,24);g.fillStyle='#fff';g.beginPath();g.moveTo(-len,0);g.quadraticCurveTo(0,-w*f,-len+2*len*q,0);g.quadraticCurveTo(0,w*f,-len,0);g.fill()},wait)
const flash=(c,a=.6)=>add(.22,k=>{g.globalAlpha=a*(1-k);g.fillStyle=c;g.fillRect(0,0,W,H)})
const petal=(x,y,r,a,c)=>{g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.beginPath();g.ellipse(0,0,r*.5,r,0,0,7);g.fill();g.restore()}
const orb=(x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'#fff');q.addColorStop(.35,c);q.addColorStop(1,c+'00');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,7);g.fill()}
const hex=c=>c.length===7?c:'#ffffff'
// s 出手点 e 命中点 n 力度
const A={
cross(s,e,n,c){for(let i=0;i<n;i++)slash(e[0]+R(20,-20),e[1]+R(20,-20),R(.9,.4)*(i%2?1:-1),R(150,110),c[0],i*.07)},
spear(s,e,n,c){add(.34,k=>{const q=Math.min(1,k*3);g.globalAlpha=1-k;glow(c[0],30);g.strokeStyle='#fff';g.lineCap='round';g.lineWidth=(10+n*3)*(1-k);g.beginPath();g.moveTo(...s);g.lineTo(s[0]+(e[0]-s[0])*q*1.25,s[1]+(e[1]-s[1])*q*1.25);g.stroke()});for(let i=0;i<n;i++)ring(e[0],e[1],c[i%2],70+i*34,.35)},
meteor(s,e,n,c){for(let i=0;i<n+2;i++){const ox=R(160,40),dx=R(40,-40),dy=R(36,-36);add(.38,k=>{for(let j=0;j<7;j++){const q=Math.max(0,k-j*.035);g.globalAlpha=(1-j/7)*(k>.9?(1-k)*10:1);orb(e[0]+dx-ox*(1-q)*1.6,e[1]+dy-330*(1-q),24-j*2.6,hex(c[0]))}},i*.07);setTimeout(()=>burst(e[0]+dx,e[1]+dy,8,c,.8),380+i*70)}},
petal(s,e,n,c){for(let i=0;i<16+n*6;i++){const a=R(6.28),r0=R(230,120),z=R(11,5),col=i%3?c[0]:'#ffc2dd';add(R(.65,.45),k=>{const r=r0*(1-k)**1.4,b=a+k*6;g.globalAlpha=Math.min(1,k*4)*(k>.85?(1-k)*6.6:1);petal(e[0]+Math.cos(b)*r,e[1]+Math.sin(b)*r*.8,z,b*2,col)})}setTimeout(()=>ring(e[0],e[1],'#fff',150),480)},
wave(s,e,n,c){for(let i=0;i<n+1;i++)add(.42,k=>{const x=s[0]+(e[0]-s[0])*k*1.15,y=s[1]+(e[1]-s[1])*k*1.15,a=Math.atan2(e[1]-s[1],e[0]-s[0]);g.translate(x,y);g.rotate(a);g.globalAlpha=1-k*k;glow(c[0],24);g.strokeStyle=i%2?c[0]:'#fff';g.lineWidth=11*(1-k*.5);g.beginPath();g.arc(-60,0,80+k*50,-.8,.8);g.stroke()},i*.08)},
thunder(s,e,n,c){for(let i=0;i<n+1;i++){const x0=e[0]+R(90,-90),P=[];for(let j=0;j<=9;j++)P.push([x0+(e[0]-x0)*j/9+(j&&j<9?R(26,-26):0),-20+(e[1]+20)*j/9]);add(.26,k=>{g.globalAlpha=k<.15||k>.3&&k<.6?1:.35*(1-k);glow(c[0],30);g.strokeStyle='#fff';g.lineWidth=7*(1-k);g.beginPath();P.forEach((p,j)=>j?g.lineTo(...p):g.moveTo(...p));g.stroke()},i*.09)}flash(c[0],.35)},
swords(s,e,n,c){for(let i=0;i<5+n*3;i++){const dx=R(110,-110),dy=R(80,-80),w=i*.03;add(.34,k=>{const q=Math.min(1,k*1.5),x=e[0]+dx*.5-190*(1-q),y=e[1]+dy*.5-300*(1-q);g.translate(x,y);g.rotate(1.0);g.globalAlpha=k<.7?1:(1-k)*3.3;glow(c[0],16);g.fillStyle='#fff';g.beginPath();g.moveTo(34,0);g.lineTo(-30,-5);g.lineTo(-38,0);g.lineTo(-30,5);g.fill()},w)}},
beam(s,e,n,c){add(.5,k=>{const w=(26+n*9)*Math.sin(Math.min(1,k*1.2)*3.14),a=Math.atan2(e[1]-s[1],e[0]-s[0]),l=Math.hypot(e[0]-s[0],e[1]-s[1])*1.7;g.translate(...s);g.rotate(a);const q=g.createLinearGradient(0,-w,0,w);q.addColorStop(0,hex(c[0])+'00');q.addColorStop(.5,'#fff');q.addColorStop(1,hex(c[0])+'00');g.fillStyle=q;g.fillRect(0,-w,l*Math.min(1,k*5),w*2)});burst(...e,18,c)},
dragon(s,e,n,c){for(let i=0;i<26;i++)add(.7,k=>{const q=Math.min(1,Math.max(0,k*1.5-i*.018));if(q<=0||q>=1&&k>.85)return;const x=s[0]+(e[0]-s[0])*q,y=s[1]+(e[1]-s[1])*q,a=Math.atan2(e[1]-s[1],e[0]-s[0])+1.57,o=Math.sin(q*9)*46*(1-q*.6);g.globalAlpha=1-i/30;orb(x+Math.cos(a)*o,y+Math.sin(a)*o,i?22-i*.6:34,hex(i%3?c[0]:'#ffe08a'))});setTimeout(()=>{ring(...e,'#fff',170);burst(...e,26,c)},470)}}
const shot=(s,e,c,life=.24)=>add(life,k=>{for(let j=0;j<6;j++){const q=Math.max(0,k-j*.05);g.globalAlpha=1-j/6;orb(s[0]+(e[0]-s[0])*q,s[1]+(e[1]-s[1])*q,18-j*2,hex(c))}})
return {burst,ring,slash,flash,shot,attack:(t,...a)=>A[t](...a),clear:()=>{L=[]}}
})()
