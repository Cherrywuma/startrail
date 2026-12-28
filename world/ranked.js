// 3D 三国名将排位赛：单人随时开打智能 AI 名将 1v1 竞技，集成挥刀三连斩/跳劈/分体下蹲/翻滚、天降题箱抢答、连对附魔与赛后错题直通打印
import * as THREE from 'three'
import {GRADE} from './grades.js'
import {LV,SUB} from './levels.js'
import {save,keep,dealer,mark} from './bank.js'
import {rec} from './skill.js'
import {HERO,HID,hero,setHero,img,backImg,heroOn} from './meta.js'
import * as A from './arms.js'
import {S,unlock} from './snd.js'
import {isResting} from './rest.js'
import {canHear,attachListening,hush} from './listen.js'
import {pt,viewSize,landLabel,toggleLand} from './land.js'
import {openPrintSheet,collectSessionWrongItems,collectAllWrongItems} from './print-book.js'
import {RANKS,rankOf,dailyState,syncDailyRewards,consumeTicket,recordRankedResult,pushRevengeItem,microTipOf} from './study-loop.js'
import {createActionFx,buildChargeHalo} from './action-fx.js'

const V3=THREE.Vector3,clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),rnd=(a=1,b=0)=>b+Math.random()*(a-b)
const place=(m,x,y,z)=>{m.position.set(x,y,z);return m}
const SUB_OPTS=[['all','全科混战'],['zh','语文'],['math','数学'],['en','英语']]
const ARENA_R=12.4
const COVERS=[{x:-4.6,z:0,r:1.05},{x:4.6,z:0,r:1.05}]
const MUSIC_LV=[0,.45,1],musicLv=()=>[0,1,2].includes(save.music)?save.music:2

const glowTex=(()=>{
  const c=document.createElement('canvas');c.width=c.height=64
  const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32)
  r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.3,'rgba(255,255,255,.55)');r.addColorStop(1,'rgba(255,255,255,0)')
  g.fillStyle=r;g.fillRect(0,0,64,64)
  return new THREE.CanvasTexture(c)
})()
const makeGlow=(c,s,o=.8)=>{
  const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:c,transparent:true,opacity:o,blending:THREE.AdditiveBlending,depthWrite:false}))
  m.scale.setScalar(s);return m
}
function slicePlane(w,h,v0,v1){
  const g=new THREE.PlaneGeometry(w,h),uv=g.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setY(i,v0+(v1-v0)*uv.getY(i))
  uv.needsUpdate=true;return g
}
function buildSaber(col){
  const g=new THREE.Group,sh=new THREE.Shape()
  sh.moveTo(-.032,0);sh.lineTo(-.04,.74);sh.quadraticCurveTo(-.032,.98,.085,1.16);sh.quadraticCurveTo(.072,.74,.048,.42);sh.lineTo(.038,0)
  const eg=new THREE.ExtrudeGeometry(sh,{depth:.014,bevelSize:.01,bevelThickness:.008,bevelSegments:2});eg.translate(0,0,-.007)
  g.add(
    place(new THREE.Mesh(eg,new THREE.MeshStandardMaterial({color:0xf0f6ff,emissive:col,emissiveIntensity:.32,metalness:.9,roughness:.18})),0,.12,0),
    place(new THREE.Mesh(new THREE.BoxGeometry(.016,.84,.024),new THREE.MeshBasicMaterial({color:col,toneMapped:false})),-.028,.54,0),
    place(new THREE.Mesh(new THREE.BoxGeometry(.22,.042,.065),new THREE.MeshStandardMaterial({color:0xf2c96b,metalness:.95,roughness:.22})),0,.11,0),
    place(new THREE.Mesh(new THREE.CylinderGeometry(.025,.028,.24,10),new THREE.MeshStandardMaterial({color:0x1b1e2a,roughness:.7})),0,-.02,0)
  )
  const tip=makeGlow(col,.65,.8);tip.position.set(.04,1.15,0);g.add(tip)
  return g
}
function buildArc(col){
  const ag=new THREE.BufferGeometry(),p=[],u=[],ix=[],n=40
  for(let i=0;i<=n;i++){
    const a=-1.75+3.5*i/n
    for(const r of[.82,2.45]){p.push(Math.sin(a)*r,Math.cos(a)*r*.22,-Math.cos(a)*r);u.push(i/n,r>1.2?1:0)}
    if(i<n){const k=i*2;ix.push(k,k+1,k+2,k+2,k+1,k+3)}
  }
  ag.setAttribute('position',new THREE.Float32BufferAttribute(p,3))
  ag.setAttribute('uv',new THREE.Float32BufferAttribute(u,2))
  ag.setIndex(ix)
  const mat=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    uniforms:{k:{value:0},c:{value:new THREE.Color(col)}},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec2 u;uniform float k;uniform vec3 c;void main(){float h=smoothstep(k*1.55-.88,k*1.55,u.x)*step(u.x,k*1.55);float e=pow(u.y,1.65);gl_FragColor=vec4(mix(c,vec3(1.,.98,.86),pow(e,2.6)),h*e*(1.-k)*2.3);}'
  })
  const m=new THREE.Mesh(ag,mat);m.visible=false;m.frustumCulled=false;m.renderOrder=6;m.position.set(0,1.12,-.18);return m
}

function makeDealer(sub){
  const pickSubs=sub==='all'?['zh','math','en']:[sub]
  const ds=pickSubs.map(s=>dealer({sub:s,fin:1,tier:7,id:(s==='math'?'m':s)+'X'},{ear:2}))
  let idx=0
  return{
    next(){
      for(let t=0;t<18;t++){
        const d=ds[idx++%ds.length]
        const q=d.duel?.(1)?.[0]
        if(q?.auto&&q.ch&&q.ch.w!=='tap')return q
      }
      return ds[0].duel?.(1)?.[0]||null
    }
  }
}

function pickRivalId(myHero,rankIdx){
  const others=HID.filter(h=>h!==myHero)
  return others[rankIdx%others.length]||HID[0]
}

// ───── 排位赛大厅（段位展示 + 每日领券 + 选科选将） ─────
let activeCleanup=null
export function stopRanked(){activeCleanup?.();activeCleanup=null}

export function openRankedLobby(C,opts={}){
  stopRanked()
  const {$,$$,sheet}=C
  syncDailyRewards(save,keep)
  const rk=rankOf(save)
  const st=dailyState(save,keep)
  let sub=opts.sub||save.ranked?.lastSub||'all'
  if(!SUB_OPTS.some(o=>o[0]===sub))sub='all'
  const rivalId=pickRivalId(hero,rk.idx),rivalH=HERO[rivalId]
  const starsHtml=rk.idx===RANKS.length-1?`★ × ${rk.stars}`:[0,1,2].map(i=>`<i class="${i<rk.starInTier?'y':''}">★</i>`).join('')

  const render=()=>{
    const st2=dailyState(save,keep),rk2=rankOf(save)
    const rId=pickRivalId(hero,rk2.idx),rH=HERO[rId]
    sheet(`
      <button class="dim bk" id="rkBack">‹ 返回</button>
      <div class="rk-hero-card" style="--rc:${rk2.c}">
        <div class="rk-badge"><span>${rk2.ico}</span><div><b>${rk2.n}</b><small>${rk2.idx===RANKS.length-1?`王者 ${rk2.stars} ★`:`本段 ${rk2.starInTier} / 3 ★ · 胜 ${rk2.wins} / ${rk2.games} 场`}${rk2.streak>=2?` · 🔥 ${rk2.streak} 连胜`:''}</small><u class="rk-stars">${rk2.idx===RANKS.length-1?`★ × ${rk2.stars}`:[0,1,2].map(i=>`<i class="${i<rk2.starInTier?'y':''}">★</i>`).join('')}</u></div></div>
        <div class="rk-vs-row">
          <div class="rk-p"><img src="${img(hero)}" alt=""><b>${HERO[hero].n}</b><small>我方名将</small></div>
          <em class="rk-vs-mid">VS</em>
          <div class="rk-p foe"><img src="${img(rId)}" alt=""><b>${rH.n}</b><small>${rk2.n} · 守擂 AI 名将</small></div>
        </div>
      </div>

      <div class="rk-ticket-box">
        <div class="rk-tk-hd"><b>🎫 今日黄金排位券：<em>${st2.tickets}</em> 张</b><small>完成每日学习目标自动发券</small></div>
        <div class="sr-goals">${st2.goals.map(g=>`<div class="${g.done?'ok':''}"><span>${g.done?'✓':'○'} ${g.title}：${g.desc}（${g.cur}/${g.need}）</span><em>${g.done?'已领 +2 🎫':'完奖 +2 🎫'}</em></div>`).join('')}</div>
      </div>

      <h2>选择竞技科目（${GRADE.short}）</h2>
      <div class="tabs f4">${SUB_OPTS.map(([k,n])=>`<button type="button" data-rsub="${k}" aria-pressed="${k===sub}">${n}</button>`).join('')}</div>

      <h2>出战三国名将</h2>
      <div class="crew">${HID.map(h=>`<button data-rh="${h}" aria-pressed="${h===hero}" ${heroOn(h)?'':'class="lk"'}><img src="${img(h)}" alt="" loading="lazy"><span>${heroOn(h)?HERO[h].n:'🔒 '+HERO[h].need+' 考点'}</span></button>`).join('')}</div>

      ${st2.tickets>0
        ?`<button class="gold" id="rkStart" style="min-height:58px;font-size:20px">⚔️ 消耗 1 券 · 开始 3D 名将排位赛</button>`
        :`<button class="gold" id="rkEarn" style="min-height:56px;font-size:18px">🎯 排位券用完啦！去冒险/清错题领 2 张券</button><button class="dim" id="rkPractice">⚔️ 免费热身切磋（不扣券不计星）</button>`}
      <p class="nt">规则：2 分钟 3D 实时 1v1，支持挥刀三连斩/跳劈、蹲下躲红光、跳跃躲金波；点「⚡ 答题蓄力」或抢「天降黄金题箱」连对 2 题武器附魔、连对 3 题满格无双绝招！答错自动入错题本支持 A4 打印。</p>
    `,'map')
    $('#rkBack').onclick=()=>{S.ui();C.hub.open('map')}
    $$('[data-rsub]').forEach(b=>b.onclick=()=>{S.ui();sub=b.dataset.rsub;save.ranked.lastSub=sub;keep();render()})
    $$('[data-rh]').forEach(b=>b.onclick=()=>{const h=b.dataset.rh;if(!heroOn(h))return;setHero(h);S.ui();render()})
    if($('#rkStart'))$('#rkStart').onclick=()=>{unlock();if(!consumeTicket(save,keep))return render();S.get();startRankedMatch(C,{sub,practice:false})}
    if($('#rkEarn'))$('#rkEarn').onclick=()=>{S.ui();C.hub.open(st2.openWrongCount?'wrong':'map')}
    if($('#rkPractice'))$('#rkPractice').onclick=()=>{unlock();S.ui();startRankedMatch(C,{sub,practice:true})}
  }
  render()
}

// ───── 3D 三国名将排位赛实战引擎 ─────
export function startRankedMatch(C,{sub='all',practice=false}={}){
  stopRanked()
  const {$,sheet}=C
  const rkInfo=rankOf(save)
  const myId=hero,rivalId=pickRivalId(myId,rkInfo.idx)
  const myH=HERO[myId],aiH=HERO[rivalId]
  const dl=makeDealer(sub)

  // 隐藏大厅，挂载独立 3D 竞技层
  const menu=$('#menu');if(menu)menu.style.display='none'
  document.body.classList.add('rk-on')
  const root=document.createElement('div')
  root.id='rkRoot';root.className='rk-root'
  root.innerHTML=`
    <canvas id="rkGl"></canvas>
    <div class="spd-vig" id="rkSpd"></div>
    <div class="rk-hud" id="rkHud">
      <div class="rk-top">
        <div class="rk-hp me"><b>${myH.n} <em id="rkEnch"></em></b><div class="bar"><i id="rkMyHp"></i></div><small id="rkMySt">弹药 30 · 连对 0</small></div>
        <div class="rk-mid"><b id="rkClock">2:00</b><span id="rkKo">0 : 0</span></div>
        <div class="rk-hp foe"><b>${aiH.n}（守擂名将）</b><div class="bar"><i id="rkAiHp"></i></div><small id="rkAiSt">${rkInfo.ico} ${rkInfo.n}</small></div>
      </div>
      <div class="rk-tools"><button class="dim" id="rkLand">${landLabel()}</button><button class="dim" id="rkQuit">退出</button></div>
      <div class="rk-act-tag" id="rkActTag"></div>
      <div class="rk-warn" id="rkWarn"></div>
      <div class="rk-toast" id="rkToast"></div>
      <div class="rk-stick" id="rkStick"><i></i></div>
      <button class="gold rk-ask" id="rkAsk">⚡ 答题蓄力</button>
      <button class="btn rk-ult" id="rkUlt">绝招</button>
      <button class="btn rk-dash" id="rkDash">闪避</button>
      <button class="btn rk-jump" id="rkJump">跳</button>
      <button class="btn rk-crouch" id="rkCrouch">蹲</button>
      <button class="btn rk-melee" id="rkMelee">挥刀</button>
      <button class="btn rk-fire" id="rkFire" aria-label="射击"><svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14Zm0 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6Z"/></svg></button>
    </div>
    <div class="rk-qpan" id="rkQpan" hidden><div class="in" id="rkQbox"></div></div>`
  document.body.appendChild(root)

  const q=s=>root.querySelector(s),qa=s=>[...root.querySelectorAll(s)]
  const gl=q('#rkGl')
  const renderer=new THREE.WebGLRenderer({canvas:gl,antialias:true,powerPreference:'high-performance'})
  renderer.outputColorSpace=THREE.SRGBColorSpace
  renderer.toneMapping=THREE.ACESFilmicToneMapping
  const scene=new THREE.Scene()
  scene.background=new THREE.Color(0x0c1630)
  scene.fog=new THREE.FogExp2(0x101c3a,.022)
  const camera=new THREE.PerspectiveCamera(64,1,.1,120)
  camera.rotation.order='YXZ'

  const resize=()=>{
    const w=gl.clientWidth||viewSize().w||innerWidth,h=gl.clientHeight||viewSize().h||innerHeight
    renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.6))
    renderer.setSize(w,h,false)
    camera.aspect=w/Math.max(1,h);camera.fov=w<h?76:62;camera.updateProjectionMatrix()
  }
  resize()

  // 灯光与古风比武校场
  scene.add(new THREE.HemisphereLight(0xa8c8ff,0x362a20,1.25))
  const sun=new THREE.DirectionalLight(0xffe6b8,1.55);sun.position.set(12,22,14);scene.add(sun)

  // 校场石地 + 金色边界阵环
  const floor=new THREE.Mesh(new THREE.CircleGeometry(ARENA_R+2.5,48).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({color:0x2b3654,roughness:.82,metalness:.18}))
  scene.add(floor)
  const innerRing=new THREE.Mesh(new THREE.RingGeometry(4.2,4.45,48).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xffd970,transparent:true,opacity:.45,side:THREE.DoubleSide}))
  innerRing.position.y=.02;scene.add(innerRing)
  const boundRing=new THREE.Mesh(new THREE.RingGeometry(ARENA_R-.25,ARENA_R+.1,64).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0x5ae8ff,transparent:true,opacity:.65,side:THREE.DoubleSide,blending:THREE.AdditiveBlending}))
  boundRing.position.y=.03;scene.add(boundRing)

  // 4 根龙纹金旗柱 + 2 处掩体石台
  const pMat=new THREE.MeshStandardMaterial({color:0x563238,roughness:.65,metalness:.25})
  const gMat=new THREE.MeshStandardMaterial({color:0xe8b84a,roughness:.3,metalness:.85})
  for(let i=0;i<4;i++){
    const a=i*Math.PI/2+Math.PI/4,px=Math.cos(a)*(ARENA_R+.4),pz=Math.sin(a)*(ARENA_R+.4)
    const pg=new THREE.Group;pg.position.set(px,0,pz)
    pg.add(place(new THREE.Mesh(new THREE.CylinderGeometry(.42,.54,5.4,10),pMat),0,2.7,0))
    pg.add(place(new THREE.Mesh(new THREE.TorusGeometry(.55,.08,8,20).rotateX(Math.PI/2),gMat),0,5.2,0))
    const fl=makeGlow(0xffa83a,3.2,.85);fl.position.y=5.6;pg.add(fl)
    scene.add(pg)
  }
  const cMat=new THREE.MeshStandardMaterial({color:0x4b5c82,roughness:.7,metalness:.25})
  for(const cv of COVERS){
    const cg=new THREE.Group;cg.position.set(cv.x,0,cv.z)
    cg.add(place(new THREE.Mesh(new THREE.BoxGeometry(1.7,1.45,1.7),cMat),0,.725,0))
    cg.add(place(new THREE.Mesh(new THREE.BoxGeometry(1.82,.14,1.82),gMat),0,1.46,0))
    scene.add(cg)
  }

  // ───── 我方第三人称可蹲/可跳/可挥刀英雄 ─────
  const TL=new THREE.TextureLoader()
  const meG=new THREE.Group,meBody=new THREE.Group;meG.add(meBody)
  const meSh=new THREE.Mesh(new THREE.CircleGeometry(.48,20).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({map:glowTex,color:0x060b18,transparent:true,opacity:.7,depthWrite:false}))
  meSh.position.y=.03;meG.add(meSh)
  const meRing=new THREE.Mesh(new THREE.RingGeometry(.38,.48,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:myH.c,transparent:true,opacity:.6,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}))
  meRing.position.y=.045;meG.add(meRing)
  const meLower=new THREE.Group,meUpper=new THREE.Group;meUpper.position.y=.845;meBody.add(meLower,meUpper)
  const meTex=Object.assign(TL.load(backImg(myId),tx=>{if(tx.image?.width){const sx=clamp((tx.image.width/Math.max(1,tx.image.height))*1.92/1.18,.88,1.52);meLC.scale.x=meUC.scale.x=sx}}),{colorSpace:THREE.SRGBColorSpace})
  const meMat=new THREE.MeshBasicMaterial({map:meTex,transparent:true,alphaTest:.16,side:THREE.DoubleSide})
  const meLC=new THREE.Mesh(slicePlane(1.18,.845,0,.44),meMat);meLC.position.y=.4225;meLower.add(meLC)
  const meUC=new THREE.Mesh(slicePlane(1.18,1.075,.44,1),meMat);meUC.position.y=.5375;meUpper.add(meUC)
  const meWepPivot=new THREE.Group;meWepPivot.position.set(.38,.28,-.34);meWepPivot.rotation.set(.10,.20,-.12);meUpper.add(meWepPivot)
  const meWep=A.prop(myH,'eye',2);meWep.scale.setScalar(1.42);meWepPivot.add(meWep)
  const meBladePivot=new THREE.Group;meBladePivot.position.set(.36,.34,-.28);meBladePivot.visible=false
  meBladePivot.add(buildSaber(myH.c));meUpper.add(meBladePivot)
  const meArc=buildArc(myH.c);meG.add(meArc)
  const meChargeHalo=buildChargeHalo(myH.c);meG.add(meChargeHalo)
  scene.add(meG)
  const afx=createActionFx(scene)

  // ───── AI 三国名将劲敌 ─────
  const aiG=new THREE.Group,aiBody=new THREE.Group;aiG.add(aiBody)
  const aiRing=new THREE.Mesh(new THREE.RingGeometry(.45,.58,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:0xff4a6e,transparent:true,opacity:.72,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}))
  aiRing.position.y=.045;aiG.add(aiRing)
  const aiTex=Object.assign(TL.load(img(rivalId),tx=>{if(tx.image?.width){aiCard.scale.x=clamp((tx.image.width/Math.max(1,tx.image.height))*1.96/1.22,.88,1.52)}}),{colorSpace:THREE.SRGBColorSpace})
  const aiMat=new THREE.MeshBasicMaterial({map:aiTex,transparent:true,alphaTest:.16,side:THREE.DoubleSide})
  const aiCard=new THREE.Mesh(new THREE.PlaneGeometry(1.22,1.96),aiMat);aiCard.position.y=.98;aiBody.add(aiCard)
  const aiWep=A.prop(aiH,'fan',2);aiWep.scale.setScalar(1.55);aiWep.position.set(.46,1.15,.22);aiBody.add(aiWep)
  const aiArc=buildArc(0xff4a6e);aiG.add(aiArc)
  scene.add(aiG)

  // ───── 天降黄金题箱（每 16 秒刷新于校场中央） ─────
  const chestG=new THREE.Group;chestG.visible=false
  const chestBox=new THREE.Mesh(new THREE.BoxGeometry(.95,.78,.72),new THREE.MeshStandardMaterial({color:0xd89020,emissive:0x663800,emissiveIntensity:.45,metalness:.75,roughness:.25}))
  chestBox.position.y=.42;chestG.add(chestBox)
  const chestBeam=new THREE.Mesh(new THREE.CylinderGeometry(.22,.48,14,16,1,true),new THREE.MeshBasicMaterial({color:0xffd970,transparent:true,opacity:.24,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}))
  chestBeam.position.y=7;chestG.add(chestBeam)
  const chestGlow=makeGlow(0xffe484,2.8,.85);chestGlow.position.y=.9;chestG.add(chestGlow)
  scene.add(chestG)

  // ───── 对局状态 ─────
  const ME={x:0,z:7.5,yaw:0,hp:100,max:100,ammo:30,ult:0,sh:0,crouch:false,crouchK:0,jumpY:0,jumpVy:0,jumpCount:0,flipT:0,landSquash:0,airSlam:false,roll:0,slideT:0,slideX:0,slideZ:0,slideSpk:0,chargeHold:false,chargeT:0,counterT:0,ghostCd:0,fovKick:0,dash:0,dx:0,dz:0,inv:0,slashT:0,slashCool:0,slashCombo:0,slashLast:-9,slashStyle:0,slashDir:1,fireCool:0,actT:0,overheat:0,streak:0,maxStreak:0,ench:0,ko:0,dodges:0,dmg:0,bob:0,move:0}
  const AI={x:0,z:-7.5,hp:100,max:100,ko:0,fireCd:1.4,waveCd:rkInfo.aiWave*.7,strafe:1,strafeT:2,hurt:0,froze:0,burn:0,slashT:0,jumpY:0,jumpVy:0,inv:0}
  const shots=[],waves=[],fx=[]
  const goodQs=[],badQs=[]
  let closed=false,asking=false,ended=false,tLeft=120,T=0,chestCd=11,chestOn=false,chestLock=false,warnT=0,shake=0,slow=1,hitStop=0,actTagTimer=0
  const J={on:false,x:0,y:0},keys={}
  let sid=null,lid=null,sx=0,sy=0,lx=0,firing=false

  const showAct=(txt,gold=false)=>{
    const e=q('#rkActTag');if(!e)return
    e.textContent=txt;e.classList.toggle('gold-act',!!gold)
    e.classList.remove('on');void e.offsetWidth;e.classList.add('on')
    clearTimeout(actTagTimer);actTagTimer=setTimeout(()=>e.classList.remove('on'),1600)
  }
  const spdFlash=(ms=320)=>{q('#rkSpd')?.animate([{opacity:.9},{opacity:0}],{duration:ms})}
  const spawnGhost=(col)=>{
    afx.spawnAfterimage({pos:new V3(ME.x,ME.jumpY,ME.z),yaw:ME.yaw,tex:meTex,sx:meUC.scale.x||1,color:col||myH.c,crouchK:ME.slideT>0?.82:ME.crouchK,tiltX:ME.slideT>0?-.44:0,flipX:ME.flipT>0?-(1-ME.flipT/.44)*Math.PI*2:0})
  }

  const toast=(msg,big)=>{
    const e=q('#rkToast');if(!e)return
    e.innerHTML=(big?`<b>${big}</b>`:'')+msg
    e.classList.remove('on');void e.offsetWidth;e.classList.add('on')
  }
  const showWarn=(txt,s=1.45)=>{const e=q('#rkWarn');if(!e)return;e.textContent=txt;e.classList.add('on');warnT=s}
  const spark=(pos,col,n=10)=>{
    for(let i=0;i<n;i++){
      const m=makeGlow(col,.28,.9);m.position.copy(pos);scene.add(m)
      fx.push({m,v:new V3(rnd(4,-4),rnd(4,1),rnd(4,-4)),l:.36})
    }
  }
  const addRing=(pos,col,rad=4)=>{
    const m=new THREE.Mesh(new THREE.RingGeometry(.2,.38,28).rotateX(-Math.PI/2),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.9,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}))
    m.position.set(pos.x,.08,pos.z);scene.add(m)
    fx.push({m,ring:rad,l:.38,maxL:.38})
  }
  const clampArena=(o,r=.55)=>{
    const d=Math.hypot(o.x,o.z)
    if(d>ARENA_R-r){o.x*=((ARENA_R-r)/d);o.z*=((ARENA_R-r)/d)}
    for(const cv of COVERS){
      const dx=o.x-cv.x,dz=o.z-cv.z,dd=Math.hypot(dx,dz)
      if(dd<cv.r+r&&dd>.001){o.x=cv.x+dx/dd*(cv.r+r);o.z=cv.z+dz/dd*(cv.r+r)}
    }
  }

  function updateHud(){
    q('#rkMyHp').style.width=100*ME.hp/ME.max+'%'
    q('#rkAiHp').style.width=100*AI.hp/AI.max+'%'
    const m=Math.floor(Math.max(0,tLeft)/60),sc=String(Math.floor(Math.max(0,tLeft)%60)).padStart(2,'0')
    q('#rkClock').textContent=`${m}:${sc}`
    q('#rkKo').textContent=`${ME.ko} : ${AI.ko}`
    q('#rkEnch').textContent=ME.ench>0?'⚡附魔':ME.sh>0?'🛡护盾':''
    q('#rkMySt').textContent=`弹药 ${ME.ammo} · 连对 ${ME.streak}${ME.overheat>0?' · 过热!':''}`
    q('#rkUlt').style.setProperty('--u',ME.ult+'%')
    q('#rkUlt').classList.toggle('on',ME.ult>=100)
    const cr=q('#rkCrouch');cr.classList.toggle('on',ME.crouch);cr.textContent=ME.crouch?'起身':'蹲'
    const askB=q('#rkAsk')
    askB.textContent=chestOn?'📦 抢答黄金题箱！':ME.ammo<6?'⚡ 没子弹！答题装弹':'⚡ 答题蓄力'
    askB.classList.toggle('pulse',chestOn||ME.ammo<6)
  }

  function hitAi(dmg,col=myH.c){
    if(AI.inv>0||ended)return
    AI.hp=Math.max(0,AI.hp-dmg);AI.hurt=.35;ME.dmg+=dmg
    spark(new V3(AI.x,1.15,AI.z),col,10);S.hit(dmg>=20)
    if(ME.ench>0){AI.froze=Math.max(AI.froze,1.3);AI.burn=Math.max(AI.burn,2.2)}
    if(AI.hp<=0){
      ME.ko++;S.boom(1.1);S.shbreak();addRing(new V3(AI.x,0,AI.z),0xffd970,6)
      if(ME.ko>=2){finishMatch(true);return}
      AI.hp=AI.max;AI.x=0;AI.z=-8.5;AI.inv=1.6
      toast('漂亮！击败对手一局（再胜 1 局即可获胜）！','首局击倒！')
    }
    updateHud()
  }
  function hitMe(dmg){
    if(ME.inv>0||ended)return
    if(ME.sh>0){ME.sh--;ME.inv=.55;S.shield();addRing(new V3(ME.x,0,ME.z),0x5ae8ff,4);toast('知识护盾挡住了攻击！');updateHud();return}
    ME.hp=Math.max(0,ME.hp-dmg);ME.inv=.5;shake=.3;S.hurt()
    if(ME.hp<=0){
      AI.ko++;S.boom(.9)
      if(AI.ko>=2){finishMatch(false);return}
      ME.hp=ME.max;ME.x=0;ME.z=8.5;ME.inv=1.8;ME.ammo=Math.max(ME.ammo,24)
      toast('对手扳回一局！快答题蓄力反击！','重整旗鼓')
    }
    updateHud()
  }

  // ───── 我方动作：射击 / 挥刀三连斩&跳劈 / 蹲下 / 跳跃 / 翻滚 / 无双绝招 ─────
  function doShoot(){
    if(asking||ended||ME.fireCool>0)return
    if(ME.overheat>0){ME.fireCool=.3;S.clack();return}
    if(ME.ammo<1){ME.fireCool=.4;S.clack();toast('没子弹啦！点左下「⚡ 答题蓄力」补充弹药！');return}
    ME.ammo--;ME.fireCool=.24;ME.actT=1
    S.eye()
    const from=new V3(ME.x+Math.cos(ME.yaw)*.38,1.15+ME.jumpY-ME.crouchK*.42,ME.z-Math.sin(ME.yaw)*.38)
    const dir=new V3(-Math.sin(ME.yaw),0,-Math.cos(ME.yaw))
    const toAi=new V3(AI.x-from.x,1.05-from.y,AI.z-from.z)
    if(toAi.clone().normalize().dot(dir)>.55)dir.copy(toAi.normalize())
    const col=ME.ench>0?0xffc84a:myH.c
    const orb=new THREE.Group
    orb.add(new THREE.Mesh(new THREE.OctahedronGeometry(.14),new THREE.MeshBasicMaterial({color:col,toneMapped:false})),makeGlow(col,1.1,.9))
    orb.position.copy(from);scene.add(orb)
    shots.push({g:orb,v:dir.multiplyScalar(28),from:'me',dmg:ME.ench>0?13:9,col,l:1.4})
    updateHud()
  }
  function fireChargeWave(){
    if(asking||ended)return
    ME.crouch=false;ME.slideT=0;ME.slashStyle=3;ME.slashT=.46;ME.slashCool=.36;ME.fovKick=Math.max(ME.fovKick,6.8);shake=Math.max(shake,.22)
    S.chargeWave();spdFlash(380);spawnGhost(0xffd970);showAct('⚡ 蓄力月牙剑气波！',true)
    meArc.visible=true;meArc.material.uniforms.c.value.set(0xffd970);meArc.material.uniforms.k.value=.01;meArc.rotation.set(0,0,.18);meArc.scale.set(1.45,1.25,1.45)
    const dir=new V3(-Math.sin(ME.yaw),0,-Math.cos(ME.yaw))
    const toAi=new V3(AI.x-ME.x,0,AI.z-ME.z)
    if(toAi.lengthSq()>.01&&toAi.clone().normalize().dot(dir)>.45)dir.copy(toAi.normalize())
    const orig=new V3(ME.x,1.1+ME.jumpY,ME.z).addScaledVector(dir,.8)
    const dmg=ME.ench>0?38:30
    afx.spawnChargeWave({pos:orig,dir,color:myH.c,speed:24,radius:2.4,life:.76,onStep(w){
      if(!w.hit.has(AI)&&Math.hypot(AI.x-w.pos.x,AI.z-w.pos.z)<w.radius+.8){
        w.hit.add(AI);afx.spawnCrossSlash(new V3(AI.x,1.15,AI.z),0xffd970,1.25);hitStop=.045;hitAi(dmg,0xffd970)
      }
    }})
    updateHud()
  }
  function doMelee(){
    if(asking||ended||ME.slashCool>0)return
    if(ME.counterT>0){
      ME.counterT=0;ME.crouch=false;ME.slideT=0;ME.slashStyle=3;ME.slashT=.46;ME.slashCool=.30;ME.inv=Math.max(ME.inv,.5);ME.fovKick=Math.max(ME.fovKick,7.2)
      spawnGhost(0xffd970);S.chargeWave();spdFlash(400);showAct('⚡ 刹那瞬斩反击！',true)
      const dx=AI.x-ME.x,dz=AI.z-ME.z,l=Math.hypot(dx,dz)||1
      if(l>2&&l<16){ME.x=AI.x-dx/l*2.0;ME.z=AI.z-dz/l*2.0;clampArena(ME,.55);spawnGhost(myH.c)}
      afx.spawnCrossSlash(new V3(AI.x,1.15,AI.z),0xffd970,1.35);afx.spawnImpactBurst(new V3(AI.x,0,AI.z),myH.c,true)
      hitStop=.05;hitAi(ME.ench>0?42:34,0xffd970)
      meArc.visible=true;meArc.material.uniforms.c.value.set(0xffd970);meArc.material.uniforms.k.value=.01;meArc.rotation.set(0,0,.05);meArc.scale.set(1.45,1.25,1.45)
      updateHud();return
    }
    if(ME.jumpY>.26){
      if(ME.jumpCount===1&&ME.jumpVy>.5){
        ME.jumpVy=2.8;ME.slashStyle=3;ME.slashT=.38;ME.slashCool=.26;S.sword(2);spawnGhost(myH.c);showAct('🌀 空中旋斩！')
        meArc.visible=true;meArc.material.uniforms.c.value.set(myH.c);meArc.material.uniforms.k.value=.01;meArc.rotation.set(0,0,.08);meArc.scale.set(1.25,1.1,1.25)
        if(Math.hypot(AI.x-ME.x,AI.z-ME.z)<5.8){afx.spawnCrossSlash(new V3(AI.x,1.15,AI.z),myH.c,.9);hitAi(18*(ME.ench>0?1.3:1),myH.c)}
        updateHud();return
      }
      ME.airSlam=true;ME.jumpVy=Math.min(ME.jumpVy,-16.5);ME.slashStyle=3;ME.slashT=.42;ME.slashCool=.38
      S.sword(3);spawnGhost(0xffd970);showAct('☄ 流星坠地斩！',true)
      meArc.visible=true;meArc.material.uniforms.c.value.set(0xffd970);meArc.material.uniforms.k.value=.01;meArc.rotation.set(.42,0,0);meArc.scale.set(1.25,1.25,1.25)
      return
    }
    ME.slashCombo=(T-ME.slashLast<1.15)?(ME.slashCombo%3)+1:1
    ME.slashLast=T;ME.slashStyle=ME.slashCombo;ME.slashDir=ME.slashCombo===2?-1:1
    ME.slashT=ME.slashCombo===3?.46:.34;ME.slashCool=ME.slashCombo===3?.34:.22
    if(ME.crouch){ME.crouch=false;ME.slideT=0}
    S.sword(ME.slashCombo)
    const spin=ME.slashCombo===3
    if(spin){showAct('🔥 360° 旋风斩！',true);ME.fovKick=Math.max(ME.fovKick,4.5);spawnGhost(0xffd970)}
    meArc.visible=true;meArc.material.uniforms.c.value.set(spin?0xffd970:myH.c);meArc.material.uniforms.k.value=.01
    meArc.rotation.set(0,0,spin?.05:ME.slashDir*.34);meArc.scale.set(ME.slashDir*(spin?1.35:1.08),1.1,spin?1.35:1.08)
    const dist=Math.hypot(AI.x-ME.x,AI.z-ME.z)
    if(dist<5.6){
      const dmg=(spin?24:14)*(ME.ench>0?1.3:1)
      setTimeout(()=>{if(!ended&&Math.hypot(AI.x-ME.x,AI.z-ME.z)<5.8){S.slash();if(spin){afx.spawnCrossSlash(new V3(AI.x,1.1,AI.z),0xffd970,1.0);afx.spawnImpactBurst(new V3(ME.x,0,ME.z),0xffd970,false);hitStop=.04}hitAi(dmg,spin?0xffd970:myH.c)}},90)
    }
    updateHud()
  }
  function doSlide(){
    if(asking||ended||ME.jumpY>.08||ME.slideT>0)return
    const m=moveVec(),fx=-Math.sin(ME.yaw),fz=-Math.cos(ME.yaw)
    ME.slideX=m.l>.15?m.x:fx;ME.slideZ=m.l>.15?m.z:fz
    ME.slideT=.44;ME.slideSpk=0;ME.crouch=true;ME.inv=Math.max(ME.inv,.36);ME.fovKick=Math.max(ME.fovKick,5.5)
    S.slide();spdFlash(320);spawnGhost();showAct('💨 疾风滑铲！');updateHud()
  }
  function doCrouch(v){
    if(asking||ended)return
    if(v===undefined&&ME.jumpY>.35&&!ME.airSlam){
      ME.airSlam=true;ME.jumpVy=Math.min(ME.jumpVy,-17);ME.slashStyle=3;ME.slashT=.44;ME.slashCool=.38;S.sword(3);showAct('☄ 流星坠地斩！',true);return
    }
    if(v===undefined&&!ME.crouch&&ME.jumpY<=.08&&ME.move>.32&&ME.slideT<=0)return doSlide()
    ME.crouch=v===undefined?!ME.crouch:!!v
    if(!ME.crouch)ME.slideT=0
    S.crouch(ME.crouch);updateHud()
  }
  function doJump(){
    if(asking||ended)return
    if(ME.jumpY<=.06&&ME.jumpCount===0){
      ME.crouch=false;ME.slideT=0;ME.jumpCount=1;ME.jumpVy=7.4;ME.jumpY=.07;ME.airSlam=false;ME.flipT=0;S.jump();updateHud();return
    }
    if(ME.jumpCount===1&&ME.jumpY>.06&&!ME.airSlam){
      ME.jumpCount=2;ME.jumpVy=7.7;ME.flipT=.44;ME.inv=Math.max(ME.inv,.28);ME.fovKick=Math.max(ME.fovKick,4.2)
      S.doubleJump();afx.spawnDoubleJumpRing(new V3(ME.x,ME.jumpY,ME.z),myH.c);spawnGhost(0xffe484);showAct('✦ 踏云二段跳！');updateHud()
    }
  }
  function doDash(){
    if(asking||ended||ME.dash>-.45)return
    ME.dash=.26;ME.ghostCd=0;ME.fovKick=Math.max(ME.fovKick,5.2);spdFlash(260);spawnGhost()
    const m=moveVec()
    if(!m.l){ME.dx=ME.crouch?-Math.sin(ME.yaw):Math.cos(ME.yaw);ME.dz=ME.crouch?-Math.cos(ME.yaw):-Math.sin(ME.yaw)}
    else{ME.dx=m.x;ME.dz=m.z}
    if(ME.crouch){ME.roll=.36;ME.inv=.52;S.roll();spark(new V3(ME.x,.2,ME.z),myH.c,8);showAct('🌀 战术前滚翻！')}
    else{ME.inv=.38;S.blade();showAct('⚡ 瞬影闪避！')}
  }
  function doUlt(){
    if(asking||ended||ME.ult<100)return
    ME.ult=0;ME.inv=1.6;S.ult();shake=.45
    const cut=$('#cut');if(cut){cut.querySelector('img').src=img(myId);cut.querySelector('b').textContent=myH.ult;cut.classList.remove('on');void cut.offsetWidth;cut.classList.add('on');setTimeout(()=>cut.classList.remove('on'),950)}
    addRing(new V3(AI.x,0,AI.z),myH.c,7.2);spark(new V3(AI.x,1.2,AI.z),0xffd970,22)
    setTimeout(()=>{if(!ended){S.boom(1.1);hitAi(38,0xffd970);toast('名将无双必杀命中！','绝招爆发')}},320)
    updateHud()
  }

  // ───── 知识蓄力 / 天降题箱抢答 ─────
  async function askQuestion(isChest=false){
    if(asking||ended)return
    const x=dl.next();if(!x)return
    asking=true;firing=false;J.x=J.y=0;S.score('pause',0);S.ui()
    const pan=q('#rkQpan'),box=q('#rkQbox')
    pan.hidden=false
    const c=x.ch,W=c.w,AB='ABCDEF',hr=canHear(x)
    let sel=W==='multi'?new Set():W==='tile'?[]:''
    box.innerHTML=`
      <div class="tt"><b>${isChest?'📦 抢答天降黄金题箱！':'⚡ 答题蓄力 · 稳准变强'}</b><span>连对 ${ME.streak}</span></div>
      <div class="card q ${x.kind==='math'?'':'tx'}">${x.pic?`<div class="board">${x.pic}</div>`:''}${x.ps?`<div class="ps">${x.ps.split('／').join('<br>')}</div>`:''}<p>${x.q}</p></div>
      ${hr?'<div class="yn sm"><button class="dim" id="rqSa">再听一遍</button><button class="dim" id="rqSl">慢一点</button></div>':''}
      ${W==='num'?`<div class="nb"><b>？</b><span>${c.unit||''}</span></div><div class="keys">${[7,8,9,'del',4,5,6,'.',1,2,3,0].map(k=>`<button type="button" data-k="${k}">${k==='del'?'⌫':k}</button>`).join('')}<button type="button" class="gold" id="rqOk" disabled>提交答案</button></div>`
      :W==='tile'?`<div class="slots ${c.sep?'wd':''} ${c.en?'en':''}" id="rqSo"></div><div class="tls ${c.sep?'wd':''} ${c.en?'en':''}">${c.T.map((t,k)=>`<button type="button" data-t="${k}">${t}</button>`).join('')}</div><button type="button" class="gold" id="rqOk" disabled>提交答案</button>`
      :`<div class="opts ${c.pic?'pc':'long'} ${W}">${c.L.map((o,k)=>`<button type="button" data-o="${k}">${c.pic||W==='multi'?o.h:`<i>${AB[k]}</i><span>${o.h}</span>`}</button>`).join('')}</div>${W==='multi'?'<button type="button" class="gold" id="rqOk" disabled>选好了</button>':''}`}
      <div id="rqRes"></div>`
    if(hr)attachListening(x,box.querySelector('#rqSa'),box.querySelector('#rqSl'),locked=>box.querySelectorAll('[data-o]').forEach(b=>b.disabled=locked))

    const t0=Date.now()
    const ok=await new Promise(go=>{
      if(W==='pick')box.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{sel=+b.dataset.o;go(!!c.L[sel]?.ok)})
      else if(W==='multi')box.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{const k=+b.dataset.o;sel.has(k)?sel.delete(k):sel.add(k);b.classList.toggle('on',sel.has(k));box.querySelector('#rqOk').disabled=!sel.size;S.ui()})
      else if(W==='tile'){
        const draw=()=>{
          box.querySelector('#rqSo').innerHTML=Array.from({length:c.n},(_,k)=>`<button type="button" data-s="${k}" ${sel[k]==null?'disabled':''}>${sel[k]==null?'':c.T[sel[k]]}</button>`).join('')
          box.querySelectorAll('[data-t]').forEach(b=>b.disabled=sel.includes(+b.dataset.t))
          box.querySelector('#rqOk').disabled=sel.filter(v=>v!=null).length<c.n
          box.querySelectorAll('[data-s]').forEach(b=>b.onclick=()=>{sel[+b.dataset.s]=null;S.ui();draw()})
        };draw()
        box.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{let k=0;while(sel[k]!=null)k++;if(k>=c.n)return;sel[k]=+b.dataset.t;S.ui();draw()})
      }else if(W==='num'){
        box.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='del')sel=sel.slice(0,-1);else if(sel.length<8&&!(k==='.'&&sel.includes('.')))sel=(k==='.'&&!sel?'0':sel==='0'&&k!=='.'?'':sel)+k;box.querySelector('.nb b').textContent=sel||'？';box.querySelector('#rqOk').disabled=!sel;S.ui()})
      }
      const okB=box.querySelector('#rqOk')
      if(okB)okB.onclick=()=>go(W==='multi'?c.L.every((o,k)=>o.ok===sel.has(k)):W==='num'?Math.abs(+sel-x.ans)<1e-9:sel.map(k=>c.T[k]).join(c.sep)===x.t)
    })
    hush()
    box.querySelectorAll('button').forEach(b=>b.disabled=true)
    if(c.L)box.querySelectorAll('[data-o]').forEach((b,k)=>{if(c.L[k].ok)b.classList.add('yes');else if(W==='pick'?k===sel:sel.has(k))b.classList.add('bad')})
    if(W==='tile')box.querySelector('#rqSo')?.classList.add(ok?'yes':'bad')
    const elapsed=Date.now()-t0
    const selTxt=W==='pick'?c.L[sel]?.h||'':W==='multi'?[...sel].map(k=>c.L[k]?.h).join('、'):W==='tile'?sel.map(k=>c.T[k]).join(c.sep):String(sel)
    rec(x,ok,{sel:selTxt});if(ok)mark(x,true)
    if(ok){
      goodQs.push({x,ok:true,miss:false,sel:selTxt})
      ME.streak++;ME.maxStreak=Math.max(ME.maxStreak,ME.streak)
      ME.ammo=Math.min(60,ME.ammo+24);ME.hp=Math.min(ME.max,ME.hp+12);ME.ult=Math.min(100,ME.ult+35)
      S.get()
      let msg='答对！弹药 +24，生命 +12，绝招 +35%'
      if(ME.streak>=2){ME.ench=14;msg='连对附魔！武器强化 14 秒！'}
      if(ME.streak>=3){ME.ult=100;msg='3 连对！名将无双绝招满格！'}
      if(isChest){chestOn=false;chestG.visible=false;chestCd=16;ME.sh=Math.min(2,ME.sh+1);hitAi(28,0xffd970);msg='抢答成功！天雷轰击对手 -28 血，并获得护盾！'}
      box.querySelector('#rqRes').innerHTML=`<div class="why"><b>✓ 回答正确！</b><p>${msg}</p></div>`
      await new Promise(r=>setTimeout(r,680))
    }else{
      badQs.push({x,ok:false,miss:true,sel:selTxt})
      pushRevengeItem(x)
      ME.streak=0;S.bad()
      const hasty=elapsed<1800
      if(hasty)ME.overheat=2.2
      if(isChest){chestOn=false;chestG.visible=false;chestCd=16}
      box.querySelector('#rqRes').innerHTML=`
        <div class="why">
          <b>✗ 正确答案：${/<svg/.test(String(x.t))?'见绿框图形':x.t}</b>
          ${hasty?'<p style="color:#c22040"><b>⚠️ 别急着盲选！</b>先看清题干再作答（武器过热 2 秒）</p>':''}
          <p>💡 <b>3 秒微讲堂：</b>${microTipOf(x)}</p>
        </div>
        <button type="button" class="gold" id="rqGo" style="margin-top:8px">记住了，继续战斗</button>`
      await new Promise(r=>{box.querySelector('#rqGo').onclick=r})
    }
    pan.hidden=true;box.innerHTML='';asking=false;chestLock=false
    updateHud()
  }

  // ───── AI 行为与预警能量波 ─────
  function spawnAiWave(kind){
    const k=kind||(Math.random()<.5?'high':'low')
    const col=k==='high'?0xff3a5c:0xffae2e,yOff=k==='high'?1.52:.34
    const g=new THREE.Group
    const bar=new THREE.Mesh(new THREE.CylinderGeometry(.09,.09,8.4,10).rotateZ(Math.PI/2),new THREE.MeshBasicMaterial({color:col,toneMapped:false}))
    const gw=makeGlow(col,2.6,.75);g.add(bar,gw)
    const dir=new V3(ME.x-AI.x,0,ME.z-AI.z).normalize()
    g.position.set(AI.x,yOff,AI.z);g.rotation.y=Math.atan2(dir.x,dir.z)
    scene.add(g)
    waves.push({g,kind:k,dir,x:AI.x,z:AI.z,yOff,sp:9.2,done:false,l:2.8})
    S.warn()
    showWarn(k==='high'?'↓ 对手高空横扫！快按「蹲」躲避！':'↑ 对手贴地冲击！快按「跳」跃过！',1.55)
  }

  // ───── 操控绑定 ─────
  const stick=q('#rkStick')
  const onDown=e=>{
    if(asking||ended)return
    const p=pt(e),{w:vw,h:vh}=viewSize()
    if(sid===null&&p.x<vw*.45&&p.y>vh*.24){
      sid=e.pointerId;const half=(stick.offsetWidth||104)/2
      sx=clamp(p.x,half+8,vw*.45);sy=clamp(p.y,half+48,vh-half-8)
      stick.classList.add('on');stick.style.cssText=`left:${sx-half}px;top:${sy-half}px;bottom:auto`
      J.on=true
    }else if(lid===null){lid=e.pointerId;lx=p.x}
    try{gl.setPointerCapture(e.pointerId)}catch{}
  }
  const onMove=e=>{
    const p=pt(e)
    if(e.pointerId===sid){
      const dx=p.x-sx,dy=p.y-sy,d=Math.min(1,Math.hypot(dx,dy)/42),a=Math.atan2(dy,dx)
      J.x=Math.cos(a)*d;J.y=Math.sin(a)*d
      stick.firstElementChild.style.transform=`translate(${J.x*42}px,${J.y*42}px)`
    }else if(e.pointerId===lid){ME.yaw-=(p.x-lx)*.005;lx=p.x}
  }
  const onUp=e=>{
    if(e.pointerId===sid){sid=null;J.on=false;J.x=J.y=0;stick.classList.remove('on');stick.style.cssText='';stick.firstElementChild.style.transform=''}
    if(e.pointerId===lid)lid=null
  }
  gl.addEventListener('pointerdown',onDown);gl.addEventListener('pointermove',onMove);gl.addEventListener('pointerup',onUp);gl.addEventListener('pointercancel',onUp)
  const fb=q('#rkFire');fb.onpointerdown=e=>{e.preventDefault();firing=true;fb.classList.add('dn');doShoot()};fb.onpointerup=fb.onpointercancel=()=>{firing=false;fb.classList.remove('dn')}
  const rmb=q('#rkMelee')
  const startRkMelee=()=>{if(asking||ended)return;ME.chargeHold=true;ME.chargeT=0;rmb.classList.add('dn')}
  const endRkMelee=()=>{if(!ME.chargeHold)return;const ch=ME.chargeT>=.34;ME.chargeHold=false;ME.chargeT=0;rmb.classList.remove('dn','chg');rmb.style.removeProperty('--chg');if(asking||ended)return;if(ch)fireChargeWave();else doMelee()}
  rmb.onpointerdown=e=>{e.preventDefault();startRkMelee()}
  rmb.onpointerup=()=>endRkMelee()
  rmb.onpointercancel=()=>{ME.chargeHold=false;ME.chargeT=0;rmb.classList.remove('dn','chg');rmb.style.removeProperty('--chg')}
  q('#rkCrouch').onpointerdown=e=>{e.preventDefault();doCrouch()}
  q('#rkJump').onpointerdown=e=>{e.preventDefault();doJump()}
  q('#rkDash').onpointerdown=e=>{e.preventDefault();doDash()}
  q('#rkUlt').onpointerdown=e=>{e.preventDefault();doUlt()}
  q('#rkAsk').onpointerdown=e=>{e.preventDefault();askQuestion(chestOn)}
  q('#rkLand').onclick=async()=>{await toggleLand(m=>toast(m));q('#rkLand').textContent=landLabel();resize()}
  q('#rkQuit').onclick=()=>{S.ui();cleanup();openRankedLobby(C,{sub})}

  const onKeyDown=e=>{const rep=!!keys[e.code];keys[e.code]=1;if(asking||ended)return;if(e.code==='Space'){firing=true;doShoot()}if(!rep&&e.code==='KeyE')startRkMelee();if(!rep&&e.code==='KeyC')doCrouch();if(!rep&&e.code==='KeyV')doJump();if(!rep&&e.code==='ShiftLeft')doDash();if(!rep&&e.code==='KeyQ')doUlt();if(!rep&&e.code==='KeyR')askQuestion(chestOn)}
  const onKeyUp=e=>{keys[e.code]=0;if(e.code==='Space')firing=false;if(e.code==='KeyE')endRkMelee()}
  addEventListener('keydown',onKeyDown);addEventListener('keyup',onKeyUp);addEventListener('resize',resize);addEventListener('landchange',resize)

  const moveVec=()=>{
    let x=J.x,y=J.y
    if(keys.KeyA||keys.ArrowLeft)x-=1;if(keys.KeyD||keys.ArrowRight)x+=1
    if(keys.KeyW||keys.ArrowUp)y-=1;if(keys.KeyS||keys.ArrowDown)y+=1
    const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}
    const c=Math.cos(ME.yaw),s=Math.sin(ME.yaw)
    return{x:x*c+y*s,z:-x*s+y*c,l:Math.min(1,l)}
  }

  // ───── 结算界面（段位升星 + MVP/错题复盘 + 一键打印/重练） ─────
  function finishMatch(win){
    if(ended)return
    ended=true;cleanup()
    const total=goodQs.length+badQs.length
    const res=recordRankedResult(save,keep,{win,right:goodQs.length,total,practice})
    const dustGain=win?40:15;save.dust+=dustGain;keep()
    if(res.promoted)S.up();else if(win)S.win();else S.clack()
    if(menu)menu.style.display=''
    const rkA=res.afterRank,accPct=total?Math.round(goodQs.length/total*100)+'%':'—'
    const sesWrong=collectSessionWrongItems(badQs)
    const allWrong=collectAllWrongItems()
    sheet(`
      <div class="land">
        <h1 class="s">${win?'🏆 排位胜利！':'⚔️ 惜败，再战一局！'}</h1>
        <p>${practice?'热身切磋（不计星）':res.promoted?`🎉 恭喜晋级 <b>${rkA.ico} ${rkA.n}</b>！`:`当前段位：<b>${rkA.ico} ${rkA.n}</b>（${res.starDelta>0?`+${res.starDelta} ★`:res.starDelta<0?`${res.starDelta} ★`:'段位保护不掉星'}）`}</p>
        <p class="gain">✦ 星尘 ＋${dustGain}</p>
      </div>
      <div class="nums">
        <div><b>${ME.ko}:${AI.ko}</b><small>击倒比分</small></div>
        <div><b>${accPct}</b><small>答题正确率</small></div>
        <div><b>${ME.maxStreak}</b><small>最高连对</small></div>
        <div><b>${ME.dodges}</b><small>完美蹲跳闪</small></div>
      </div>
      ${goodQs.length?`<h2>🏆 本场致胜知识点（答对 ${goodQs.length} 题）</h2><div class="rk-rev-list ok">${goodQs.slice(0,4).map(q=>`<div>✓ ${q.x.q||q.x.tip||q.x.t} <em>答案：${/<svg/.test(String(q.x.t))?'图形题':q.x.t}</em></div>`).join('')}</div>`:''}
      <h2>⚠️ 失分复盘（本场错题 ${badQs.length} 题）</h2>
      ${badQs.length?`<div class="rk-rev-list bad">${badQs.map(q=>`<div><b>✗ ${q.x.q||q.x.tip||q.x.t}</b><span>正确答案：${/<svg/.test(String(q.x.t))?'图形题':q.x.t}</span><small>💡 ${microTipOf(q.x)}</small></div>`).join('')}</div>`:'<p class="nt">本场零失误！知识与操作双料王者！</p>'}
      <div class="prt-row ${sesWrong.length&&allWrong.length?'':'one'}">
        ${sesWrong.length?`<button class="gold" id="rkPrSes">🖨️ 打印本场错题（${sesWrong.length} 题）</button>`:''}
        ${allWrong.length?`<button class="dim" id="rkPrAll">📚 打印全部错题本（${allWrong.length} 题）</button>`:''}
      </div>
      ${badQs.length?'<button class="gold" id="rkDrillBad">⚔️ 马上重练这几道错题</button>':''}
      <button class="${badQs.length?'dim':'gold'}" id="rkAgain">⚔️ 再打一局排位赛</button>
      <button class="dim" id="rkHome">‹ 返回大厅</button>
    `,'end')
    if($('#rkPrSes'))$('#rkPrSes').onclick=()=>{S.ui();openPrintSheet({title:`三国名将排位赛本场错题卷`,sessionItems:sesWrong,defaultScope:'session'})}
    if($('#rkPrAll'))$('#rkPrAll').onclick=()=>{S.ui();openPrintSheet({defaultScope:'all'})}
    if($('#rkDrillBad'))$('#rkDrillBad').onclick=()=>{S.ui();C.drill(LV[0],null,badQs.map(q=>({...q.x})))}
    $('#rkAgain').onclick=()=>{S.ui();openRankedLobby(C,{sub})}
    $('#rkHome').onclick=()=>{S.ui();C.hub.open('map')}
  }

  // ───── 主渲染循环 ─────
  let rafId=0,last=performance.now()
  function step(now){
    if(closed)return
    rafId=requestAnimationFrame(step)
    const raw=Math.min(.06,(now-last)/1000);last=now
    if(asking||ended||isResting()){S.score('pause',0);return}
    let dt=raw*slow
    if(hitStop>0){hitStop=Math.max(0,hitStop-raw);dt*=.14}
    T+=dt;tLeft-=raw
    S.score(tLeft<30?'boss':'duel',MUSIC_LV[musicLv()])
    if(tLeft<=0){finishMatch(ME.ko>AI.ko||(ME.ko===AI.ko&&ME.hp>=AI.hp));return}

    // 冷却与状态
    ME.fireCool=Math.max(0,ME.fireCool-dt);ME.slashCool=Math.max(0,ME.slashCool-dt);ME.slashT=Math.max(0,ME.slashT-dt)
    ME.dash-=dt;ME.roll=Math.max(0,ME.roll-dt);ME.inv=Math.max(0,ME.inv-dt);ME.actT=Math.max(0,ME.actT-dt*3.4)
    ME.flipT=Math.max(0,ME.flipT-dt);ME.landSquash=Math.max(0,ME.landSquash-dt*5.5);ME.counterT=Math.max(0,ME.counterT-dt);ME.fovKick*=Math.exp(-dt*7)
    if(ME.chargeHold){ME.chargeT=Math.min(1,ME.chargeT+dt);if(ME.chargeT>.12){rmb.classList.add('chg');rmb.style.setProperty('--chg',Math.min(100,Math.round(ME.chargeT/.34*100))+'%')}}
    ME.overheat=Math.max(0,ME.overheat-dt);ME.ench=Math.max(0,ME.ench-dt);shake*=Math.exp(-dt*8)
    AI.inv=Math.max(0,AI.inv-dt);AI.hurt=Math.max(0,AI.hurt-dt);AI.froze=Math.max(0,AI.froze-dt);AI.slashT=Math.max(0,AI.slashT-dt)
    if(AI.burn>0){AI.burn-=dt;AI.hp=Math.max(1,AI.hp-3.5*dt)}
    if(warnT>0){warnT-=dt;if(warnT<=0)q('#rkWarn')?.classList.remove('on')}

    // 我方移动、蹲、滑铲、二段跳、翻滚
    ME.crouchK+=(((ME.crouch&&ME.jumpY<.08)||ME.slideT>0?1:0)-ME.crouchK)*Math.min(1,dt*14)
    if(ME.jumpY>0||ME.jumpVy>0){
      ME.jumpY+=ME.jumpVy*dt;ME.jumpVy-=(ME.airSlam?32:21)*dt
      if(ME.jumpY<=0){
        ME.jumpY=0;ME.jumpVy=0;ME.jumpCount=0;ME.flipT=0;ME.landSquash=Math.max(ME.landSquash,.78)
        if(ME.airSlam){
          ME.airSlam=false;S.slam();shake=.38;ME.fovKick=Math.max(ME.fovKick,6.5);ME.landSquash=1;spdFlash(340)
          afx.spawnImpactBurst(new V3(ME.x,0,ME.z),myH.c,true);afx.spawnCrossSlash(new V3(ME.x,.9,ME.z),0xffd970,1.2)
          if(Math.hypot(AI.x-ME.x,AI.z-ME.z)<6.2){hitStop=.045;hitAi(32,0xffd970)}
        }else S.land()
      }
    }
    const mv=moveVec(),sp=5.6*(1-ME.crouchK*.35)
    let vx=mv.x*sp,vz=mv.z*sp
    if(ME.slideT>0){
      ME.slideT=Math.max(0,ME.slideT-dt);vx=ME.slideX*11.4;vz=ME.slideZ*11.4
      ME.slideSpk-=dt;if(ME.slideSpk<=0){ME.slideSpk=.065;afx.spawnSlideSparks(new V3(ME.x,0,ME.z),new V3(ME.slideX,0,ME.slideZ),myH.c)}
      ME.ghostCd-=dt;if(ME.ghostCd<=0){ME.ghostCd=.14;spawnGhost()}
    }else if(ME.dash>0){
      vx=ME.dx*13.5;vz=ME.dz*13.5
      ME.ghostCd-=dt;if(ME.ghostCd<=0){ME.ghostCd=.085;spawnGhost()}
    }
    ME.x+=vx*dt;ME.z+=vz*dt;clampArena(ME,.55)
    ME.move+=(mv.l-ME.move)*Math.min(1,dt*10);ME.bob+=dt*9.5*ME.move*(ME.jumpY<.08?1:0)
    // 软锁定转向对手（拖动镜头时自由转）
    if(lid===null){
      const aimYaw=Math.atan2(-(AI.x-ME.x),-(AI.z-ME.z))
      const diff=Math.atan2(Math.sin(aimYaw-ME.yaw),Math.cos(aimYaw-ME.yaw))
      ME.yaw+=diff*Math.min(1,dt*4.5)
    }
    if(firing)doShoot()

    // 天降黄金题箱刷新与拾取
    if(!chestOn){
      chestCd-=dt
      if(chestCd<=0){chestOn=true;chestG.visible=true;chestG.position.set(0,0,0);S.portal();toast('天降黄金题箱落入中央！冲去抢答轰杀对手！','抢答时机！')}
    }else{
      chestBox.rotation.y+=dt*1.8;chestBox.position.y=.44+Math.sin(T*4)*.08
      if(!chestLock&&Math.hypot(ME.x,ME.z)<2.2){chestLock=true;askQuestion(true);return}
    }

    // AI 名将走位与出招
    const adx=ME.x-AI.x,adz=ME.z-AI.z,adist=Math.hypot(adx,adz)||1
    const aiSp=(AI.froze>0?2.1:4.2)*rkInfo.aiPower
    AI.strafeT-=dt;if(AI.strafeT<=0){AI.strafe*=-1;AI.strafeT=rnd(3.2,1.6)}
    const nx=adx/adist,nz=adz/adist
    let avx=-nz*AI.strafe*aiSp,avz=nx*AI.strafe*aiSp
    if(adist>9.5){avx+=nx*aiSp*.65;avz+=nz*aiSp*.65}else if(adist<4.8){avx-=nx*aiSp*.6;avz-=nz*aiSp*.6}
    AI.x+=avx*dt;AI.z+=avz*dt;clampArena(AI,.6)
    AI.fireCd-=dt;AI.waveCd-=dt
    if(AI.fireCd<=0){
      AI.fireCd=rkInfo.aiFire*(AI.froze>0?1.5:1)
      if(adist<3.8){
        AI.slashT=.32;aiArc.visible=true;aiArc.material.uniforms.k.value=.01;S.blade()
        if(adist<3.5)hitMe(10*rkInfo.aiPower)
      }else{
        const orb=new THREE.Group
        orb.add(new THREE.Mesh(new THREE.SphereGeometry(.18,10,8),new THREE.MeshBasicMaterial({color:0xff4a6e,toneMapped:false})),makeGlow(0xff4a6e,1.3,.9))
        orb.position.set(AI.x,1.15,AI.z);scene.add(orb)
        const dir=new V3(ME.x-AI.x,.85-1.15,ME.z-AI.z).normalize()
        shots.push({g:orb,v:dir.multiplyScalar(14.5),from:'ai',dmg:9*rkInfo.aiPower,col:0xff4a6e,l:2.2})
        S.fan()
      }
    }
    if(AI.waveCd<=0){AI.waveCd=rkInfo.aiWave;spawnAiWave()}

    // 弹道步进
    for(const s of[...shots]){
      s.l-=dt;s.g.position.addScaledVector(s.v,dt)
      let done=s.l<=0||Math.hypot(s.g.position.x,s.g.position.z)>ARENA_R+1
      if(!done)for(const cv of COVERS)if(Math.hypot(s.g.position.x-cv.x,s.g.position.z-cv.z)<cv.r&&s.g.position.y<1.55){done=true;spark(s.g.position,s.col,5);break}
      if(!done&&s.from==='me'&&Math.hypot(s.g.position.x-AI.x,s.g.position.z-AI.z)<.95){done=true;hitAi(s.dmg,s.col)}
      if(!done&&s.from==='ai'&&Math.hypot(s.g.position.x-ME.x,s.g.position.z-ME.z)<.82&&Math.abs(s.g.position.y-(.95+ME.jumpY-ME.crouchK*.35))<.85){done=true;hitMe(s.dmg)}
      if(done){scene.remove(s.g);shots.splice(shots.indexOf(s),1)}
    }

    // 蹲/跳预警波步进
    for(const w of[...waves]){
      w.l-=dt;w.x+=w.dir.x*w.sp*dt;w.z+=w.dir.z*w.sp*dt
      w.g.position.set(w.x,w.yOff,w.z)
      if(!w.done&&Math.hypot(w.x-ME.x,w.z-ME.z)<1.25){
        w.done=true
        const dodged=(w.kind==='high'&&(ME.crouchK>.42||ME.slideT>0||ME.inv>0))||(w.kind==='low'&&(ME.jumpY>.36||ME.inv>0))
        if(dodged){
          ME.dodges++;ME.ult=Math.min(100,ME.ult+22);ME.counterT=2.6;ME.fovKick=Math.max(ME.fovKick,6)
          S.perfectDodge();slow=.28;setTimeout(()=>{if(!ended)slow=1},220)
          spdFlash(380);spawnGhost(0xffd970);afx.spawnImpactBurst(new V3(ME.x,0,ME.z),0x74e8ff,false);spark(new V3(ME.x,1,ME.z),0xffd970,14)
          showAct('⚡ 极限闪避 · 挥刀瞬斩！',true)
          toast(w.kind==='high'?'完美下蹲/滑铲闪避！绝招 +22%！':'完美跳跃闪避！绝招 +22%！','极限闪避')
        }else hitMe(14*rkInfo.aiPower)
      }
      if(w.l<=0||Math.hypot(w.x,w.z)>ARENA_R+3){scene.remove(w.g);waves.splice(waves.indexOf(w),1)}
    }

    // 特效步进
    afx.step(dt)
    for(const e of[...fx]){
      e.l-=dt
      if(e.ring){const k=1-e.l/e.maxL;e.m.scale.setScalar(1+k*e.ring);e.m.material.opacity=(1-k)*.85}
      else{e.m.position.addScaledVector(e.v,dt);e.v.y-=9*dt;e.m.material.opacity=Math.max(0,e.l*2.5)}
      if(e.l<=0){scene.remove(e.m);fx.splice(fx.indexOf(e),1)}
    }

    // 更新我方与 AI 3D 姿态
    const ck=ME.crouchK,air=clamp(ME.jumpY/1.1,0,1),rollP=ME.roll>0?1-ME.roll/.36:0,flipP=ME.flipT>0?1-ME.flipT/.44:0,slideK=ME.slideT>0?Math.min(1,ME.slideT*4):0,sq=ME.landSquash
    const lowerSY=Math.max(.34,1-ck*.58-air*.14-sq*.22-slideK*.16)
    meG.position.set(ME.x,ME.jumpY,ME.z);meG.rotation.y=ME.yaw
    meSh.position.y=.03-ME.jumpY;meRing.position.y=.045-ME.jumpY;meSh.scale.setScalar(clamp(1-ME.jumpY*.22,.42,1))
    meLower.scale.set(1+ck*.12+sq*.14,lowerSY,1);meUpper.position.y=.845*lowerSY-ck*.08-sq*.06
    meBody.position.y=ME.roll>0?Math.sin(rollP*Math.PI)*.5:Math.abs(Math.sin(ME.bob))*.06*ME.move*(1-air)
    meBody.rotation.x=ME.roll>0?-rollP*Math.PI*2:ME.flipT>0?-flipP*Math.PI*2:slideK>0?-.44*slideK:(air?clamp(-ME.jumpVy*.024,-.20,.24):0)
    const chgOn=ME.chargeHold&&ME.chargeT>.12
    meChargeHalo.visible=chgOn||ME.counterT>0
    if(meChargeHalo.visible){
      const k=chgOn?Math.min(1,ME.chargeT/.34):1
      meChargeHalo.userData.r1.rotation.z+=dt*(chgOn?6+k*10:4)
      meChargeHalo.userData.r2.rotation.z-=dt*(chgOn?8+k*12:5)
      meChargeHalo.userData.r2.scale.setScalar(.85+k*.42)
      meChargeHalo.userData.core.scale.setScalar(chgOn?1.1+k*1.3:1.4+Math.sin(T*12)*.25)
    }
    const slashing=ME.slashT>0
    meBladePivot.visible=slashing;meWepPivot.visible=!slashing
    let twistY=0
    if(slashing){
      const dur=ME.slashStyle===3?.46:.34,sp2=clamp(1-ME.slashT/dur,0,1)
      if(ME.slashStyle===3&&!ME.airSlam){twistY=sp2*Math.PI*2;meBladePivot.rotation.set(-1.45,sp2*1.2,-.35)}
      else if(ME.airSlam){meBladePivot.rotation.set(-1.55+sp2*2.75,-.25,-.2)}
      else{twistY=ME.slashDir*(-.65+sp2*1.45);meBladePivot.rotation.set(-1.3,ME.slashDir*(-1.35+sp2*2.9),.45)}
    }else{
      const actSin=Math.sin(ME.actT*Math.PI)
      meWepPivot.position.set(.38,.28,-.34-actSin*.45)
    }
    meUpper.rotation.set(ck*.26-(chgOn?.24:0),twistY,0)
    if(meArc.visible){meArc.position.y=1.12-ck*.38;if(ME.slashStyle===3&&!ME.airSlam)meArc.rotation.y+=dt*14;meArc.material.uniforms.k.value+=dt*(ME.slashStyle===3?2.5:3.8);if(meArc.material.uniforms.k.value>=1){meArc.visible=false;meArc.rotation.y=0}}
    meMat.color.setHex(ME.inv>.2?0xff8c98:ME.ench>0?0xfff2c0:0xffffff)

    aiG.position.set(AI.x,0,AI.z);aiG.rotation.y=Math.atan2(ME.x-AI.x,ME.z-AI.z)
    aiBody.position.y=Math.abs(Math.sin(T*6))*.06
    aiMat.color.setHex(AI.hurt>0?0xff9090:AI.froze>0?0x98dcff:0xffffff)
    if(aiArc.visible){aiArc.material.uniforms.k.value+=dt*3.8;if(aiArc.material.uniforms.k.value>=1)aiArc.visible=false}

    // 越肩相机与动态动作 FOV
    const baseFov=camera.aspect<1?76:62,tgtFov=baseFov+ME.fovKick-(chgOn?4.5*Math.min(1,ME.chargeT/.34):0)
    if(Math.abs(camera.fov-tgtFov)>.08){camera.fov+=(tgtFov-camera.fov)*Math.min(1,dt*12);camera.updateProjectionMatrix()}
    const fx2=-Math.sin(ME.yaw),fz2=-Math.cos(ME.yaw),rx=Math.cos(ME.yaw),rz=-Math.sin(ME.yaw)
    const cx=ME.x-fx2*3.3+rx*.68,cz=ME.z-fz2*3.3+rz*.68,cy=2.05+ME.jumpY*.55-ck*.26
    camera.position.set(cx+rnd(shake,-shake)*.15,cy+rnd(shake,-shake)*.15,cz)
    camera.lookAt(AI.x*.35+(ME.x+fx2*8)*.65,1.1+ME.jumpY*.35-ck*.18,AI.z*.35+(ME.z+fz2*8)*.65)

    updateHud()
    renderer.render(scene,camera)
  }

  function cleanup(){
    if(closed)return
    closed=true;cancelAnimationFrame(rafId);hush();S.score(null);afx.clear()
    document.body.classList.remove('rk-on')
    removeEventListener('keydown',onKeyDown);removeEventListener('keyup',onKeyUp)
    removeEventListener('resize',resize);removeEventListener('landchange',resize)
    try{renderer.dispose()}catch{}
    root.remove()
    if(activeCleanup===cleanup)activeCleanup=null
  }
  activeCleanup=cleanup
  updateHud()
  toast(`对手：${rkInfo.ico} ${aiH.n}！长按挥刀发剑气波 · 连按跳二段空翻 · 跑动按蹲滑铲！`,'3D 名将排位开始！')
  rafId=requestAnimationFrame(step)
  window.__rk={ME,AI,waves,afx,doMelee,fireChargeWave,doSlide,doCrouch,doJump,doDash,doShoot,doUlt,askQuestion,spawnAiWave,finishMatch,cleanup}
}
