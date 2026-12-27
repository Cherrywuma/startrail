import * as T from 'three'
import {options,layout,hazard,target} from './league-rules.js'

const dark=0x162036,metal=0x526379
function group(root,x=0,y=0,z=0){
  const g=new T.Group();root.add(g);g.position.set(x,y,z);return g
}
function part(g,geometry,c,x,y,z,light=false){
  const m=new T.Mesh(geometry,light?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.68}))
  g.add(m);m.position.set(x,y,z);return m
}
const box=(g,c,x,y,z,w,h,d,lit)=>part(g,new T.BoxGeometry(w,h,d),c,x,y,z,lit)
function orb(g,c,x,y,z,w,h,d){
  const m=part(g,new T.SphereGeometry(1,14,10),c,x,y,z);m.scale.set(w,h,d);return m
}
function link(g,c,a,b,r){
  const start=new T.Vector3(...a),end=new T.Vector3(...b),v=end.clone().sub(start)
  const m=part(g,new T.CylinderGeometry(r*.85,r,v.length(),9),c,...start.addScaledVector(v,.5).toArray())
  m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());return m
}
function rifle(g,kind,c){
  const color=[metal,0x528eaa,0xe89731,0x942e38][kind]
  box(g,dark,0,0,-.19,.085,.12,.27)
  box(g,color,0,0,.09,.105,.14,.39)
  box(g,dark,0,-.11,.06,.065,.17,.08).rotation.x=.22
  box(g,c,0,.015,.18,.112,.024,.18,true)
  link(g,dark,[0,0,.23],[0,0,.57],kind===3?.075:.036)
  if(kind>0)link(g,metal,[0,.095,0],[0,.095,.2],.043)
  if(kind>1)for(let i=0;i<3;i++)part(g,new T.TorusGeometry(.079,.013,6,18),c,0,0,.34+.08*i,true)
  return orb(g,0xffcd52,0,0,.62,.08,.08,.15)
}
function soldier(root,look){
  const [id,k,gun]=look,c=options[1][k][2],skin=[0xdb986b,0xf6c99d,0x935735,0xc08564,0xb56d48,0xe9ae80][id]
  const body=group(root),torso=group(body,0,.91),legs=[]
  const w=id%2?.94:1.05
  torso.scale.x=w
  orb(torso,c,0,.28,0,.236,.344,.153)
  box(torso,dark,0,.34,.07,.364,.38,.225)
  for(const x of [-.12,0,.12])box(torso,metal,x,.23,.201,.099,.16,.05)
  box(torso,c,0,.45,.195,.17,.032,.012,true)
  box(torso,dark,0,.03,0,.39,.096,.28)
  orb(torso,skin,0,.595,0,.077,.13,.076)
  const head=group(torso,0,.745,.018)
  orb(head,skin,0,0,0,.119,.154,.127)
  orb(head,skin,0,-.021,.119,.02,.027,.025)
  for(const side of [-1,1]){
    orb(head,dark,side*.047,.009,.116,.017,.008,.008)
    box(head,0x392620,side*.048,.032,.115,.048,.009,.009)
    orb(head,metal,side*.119,-.014,-.027,.032,.059,.043)
  }
  box(head,0x8d4740,0,-.067,.112,.055,.009,.01)
  orb(head,[0x29202a,0x402825,0x201b1b,0xb68758,0x362828,0x302448][id],0,.074,-.034,.126,.097,.132)
  if(id%2)orb(head,dark,0,-.046,-.151,.063,.16,.062).rotation.x=.46
  if(id<2){orb(head,c,0,.114,0,.147,.083,.147);box(head,dark,0,.075,.135,.219,.016,.131)}
  else if(id<4)box(head,c,0,.069,0,.254,.041,.265)
  else{orb(head,c,0,.101,0,.152,.107,.155);box(head,0x162c42,0,.01,.098,.236,.073,.085);box(head,0x6de9ff,0,.02,.142,.2,.009,.01,true)}
  for(const side of [-1,1]){
    const leg=group(body,.108*side,.91,0),knee=group(leg,0,-.431,0);legs.push({leg,knee,side})
    link(leg,c,[0,0,0],[0,-.43,0],.106)
    link(knee,metal,[0,0,0],[0,-.37,0],.084)
    orb(knee,dark,0,0,.053,.08,.103,.062)
    box(knee,dark,0,-.391,.032,.145,.166,.258)
    const elbow=[side*.298,.124,.132],hand=side===1?[.111,.34,.37]:[.111,.39,.655]
    orb(torso,c,side*.207,.442,0,.095,.107,.102)
    link(torso,c,[side*.205,.437,0],elbow,.088);link(torso,metal,elbow,hand,.062)
    orb(torso,dark,...hand,.059,.062,.069)
    if(k===2||k===6)for(let j=0;j<3;j++)box(leg,dark,0,-.1-j*.1,.09,.13,.037,.028).rotation.z=.35*side
  }
  const flash=rifle(group(torso,.111,.445,.38),gun,c);flash.visible=false
  return {body,pose(step,moving,firing){
    torso.position.y=.91+(moving?.022*Math.abs(Math.sin(step)):0)
    torso.rotation.x=firing?-.082:.02;flash.visible=firing
    for(const {leg,knee,side} of legs){
      const swing=side*Math.sin(step)
      leg.rotation.x=moving?swing*.56-.17:.12*side-.08
      knee.rotation.x=moving?.18+Math.max(0,-swing)*.68:.13
    }
  }}
}
function dispose(root){
  root.traverse(m=>{m.geometry?.dispose();m.material?.dispose()});root.clear()
}
function lights(scene){
  scene.add(new T.HemisphereLight(0xfff7ed,0x8ea1cf,1.84))
  const sun=new T.DirectionalLight(0xffedd2,2.35);sun.position.set(-4,8,5);scene.add(sun)
}
function engine(canvas){
  const r=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
  r.setPixelRatio(Math.min(devicePixelRatio,1.6));return r
}
export function portrait(canvas,look){
  const r=engine(canvas),scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.03,10)
  r.setSize(220,220,false);cam.position.set(1.64,1.32,2.79);cam.lookAt(0,.96,.09)
  lights(scene);soldier(scene,look).pose(0,false,false);r.render(scene,cam)
  const image=canvas.toDataURL()
  dispose(scene);r.dispose();r.forceContextLoss()
  return image
}
function setting(scene,map){
  const [name,bg,highlight]=map.theme,t=Math.floor(map.id/10)
  scene.background=new T.Color(bg).multiplyScalar(1.6)
  scene.fog=new T.FogExp2(bg,.031)
  box(scene,bg,0,-.13,0,24,.25,20)
  scene.add(new T.GridHelper(22,22,highlight,0x4c6780))
  for(let i=0;i<4;i++){
    const wall=group(scene);wall.rotation.y=i*Math.PI/2
    const z=i%2?10.5:8.5
    box(wall,bg,0,.64,z,23,1.28,.38)
    box(wall,highlight,0,1.19,z-.21,23,.047,.06,true)
    for(let j=-5;j<=5;j++){
      const x=j*2,h=2.3+((j*j+i*3+map.id)%6)*.74
      if([3,7,11].includes(t)){
        link(wall,0x634632,[x,0,z+1],[x,h,z+1],.18)
        if(t===11)for(let k=2;k<h;k+=.5)box(wall,highlight,x,k,z+1,.38,.04,.38)
        else part(wall,new T.ConeGeometry(1.4,3,8),0x207048,x,h,z+1)
      }else if([2,5,10].includes(t)){
        part(wall,new T.ConeGeometry(1.55,h,5),j%3?bg:highlight,x,h/2,z+1).rotation.z=.19
      }else{
        box(wall,bg,x,h/2,z+1,1.83,h,2)
        for(let y=2.2;y<h;y+=.9)box(wall,highlight,x,y,z-.03,t===4?.33:1.25,.17,.09,true)
        if(t===4||t===0)part(wall,new T.ConeGeometry(1.68,1.3,4),metal,x,h+.6,z+1).rotation.y=Math.PI/4
      }
      box(wall,highlight,x,.24,z-.22,.64,.06,.045,true)
    }
  }
  for(const h of map.obstacles){
    for(const [y,r,height,color] of [[.9,1,1.8,metal],[1.69,1.023,.08,highlight],[.18,1.03,.11,highlight]])
      part(scene,new T.CylinderGeometry(r,r,height,10),color,h.x,y,h.z,color===highlight)
  }
}
export function stageView(canvas,radar,i,looks,preview=false){
  const r=engine(canvas),scene=new T.Scene(),cam=new T.PerspectiveCamera(72,1,.035,75)
  let yaw=0,map,actors,ring,token,trap,flash,weapon,frame,world,top=false,first=false
  const times=[0,0],shots=[0,0],last=[{},{}]
  function setup(){
    dispose(scene);cam.clear();scene.add(cam);lights(scene)
    map=layout(world.map);setting(scene,map)
    actors=looks.map(l=>soldier(scene,l))
    weapon=group(cam,.18,-.19,-.39);weapon.rotation.y=Math.PI
    flash=rifle(weapon,looks[i][2],options[1][looks[i][1]][2])
    for(const x of [-.01,.12])link(weapon,dark,[x+.08,-.23,-.14],[x,-.08,.23-x*2],.062)
    ring=part(scene,new T.TorusGeometry(.92,.079,8,32),0xffd54a,0,.14,0,true)
    token=group(scene)
    const gold=0xffc840
    if(map.mode===0){
      box(token,0x802e18,0,.38,0,1,.62,.65)
      for(const x of [-.39,.39])box(token,gold,x,.38,0,.08,.66,.69,true)
      box(token,gold,0,.51,0,1.02,.06,.69,true)
      box(token,gold,0,.48,.36,.15,.18,.06,true)
    }else if(map.mode===1){
      link(token,metal,[0,0,0],[0,2.5,0],.045)
      box(token,gold,.45,2.16,0,.92,.58,.04,true)
    }else if(map.mode===2){
      for(const x of [-1,1])box(token,gold,x,1.25,0,.13,2.5,.16,true)
      box(token,gold,0,2.5,0,2.14,.14,.16,true)
    }else{
      part(token,new T.CylinderGeometry(.46,.62,.22,12),metal,0,.11,0)
      part(token,new T.OctahedronGeometry(.45),gold,0,1,0,true)
    }
    trap=part(scene,new T.IcosahedronGeometry(.58,1),0xff412e,0,.66,0,true)
    for(let j=0;j<2;j++)part(trap,new T.TorusGeometry(.8,.04,6,18),0xffaf45,0,0,0,true).rotation.x=1.57*j
  }
  function draw(t){
    frame=requestAnimationFrame(draw)
    if(!world||!canvas.clientWidth||!canvas.clientHeight)return
    if(map?.id!==world.map)setup()
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(cam.aspect!==w/h||canvas.width!==Math.floor(w*r.getPixelRatio())){cam.aspect=w/h;cam.updateProjectionMatrix();r.setSize(w,h,false)}
    const a=world.p[i],b=world.p[1-i],g=target(world,i),z=hazard(world)
    if(preview){
      world.elapsed=t*.001
      yaw=1.35
    }else if(!b.hidden)yaw=Math.atan2(b.x-a.x,b.z-a.z)
    if(preview){
      const angle=.48+.42*Math.sin(t*.00063)
      cam.position.set(a.x+3.3*Math.cos(angle),1.4,3.3*Math.sin(angle))
      cam.lookAt(a.x,.96,0)
    }else if(top){cam.position.set(0,Math.max(14,16/cam.aspect),5);cam.lookAt(0,0,0)}
    else if(!first){
      const x=Math.sin(yaw),z=Math.cos(yaw)
      let back=2.9
      while(back>.4){
        const cx=a.x-back*x+z*.48,cz=a.z-back*z-x*.48
        if(Math.abs(cx)<10.25&&Math.abs(cz)<8.25&&!map.obstacles.some(h=>Math.hypot(cx-h.x,cz-h.z)<1.1))break
        back-=.2
      }
      cam.position.set(a.x-back*x+z*.48,2.32,a.z-back*z-x*.48)
      cam.lookAt(a.x+4*x,1.1,a.z+4*z)
    }
    else{cam.position.set(a.x,1.52,a.z);cam.lookAt(a.x+Math.sin(yaw),1.52-.2/Math.max(1,Math.hypot(b.x-a.x,b.z-a.z)),a.z+Math.cos(yaw))}
    weapon.visible=first
    actors.forEach((actor,k)=>{
      const p=world.p[k]
      if(p.shots!==shots[k]){shots[k]=p.shots;times[k]=t+145}
      if(last[k].x!==p.x||last[k].z!==p.z)last[k]={x:p.x,z:p.z,until:t+165}
      actor.body.position.set(p.x,0,p.z)
      actor.body.rotation.y=yaw+(k===i?0:Math.PI)
      actor.body.visible=k===i?!first:!p.hidden
      actor.pose(t*.012,last[k].until>t,times[k]>t)
    })
    flash.visible=times[i]>t;weapon.position.z=flash.visible?-.33:-.39
    ring.position.set(g.x,.26+Math.sin(t*.004)*.1,g.z);ring.rotation.y=t*.002
    token.position.set(g.x,0,g.z)
    if(map.mode===1&&world.flag>=0){
      const owner=world.p[world.flag]
      token.position.set(owner.x,0,owner.z);token.visible=(world.flag!==i||top)&&!owner.hidden
    }
    token.rotation.y=map.mode===3?t*.002:yaw
    trap.position.set(z.x,.69,z.z);trap.rotation.y=t*.003
    r.render(scene,cam)
    if(!radar)return
    const c=radar.getContext('2d')
    c.fillStyle='#051128';c.fillRect(0,0,220,180)
    function dot(o,color,size){c.fillStyle=color;c.beginPath();c.arc(110+o.x*10,90+o.z*10,size,0,Math.PI*2);c.fill()}
    for(const h of map.obstacles)dot(h,'#6987a3',11)
    dot(g,'#ffe246',12);dot(z,'#ff8530',8);if(!b.hidden)dot(b,'#fa466a',7);dot(a,'#44edff',8)
  }
  frame=requestAnimationFrame(draw)
  return {update:s=>world=s,toggle:()=>{
    if(top){top=false;return '第一人称'}
    if(first){first=false;top=true;return '跟随视角'}
    first=true;return '俯视地图'
  },dispose(){cancelAnimationFrame(frame);dispose(scene);r.dispose();r.forceContextLoss()}}
}
