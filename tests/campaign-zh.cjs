const test=require('node:test'),assert=require('node:assert/strict')
const mod=import('../world/campaign-zh.js')
const themes={
  '2a:zh1':['迎','雨','风、兔毛、阳光'],'2a:zh2':['铜号','松柏','插秧、收谷、入仓'],'2a:zh3':['水壶','小狗','大的'],
  '2a:zh4':['一层楼','北边','留孔'],'2a:zh5':['井沿','白天','蚜虫'],'2a:zh6':['夜深','一起挑粮','祝福'],
  '2a:zh7':['钓鱼','视线','雪→水→水汽'],'2a:zh8':['进步','纸船','独自'],'2a:zh9':['惊了鱼','清香','草低见牛羊'],
  '5a:zh1':['记忆','有用','主动靠近'],'5a:zh2':['关键词','相同一秒','清点'],'5a:zh3':['代价','干草','天河隔开→搭鹊桥→相会'],
  '5a:zh4':['辉煌','民族气节','红日'],'5a:zh5':['剖面图','很远','蒸发→凝成云滴'],'5a:zh6':['承载','节奏','梦想'],
  '5a:zh7':['回响','低飞','保温、润土'],'5a:zh8':['自己的话','时间轴','比较当时处境'],'5a:zh9':['乌啼与钟声','春景','国家统一']
}
const moves=['boss','capture','collect','defend','escort','puzzle','route','supply']
test('both upper-term Chinese books cover 18 distinct routes and 54 distinct acts',async()=>{
 const {campaignZh:c}=await mod, routes=Object.values(c),all=routes.flatMap(x=>x.acts)
 assert.deepEqual(Object.keys(c).sort(),Object.keys(themes).sort())
 assert.equal(new Set(routes.map(x=>x.title)).size,18);assert.equal(new Set(all.map(x=>x.title)).size,54)
 assert.deepEqual([...new Set(all.map(x=>x.type))].sort(),moves)
 assert.deepEqual([...new Set(all.map(x=>x.reward))].sort(),['ammo','dash','heal','shield'])
})
for(const [key,themesInOrder] of Object.entries(themes)){
 test(key+' decisions correspond to that unit’s lesson evidence and offer actionable feedback',async()=>{
 const {campaignZh:c}=await mod, r=c[key];assert.equal(r.acts.length,3)
 assert.ok(['zhaoyun','zhuge','zhouyu','moon','fire','wind'].includes(r.mentor))
 assert.equal(new Set(r.acts.map(v=>v.type)).size,3)
 for(const [i,a] of r.acts.entries()){
 assert.ok(a.title&&a.brief&&a.goal);assert.equal(a.clues.length,2)
 assert.ok(a.clues.every(k=>k.label&&k.detail));assert.equal(new Set(a.clues.map(k=>k.label)).size,2)
 const d=a.decision;assert.ok(d.hint&&d.prompt&&d.success);assert.equal(d.options.length,3)
 assert.equal(new Set(d.options.map(k=>k.label)).size,3);assert.equal(new Set(d.options.map(k=>k.why)).size,3)
 assert.ok(d.options.every(k=>typeof k.ok==='boolean'&&k.why&&k.label));const win=d.options.filter(k=>k.ok)
 assert.equal(win.length,1);assert.ok((win[0].label+win[0].why).includes(themesInOrder[i]),a.title)
 }
 })
}
