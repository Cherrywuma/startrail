'use strict'
// Only ASR transcriptions are simulated. No audio is sent to an ASR service.
const {test} = require('node:test')
const assert = require('node:assert/strict')
const {readFileSync} = require('node:fs')
const {join} = require('node:path')
global.window = {addEventListener(){}}
global.document = {baseURI:'https://example.com/',createElement:()=>({}),head:{append(){}},addEventListener(){}}
const html=readFileSync(join(__dirname,'../index.html'),'utf8')
for(const [,file] of html.matchAll(/<script[^>]+src="(content\/[^"?]+\.js)(?:\?[^"]*)?"/g))require('../'+file)
require('../assets/sound.js')
require('../engine.js')
const {Sound,Game,COURSES}=window
function check(ok,rows) {
  for(const [expected,spoken,focus] of rows){
    const reply=Sound.evaluate(expected,spoken,focus)
    assert.equal(reply.ok,ok,expected+' / '+spoken)
    assert.equal(reply.text,spoken)
    assert.equal(Game.judge({type:'echo'},reply.score),ok,expected+' / '+spoken)
  }
}

test('Near sounds, contractions and joined words apply to spoken practice only',()=>{
  const prompts=[
    ['worried','wollied'],['the high jump','highjump'],['well done','well dun'],
    ['neighbour','nayber'],['my neighbour','my neighbor'],['their two houses','their to houses'],
    ['How about forty yuan?','How about fourty yuan'],['Two pairs are twenty-four yuan.','to pairs twenty for'],
    ['He doesn’t give up.','he doesnt give up'],["They're twenty-eight yuan.","theyre 28 yuan"],
    ['sweater','sweeter'],['What is the problem?','what problem'],
    ['watch a lion dance','watch lion dance'],['stocking','stockin']
  ]
  check(true,prompts)
  for(const [answer,spoken] of prompts)assert.equal(Game.judge({type:'input',answer},spoken),false,spoken)
})

test('Accents on small words and r/l swaps pass, different words still do not',()=>{
  check(true,[
    ['look at the moon','look at se moon'],['get along with','get along wis'],
    ['How much are they?','how much are dey'],['red packet','led packet'],
    ['We should be friendly to our neighbours.','we should be fliendly to oul neighbouls'],
    ['shopping in the morning','shopping in de morning']
  ])
  check(false,[['look at the moon','look at se book'],['red packet','bad packet'],
    ['get along with','go wis'],['Let’s stop for a rest!','see you tomorrow']])
})

test('Partial starts, hesitation and repeating a whole phrase do not erase success',()=>{
  check(true,[
    ['excited','er ex excited'],
    ['You are good at football.','you are good you are good at football'],
    ['Why not write a letter?','why not why not write letter',['write','letter']],
    ['How much are these shoes?','um how much how much are shoes'],
    ['watch a lion dance','watch a lion dance watch a lion dance'],
    ['I’d like a pink sweater.', 'pink sweater'],
    ['I feel happy when I sing.', 'feel happy sing'],
    ['We should be friendly to our neighbours.', 'friendly neighbors'],
    ['Helen tries hard and learns to speak.', 'Helen learns speak'],
    ['He can talk with his teacher.', 'talk teacher'],
    ['You can talk with me.', 'talk to me'],
    ['How do you celebrate festivals?', 'celebrate festivals'],
    ['How much are these bows, Ms Bear?', 'how much bows'],
    ['Why not drink some water?', 'why not drink water',['drink','water']]
  ])
})

test('Core objects, prices and the intended positive or negative meaning must survive',()=>{
  check(false,[
    ['excited',''],['feel good','ah mm er'],['feel good','very very bad'],
    ['I cannot sing or dance.','I can sing or dance.'],
    ['Do not give up.','give up'],['No, thank you.','thank you'],
    ['How much are these bows, Ms Bear?', 'how much miss bear'],
    ['Why not share our food?', 'why not share'],
    ['Why not play basketball tomorrow?', 'why not play tomorrow'],
    ['Why not drink some water?','why not drink tea',['drink','water']],
    ['How about forty yuan?', 'how about fourteen yuan'],
    ['It’s twenty-eight yuan.', 'it is 20 yuan'],
    ['They’re twenty-four yuan.', 'they are 42 yuan'],
    ['They’re twenty-four yuan.', 'it is 24 yuan'],
    ['Why not move the wall back three chi?', 'why not move wall back six chi'],
    ['watch a lion dance','watch a lion'],['I feel worried.','I feel excited.'],
    ['I study hard at school.', 'study school',['study','hard','school']]
  ])
})

test('No distinct vocabulary entry from any loaded unit passes as the intended word',()=>{
  const words=new Set(COURSES.flatMap(u=>u.vocab.map(([word])=>word)))
  for(const a of words)for(const b of words)if(a!==b)
    assert.equal(Sound.evaluate(a,b).ok,false,a+' / '+b)
})
