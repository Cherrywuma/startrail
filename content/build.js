// Turns one compact text into everything a unit needs: map stages, pages, word cards and battle script.
//   P8|part|title|tip        a textbook page
//   English [key] line.=中文/拼句/词块
//   >audio=question=right|wrong|wrong=why        listening
//   ?passage=question=right|wrong|wrong=why      reading
//   *words/in/order=Chinese hint=why             sentence building
// Words: word(* = extra)=meaning=page=group=tip=phrase|中文=model|中文=swap|中文=more|中文
(() => {
'use strict'
const foes=[['drake','霜鳞海龙','blade'],['mage','暗影法师','cloak'],['golem','岩甲巨像','ring'],['griffin','焰羽狮鹫','scarlet'],['boss','蚀月之王','violet']]
// term '下册' is the old textbook: its ids carry a b, so nothing meets the first volume.
window.addUnit=({id,unit,title,realm,theme,tint,term='上册',edition='译林版 · 2026 秋',names,guide,pages,words})=>{
  const pre=term==='下册'?'b':'u',reader=[],questions=[],script=[],vocab=[],notes={},battle=[]
  for(const row of pages.trim().split('\n')){
    const page=reader[reader.length-1],mark=row[0]
    if(/^P\d+\|/.test(row)){
      const [p,part,name,tip]=row.slice(1).split('|')
      reader.push({page:Number(p),part,title:name,tip,lines:[]});script.push('P'+p);continue
    }
    if('>?*'.includes(mark)){
      const [a,prompt,b,c]=row.slice(1).split('=')
      const q={id:pre+unit+'p'+page.page+'n'+questions.filter(q=>q.page===page.page).length,page:page.page,skill:mark==='>'?'听':mark==='?'?'读':'写',prompt}
      if(mark==='*')Object.assign(q,{type:'order',parts:a.split('/'),answer:a.replaceAll('/',' '),note:b})
      else Object.assign(q,{type:'choice',[mark==='>'?'audio':'passage']:a,choices:b.split('|'),answer:b.split('|')[0],note:c})
      questions.push(q);continue
    }
    const [en,zh]=row.split('=')
    page.lines.push([en,zh.replaceAll('/','')]);script.push(zh)
  }
  for(const row of words.trim().split('\n')){
    const [name,meaning,page,group,tip,...bank]=row.split('='),word=name.replace('*','')
    const [en,zh]=bank[3].split('|')
    vocab.push(name===word?[word,meaning]:[word,meaning,1])
    notes[word]={page:Number(page),group,tip,phrase:en,cue:zh,focus:[word]}
    battle.push([word,...bank].join('='))
  }
  const cut=i=>Math.round(i*reader.length/4) // twelve pages: 3 3 3 3, ten pages: 3 2 3 2
  const stages=foes.map(([kind,enemy,loot],i)=>{
    const part=reader.slice(cut(i),cut(i+1)),stage={id:pre+unit+'s'+(i+1),name:names[i],kind,enemy,rule:'及时开口就能出招。',loot,questions:[]}
    if(part.length){
      stage.questions=questions.filter(q=>part.some(s=>s.page===q.page))
      stage.lesson={goal:part.map(s=>s.title).join('、'),cards:part.map(s=>{const example=s.lines[0][0].replace(/[[\]]/g,'');return {title:s.title,example,tip:s.tip,audio:example}})}
    }
    return stage
  })
  window.COURSES.push({id,theme,tint,rush:true,grade:5,term,subject:'英语',unit,title,edition,realm,requires:[],guide,skills:['听','说','读','写'],vocab,stages})
  window.ReaderData[id]={pages:reader};window.RushLessons[id]=notes
  window.addQuest(id,{lines:script.join('\n'),words:battle.join('\n'),at:Object.fromEntries(Object.entries(notes).map(([w,n])=>[w,n.page]))})
}
})()
