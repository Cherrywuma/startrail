'use strict'
// Asset coverage only. An OS speech fallback can otherwise mask a missing MP3.
const {test}=require('node:test')
const assert=require('node:assert/strict')
const {readFileSync,readdirSync}=require('node:fs')
const {join}=require('node:path')
const {createHash}=require('node:crypto')

const root=join(__dirname,'..')
const dir=join(root,'assets','voice')
const files=new Set(readdirSync(dir))
global.window={}
const html=readFileSync(join(root,'index.html'),'utf8')
for(const [,file] of html.matchAll(/<script[^>]+src="(content\/[^"?]+\.js)(?:\?[^"]*)?"/g))
  require(join(root,file))
require(join(dir,'index.js'))
const {COURSES,ReaderData,VoiceFiles,LaneData,MarketData,RushLessons}=window

// This is the lookup performed by Sound.say, including joined dialogues.
function clip(text){
  const key=(Array.isArray(text)?text.join(' '):String(text||'')).trim()
    .toLowerCase().replace(/[‘’]/g,"'").replace(/\s+/g,' ')
  assert.ok(key,'Missing prompt')
  assert.ok(Object.hasOwn(VoiceFiles,key),'Missing English audio: '+key)
  return VoiceFiles[key]
}

test('All manifest entries point to shipped MP3s and the original Unit 8 index is unchanged',()=>{
  for(const name of Object.values(VoiceFiles))assert.ok(files.has(name),name)
  // Digest of the sorted entries from the original 54-clip Unit 8 release.
  const legacy=Object.entries(VoiceFiles).filter(([,file])=>file.startsWith('en-')).sort()
  const digest=createHash('sha256').update(JSON.stringify(legacy)).digest('hex')
  assert.equal(digest,'9ee47327f383301036b5f711237987814b1057bb08aeab91969461fadcc69547')
})

for(const [num,lineCount] of [[2,72],[6,71],[7,72],[8,69]]){
  const id='yl-2026-5a-'+num
  test('Unit '+num+' reading has a local clip for every page and line',()=>{
    const {voicePrefix,pages}=ReaderData[id]
    const expected=new Set()
    for(const page of pages)page.lines.forEach(([text],i)=>{
      assert.ok(text.trim())
      const file=voicePrefix+page.page+'-'+(i+1)+'.mp3'
      assert.ok(files.has(file),file)
      expected.add(file)
    })
    assert.equal(expected.size,lineCount)
  })
  test('Unit '+num+' words, rush phrases, lessons, both boss decks and campaign speech have local audio',()=>{
    const unit=COURSES.find(u=>u.id===id)
    for(const [word] of unit.vocab){
      clip(word)
      const {phrase}=RushLessons[id][word]
      if(phrase||num!==8)clip(phrase)
    }
    for(const stage of unit.stages){
      for(const card of stage.lesson.cards)if(card.audio)clip(card.audio)
      for(const q of [...stage.questions,...(stage.variants||[])]){
        if(q.audio||q.type==='echo'||q.skill==='听')clip(q.audio)
        if(q.type==='echo')clip(q.answer)
      }
    }
  })
}

test('Lane and shop dialogue, including negotiation and change, can play offline',()=>{
  for(const leg of window.RelayData['yl-2026-5a-2'].stages)
    for(const item of leg.rounds||[leg]){
      clip(item.audio)
      if(item.target)clip(item.target)
    }
  const lane=LaneData['yl-2026-5a-6']
  clip(lane.instructions)
  for(const r of lane.rounds){
    clip(r.target)
    clip(r.reply)
  }
  for(const r of MarketData['yl-2026-5a-7'].rounds){
    clip(r.order)
    clip(r.target)
    clip(r.quote)
    if(r.deal){
      clip(r.negotiate)
      clip(r.offer)
    }
  }
})
