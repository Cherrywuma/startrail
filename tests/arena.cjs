const {test}=require('node:test'),assert=require('node:assert/strict')
const {pilot,step,range}=require('../world/arena-rules.js')
test('无动力不能追，无弹不能打，一次答题仅一发，重传不重复结算',()=>{
 const a=pilot(-3),b=pilot(3)
 const act=(seq,action,x=0,z=0)=>step(a,b,{seq,action,x,z},.1)
 act(1,'fire',1)
 assert.equal(a.x,-3);assert.equal(b.hp,100)
 act(2,'move');act(2,'move',1);act(2,'move',1)
 assert.ok(a.x>-3&&a.fuel<5.9);assert.equal(a.right,1)
 act(3,'arm');act(4,'fire');act(4,'fire');act(5,'fire')
 assert.equal(a.right,2);assert.equal(b.hp,75);assert.equal(a.ammo,0)
 for(let j=0;j<65;j++)act(5,'fire',0,1)
 assert.equal(a.fuel,0)
})
test('射程、掩体、越界和终局保护',()=>{
 const a=pilot(-7),b=pilot(7)
 step(a,b,{seq:1,action:'arm'},.1)
 step(a,b,{seq:2,action:'fire'},.1)
 assert.equal(a.ammo,1)
 b.x=0;a.z=b.z=-3
 assert.match(range(a,b),/掩体/)
 step(a,b,{seq:3,action:'fire'},.1)
 assert.equal(b.hp,100)
 a.z=b.z=0
 for(let i=4;i<=12;i++)step(a,b,{seq:i,action:i%2?'arm':'fire'},.1)
 assert.equal(b.hp,0);assert.equal(a.shots,4)
})
// Exercise both controllers with a shared room, without GPU or a public broker.
test('双端交换位置与血量，答错不充能，听力暂停，断线停步',t=>{
 const events=[],ticks=[]
 let now=100
 for(const [name,value] of Object.entries({
   addEventListener:(k,f)=>events.push([k,f]),removeEventListener(){},document:{hidden:false},
   setInterval:fn=>ticks.push(fn),clearInterval(){},performance:{now:()=>now}
 }))Object.defineProperty(global,name,{value,configurable:true})
 const src=require('fs').readFileSync(require.resolve('../world/arena.js'),'utf8')
 const run=Function('pilot','step','distance','range','hush','field',
   'return '+src.slice(src.indexOf('export function arena')).replace('export ','')
 )(pilot,step,require('../world/arena-rules.js').distance,range,()=>{},canvas=>({draw:players=>canvas.team=structuredClone(players),dispose(){}}))
 let connected=true
 const rooms=[0,1].map(i=>({send:m=>{if(connected)rooms[1-i].onMsg(structuredClone(m))},connect(){},close(){}}))
 const screens=rooms.map((room,i)=>{
   const nodes={},$=k=>nodes[k]??={style:{}};$.nodes=nodes
   run({room,host:!i,sheet(){},$,sound:{hurt(){},boom(){}},rest:()=>false,names:['a','b'],
     question:(answer,pause)=>Object.assign(nodes,{answer,pause})})
   return $
 })
 const advance=n=>{while(n--){now+=80;ticks.forEach(f=>f())}}
 advance(5)
 const [a,b]=screens
 const click=k=>b('#'+k).onclick()
 const guestEvents=events.slice(3)
 const key=k=>guestEvents.find(([name])=>name===k)[1]({key:'ArrowLeft',preventDefault(){}})
 const state=()=>a('#field').team[1]
 click('move'); // UI callback stored in the screen's nodes
 b.nodes.answer(false,true);advance(3);assert.equal(state().fuel,0)
 b.nodes.answer(false,false);click('move');b.nodes.answer(true,false);advance(3)
 key('keydown');advance(18);key('keyup');advance(2)
 assert.ok(state().x<2)
 click('arm');b.nodes.pause(true);advance(4)
 assert.equal(state().ammo,0)
 b.nodes.pause(false);b.nodes.answer(true,false);advance(3);click('arm');advance(4)
 assert.equal(a('#blue').textContent,'75 HP')
 assert.equal(b('#red').textContent,'75 HP')
 assert.deepEqual(a('#field').team,b('#field').team)
 connected=false;advance(30);assert.equal(b('#arm').disabled,true)
 connected=true;advance(4);assert.equal(b('#arm').disabled,false)
})
