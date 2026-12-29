import {bankC,itemC,lessons,mathItem,pack} from './bank.js'
import {GRADE} from './grades.js'
const plain=s=>String(s||'').replace(/<[^>]+>/g,'').trim()
export function extras(sub,u){
 const id=sub+u,P=pack(id)
 if(sub==='en'){
  const words=P.filter(x=>/^w\d?$/.test(x.sid)&&x.zh&&x.t)
  const out=[]
  for(let i=0;i<words.length;i+=5){
   const pairs=words.slice(i,i+5).map(x=>[x.zh,x.t]).filter((p,j,a)=>p[0]&&p[1]&&a.findIndex(q=>q[0]===p[0]&&q[1]===p[1])===j)
   if(pairs.length>=2)out.push({title:'货物标签库 '+(i/5+1),goal:'将实际物品、意思或行动与英文标签配对。可以点英文听发音。',kind:'pair',pairs,why:'用本单元现有词库核对物品标签。',voiceLabels:true,source:'教材词汇库'})
  }
  return out
 }
 if(sub==='zh'){
  const poems=P.filter(x=>x.k==='t'&&x.full&&x.spoken&&x.t)
  const out=[]
  for(let i=0;i<poems.length;i+=4){
   const pairs=poems.slice(i,i+4).map(x=>[x.spoken,x.t]).filter((p,j,a)=>a.findIndex(q=>q[0]===p[0])===j)
   if(pairs.length)out.push({title:'古诗文展台 '+(i/4+1),goal:'把诗文下句送到对应的上句展台。',kind:'pair',pairs,why:'本任务使用现有古诗文和日积月累内容。完成配对后可以脱离提示独立默写。',source:'教材诗文库'})
  }
  return out
 }
 return []
}
export function evidence(sub,u){
 if(sub==='math')return [...lessons(u).map((l,i)=>({id:'math:'+i,cat:l.title,get:v=>mathItem(u,i,v%4,317+v)})),...bankC('m'+u).map(e=>({id:e.id,cat:e.cat,get:v=>itemC(e.id,991+v*43)}))]
 const id=sub+u
 const base=bankC(id).filter(e=>!e.rd&&e.k!=='s').map(e=>({id:e.id,cat:e.cat,get:v=>itemC(e.id,991+v*43)}))
 const writing=pack(id).map(x=>({id:x.id,cat:x.cat||'书写',get:()=>x}))
 const reads=bankC(id).filter(e=>e.rd).map(e=>({id:e.id,cat:e.cat,get:v=>itemC(e.id,991+v*43)}))
 const oral=bankC(id).filter(e=>e.k==='s').map(e=>({id:e.id,cat:e.cat,get:()=>itemC(e.id)}))
 return [...writing,...base,...reads,...oral]
}
export const norm=s=>plain(s).replace(/[\s，。,.!?！？“”"'’；;：:]/g,'').toLowerCase()
export function recallAnswer(q,value){
 if(q.kind==='say')return null
 if(q.kind==='math'&&q.nt)return value.trim()!==''&&Number.isFinite(Number(value))&&Number(value)===Number(q.ans)
 const english=/^en/.test(q.pid||'')||q.en===1
 const enNorm=s=>plain(s).normalize('NFKC').replace(/[‘’]/g,"'").replace(/\s+/g,' ').replace(/[.!?]+$/,'').trim().toLowerCase()
 const n=english?enNorm:norm
 return n(value)!==''&&n(value)===n(q.t)
}
export function audioFor(q){return {c:q.c||[],tts:q.tts||q.spoken||null,ttsLang:q.ttsLang||(/^[a-z]/i.test(q.tts||q.spoken||'')?'en-US':'zh-CN')}}
export function cleanText(s){return plain(s)}
