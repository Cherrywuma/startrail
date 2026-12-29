import {source} from './chinese.js?v=soul2'
export const cards=[]
let unit,title
for(const line of source.trim().split('\n')){
  if(line.startsWith('#')){unit=Number(line[1]); title=line.slice(3);continue}
  const [q,raw]=line.split('=')
  const parts=raw.replace(/^!/,'').split('/').map(p=>p.split('|').map(x=>x.trim()))
  cards.push({unit,title,q,parts,ordered:raw.startsWith('!'),answer:parts.map(p=>p[0]).join('，')})
}
const clean=s=>s.normalize('NFKC').replace(/[\s，。！？；：、,.!?;:“”‘’「」《》·—→（）()]/gu,'')
// Consume the whole answer. A repeated point cannot fill two slots.
// Permit common connectors between points but no unmatched words.
export function check(card,input){
  const text=clean(input)
  if(!text||text.length>320)return false
  const groups=card.parts.map(group=>group.map(clean))
  function visit(rest,left){
    if(!left.length)return !rest
    for(const i of card.ordered?[left[0]]:left){
      for(const word of groups[i]){
        if(!rest.startsWith(word))continue
        const tail=rest.slice(word.length),pending=left.filter(n=>n!==i)
        if(visit(tail,pending))return true
        if(!card.ordered && pending.length && /^(以及|还有|和|与|及)/.test(tail) && visit(tail.replace(/^(以及|还有|和|与|及)/,''),pending))return true
      }
    }
    return false
  }
  return visit(text,groups.map((_,i)=>i))
}
export function numeric(x,v){
  const s=x.normalize('NFKC').trim()
  return /^\d+(?:\.\d+)?$/.test(s)&&Number(s)===v
}
export function advance(step,ok){return ok?Math.min(step+1,2):step}
