const {test}=require('node:test'),a=require('node:assert/strict')
const {cards}=require('../focus/rules.js')
const {focusChoices,checkChoices,numericChoices}=require('../world/soul-choice.js')
test('all 180 focus cards are selection challenges with exact all-point and sequence validation',()=>{
 for(const card of cards)for(let seed=0;seed<6;seed++){
  const p=focusChoices(card,seed,cards);let correct=p.answer.map(v=>p.options.indexOf(v))
  a.equal(p.required,card.parts.length);a.ok(checkChoices(p,correct),card.q)
  a.ok(!checkChoices(p,correct.slice(1)),card.q);a.ok(!checkChoices(p,[...correct,0]),card.q)
  if(p.kind==='sequence'&&correct.length>1){a.ok(!checkChoices(p,[correct[1],correct[0],...correct.slice(2)]),card.q)}
  const wrong=p.options.findIndex(v=>!p.answer.includes(v));if(wrong>=0)a.ok(!checkChoices(p,[wrong,...correct.slice(1)]),card.q)
  if(p.kind==='single')a.ok(p.options.length>=3,card.q)
 }
})
test('太阳多选必须全选，错选不通过，重练位置会变化',()=>{
 const c=cards.find(x=>x.q==='太阳的三个特点是什么？')
 const p=focusChoices(c,1,cards),q=focusChoices(c,2,cards)
 a.equal(p.kind,'multi');a.equal(p.required,3);a.deepEqual(p.answer,['距离地球远','体积大','温度高'])
 a.ok(p.options.includes('距离地球近')||p.options.includes('体积比地球小')||p.options.includes('温度较低'))
 a.notDeepEqual(p.options,q.options)
})
test('5a two-step math selection holds exact answer and unique plausible distractors',()=>{
 const {models}=require('../focus/math.js')
 for(let k=0;k<6;k++)for(const q of models(k)){
  const p=numericChoices(q.answers,k)
  p.forEach((o,i)=>{a.ok(o.includes(q.answers[i]));a.equal(o.length,new Set(o).size);a.ok(o.length>=3)})
 }
})
test('optional oral understanding accepts keywords with natural wording, but missing/negated points fail',()=>{
 const {keywordCheck}=require('../world/soul-choice.js')
 const c=cards.find(x=>x.q==='太阳的三个特点是什么？')
 a.ok(keywordCheck(c,'太阳离地球特别远，而且体积非常大、温度很高，所以影响地球。').ok)
 a.ok(!keywordCheck(c,'太阳距离地球远，体积大').ok)
 a.ok(!keywordCheck(c,'距离地球远，体积大，并不是温度高').ok)
})
test('oral keywords preserve technical terms rather than treating 作比较 as generic 作',()=>{
 const {keywordCheck}=require('../world/soul-choice.js')
 const c=cards.find(x=>x.title==='太阳'&&x.q==='文中四种说明方法是什么？')
 a.ok(keywordCheck(c,'列数字、作比较、打比方和举例子').ok)
 a.ok(!keywordCheck(c,'列数字、作答、打比方和举例子').ok)
})
