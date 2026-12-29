// A battle's reserve is separate from long-term knowledge mastery.
// Only a submitted correct answer earns spirit; questions never deduct prior earned spirit.
export const SOUL_MAX=120
export function soulInitial(saved={}){
 return {runTag:String(saved.runTag||''),spirit:Math.max(0,Math.min(SOUL_MAX,Number(saved.spirit??30)||0)),earned:Math.max(0,Number(saved.earned)||0),spent:Math.max(0,Number(saved.spent)||0),answers:{...(saved.answers||{})},pending:{...(saved.pending||{})},serial:Math.max(0,Number(saved.serial)||0),deferred:{...(saved.deferred||{})}}
}
export function soulAnswer(state,key,{ok,assisted=false,submitted=true,desc=null}={}){
 if(!submitted||!key)return {gain:0,independent:false}
 const x=state.answers[key]??={tries:0,independent:0,assisted:0,wrong:0,rewarded:false,rewardLevel:0};x.tries++
 let gain=0
 if(!ok){x.wrong++;state.pending[key]={...desc,key,run:state.runTag,due:state.serial+2};return {gain,independent:false}}
 if(assisted){x.assisted++;state.pending[key]={...desc,key,run:state.runTag,due:state.serial+2};gain=Math.max(0,8-(x.rewardLevel??(x.rewarded?8:0)));x.rewardLevel=Math.max(x.rewardLevel||0,8)}
 else{x.independent++;delete state.pending[key];gain=Math.max(0,22-(x.rewardLevel??(x.rewarded?8:0)));x.rewardLevel=22}
 x.rewarded=x.rewarded||gain>0;gain=Math.min(gain,SOUL_MAX-state.spirit);state.spirit+=gain;state.earned+=gain
 return {gain,independent:!assisted}
}
export function spendSoul(state,cost){if(!Number.isFinite(cost)||cost<0||state.spirit<cost)return false;state.spirit-=cost;state.spent+=cost;return true}
export function chooseFocus(pool,progress,answered={},requested=''){
 return [...pool].sort((a,b)=>{
  const weight=t=>t.key===requested&&!answered[t.key]?-100:answered[t.key]?.tries?20+answered[t.key].tries:progress[t.key]?.retry?-10:progress[t.key]?.wins||0
  return weight(a)-weight(b)
 })[0]||null
}
export function eligibleSoul(grade,l){return ['2a','5a'].includes(grade)&&!!l&&!l.ex&&!l.day&&!l.dr&&!l.fin&&['zh','math','en'].includes(l.sub)}
// Assistant is a choice rather than a compulsory respawn or a free pass.
export function shieldOutcome(result){return !!result?.submitted&&!!result.ok}
export function canDefer(s,zone){return s.spirit>=15&&!s.deferred?.[zone]}
export function deferSoul(s,zone){if(!canDefer(s,zone)||!spendSoul(s,15))return false;(s.deferred??={})[zone]=true;return true}
