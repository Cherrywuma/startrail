"""Shared phone player for the conversation battle. Time runs eight times faster, all rules are the game's own."""
WARP = """(()=>{const K=8,st=window.setTimeout,si=window.setInterval,now=performance.now.bind(performance),raf=window.requestAnimationFrame.bind(window),t0=now()
window.setTimeout=(f,t=0,...a)=>st(f,t/K,...a);window.setInterval=(f,t=0,...a)=>si(f,Math.max(4,t/K),...a)
performance.now=()=>t0+(now()-t0)*K;window.requestAnimationFrame=f=>raf(t=>f(t0+(t-t0)*K))
window.heard=[];HTMLMediaElement.prototype.play=function(){const s=this.src;if(s.startsWith('data:'))return Promise.resolve()
 heard.push(s.split('/').pop());st(()=>this.onended?.(),25);return Promise.resolve()}
HTMLMediaElement.prototype.pause=function(){}
const an=Element.prototype.animate;Element.prototype.animate=function(k,o){return an.call(this,k,typeof o==='number'?o/K:{...o,duration:(o.duration||0)/K})}
// Replies inside the page, so a busy computer cannot make the player late.
window.said=[];window.auto=true;si(()=>{const b=auto&&document.querySelector('[data-qs=spoke]:enabled:not([data-pressed])');if(b){said.push(document.querySelector('.qs-line p').textContent);b.click()}},4)})()"""

ANSWER = """()=>{
const root=document.querySelector('.qs'),panel=root?.querySelector('.qs-panel'),layer=root?.querySelector('.qs-layer')
if(!root)return {at:'none'}
if(!layer.hidden)return {at:'card',text:layer.innerText}
const on=panel.querySelector('[data-qs=on]');if(on)return {at:'on'}
if(panel.querySelector('.qs-act'))return {at:'act'}
const line=panel.querySelector('.qs-line strong');if(line)return {at:'say',ready:!!panel.querySelector('[data-qs=spoke]:enabled:not([data-pressed])'),zh:panel.querySelector('.qs-line p').textContent}
const picks=[...panel.querySelectorAll('[data-qs^="pick:"]:enabled')],lines=Object.values(QuestData).flatMap(d=>d.stages.flatMap(s=>s.lines))
const qs=COURSES.flatMap(u=>u.stages.flatMap(s=>[...s.questions,...s.variants||[]])),title=panel.querySelector('h3')?.textContent
if(picks.length){
 const name=o=>o.getAttribute('aria-label'),q=qs.find(q=>q.type==='choice'&&q.prompt===title&&q.choices.length===picks.length&&q.choices.every(c=>picks.some(p=>name(p)===c)))
 let a=q?.answer
 if(!a){const k=Object.keys(VoiceFiles).find(k=>VoiceFiles[k]===heard.at(-1)&&!k.startsWith('b|')),low=s=>s.toLowerCase()
  a=lines.filter(l=>low(l.en)===k).map(l=>l.zh).find(z=>picks.some(p=>name(p)===z))||Object.values(QuestData).flatMap(d=>Object.entries(d.meaning)).filter(([w])=>low(w)===k).map(x=>x[1]).find(z=>picks.some(p=>name(p)===z))}
 return {at:'pick',i:picks.findIndex(p=>name(p)===a),wrong:picks.findIndex(p=>name(p)!==a),a:a||null,title}
}
const deck=[...panel.querySelectorAll('.qs-deck button')]
if(deck.length){
 const en=panel.querySelector('.qs-cue b')?.textContent,want=en?lines.find(l=>l.en===en)?.chunks:qs.find(q=>q.type==='order'&&q.prompt.replace(/^连词成句[，· ]*/,'')===title)?.parts
 return {at:'deck',texts:deck.map(b=>b.textContent),want:want||null,off:deck.some(b=>b.disabled),title:en||title}
}
return {at:'wait'}}"""

def play(p, wrong=0, silent=0, limit=1500):
    """Plays until a card opens. The first `wrong` choices are wrong and the first `silent` prompts get no reply."""
    log = dict(say=[], pick=0, deck=0, act=0)
    p.evaluate('s=>{said.length=0;auto=!s}', silent)
    for _ in range(limit):
        s = p.evaluate(ANSWER)
        if s['at'] in ('card', 'none'): log['say'] = p.evaluate('said'); return s, log
        if s['at'] == 'act' and not log.get('acting'): log['act'] += 1
        log['acting'] = s['at'] == 'act'
        if s['at'] == 'on': p.evaluate("document.querySelector('[data-qs=on]')?.click()")
        elif s['at'] == 'say' and silent > 0:
            before = p.locator('.qs-hearts .on').count()
            p.wait_for_function("n=>document.querySelectorAll('.qs-hearts .on').length<n", arg=before, timeout=9000)
            silent -= 1
            if not silent: p.evaluate('auto=true')
        elif s['at'] == 'pick':
            assert s['a'], s
            i = s['wrong'] if wrong > 0 else s['i']; wrong -= 1; log['pick'] += 1
            p.evaluate("i=>document.querySelector(`[data-qs=\"pick:${i}\"]:enabled`)?.click()", i)
        elif s['at'] == 'deck' and not s['off']:
            assert s['want'], s
            log['deck'] += 1
            p.evaluate("w=>{for(const t of w){[...document.querySelectorAll('.qs-deck button:enabled')].find(b=>b.textContent===t)?.click()}}", s['want'])
        p.wait_for_timeout(18)
    raise AssertionError(('stuck', p.evaluate(ANSWER), log))
