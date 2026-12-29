// Structural checks + a solution key independent of option order. No game saves touched.
const assert = require('node:assert/strict')
const { campaignMath } = require('../world/campaign-math.js')
const solved = {
 '5a:m1':['右6格','轴右4格','原轴右5格'],
 '5a:m2':[`增加${(7-3)*(12/3)}毫米`,`${(18+12-10-8)/2}包`,`${4*20-18-17-21}千克`],
 '5a:m3':[`${12*5/2}平方米`,`${2*70/(6+14)}米`,`${14*8-6*4/2}块`],
 '5a:m4':[`${25/1}格`,`${77/7}克`,`${(148*23)/1000}升`],
 '5a:m5':['补4枚','8次','蓝门比黄门更可能开，但不一定开'],
 '5a:m6':['45号车','16队','24分钟'],
 '5a:m7':['3a＋5','7b',`${2*9+6}块`],
 '5a:m8':['左2层，右3层','后排右格',`${3+1+2+1}块`],
 '2a:m1':[`${4*6-5}盏`,`${5*4-2}颗`,'3＋3＋3＋3'],
 '2a:m2':[`${(12+12)/6}颗`,`${30/5-2}只`,'18÷6＝3页'],
 '2a:m3':[`${(7-5)*9}片`,'先向南2格，再向西3格',`${56/8*2}条`],
 '2a:m4':['407',String(297+10),'306'],
 '2a:m5':['6元5角',`${62-27}张`,`${70-34-28}元`],
 '2a:m6':['4满厢，余5件',`${Math.ceil(22/5)}趟`,`${8*3+5}枚`]
}
const types=new Set(),rewards=new Set(),titles=new Set(),scenes=new Set(),allClues=new Set(),answersAt=new Set()
assert.deepEqual(Object.keys(campaignMath).sort(),Object.keys(solved).sort())
for(const [key,{title,mentor,acts}] of Object.entries(campaignMath)){
 assert.ok(title && !scenes.has(title),key); scenes.add(title)
 assert.ok(['moon','wind','fire','zhouyu','zhaoyun','zhuge'].includes(mentor),key)
 assert.equal(acts.length,3,key)
 assert.equal(new Set(acts.map(a=>a.type)).size,3,key)
 for(const [i,a] of acts.entries()){
  const id=key+'/'+i
  assert.ok(a.brief && a.goal && !titles.has(a.title),id);titles.add(a.title)
  assert.equal(a.clues.length,2,id); assert.equal(new Set(a.clues.map(c=>c.label)).size,2,id)
  for(const c of a.clues){assert.ok(c.label && c.detail && !allClues.has(c.detail),id);allClues.add(c.detail)}
  const {options,prompt,success,hint}=a.decision
  assert.ok(prompt && success && hint,id)
  assert.equal(options.length,3,id); assert.equal(new Set(options.map(o=>o.label)).size,3,id)
  assert.deepEqual(options.filter(o=>o.ok).map(o=>o.label),[solved[key][i]],id)
  for(const o of options){assert.equal(typeof o.ok,'boolean',id); assert.ok(o.why,id)}
  answersAt.add(options.findIndex(o=>o.ok));types.add(a.type);rewards.add(a.reward)
 }
}
assert.deepEqual([...types].sort(),['boss','capture','collect','defend','escort','puzzle','route','supply'])
assert.deepEqual([...rewards].sort(),['ammo','dash','heal','shield'])
assert.equal(answersAt.size,3); assert.equal(titles.size,42);assert.equal(allClues.size,84)
console.log('Math campaigns passed: 14 routes, 42 acts, 84 clues, 126 explained choices, 8 mechanics.')
