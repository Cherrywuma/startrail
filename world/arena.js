import * as T from 'three'
import {pilot,range,step,distance,pillars} from './arena-rules.js'
import {hush} from './listen.js'

function field(canvas,index){
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-11,11,9,-9,.1,100)
  camera.position.set(0,25,16);camera.lookAt(0,0,0)
  const renderer=new T.WebGLRenderer({canvas,antialias:true})
  renderer.setSize(880,720,false)
  scene.background=new T.Color(0x081730)
  scene.add(new T.HemisphereLight(0xeeffff,0x64709c,2))
  const sun=new T.DirectionalLight(0xfff0c8,2.2)
  sun.position.set(4,12,6);scene.add(sun)
  function mesh(parent,geometry,color,x,y,z,lit=true){
    const Material=lit?T.MeshStandardMaterial:T.MeshBasicMaterial
    const m=new T.Mesh(geometry,new Material({color}))
    m.position.set(x,y,z);parent.add(m);return m
  }
  const block=(p,c,x,y,z,w,h,d,lit)=>mesh(p,new T.BoxGeometry(w,h,d),c,x,y,z,lit)
  block(scene,0x153053,0,-.24,0,20,.4,16)
  const grid=new T.GridHelper(20,20,0x5e8aab,0x305575)
  grid.scale.z=.8;scene.add(grid)
  for(const sign of [-1,1]){
    block(scene,0x49ccd7,sign*9.9,0,0,.12,.18,16,false)
    block(scene,0x49ccd7,0,0,sign*7.9,20,.18,.12,false)
  }
  for(const [x,z] of pillars){
    for(const [r,y,h,c] of [[1.08,.3,.6,0x344864],[1,.75,.32,0xffaf50],[1,1.23,.7,0x557199],[.67,1.6,.1,0x203755]])
      mesh(scene,new T.CylinderGeometry(r,r,h,10),c,x,y,z)
  }
  const units=[0,1].map(i=>{
    const color=i===index?0x32f5ff:0xff526d,g=new T.Group()
    scene.add(g)
    mesh(g,new T.RingGeometry(.84,.94,36),color,0,.04,0,false).rotation.x=-Math.PI/2
    for(const side of [-1,1]){
      block(g,0x172039,side*.42,.32,0,.38,.52,1.44)
      block(g,color,side*.54,.73,0,.38,.44,.8)
    }
    block(g,color,0,.62,0,.85,.78,1.1)
    block(g,0xf5fbff,0,1.24,0,.94,.55,.76)
    block(g,0x082341,0,1.26,.38,.8,.3,.08)
    block(g,color,0,1.27,.43,.54,.1,.05,false)
    block(g,0xe4f7fa,.48,.8,.77,.22,.24,1)
    const beam=block(scene,color,0,1,0,.16,.16,1,false)
    beam.visible=false
    return {g,beam,until:0,shots:0}
  })
  function draw(players){
    players.forEach((a,i)=>{
      const {g,beam}=units[i],b=players[1-i]
      g.position.set(a.x,0,a.z);g.rotation.y=Math.atan2(b.x-a.x,b.z-a.z)
      if(a.shots!==units[i].shots){
        units[i].shots=a.shots;units[i].until=performance.now()+240
        beam.position.set((a.x+b.x)/2,1,(a.z+b.z)/2)
        beam.rotation.y=g.rotation.y;beam.scale.z=distance(a,b)
      }
      beam.visible=units[i].until>performance.now()
    })
    renderer.render(scene,camera)
  }
  return {draw,dispose(){
    scene.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})
    renderer.dispose()
  }}
}

export function arena({room,host,sheet,$,sound,exit,rest,question,names}){
  const i=host?0:1
  let team=[pilot(-7),pilot(7)],input={seq:0,x:0,z:0},peer=null
  let last=0,opened=performance.now(),prev=opened,closed=false,asking=false,review=false,waiting=false,done=false
  sheet(`<div style="max-width:520px;margin:auto;display:grid;gap:8px">
    <div style="display:flex;align-items:center;justify-content:space-between"><b style="color:#6ffaff">${names[0]} <span id="blue"></span></b>
    <button class="dim" id="leaveField">退出</button><b style="color:#ff9da9">${names[1]} <span id="red"></span></b></div>
    <canvas id="field" style="width:100%;max-height:45dvh;object-fit:contain;touch-action:none;border-radius:14px"></canvas>
    <div class="pka-feed" id="radar">连接对手中…</div>
    <div id="drive" style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
    <button class="gold" id="move">答题解锁追击</button><button class="gold" id="arm">答题装弹</button></div>
    <small id="manual">你是蓝色机甲。答对追击题后，在地图上按住目的地或用方向键移动。另答一题装一发，进入 9 格内自动瞄准，点开火。橙色掩体能挡炮弹。</small>
    <div id="pkQ" class="pka-q"></div></div>`,'map')
  const canvas=$('#field'),view=field(canvas,i),keys=new Set()
  const stopMove=()=>{input.x=input.z=0;keys.clear()}
  const online=()=>!!last&&performance.now()-last<1800
  const ready=()=>!asking&&!done&&online()&&!rest()&&input.seq===team[i].seq
  function steer(e){
    if(!ready()||!team[i].fuel||!canvas.hasPointerCapture(e.pointerId))return
    const r=canvas.getBoundingClientRect(),scale=Math.min(r.width/22,r.height/18)
    input.x=(e.clientX-r.left-r.width/2)/scale-team[i].x
    input.z=(e.clientY-r.top-r.height/2)/scale/.842-team[i].z
  }
  let finger
  canvas.onpointerdown=e=>{if(ready()){canvas.setPointerCapture(e.pointerId);finger=e;steer(e)}}
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){finger=e;steer(e)}}
  canvas.onlostpointercapture=()=>{finger=null;stopMove()}
  function key(e){
    if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return
    if(e.type==='keyup')keys.delete(e.key)
    else if(ready()&&team[i].fuel){keys.add(e.key);e.preventDefault()}
    input.x=+keys.has('ArrowRight')-keys.has('ArrowLeft')
    input.z=+keys.has('ArrowDown')-keys.has('ArrowUp')
  }
  addEventListener('keydown',key);addEventListener('keyup',key);addEventListener('blur',stopMove)
  function stop(){
    if(closed)return
    closed=true;clearInterval(timer);hush();room.close();view.dispose()
    removeEventListener('keydown',key);removeEventListener('keyup',key);removeEventListener('blur',stopMove)
  }
  function leave(reason){
    room.send({type:'leaveArena',host});stop();exit(reason)
  }
  $('#leaveField').onclick=()=>leave('已离开机甲战场。')
  function action(kind){
    stopMove();input.seq++;input.action=kind
  }
  function ask(kind){
    if(!ready())return
    if(kind==='arm'&&team[i].ammo){if(!range(team[i],team[1-i]))action('fire');return}
    stopMove();asking=true
    $('#drive').style.display='none';$('#manual').hidden=true;canvas.style.maxHeight='19dvh'
    question((correct,reading)=>{
      if(closed)return
      review=reading
      if(reading)return
      asking=false;waiting=false
      $('#drive').style.display='grid';$('#manual').hidden=false;canvas.style.maxHeight='45dvh'
      $('#pkQ').innerHTML='';$('#menu').scrollTop=0
      if(correct&&!done)action(kind)
    },v=>waiting=v)
  }
  $('#move').onclick=()=>ask('move')
  $('#arm').onclick=()=>ask('arm')
  room.onMsg=m=>{
    if(closed||m.host!==!host)return
    if(m.type==='leaveArena'){stop();exit(done?'本场已结束。':'对手已离开。');return}
    if(m.type!=='arena1')return
    if(host){if(!Number.isSafeInteger(m.input?.seq))return;peer=m.input}
    else{
      if(m.team?.length!==2||!m.team.every?.(p=>p&&[p.x,p.z,p.hp,p.seq,p.fuel,p.ammo,p.shots].every(Number.isFinite)))return
      team=m.team
    }
    last=performance.now()
  }
  let hp=100,shots=0
  function tick(){
    const now=performance.now(),dt=(now-prev)/1000;prev=now
    if(!done&&now-(last||opened)>25000)return leave('未能同步，请两台设备都刷新后再试。')
    if(!online()||rest()||document.hidden||!team[i].fuel){stopMove();finger=null}
    else if(finger)steer(finger)
    input.pause=rest()||document.hidden||waiting
    if(host&&online()&&!input.pause&&!peer.pause&&!done){
      step(team[0],team[1],input,dt);step(team[1],team[0],peer,dt)
    }
    room.send({type:'arena1',host,...(host?{team}:{input})})
    const a=team[i],b=team[1-i],block=range(a,b)
    done=!a.hp||!b.hp
    if(a.hp<hp)sound.hurt()
    if(a.shots>shots)sound.boom(.6)
    hp=a.hp;shots=a.shots
    view.draw(team)
    $('#blue').textContent=a.hp+' HP';$('#red').textContent=b.hp+' HP'
    $('#radar').textContent=done?(a.hp?'胜利！':'本场结束')+' · 答对 '+a.right+' 题':!online()?'正在同步对手…':waiting?'听力播放中，双方暂停':host&&peer.pause?'等对方准备好…':
      '动力 '+a.fuel.toFixed(1)+' 秒 · 炮弹 '+a.ammo+' · '+(block||'已锁定')
    if(done)$('#leaveField').textContent='返回 PK'
    if(done&&!review&&asking){hush();$('#pkQ').innerHTML='';asking=false}
    $('#move').disabled=!ready()||a.fuel>0
    $('#move').textContent=a.fuel?'按住地图移动':'答题解锁追击'
    $('#arm').disabled=!ready()||!!(a.ammo&&block)
    $('#arm').textContent=a.ammo?'开火 −25':'答题装弹'
  }
  const timer=setInterval(tick,80)
  room.connect()
  return stop
}
