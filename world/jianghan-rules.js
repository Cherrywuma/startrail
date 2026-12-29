export const leaders={
 zhaoyun:['龙胆突围','六秒加速与护体，适合抢旗'],
 zhuge:['八阵止行','定住全场敌人八秒，适合救援'],
 zhouyu:['赤壁火攻','点燃附近敌军，立即造成范围伤害']
}
export const allies={zhaoyun:'近身援击',zhuge:'每隔一段时间恢复体力',zhouyu:'远距离火攻'}
const clamp=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0
export const slot=(grade,id)=>'startrail.jianghan.1.'+grade+'.'+id
export function restore(data){
 const d=data||{},leader=Object.hasOwn(leaders,d.leader)?d.leader:'zhaoyun'
 return {leader,ally:d.ally!==leader&&Object.hasOwn(allies,d.ally)?d.ally:Object.keys(allies).find(k=>k!==leader),
 last:Number.isInteger(d.last)&&d.last>=0&&d.last<3?d.last:null,stage:clamp(d.stage,2),leg:clamp(d.leg,3),mask:clamp(d.mask,7),dock:clamp(d.dock,63),route:['bridge','ridge'].includes(d.route)?d.route:'',
 order:d.order===true,assisted:d.assisted===true,passed:d.passed===true,written:d.written===true,
 mistakes:clamp(d.mistakes,99999),time:Math.max(0,Number(d.time)||0),wins:clamp(d.wins,99999),complete:d.complete===true}
}
export function advance(s){
 if(!s.order||!s.passed||s.leg!==3||s.complete)return false
 if(s.stage===2){if(!s.written)return false;s.complete=true;s.wins++;return true}
 Object.assign(s,{stage:s.stage+1,leg:0,last:null,mask:0,order:false,assisted:false,passed:false,route:''})
 return true
}
export function claim(s,j){
 const bit=1<<j
 if(j<0||j>2||s.mask&bit)return false
 s.last=j;s.mask|=bit
 if(s.mask===7)s.leg=3
 return true
}
export function bonus(who){
 return {zhaoyun:{speed:1.65,inv:6},zhuge:{freeze:8},zhouyu:{range:13,fire:6,damage:52}}[who]
}
export function crosses(a,b,z){return (a>z&&b<=z)||(a<z&&b>=z)}
export function keyChoice(entries,stage,unit,round){
 const pool=entries.filter(e=>{try{return e.mode==='focus'||(e.mode==='bank'&&e.get?.(unit)?.ch?.w==='pick')}catch{return false}})
 const matching=pool.filter(e=>e.stages.includes(stage))
 const group=matching.length?matching:pool
 const focus=group.filter(e=>e.mode==='focus')
 const list=focus.length?focus:group
 return list.length?list[(unit+round)%list.length]:null
}
