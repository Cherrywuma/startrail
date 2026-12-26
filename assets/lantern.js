// Two short, untimed workshops. Their own progress never clears a lesson or a test.
(() => {
'use strict'
// A common right side links each set. The context determines the left side.
const families=[
  ['青',['氵','清','河水很□','三点水，水不浑'],['日','晴','雨过天□','日字旁，太阳出来了'],['忄','情','心□很好','竖心旁，和心里感受有关']],
  ['包',['扌','抱','张开双手拥□','提手旁，用手搂住'],['足','跑','迈开腿□步','足字旁，用脚前进'],['饣','饱','饭吃□了','食字旁，和吃饭有关']],
  ['也',['土','地','脚下的土□','提土旁，脚下踩的地方'],['氵','池','小鱼游进水□','三点水，里面有水'],['亻','他','弟弟说□要来','单人旁，指弟弟']],
  ['马',['女','妈','爸爸和□妈','女字旁，指母亲'],['虫','蚂','小小的□蚁','虫字旁，是一种小虫'],['口','吗','你吃饭了□？','口字旁，用来问话']],
  ['同',['木','桐','秋天梧□落叶','木字旁，是一种树'],['氵','洞','水流进山□','三点水，想想水洞'],['钅','铜','闪亮的□钱','金字旁，表示金属']],
  ['苗',['犭','猫','小花□爱吃鱼','反犬旁，是小动物'],['扌','描','用笔□红','提手旁，动手写字'],['目','瞄','闭上一只眼□准','目字旁，用眼看']],
  ['巴',['扌','把','一□小伞','提手旁，手能握住'],['月','肥','又大又□的鱼','月字旁，和身体有关'],['口','吧','我们出发□！','口字旁，表示提议']],
  ['方',['讠','访','去拜□老师','言字旁，去问候'],['纟','纺','奶奶□线','绞丝旁，和丝线有关'],['土','坊','做豆腐的作□','提土旁，做东西的场所']]
]
// In the word puzzles all components sit on the left.
const shuffle=a=>Game.shuffled(a.slice())
const range=n=>Array.from({length:n},(_,i)=>i)
const random=(a,b)=>a+Math.floor(Math.random()*(b-a+1))
const button=(act,label,cl='',extra='')=>`<button type="button" data-lit="${act}" class="${cl}" ${extra}>${label}</button>`
const lamp=(content,on)=>`<span class="paper-lamp ${on?'glow':''}"><b>${content}</b></span>`
function open({root,mode,progress,save,icon,exit}){
  const words=mode==='word'
  root.innerHTML=`<section class="lantern-room">
    <header class="bar">${button('exit',icon('back'),'iconbtn','aria-label="返回大厅"')}<h2 class="grow">${words?'拼字点灯':'平分星星'}</h2><small></small></header>
    <div class="lantern-table"></div></section>`
  const table=root.querySelector('.lantern-table')
  function round(){
    const stage=progress[mode]||0
    root.querySelector('.bar small').textContent='已点亮 '+stage+' 组'
    let won=false, message='',selected=-1
    const [base,...lines]=families[stage%families.length],cards=shuffle(lines),parts=shuffle(lines.map(x=>x[0]))
    const count=words?3:stage===0?2:random(2,4)
    const each=stage===0?3:random(2,stage<3?4:6),rest=stage<2?0:random(1,count-1)
    const total=each*count+rest,slots=range(count).map(()=>words?'':0),moves=[]
    const left=()=>total-slots.reduce((a,b)=>a+b,0)
    function draw(){
      const clue=words?'选一个偏旁，再点一盏灯':`把 ${total} 颗星平均分给 ${count} 盏灯`
      const prompt=words?'让每句话都读得通。点已放好的偏旁可以取回。':'每盏要一样多，剩下的星星要尽量少。'
      const row=slots.map((v,i)=>{
        const [part,char,phrase]=cards[i]||[]
        const label=words?phrase.replace('□',v===part?char:'□'):`第 ${i+1} 盏 · ${v} 颗`
        const content=words?(v===part?char:`<i>${v||'?'}</i>${base}`):`<span class="lit-stars">${'★'.repeat(v)||'＋'}</span>`
        return button('slot:'+i,lamp(content,words?v===part:won)+`<span>${label}</span>`,'lit-slot',won?'disabled':'')
      }).join('')
      const deck=words?parts.map((v,i)=>button('piece:'+i,v,'lit-piece',`aria-pressed="${i===selected}" ${slots.includes(v)?'disabled':''}`)).join(''):
        button('all','每盏加一颗','blue',left()<count?'disabled':'')+button('undo','退一步','ghost',moves.length?'':'disabled')
      const explain=words?cards.map(([part,char,_,tip])=>`<div><b>${char}</b> ${tip}</div>`).join(''):
        `<b>${total} ÷ ${count} ＝ ${each}${rest?' …… '+rest:''}</b><div>每盏 ${each} 颗，${rest?'剩下 '+rest+' 颗，不够再分一轮。':'正好分完。'}</div>`
      table.innerHTML=`<h2>${won?'星灯亮了！':clue}</h2><p>${won?'读一读，讲给家人听。':prompt}</p>
        <div class="lantern-row">${row}</div>
        ${won?`<div class="lit-note" role="status">${explain}</div>`:
        `${words?'':`<div class="lit-supply">还剩 <b>${left()}</b> 颗 <span>${'★'.repeat(left())}</span></div>`}
        <div class="lit-deck">${deck}</div>
        <p role="status">${message||(words?(selected<0?'先选一个偏旁。':'再点上面的灯。'):'点一盏灯加一颗，也可以一起加。')}</p>`}
        ${button(won?'next':'check',won?'再点一组':'点亮星灯','gold')}`
    }
    table.onclick=e=>{
      const el=e.target.closest('[data-lit]')
      if(!el||el.disabled)return
      const [act,n]=el.dataset.lit.split(':'),i=Number(n)
      if(act==='next')return round()
      if(won)return
      Sound.fx('click');message=''
      if(act==='piece')selected=selected===i?-1:i
      if(act==='slot'&&words){
        if(selected<0&&!slots[i])message='先点一个偏旁。'
        slots[i]=parts[selected]||'';selected=-1
      }
      if(!words&&['slot','all'].includes(act)){
        const indexes=act==='all'?range(count):[i]
        if(left()<indexes.length)message='星星分完啦。想换一盏，可以退一步。'
        else if(indexes.some(n=>slots[n]>=6))message='这一盏装满了，看看别的灯。'
        else{indexes.forEach(n=>slots[n]++);moves.push(indexes)}
      }
      if(act==='undo')moves.pop().forEach(n=>slots[n]--)
      if(act==='check'){
        if(words){
          const wrong=cards.findIndex(([part],i)=>slots[i]!==part)
          if(wrong>=0)message='第 '+(wrong+1)+' 盏再想想。'+cards[wrong][3]+'。'
        }else if(!slots.every(n=>n===slots[0]))message='有的灯多，有的灯少。退一步，试着分得一样多。'
        else if(left()>=count)message='还够每盏再分一颗，试试看！'
        if(!message){
          won=true;progress[mode]=stage+1;save();Sound.fx('level')
          root.querySelector('.bar small').textContent='已点亮 '+(stage+1)+' 组'
        }
      }
      draw()
    }
    draw()
  }
  root.querySelector('[data-lit=exit]').onclick=exit
  round()
}
window.Lantern=Object.freeze({open})
})()
