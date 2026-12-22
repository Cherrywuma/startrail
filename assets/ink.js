// On-device CTC handwriting. The image classifier has no dictionary. A separate
// optional spelling pass ranks readings supported by the handwriting.
(() => {
  'use strict'
  let layers,loading
  const background=typeof document==='undefined'
  const source=background?self.location.href:document.currentScript.src
  const path=new URL('ink-weights.js?v=l2',source)
  function loadModel(){
    if(self.InkWeights)return Promise.resolve(self.InkWeights)
    if(background){
      // The generated weights file assigns to window, which workers do not have.
      self.window=self
      importScripts(path.href)
      return Promise.resolve(self.InkWeights)
    }
    return loading??=new Promise((resolve,reject)=>{
      const script=document.createElement('script')
      script.src=path.href
      script.onload=()=>resolve(window.InkWeights)
      script.onerror=()=>{loading=null;reject(new Error('手写模块加载失败，请重试或切换键盘。'))}
      document.head.append(script)
    })
  }
  function compile(params){
    return params.layers.map(({k,d,s,b,scale,w})=>{
      const data=atob(w), weights=new Float32Array(data.length)
      const block=data.length/b.length
      for(let i=0;i<data.length;i++){
        const n=data.charCodeAt(i)
        weights[i]=(n>127?n-256:n)*scale[Math.floor(i/block)]
      }
      return {k,d,s,b,weights}
    })
  }
  // All layers use x-major features and a centered kernel. Decode repeated and blank tokens.
  function predict(input,width,abc){
    let channels=24
    for(const layer of layers){
      const {k,d,s,b,weights}=layer
      const length=Math.ceil(width/s),nc=b.length
      const out=new Float32Array(length*nc)
      for(let x=0;x<length;x++){
        const base=x*s-(k>>1)*d
        for(let o=0;o<nc;o++){
          let sum=b[o],w=o*channels*k
          for(let j=0;j<k;j++,w+=channels){
            const pos=base+j*d
            if(pos<0||pos>=width)continue
            const start=pos*channels
            for(let c=0;c<channels;c++)sum+=input[start+c]*weights[w+c]
          }
          out[x*nc+o]=k===1?sum:Math.max(0,sum)
        }
      }
      input=out;width=length;channels=nc
    }
    const logits=input,frames=width
    let value='',prev=0,logProb=0,peaks=[],alternates=[]
    for(let x=0;x<width;x++){
      let n=x*channels,id=0,total=0
      for(let i=1;i<channels;i++)if(input[n+i]>input[n+id])id=i
      for(let i=0;i<channels;i++)total+=Math.exp(input[n+i]-input[n+id])
      logProb-=Math.log(total)
      if(id){
        if(id!==prev){value+=abc[id];peaks.push(0);alternates.push([])}
        if(1/total>peaks.at(-1)){
          peaks[peaks.length-1]=1/total
          const nearby=alternates.at(-1)
          nearby.length=0
          for(let i=1;i<channels;i++)if(i!==id && input[n+i]>input[n+id]-3.5)nearby.push(abc[i].toLowerCase())
        }
      }
      prev=id
    }
    const avg=peaks.reduce((sum,v)=>sum+v,0)/Math.max(1,peaks.length)
    return {value,alternates,logits,frames,channels,confidence:avg*Math.exp(logProb/Math.max(4,width))}
  }
  function render(strokes,box,scale,weight){
    const ky=18.5/box.h,kx=ky*scale,w=Math.ceil(box.w*kx)+14
    const canvas=background?new OffscreenCanvas(w*3,72):document.createElement('canvas')
    canvas.width=w*3;canvas.height=72
    const ctx=canvas.getContext('2d',{willReadFrequently:true})
    ctx.scale(3,3);ctx.lineWidth=weight
    ctx.lineCap='round';ctx.lineJoin='round'
    for(const points of strokes){
      ctx.beginPath()
      for(let i=0;i<points.length;i++){
        const x=6+(points[i][0]-box.x)*kx,y=2.75+(points[i][1]-box.y)*ky
        if(!i){ctx.moveTo(x,y);ctx.lineTo(x+.025,y)}
        else ctx.lineTo(x,y)
      }
      ctx.stroke()
    }
    const pixels=ctx.getImageData(0,0,w*3,72).data, input=new Float32Array(w*24)
    for(let y=0;y<72;y++)for(let x=0;x<w*3;x++)
      input[Math.floor(x/3)*24+Math.floor(y/3)]+=pixels[(y*w*3+x)*4+3]/2295
    return {input,w}
  }
  function bounds(strokes){
    let x0=Infinity,y0=Infinity,x1=-Infinity,y1=-Infinity,length=0
    for(const s of strokes)for(let i=0;i<s.length;i++){
      const [x,y]=s[i]
      x0=Math.min(x,x0);x1=Math.max(x,x1)
      y0=Math.min(y,y0);y1=Math.max(y,y1)
      if(i)length+=Math.hypot(x-s[i-1][0],y-s[i-1][1])
    }
    return {x:x0,y:y0,right:x1,bottom:y1,w:x1-x0,h:y1-y0,length}
  }
  const median=xs=>xs.length?xs.sort((a,b)=>a-b)[xs.length>>1]:0
  const clamp=(n,lo,hi)=>Math.max(lo,Math.min(n,hi))

  // Estimate separate rows from vertical overlap. Attach short bars and delayed
  // i/j dots after grouping full-height strokes, in case they came last.
  function rows(strokes){
    const parts=strokes.filter(s=>s.length).map(s=>({s,...bounds([s])})).sort((a,b)=>b.h-a.h)
    const groups=[],small=[]
    const typical=median(parts.slice(0,Math.ceil(parts.length*.68)).map(p=>p.h))
    for(const p of parts){
      if(p.h<typical*.32){small.push(p);continue}
      let row=groups.find(g=>Math.min(g.bottom,p.bottom)-Math.max(g.y,p.y)>.22*Math.min(g.bottom-g.y,p.h))
      if(!row)groups.push(row={y:p.y,bottom:p.bottom,strokes:[]})
      row.y=Math.min(row.y,p.y);row.bottom=Math.max(row.bottom,p.bottom);row.strokes.push(p.s)
    }
    // A tilted line can initially form separate islands. Merge those joined
    // by later strokes before deciding which parts belong on different lines.
    groups.sort((a,b)=>a.y-b.y)
    for(let i=1;i<groups.length;){
      const a=groups[i-1],b=groups[i]
      if(a.bottom-b.y>typical*.18){
        a.bottom=Math.max(a.bottom,b.bottom);a.strokes.push(...b.strokes)
        groups.splice(i,1)
      }else i++
    }
    if(groups.length<2)return [strokes]
    for(const p of small){
      const dist=g=>Math.max(0,g.y-p.bottom,p.y-g.bottom)
      groups.sort((a,b)=>dist(a)-dist(b))[0].strokes.push(p.s)
    }
    return groups.sort((a,b)=>a.y-b.y).map(g=>g.strokes)
  }

  // Use the prevailing baseline instead of the edges of the pad. Median
  // pairwise slopes keep a stray long descender from tipping the entire word.
  function adjust(strokes,word){
    const boxes=strokes.map(s=>bounds([s])),h=median(boxes.map(b=>b.h).filter(v=>v>0))
    const main=boxes.filter(b=>b.h>=h*.55),slopes=[],leans=[]
    for(const a of main)for(const b of main)if(b.x-a.x>h*1.3){
      slopes.push((b.bottom-a.bottom)/(b.x-a.x))
    }
    const slope=clamp(median(slopes),-.55,.55)
    const flat=strokes.map(s=>s.map(([x,y])=>[x,y-x*slope]))
    const baseline=median(flat.map(s=>bounds([s])).filter(b=>b.h>=h*.55).map(b=>b.bottom))
    for(const s of flat)for(let i=1;i<s.length;i++){
      const dx=s[i][0]-s[i-1][0],dy=s[i][1]-s[i-1][1]
      if(Math.abs(dy)>h*.05 && Math.abs(dx)<Math.abs(dy)*.55)leans.push(dx/dy)
    }
    const lean=median(leans)
    const straight=flat.map(s=>s.map(([x,y])=>[x-(y-baseline)*lean,y]))
    const ink=straight.map(s=>({s,...bounds([s])})).sort((a,b)=>a.x-b.x)
    const span=median(ink.filter(p=>p.h>=h*.5).map(p=>p.h))||h
    // The trained alphabet has no dash. Omit only an isolated short dash,
    // never a crossbar attached to a letter.
    const letters=ink.filter((p,i)=>!(word.includes('-')&&i&&i<ink.length-1&&p.h<span*.17&&
      p.w>span*.2&&p.w<span*1.25&&p.x>ink[i-1].right&&p.right<ink[i+1].x))
    let end,shift=0
    const spaced=letters.map(p=>{
      if(end!=null&&p.x>end){
        const gap=p.x-end
        shift+=clamp(gap,span*.12,span*.39)-gap
      }
      end=Math.max(end??p.right,p.right)
      return p.s.map(([x,y])=>[x+shift,y])
    })
    const kept=new Set(letters.map(p=>straight.indexOf(p.s)))
    const only=list=>list.filter((_,i)=>kept.has(i))
    return {plain:only(strokes),flat:only(flat),straight:only(straight),spaced}
  }

  // Judge the word that was asked for against the pen marks themselves. Every
  // rendering scores the whole target (CTC), then every one-letter misspelling
  // of it: missing, extra, doubled, swapped, replaced or wrong case. Untidy
  // writing passes because all of its rivals look just as untidy. A real slip
  // fails because the misspelling explains the marks better than the target.
  // Limits were tuned on distorted pen paths and handwriting-style fonts.
  const SAME_SHAPE='cosuvwxzpk'
  const LIMIT={fit:.9,drop:4,swap:5,replace:5,extra:2,letterCase:2}
  function normalize({logits,frames,channels},abc){
    const lp=new Float32Array(logits.length)
    let free=0
    for(let t=0;t<frames;t++){
      const o=t*channels
      let top=-Infinity,sum=0
      for(let i=0;i<channels;i++)top=Math.max(top,logits[o+i])
      for(let i=0;i<channels;i++)sum+=Math.exp(logits[o+i]-top)
      const z=top+Math.log(sum)
      for(let i=0;i<channels;i++)lp[o+i]=logits[o+i]-z
      // These capitals differ from the small letter in size only.
      for(const c of SAME_SHAPE){
        const a=o+abc.indexOf(c),b=o+abc.indexOf(c.toUpperCase())
        const hi=Math.max(lp[a],lp[b])
        lp[a]=lp[b]=hi+Math.log1p(Math.exp(Math.min(lp[a],lp[b])-hi))
      }
      let best=-Infinity
      for(let i=0;i<channels;i++)best=Math.max(best,lp[o+i])
      free+=best
    }
    return {lp,frames,channels,free}
  }
  function likelihood({lp,frames,channels},ids){
    const n=ids.length*2+1
    let now=new Float64Array(n).fill(-1e9),next=new Float64Array(n)
    now[0]=lp[0];now[1]=lp[ids[0]]
    const add=(a,b)=>{
      const hi=a>b?a:b,lo=a>b?b:a
      return lo<hi-18?hi:hi+Math.log1p(Math.exp(lo-hi))
    }
    for(let t=1;t<frames;t++){
      const o=t*channels
      for(let j=0;j<n;j++){
        const k=j>>1,letter=j&1
        let v=now[j]
        if(j)v=add(v,now[j-1])
        if(letter&&k&&ids[k]!==ids[k-1])v=add(v,now[j-2])
        next[j]=v+lp[o+(letter?ids[k]:0)]
      }
      [now,next]=[next,now]
    }
    return add(now[n-1],now[n-2])
  }
  function supported(goal,renders,abc){
    const g=Array.from(goal,c=>abc.indexOf(c)),n=g.length
    if(!renders.length||g.some(i=>i<1))return false
    const own=renders.map(r=>likelihood(r,g))
    const fit=Math.min(...renders.map((r,i)=>(r.free-own[i])/n))
    if(fit>LIMIT.fit)return false
    const beats=(ids,limit)=>{
      if(!ids.length)return true
      let sum=0
      for(let i=0;i<renders.length;i++)sum+=likelihood(renders[i],ids)-own[i]
      return sum/renders.length<limit
    }
    // Only letters that some part of the drawing resembles can be a rival.
    const seen=new Set()
    for(const {lp,frames,channels} of renders)for(let t=0;t<frames;t++)
      for(let i=1;i<channels;i++)if(lp[t*channels+i]>-3)seen.add(i)
    for(let i=0;i<n;i++){
      const before=g.slice(0,i),after=g.slice(i+1),low=abc[g[i]].toLowerCase()
      if(n>1&&!beats([...before,...after],LIMIT.drop))return false
      if(!beats([...before,g[i],g[i],...after],LIMIT.extra))return false
      if(i&&g[i]!==g[i-1]&&!beats([...g.slice(0,i-1),g[i],g[i-1],...after],LIMIT.swap))return false
      for(const c of seen)if(c!==g[i]){
        const other=abc[c].toLowerCase()
        if(other===low&&SAME_SHAPE.includes(low))continue
        // A missed dot turns i into l. That is untidy, not misspelt.
        const dot=low==='i'&&other==='l'
        if(!beats([...before,c,...after],other===low?LIMIT.letterCase:dot?LIMIT.replace*2:LIMIT.replace))return false
      }
    }
    for(let i=0;i<=n;i++)for(const c of seen)
      if(!beats([...g.slice(0,i),c,...g.slice(i)],LIMIT.extra))return false
    return true
  }

  const compact=s=>s.replace(/[^A-Za-z]/g,'')
  function punctuate(value,word){
    if(!word||compact(word).length!==value.length)return value
    let i=0
    return word.replace(/[A-Za-z]/g,()=>value[i++])
  }
  function decode(strokes,word,abc){
    const options=new Map(),goal=compact(word),renders=[]
    let match=false
    function attempt(ink,scale,pen){
      const box=bounds(ink)
      if(box.h<4||box.w/box.h*scale>38)return
      const {input,w}=render(ink,box,scale,pen)
      const r=predict(input,w,abc)
      if(goal)renders.push(normalize(r,abc))
      if(!r.value||r.confidence<.38||r.value.length>44)return
      const prev=options.get(r.value)
      const best=prev&&prev.confidence>r.confidence?prev:r
      options.set(r.value,{...best,votes:(prev?.votes||0)+1})
    }
    if(goal){
      const {plain,flat,straight,spaced}=adjust(strokes,word)
      const box=bounds(spaced),wide=clamp(goal.length*.78*box.h/box.w,.38,2)
      for(const [ink,scale,pen] of [[plain,.93,1.85],[flat,.96,1.6],[spaced,.92,1.55],[spaced,wide,1.75]])
        attempt(ink,scale,pen)
      match=supported(goal,renders,abc)
      if(!match){
        for(const [ink,scale,pen] of [[plain,.72,2.05],[straight,.8,1.85],[spaced,wide*.84,1.35],[spaced,wide*1.15,1.95]])
          attempt(ink,scale,pen)
        match=supported(goal,renders,abc)
      }
    }else{
      for(const [scale,pen] of [[.93,1.85],[1.16,1.6],[.72,2.05],[.84,1.95]])attempt(strokes,scale,pen)
      const {flat,straight,spaced}=adjust(strokes,word)
      attempt(flat,.96,1.6);attempt(straight,.8,1.85)
      for(const [scale,pen] of [[.92,1.55],[.92,1.75],[.77,1.35],[1.06,1.95]])attempt(spaced,scale,pen)
    }
    const rank=r=>r.confidence+Math.min(5,r.votes)*.055
    const ranked=[...options.values()].sort((a,b)=>rank(b)-rank(a))
    const top=ranked[0]
    if(match){
      // Readings that differ in capital size alone are the same handwriting.
      const read=options.get(goal)
      if(read)ranked.splice(ranked.indexOf(read),1)
      ranked.unshift({value:goal,confidence:read?.confidence??top?.confidence??.5,votes:read?.votes||0,assisted:!read})
    }else if(goal){
      // The marks fit a misspelling better, so do not hand over the answer.
      const at=ranked.findIndex(r=>r.value===goal)
      if(at!==-1)ranked.splice(at,1)
    }
    if(!ranked.length)return []
    if(!goal&&/[a-z][A-Z]/.test(top.value)){
      const value=top.value[0]+top.value.slice(1).toLowerCase()
      if(!options.has(value))ranked.splice(1,0,{value,confidence:top.confidence,votes:0})
    }
    return ranked.slice(0,4).map(({value,confidence,votes,assisted})=>
      ({value:punctuate(value,word),confidence,votes,assisted:!!assisted}))
  }

  async function read(strokes,word=''){
    if(!strokes?.length||strokes.length>180)return []
    const box=bounds(strokes)
    if(!Number.isFinite(box.length)||box.h<5||box.w<4||box.length<Math.hypot(box.w,box.h)*1.07)return []
    const net=await loadModel()
    layers??=compile(net)
    const lines=rows(strokes)
    if(lines.length>6)return []
    if(lines.length===1)return decode(strokes,word,net.abc)
    // Any number of words may share a line. Try each way to break the phrase.
    const words=word?word.split(/[ -]/):[]
    const splits=[]
    const divide=(from,left,parts)=>{
      if(left===1)return splits.push([...parts,words.slice(from).join(' ')])
      for(let to=from+1;to<=words.length-left+1;to++)divide(to,left-1,[...parts,words.slice(from,to).join(' ')])
    }
    if(words.length>=lines.length)divide(0,lines.length,[])
    const memo=new Map()
    const readLine=(j,part)=>{
      const key=j+'/'+part
      if(!memo.has(key))memo.set(key,decode(lines[j],part,net.abc))
      return memo.get(key)
    }
    const isRight=(c,part)=>c&&compact(c.value)===compact(part)
    for(const split of splits){
      const found=split.map((part,j)=>readLine(j,part)[0])
      if(found.every((c,j)=>isRight(c,split[j])))return [{value:word,
        confidence:Math.min(...found.map(c=>c.confidence)),votes:Math.min(...found.map(c=>c.votes)),
        assisted:found.some(c=>c.assisted)}]
    }
    // A bouncy single word can look like two rows. Read it as one before giving up.
    if(word){
      const whole=decode(strokes,word,net.abc)
      if(isRight(whole[0],word)||words.length===1)return whole
    }
    let answers=[{value:'',votes:Infinity,confidence:1}]
    for(const [j,line] of lines.entries()){
      const candidates=words.length===lines.length?readLine(j,words[j]):decode(line,'',net.abc)
      answers=answers.flatMap(a=>candidates.map(c=>({
        value:a.value+compact(c.value),
        confidence:Math.min(a.confidence,c.confidence),
        votes:Math.min(a.votes,c.votes),assisted:!!(a.assisted||c.assisted)
      }))).slice(0,12)
    }
    if(word)answers=answers.filter(c=>c.value!==compact(word))
    for(const c of answers)c.value=punctuate(c.value,word)
    answers.sort((a,b)=>Number(b.value===word)-Number(a.value===word)||b.confidence-a.confidence)
    return answers.slice(0,4)
  }

  if(background){
    self.onmessage=async({data:{id,strokes,word}})=>{
      try{self.postMessage({id,result:await read(strokes,word)})}
      catch{self.postMessage({id,error:true})}
    }
    return
  }
  // Keep drawing responsive while trying alternate readings. Fall back to
  // the same implementation for file: previews and older Safari releases.
  let worker,serial=0,disabled=false
  const pending=new Map()
  function infer(strokes,word){
    if(disabled||!window.Worker||!window.OffscreenCanvas||location.protocol==='file:')return read(strokes,word)
    if(!worker){
      try{worker=new Worker(source)}
      catch{disabled=true;return read(strokes,word)}
      worker.onmessage=({data:{id,result,error}})=>{
        const task=pending.get(id)
        pending.delete(id)
        if(error)task?.fallback()
        else task?.resolve(result)
      }
      worker.onerror=e=>{
        e.preventDefault();disabled=true
        worker.terminate();worker=null
        for(const task of pending.values())task.fallback()
        pending.clear()
      }
    }
    return new Promise((resolve,reject)=>{
      const id=++serial
      pending.set(id,{resolve,fallback:()=>read(strokes,word).then(resolve,reject)})
      worker.postMessage({id,strokes,word})
    })
  }
  function open({word,hint,onClose=()=>{},onResult,listen=true,onParent}){
    if(document.querySelector('dialog.ink-pad'))return
    const dialog=document.createElement('dialog')
    dialog.className='ink-pad'
    dialog.setAttribute('aria-label','整词手写')
    dialog.innerHTML=`<div class="ink-head"><b>${/[ -]/.test(word)?'短语手写':'自由手写'}</b><button data-ink="close" aria-label="关闭手写">×</button></div>
      <div class="ink-body">
        <div class="ink-clue"><strong></strong><button class="blue" data-ink="hear">重听</button></div>
        <p class="ink-help">${/[ -]/.test(word)?'整个短语一起写，写不下就换行。空格和连字符会自动补上。':'在空白处写完整个词，可以连写，也可以抬笔。' }</p>
        <div class="ink-write">
         <canvas width="1080" height="780" aria-label="手写板"></canvas>
         <div class="ink-tools">
           <button data-ink="undo">撤一笔</button><button data-ink="clear">重写</button><button data-ink="room">加宽纸面</button>
         </div>
         <div class="ink-candidates"></div>
        </div>
        <input class="ink-input" aria-label="键盘输入整词" type="text" hidden autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="42" placeholder="输入完整单词">
        <small class="ink-msg" role="status"></small>
        <button class="gold" data-ink="commit" disabled>确认判分</button>
        <div class="ink-actions"><button class="ink-swap" data-ink="swap">切换到键盘</button>${onParent&&window.Guardian?Guardian.button('ink'):''}</div>
      </div>`
    const $=s=>dialog.querySelector(s),control=n=>$('[data-ink='+n+']')
    const board=$('canvas'),ctx=board.getContext('2d')
    const choices=$('.ink-candidates'),msg=$('.ink-msg'),input=$('input')
    const strokes=[]
    let generation=0,id=null,selected='',mode='ink',timer,closed=false,wide=false
    $('.ink-clue strong').textContent=hint
    control('hear').hidden=!listen
    const play=async()=>{
      if(!await Sound.say(typeof listen==='string'?listen:word)&&!closed)msg.textContent='播放未完成，点击重听。'
    }
    function close(result,approved=false){
      if(closed)return
      closed=true;generation++;clearTimeout(timer);Sound.stopVoice()
      observer?.disconnect();dialog.close();dialog.remove()
      if(approved)onParent()
      else if(result)onResult(result)
      else onClose()
    }
    function paint(){
      ctx.clearRect(0,0,board.width,board.height)
      ctx.lineWidth=wide?8:9
      ctx.strokeStyle='#153d78';ctx.lineCap='round';ctx.lineJoin='round'
      for(const stroke of strokes){
        ctx.beginPath()
        stroke.forEach(([x,y],i)=>{
          if(i)ctx.lineTo(x,y)
          else{ctx.moveTo(x,y);ctx.lineTo(x+.1,y)}
        })
        ctx.stroke()
      }
      $('.ink-write').classList.toggle('empty',!strokes.length)
    }
    function clearSuggestions(){
      generation++;clearTimeout(timer);selected=''
      choices.replaceChildren();control('commit').disabled=true
      msg.textContent=strokes.length?'停笔后自动识别整词。':'笔迹只在本机识别，提交前可以重写。'
    }
    function choose(button){
      for(const el of choices.children)el.classList.toggle('chosen',el===button)
      selected=button.textContent;control('commit').disabled=false
      msg.textContent=button.dataset.help?'已根据笔迹纠偏，请确认和你写的一致。':'核对识别结果，选对了再判分。'
    }
    async function recognize(){
      const ticket=++generation
      msg.textContent='正在识别笔迹…'
      try{
        const result=await infer(strokes,word)
        if(ticket!==generation)return
        for(const {value,assisted} of result){
          const option=document.createElement('button')
          option.className='option';option.textContent=value
          if(assisted)option.dataset.help='yes'
          option.onclick=()=>choose(option);choices.append(option)
        }
        if(!result.length)msg.textContent='没看清，可继续写、换键盘或请家长确认。未扣分。'
        else if(!result[0].assisted&&(result[0].confidence>=.72||result[0].votes>=2))choose(choices.firstElementChild)
        else msg.textContent='点选和笔迹一致的结果。不确定可以继续写。'
      }catch{
        if(ticket===generation)msg.textContent='手写模块加载失败，可切换到键盘。'
      }
    }
    function schedule(){
      clearSuggestions();paint()
      if(strokes.length)timer=setTimeout(recognize,430)
    }
    function point(e){
      const rect=board.getBoundingClientRect()
      const path=strokes.at(-1)
      const x=(e.clientX-rect.left)/rect.width*board.width
      const y=(e.clientY-rect.top)/rect.height*board.height
      if(x<0||x>board.width||y<0||y>board.height)return
      if(!path.length||Math.hypot(x-path.at(-1)[0],y-path.at(-1)[1])>1.2)path.push([x,y])
    }
    board.onpointerdown=e=>{
      if(id!==null||e.button!==0)return
      id=e.pointerId;board.setPointerCapture(id);strokes.push([]);point(e);clearSuggestions();paint()
    }
    board.onpointermove=e=>{
      if(id!==e.pointerId)return
      const events=e.getCoalescedEvents?.()
      if(events?.length)events.forEach(point)
      else point(e)
      paint()
    }
    board.onpointerup=board.onpointercancel=board.onlostpointercapture=e=>{
      if(id!==e.pointerId)return
      if(e.type==='pointerup')point(e)
      if(!strokes.at(-1)?.length)strokes.pop()
      id=null;schedule()
    }
    function fitPaper(){
      if(closed||id!==null||mode!=='ink')return
      const rect=board.getBoundingClientRect()
      if(!rect.width||!rect.height)return
      const next=Math.round(board.width*rect.height/rect.width)
      if(next===board.height)return
      const k=Math.min(1,next/board.height)
      for(const stroke of strokes)for(const pt of stroke){
        pt[0]=pt[0]*k+board.width*(1-k)/2
        pt[1]=pt[1]*k+(next-board.height*k)/2
      }
      board.height=next;paint()
    }
    const observer=window.ResizeObserver?new ResizeObserver(fitPaper):null
    control('clear').onclick=()=>{
      if(id!==null)return
      strokes.length=0;wide=false;board.width=1080;fitPaper()
      control('room').disabled=false;schedule()
    }
    control('undo').onclick=()=>{if(id===null){strokes.pop();schedule()}}
    control('room').onclick=()=>{
      if(id!==null||wide)return
      wide=true;board.width=1620;fitPaper()
      control('room').disabled=true;schedule()
    }
    control('commit').onclick=()=>{
      const value=mode==='ink'?selected:input.value.trim()
      if(value)close({ok:value===word,value,mode})
    }
    input.oninput=()=>{control('commit').disabled=!input.value.trim()}
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)control('commit').click()}
    control('hear').onclick=play
    control('swap').onclick=()=>{
      if(id!==null)return
      mode=mode==='ink'?'keyboard':'ink'
      const typing=mode==='keyboard'
      $('.ink-write').hidden=typing;$('.ink-help').hidden=typing;input.hidden=!typing
      control('swap').textContent=typing?'切换到手写':'切换到键盘'
      if(typing){clearSuggestions();msg.textContent='拼写时注意大小写。';input.oninput();input.focus()}
      else schedule()
    }
    dialog.oncancel=e=>{e.preventDefault();close()}
    control('close').onclick=()=>close()
    const parent=dialog.querySelector('[data-parent="ink"]')
    if(parent)parent.onclick=e=>{
      e.stopPropagation()
      if(id===null)window.Guardian.request('手写 · '+hint,()=>close(null,true))
    }
    document.body.append(dialog);dialog.showModal();fitPaper();observer?.observe(board)
    clearSuggestions();paint()
    if(listen)play()
  }
  window.Ink=Object.freeze({read,open})
})()
