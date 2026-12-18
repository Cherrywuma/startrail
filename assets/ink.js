// Small on-device CTC reader. Candidate generation never receives a word or a vocabulary list.
(() => {
  'use strict'
  let layers,loading
  const path=new URL('ink-weights.js?v=l2',document.currentScript.src)
  function loadModel(){
    if(window.InkWeights)return Promise.resolve(window.InkWeights)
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
    let value='',prev=0,logProb=0,peaks=[]
    for(let x=0;x<width;x++){
      let n=x*channels,id=0,total=0
      for(let i=1;i<channels;i++)if(input[n+i]>input[n+id])id=i
      for(let i=0;i<channels;i++)total+=Math.exp(input[n+i]-input[n+id])
      logProb-=Math.log(total)
      if(id){
        if(id!==prev){value+=abc[id];peaks.push(1/total)}
        else peaks[peaks.length-1]=Math.max(peaks[peaks.length-1],1/total)
      }
      prev=id
    }
    const avg=peaks.reduce((sum,v)=>sum+v,0)/Math.max(1,peaks.length)
    return {value,confidence:avg*Math.exp(logProb/Math.max(4,width))}
  }
  function render(strokes,box,scale,weight){
    const ky=18.5/box.h,kx=ky*scale,w=Math.ceil(box.w*kx)+14
    const canvas=document.createElement('canvas')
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
  async function read(strokes){
    let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity,length=0
    for(const path of strokes)path.forEach(([x,y],i)=>{
      minX=Math.min(x,minX);minY=Math.min(y,minY)
      maxX=Math.max(x,maxX);maxY=Math.max(y,maxY)
      if(i)length+=Math.hypot(x-path[i-1][0],y-path[i-1][1])
    })
    const box={x:minX,y:minY,w:maxX-minX,h:maxY-minY}
    if(box.h<9||box.w<8||box.w>box.h*21||length<box.w*1.1||length>box.w*14||strokes.length>75)return []
    const net=await loadModel()
    layers??=compile(net)
    const options=new Map()
    for(const [scale,pen] of [[.93,1.85],[1.16,1.6],[.72,2.05],[.84,1.95]]){
      const {input,w}=render(strokes,box,scale,pen)
      const r=predict(input,w,net.abc)
      if(!r.value||r.confidence<.55||r.value.length>20)continue
      const best=options.get(r.value)
      options.set(r.value,{...r,votes:(best?.votes||0)+1,confidence:Math.max(best?.confidence||0,r.confidence)})
    }
    const ranked=[...options.values()].sort((a,b)=>(b.confidence+b.votes*.07)-(a.confidence+a.votes*.07))
    // Mixed case often comes from round lowercase letters without an ascender.
    // Offer a case-only alternative for confirmation. Never consult the answer.
    const top=ranked[0]
    if(top&&/[a-z][A-Z]/.test(top.value)){
      const value=top.value[0]+top.value.slice(1).toLowerCase()
      if(!options.has(value))ranked.splice(1,0,{value,confidence:top.confidence,votes:0})
    }
    return ranked.slice(0,4)
  }

  function open({word,hint,onClose=()=>{},onResult,listen=true}){
    if(document.querySelector('dialog.ink-pad'))return
    const dialog=document.createElement('dialog')
    dialog.className='ink-pad'
    dialog.setAttribute('aria-label','整词手写')
    dialog.innerHTML=`<div class="ink-head"><b>整词手写</b><button data-ink="close" aria-label="关闭手写">×</button></div>
      <div class="ink-body">
        <div class="ink-clue"><strong></strong><button class="blue" data-ink="hear">重听</button></div>
        <p class="ink-help">在同一行写完整个词，字母稍微分开。可以抬笔补点、补横。</p>
        <div class="ink-write">
         <canvas width="1080" height="504" aria-label="手写板"></canvas>
         <div class="ink-tools">
           <button data-ink="undo">撤一笔</button><button data-ink="clear">重写</button><button data-ink="room">加宽纸面</button>
         </div>
         <div class="ink-candidates"></div>
        </div>
        <input class="ink-input" aria-label="键盘输入整词" type="text" hidden autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" maxlength="42" placeholder="输入完整单词">
        <small class="ink-msg" role="status"></small>
        <button class="gold" data-ink="commit" disabled>确认判分</button>
        <button class="ink-swap" data-ink="swap">切换到键盘</button>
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
    function close(result){
      if(closed)return
      closed=true;generation++;clearTimeout(timer);Sound.stopVoice()
      dialog.close();dialog.remove()
      if(result)onResult(result)
      else onClose()
    }
    function paint(){
      ctx.clearRect(0,0,board.width,board.height)
      ctx.lineWidth=wide?7:9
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
      msg.textContent='核对识别结果，选对了再判分。'
    }
    async function recognize(){
      const ticket=++generation
      msg.textContent='正在识别笔迹…'
      try{
        const result=await read(strokes)
        if(ticket!==generation)return
        for(const {value} of result){
          const option=document.createElement('button')
          option.className='option';option.textContent=value
          option.onclick=()=>choose(option);choices.append(option)
        }
        if(!result.length)msg.textContent='笔迹不清，请分开字母重写。没有扣分。'
        else if(result[0].confidence>=.79||result[0].votes>=2)choose(choices.firstElementChild)
        else msg.textContent='这次识别不确定，请选出你写的词或重写，不会自动扣分。'
      }catch{
        if(ticket===generation)msg.textContent='手写模块加载失败，可切换到键盘。'
      }
    }
    function schedule(){
      clearSuggestions();paint()
      if(strokes.length)timer=setTimeout(recognize,560)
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
    control('clear').onclick=()=>{
      if(id!==null)return
      strokes.length=0;wide=false;board.width=1080;board.height=504
      control('room').disabled=false;schedule()
    }
    control('undo').onclick=()=>{if(id===null){strokes.pop();schedule()}}
    control('room').onclick=()=>{
      if(id!==null||wide)return
      wide=true;board.width=1620;board.height=756
      strokes.forEach(s=>s.forEach(pt=>{pt[1]+=162}))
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
    document.body.append(dialog);dialog.showModal();clearSuggestions();paint()
    loadModel().catch(()=>{})
    if(listen)play()
  }
  window.Ink=Object.freeze({read,open})
})()
