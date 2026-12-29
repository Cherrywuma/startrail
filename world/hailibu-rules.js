// Original playable adaptation of the folktale. Fictional environmental
// obstacles and rescue actions are additions for gameplay, not quotations.
export const HAI_KEY='startrail.hailibu.5a.1'
export const acts=[
 {title:'林间的白蛇',zone:{k:'forest',v:'pine',m:'mist',s:1301},intro:'山中传来求救声。海力布正赶往林间，看看发生了什么。',steps:['meet','rescue','palace']},
 {title:'龙宫的承诺',zone:{k:'cave',v:'crystal',m:'night',s:1302},intro:'白蛇带你来到晶光龙宫。龙王希望答谢救命之恩。',steps:['king','oath','gem','leave']},
 {title:'鸟语里的警告',zone:{k:'meadow',v:'savanna',m:'dusk',s:1303},intro:'宝石发出微光，你和海力布听见鸟儿在议论。',steps:['bird1','bird2','route','village']},
 {title:'一座村庄的信任',zone:{k:'town',v:'rain',m:'mist',s:1304},intro:'乡亲们不明白为什么必须离开家园。海力布面临一个艰难的决定。',steps:['villagers','persuade','stone','escort','review','end']}
]
export const questions={
 oath:{title:'龙宫的约定',prompt:'白蛇叮嘱海力布，宝石有哪些能力和禁忌？选出三条正确的话。',kind:'multi',required:3,options:[
 {id:'hear',text:'含着宝石能听懂鸟兽的语言。',ok:true},
 {id:'gold',text:'宝石能够凭空变出黄金。'},
 {id:'secret',text:'听到的消息不能直接告诉别人。',ok:true},
 {id:'stone',text:'如果说出秘密，自己会变成石头。',ok:true},
 {id:'immortal',text:'拿到宝石以后就永远不会遇到危险。'}
 ],why:'白蛇反复强调：宝石能让海力布听懂鸟兽，但泄露听来的秘密就会变成石头。'},
 persuade:{title:'说服乡亲',prompt:'乡亲们不信灾难将至。要把话说明白，海力布应交代哪些关键事情？',kind:'multi',required:4,options:[
 {id:'origin',text:'白蛇被救后，龙王送给我一颗宝石。',ok:true},
 {id:'ability',text:'含着宝石，我能听懂鸟兽的语言。',ok:true},
 {id:'danger',text:'鸟儿说山崩和洪水即将到来，大家要赶快搬走。',ok:true},
 {id:'cost',text:'我说出这些秘密，就会变成石头。',ok:true},
 {id:'wrong',text:'宝石可以阻止山洪，大家留在原地就安全。'},
 {id:'self',text:'我只打算自己离开，不需要别人相信。'}
 ],why:'劝说需要说清宝石来源、能力、灾难与撤离请求，还要说明泄露秘密的代价。这一选择体现海力布舍己为人的品质。'},
 sequence:{title:'英雄的六个线索',prompt:'按故事发生的先后，把六段线索依次选出来。',kind:'sequence',required:6,options:[
 {id:'help',text:'海力布热心帮助大家。',ok:true},
 {id:'save',text:'救下白蛇，得到宝石。',ok:true},
 {id:'taboo',text:'白蛇反复强调宝石的禁忌。',ok:true},
 {id:'day',text:'听到大山崩塌、洪水将至的消息。',ok:true},
 {id:'warn',text:'劝不愿搬家的乡亲们离开。',ok:true},
 {id:'sacrifice',text:'救了乡亲，自己变成石头。',ok:true}
 ],answer:['help','save','taboo','day','warn','sacrifice'],why:'复述民间故事要抓住起因、经过、结果，六段线索按先后衔接。'},
 quality:{title:'永远的英雄',prompt:'结合你刚刚经历的故事，哪两项最准确地概括海力布的品质？',kind:'multi',required:2,options:[
 {id:'kind',text:'热心助人：主动救下白蛇，常帮助乡亲。',ok:true},
 {id:'sacrifice',text:'舍己为人：明知会变成石头，仍选择救乡亲。',ok:true},
 {id:'wealth',text:'追求财富：救下白蛇只是为了得到宝物。'},
 {id:'boss',text:'勇于炫耀：向乡亲展示宝石，是为了出风头。'}
 ],why:'人物品质要结合具体事件来理解。救白蛇表现热心助人，不惜自己变成石头救乡亲表现舍己为人。'}
}
export function newGame(saved={}){
 const stage=Math.max(0,Math.min(3,Math.floor(Number(saved.stage)||0)))
 return {stage,completed:!!saved.completed,results:{...(saved.results||{})},routes:{...(saved.routes||{})}}
}
export function checkStory(id,picks){
 const q=questions[id];if(!q||!Array.isArray(picks)||picks.length!==q.required||new Set(picks).size!==picks.length)return false
 const expected=q.answer||q.options.filter(o=>o.ok).map(o=>o.id)
 return q.kind==='sequence'?expected.every((x,i)=>picks[i]===x):expected.every(x=>picks.includes(x))
}
export function recordStory(game,id,ok,assisted=false){
 const r=game.results[id]??={attempts:0,wrong:0,independent:0,assisted:0}
 r.attempts++
 if(!ok)r.wrong++;else if(assisted||r.wrong)r.assisted++;else r.independent++
 return r
}
export function canInteract(player,target,r=3.2){return !!target&&Math.hypot(player.x-target.x,player.z-target.z)<=r}
export function crossedLog(prev,p,log){return prev.z>log.z+.25&&p.z<=log.z+.25&&Math.abs(p.x-log.x)<log.half&&p.jumpY<log.height}
export function partyArrived(party,target,r=3.6){return party.length===3&&party.every(p=>Math.hypot(p.x-target.x,p.z-target.z)<=r)}
export function reviewStats(game){return{independent:Object.values(game.results).filter(r=>r.independent>0).length,assisted:Object.values(game.results).filter(r=>r.assisted>0).length,wrong:Object.values(game.results).reduce((n,r)=>n+r.wrong,0)}}
