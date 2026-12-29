// The field journal never writes the classic run, ranked scores or a child's skill records.
export const campaignKey=(grade,id)=>'startrail.campaign.v1.'+grade+'.'+id
export const rewards={shield:'护盾',dash:'疾行',heal:'回春',ammo:'弹药'}
export const types={capture:'夺旗',escort:'护送',defend:'守护',collect:'勘察',route:'探路',puzzle:'机关',boss:'破阵',supply:'转运'}
const bounded=(v,min,max)=>Math.max(min,Math.min(max,Number.isFinite(+v)?Math.floor(+v):min))
export const newAct=()=>({phase:'field',found:[],delivered:0,carrying:-1,branch:'',ticks:0,link:0,assisted:false,tactic:false,misses:0,answered:false,cleared:false})
export function campaignGame(saved={},style='scout'){
 const clean={version:1,style:style==='rush'?'rush':'scout',stage:0,acts:[newAct(),newAct(),newAct()],energy:2,rewards:[],completed:false}
 if(saved?.version!==1||!Array.isArray(saved.acts)||saved.acts.length!==3)return clean
 clean.mentor=['zhuge','zhaoyun','zhouyu','moon','wind','fire'].includes(saved.mentor)?saved.mentor:null;clean.style=saved.style==='rush'?'rush':'scout';clean.stage=bounded(saved.stage,0,2);clean.energy=bounded(saved.energy,0,20)
 clean.acts=saved.acts.map(v=>{v=v||{};const a=newAct();return {...a,phase:['field','decision','resolve','done'].includes(v.phase)?v.phase:'field',found:[...new Set((Array.isArray(v.found)?v.found:[]).filter(i=>Number.isInteger(i)&&i>=0&&i<=8))],delivered:bounded(v.delivered,0,4),carrying:Number.isInteger(v.carrying)?bounded(v.carrying,-1,8):-1,branch:['ridge','valley'].includes(v.branch)?v.branch:'',ticks:bounded(v.ticks,0,15),link:bounded(v.link,0,3),assisted:!!v.assisted,tactic:!!v.tactic,misses:bounded(v.misses,0,999),answered:!!v.answered,cleared:!!v.cleared}})
 clean.rewards=(Array.isArray(saved.rewards)?saved.rewards:[]).filter(k=>k in rewards).slice(0,3);clean.completed=!!saved.completed&&clean.acts.every(a=>a.cleared);return clean
}
export const current=g=>g.acts[g.stage]
export function answerOrder(n,seed){
 // Stable across retries, not always the author's first option.
 let h=2166136261;for(const c of String(seed))h=Math.imul(h^c.charCodeAt(0),16777619)
 const order=Array.from({length:n},(_,i)=>i);for(let i=n-1;i>0;i--){h=(Math.imul(h,1664525)+1013904223)>>>0;const j=h%(i+1);[order[i],order[j]]=[order[j],order[i]]}return order
}
export function applyDecision(g,act,index){
 const a=current(g),o=act?.decision?.options?.[index]
 if(a.phase!=='decision'||a.answered||!o)return null
 if(!o.ok){a.misses++;return {ok:false,why:o.why||act.decision.hint}}
 a.phase='resolve';a.answered=true;g.energy=Math.min(20,g.energy+(a.misses||a.assisted?1:3));g.rewards.push(act.reward)
 return {ok:true,why:act.decision.success,reward:act.reward}
}
export function offerAid(g){const a=current(g);if(a.assisted)return false;a.assisted=true;return true}
export function completeAct(g){const a=current(g);if(a.phase!=='resolve'||!a.answered)return false;a.phase='done';a.cleared=true;if(g.stage===2)g.completed=true;else g.stage++;return true}
export const journal=g=>({independent:g.acts.filter(a=>a.answered&&!a.assisted&&!a.misses).length,assisted:g.acts.filter(a=>a.assisted).length,retries:g.acts.reduce((n,a)=>n+a.misses,0)})
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
// Continuous world objectives. These rules are deterministic and can be tested
// independently of frame rate, Three.js assets and the original enemy renderer.
export function holdDelta(kind,{inside,contested=false,power=1}){return !inside?(kind==='capture'?-.55:0):kind==='capture'?(contested?-.26:1):Math.min(1,Math.max(.1,power))}
export function escortMotion({distance,stagger=0}){return distance<13&&(stagger<=0||distance<2.15)}
export function canMuster(distance){return Number.isFinite(distance)&&distance<=5.2}
