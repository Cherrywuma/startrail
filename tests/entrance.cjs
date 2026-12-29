const test=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const read=path=>require('node:fs').readFileSync(__dirname+'/../'+path,'utf8')
const base='https://example.org/startrail/'
function menu(path='',onClassic){
  const box={setAttribute(){},querySelector:()=>({focus(){}}),showModal(){this.open=true},close(){this.open=false},remove(){}}
  const document={currentScript:{src:base+'entrance.js?v=1'},body:{append(){}},getElementById:()=>null,createElement:()=>box}
  const location=new URL(path,base)
  location.reload=()=>{location.reloaded=true}
  const window={}
  vm.runInNewContext(read('entrance.js'),{window,document,location,URL})
  window.TrailEntry.open(onClassic)
  function click(...keys){for(const route of keys){
    assert.ok(box.open && box.innerHTML.includes('data-route="'+route+'"'),route)
    box.onclick({target:{closest:()=>({dataset:{route}})}})
  }}
  return {box,location,click}
}
for(const g of ['2','5'])for(const sub of ['zh','math','en']){
 test(g+'上 '+sub+' · 直达 3D，无版本选择',()=>{
   const m=menu()
   m.click(g,sub)
   assert.equal(m.location.href,base+'world/?g='+g+'a&v=campaign1#'+sub)
   assert.doesNotMatch(m.box.innerHTML,/经典|旧版|学园|玩法/)
 })
}
test('可退回年级选择，同年级换科重新读取地图',()=>{
 const m=menu('world/?g=2a&v=campaign1')
 m.click('5','back','2','math')
 assert.equal(m.location.hash,'#math')
 assert.ok(m.location.reloaded)
})
test('首页与老链接均进入新地图',()=>{
 assert.doesNotMatch(read('index.html'),/src="app.js/)
 assert.match(read('startrail_grade2_3d.html'),/location.replace/)
 const hub=read('world/hub.js')
 assert.doesNotMatch(hub,/id="old"|id="pkGo"/)
 assert.deepEqual([...hub.match(/const NAV=.*/)[0].matchAll(/\['(\w+)',/g)].map(x=>x[1]),['map','pk','wrong','grow'])
})
