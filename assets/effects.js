(() => {
  const canvas=document.getElementById('sparks')
  const ctx=canvas.getContext('2d'),motes=[], blasts=[]
  let width,height,last=0
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  function fit(){
    width=innerWidth;height=innerHeight
    const scale=Math.min(1.6,devicePixelRatio)
    canvas.width=width*scale;canvas.height=height*scale
    ctx.setTransform(scale,0,0,scale,0,0)
    motes.length=0
    for(let i=0;i<Math.min(width/9,108);i++)
      motes.push({x:Math.random()*width,y:Math.random()*height,r:.4+Math.random()*1.45,phase:Math.random()*6.28})
  }
  fit();addEventListener('resize',fit)
  const colors=['#fff2b2','#78eaff','#ffbe73']
  const glow=colors.map(color=>{
    const c=document.createElement('canvas');c.width=c.height=40
    const b=c.getContext('2d'),g=b.createRadialGradient(20,20,0,20,20,20)
    g.addColorStop(0,'white');g.addColorStop(.13,color);g.addColorStop(.32,color+'77');g.addColorStop(1,color+'00')
    b.fillStyle=g;b.fillRect(0,0,40,40);return c
  })
  function draw(t){
    requestAnimationFrame(draw)
    if(t-last<(blasts.length?14:31)) return
    const dt=Math.min(55,t-last);last=t
    ctx.clearRect(0,0,width,height)
    if(reduced.matches||document.hidden) return
    motes.forEach(({x,y,r,phase},i)=>{
      ctx.globalAlpha=.42+.39*Math.sin(t*.0015+phase)
      const s=r*6
      ctx.drawImage(glow[i%3],x+10*Math.sin(phase+t*.00047),((y-t*.012*r)%height+height)%height,s,s)
    })
    ctx.globalCompositeOperation='lighter'
    for(let i=blasts.length-1;i>=0;i--){
      let b=blasts[i]; b.life-=dt
      if(b.life<=0){blasts.splice(i,1);continue}
      ctx.globalAlpha=Math.min(1,b.life/340)
      ctx.strokeStyle=b.color;ctx.lineWidth=b.w
      ctx.beginPath();ctx.moveTo(b.x,b.y);ctx.lineTo(b.x+b.dx*22,b.y+b.dy*22);ctx.stroke()
      b.x+=b.dx*dt;b.y+=b.dy*dt;b.dy+=dt*.0006
      b.dx*=.94;b.dy*=.94
    }
    ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over'
  }
  requestAnimationFrame(draw)
  window.burst=(el,mode)=>{
    if(!el)return
    const rect=el.getBoundingClientRect()
    for(let i=0;i<(mode==='crit'?72:38);i++) {
      const a=Math.random()*Math.PI*2,v=.08+Math.random()*.65
      blasts.push({x:rect.x+rect.width/2,y:rect.y+rect.height/2,dx:Math.cos(a)*v,dy:Math.sin(a)*v,
        life:260+Math.random()*460,color:i%4===0?'white':mode==='hurt'?'#ff5541':mode==='crit'?'#ffbb33':'#45cfff',w:Math.random()*3})
    }
  }
})()
