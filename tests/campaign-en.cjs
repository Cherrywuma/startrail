// Curriculum/solution regression independent of ordering. No browser, network or saves.
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const source = fs.readFileSync(path.join(__dirname, '../world/campaign-en.js'));
const mod = import('data:text/javascript;base64,' + source.toString('base64'));
const units = {
  '2a:en1': [/^aunt$/, /^高个舅舅$/, /^Yes\. She's my cousin/],
  '2a:en2': [/white rabbit/, /小棕仓鼠/, /^棕狗$/],
  '2a:en3': [/giraffe/, /^短尾巴$/, /monkey has a long tail/],
  '2a:en4': [/Autumn · cool/, /Those are pumpkins/, /These are apples/],
  '2a:en5': [/^juice$/, /^tart$/, /^a sandwich$/],
  '2a:en6': [/playground/, /read in the library/, /sing and dance/],
  '2a:en7': [/擦桌子/, /the window/, /Sweep the floor/],
  '2a:en8': [/doctor/, /阿禾的哥哥/, /mum is a farmer/],
  '5a:en1': [/晨巷找小林/, /Dan takes notes; send it to Dan/, /Does Ben keep his desk tidy/],
  '5a:en2': [/Mei.*worried about her map/, /try it slowly together/, /She tries again and reads/],
  '5a:en3': [/Bo: Would you like to join/, /Nora.*can join/, /brother.*likes making model cars/],
  '5a:en4': [/Keep right and walk slowly/, /Warm up first. Walk/, /should ask a teacher for help/],
  '5a:en5': [/野餐草地旁/, /Bo.*never swims/, /How often.*Every Saturday/],
  '5a:en6': [/between the two houses/, /Why not meet at five/, /Shall we share the load/],
  '5a:en7': [/1 pair, blue, forty yuan/, /try them on/, /1 free orange: 12 yuan/],
  '5a:en8': [/zongzi.*Dragon Boat Festival/, /先节前打扫，再去春节红包站/, /In December, hang stockings on Christmas Eve and open presents on Christmas Day/]
};
const moves = ['boss','capture','collect','defend','escort','puzzle','route','supply'];
test('16 English routes contain 48 distinct encounters across eight physical mechanics', async () => {
  const {campaignEn:c} = await mod;
  assert.deepEqual(Object.keys(c).sort(),Object.keys(units).sort());
  const routes = Object.values(c), a = routes.flatMap(r=>r.acts);
  assert.equal(new Set(routes.map(r=>r.title)).size,16);
  assert.equal(new Set(a.map(v=>v.title)).size,48);
  assert.deepEqual([...new Set(a.map(v=>v.type))].sort(),moves);
  assert.deepEqual([...new Set(a.map(v=>v.reward))].sort(),['ammo','dash','heal','shield']);
});
for(const [key,solutions] of Object.entries(units)){
  test(key + ' uses the unit’s language to choose three different field actions', async ()=>{
    const {campaignEn:c}=await mod; const r=c[key]; assert.equal(r.acts.length,3);
    assert.ok(['zhaoyun','zhuge','zhouyu','moon','fire','wind'].includes(r.mentor));
    assert.equal(new Set(r.acts.map(v=>v.type)).size,3);
    for(const [i,a] of r.acts.entries()){
      assert.ok(a.title && a.brief && a.goal);
      assert.equal(a.clues.length,2); assert.ok(a.clues.every(v=>v.label && v.detail));
      assert.equal(new Set(a.clues.map(v=>v.detail)).size,2);
      const d = a.decision; assert.ok(d.prompt && d.hint && d.success);
      assert.equal(d.options.length,3);
      assert.equal(new Set(d.options.map(v=>v.label)).size,3);
      assert.ok(d.options.every(v=>typeof v.ok==='boolean' && v.label && v.why));
      const correct=d.options.filter(v=>v.ok); assert.equal(correct.length,1);
      assert.match(correct[0].label, solutions[i]);
    }
  });
}
