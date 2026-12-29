// 一个入口，选择上册和科目后直接进入 3D 地图。
(() => {
  const root = new URL('.', document.currentScript.src)
  const grades = {2:'二年级上册',5:'五年级上册'}
  const subjects = {zh:'语文',math:'数学',en:'英语'}
  function open(){
    if(document.getElementById('trail-entry'))return
    const home=document.body.dataset?.entry==='home'
    const box=document.createElement('dialog')
    box.id='trail-entry'
    box.setAttribute('aria-labelledby','entry-title')
    document.body.append(box)
    let grade
    function back(){
      if(grade){grade=null;draw()}
      else if(!home){box.close();box.remove()}
    }
    function draw(){
      const rows=Object.entries(grade?subjects:grades)
      box.innerHTML=`<div class="entry-head"><span>✦ 星痕远征 · 3D</span>${grade||!home?'<button data-route="back">‹ 返回</button>':''}</div>
        <div class="steps"><span class="lit">01　年级</span><span class="${grade?'lit':''}">02　科目</span></div>
        <h2 id="entry-title" tabindex="-1">${grade?grades[grade]+' · 选择科目':'上册复习 · 选择年级'}</h2>
        <div class="entry-list">${rows.map(([key,name])=>`<button data-route="${key}"><span>${name}</span><b>›</b></button>`).join('')}</div>
        <p>各年级单独保存进度。进入地图后，可随时切换科目或邀请对战。</p>`
      if(box.open)box.querySelector('h2').focus()
    }
    box.oncancel=e=>{e.preventDefault();back()}
    box.onclick=e=>{
      const key=e.target.closest('[data-route]')?.dataset.route
      if(key==='back')return back()
      if(!grade){if(Object.hasOwn(grades,key)){grade=key;draw()}return}
      if(!Object.hasOwn(subjects,key))return
      const target=new URL('world/?g='+grade+'a&v=campaign1#'+key,root)
      const reload=location.pathname===target.pathname&&location.search===target.search
      location.href=target.href
      if(reload)location.reload()
    }
    draw();box.showModal();box.querySelector('h2').focus()
  }
  window.TrailEntry={open,subjects}
})()
