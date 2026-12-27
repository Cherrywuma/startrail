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
for(const g of ['2','5'])for(const s of ['zh','math','en']){
  test(g+'年级 '+s+' · 版本与科目对应',()=>{
    const m=menu()
    m.click(g,s)
    assert.equal(m.box.innerHTML.includes('data-route="classic"'),g==='5'||s!=='en')
    assert.equal(m.box.innerHTML.includes('data-route="school"'),g==='2'&&s!=='en')
    m.click('world')
    assert.equal(m.location.href,base+'world/?g='+g+'a#'+s)
    if(g==='2'&&s==='en')return
    const old=menu('world/')
    old.click(g,s,'classic')
    assert.equal(old.location.href,base+'#classic/'+g+'/'+s)
    if(g==='2'){
      const school=menu()
      school.click(g,s,'school')
      assert.equal(school.location.href,base+'startrail_grade2_3d.html?subject='+(s==='zh'?'chinese':'math'))
    }
  })
}
test('上一步可重新选年级，经典版在原页面接收科目',()=>{
  let result
  const m=menu('',(...a)=>{result=a})
  m.click('2','en','back','back','5','math','classic')
  assert.deepEqual(result,[5,'数学'])
  assert.equal(m.box.open,false)
})
test('3D 内切换同年级科目会重新读取关卡路由',()=>{
  const m=menu('world/?g=2a')
  m.click('2','math','world')
  assert.equal(m.location.hash,'#math')
  assert.ok(m.location.reloaded)
})
test('三个大厅引用共享入口',()=>{
  for(const path of ['index.html','world/index.html','startrail_grade2_3d.html']){
    const html=read(path)
    assert.match(html,/entrance\.js\?v=/)
    assert.match(html,/entrance\.css\?v=/)
  }
})
test('二下三科均可从共享入口进入 3D 下册',()=>{
 for(const s of ['zh','math','en']){
   const m=menu()
   m.click('2',s,'spring')
   assert.equal(m.location.href,base+'world/?g=2b#'+s)
 }
})
