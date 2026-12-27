// Shared by the classic lobby, 3D expedition and second-grade academy.
(() => {
  const root = new URL('.', document.currentScript.src)
  const grades = {2:'二年级',5:'五年级'}
  const subjects = {zh:'语文',math:'数学',en:'英语'}
  function choices(g,s) {
    if (!Object.hasOwn(grades,g) || !Object.hasOwn(subjects,s)) return []
    const rows = [['world','新版 · 3D 远征',+g===5&&s==='zh'?'上册 · 战斗中背诵与默写':+g===5&&s==='math'?'上册 · 战斗中练母题':'上册 · 闯关与期末复习','world/?g='+g+'a#'+s]]
    if (+g===2) rows.push(['spring','新版 · 3D 远征（下册）',{zh:'8 个单元 · 阅读、听写与古诗',math:'7 个单元 · 图解与变式',en:'译林 2B · 听说与拼写'}[s],'world/?g=2b#'+s])
    if (+g===5 || s!=='en') rows.push(['classic','旧版 · 经典闯关',+g===5?'上册与下册 · 分单元练习':'上册 · 分单元练习','#classic/'+g+'/'+s])
    if (+g===2 && s!=='en') rows.push(['school','3D 奇幻学园','二上 · 精选练习','startrail_grade2_3d.html?subject='+(s==='zh'?'chinese':'math')])
    return rows
  }
  function open(onClassic) {
    if (document.getElementById('trail-entry')) return
    const box=document.createElement('dialog')
    box.id='trail-entry'
    box.setAttribute('aria-labelledby','entry-title')
    document.body.append(box)
    let grade,subject
    function close() { box.close(); box.remove() }
    function back() {
      if(subject) subject=null
      else if(grade) grade=null
      else return close()
      draw()
    }
    function draw(){
      const step=subject?3:grade?2:1
      const title=subject?'选择玩法':grade?'选择科目':'选择年级'
      const path=[grades[grade],subjects[subject]].filter(Boolean).join(' · ')
      const options=subject?choices(grade,subject):Object.entries(grade?subjects:grades)
      box.innerHTML=`<div class="entry-head"><span>✦ 星痕远征</span><button data-route="back">${grade?'‹ 上一步':'返回大厅'}</button></div>
        <div class="steps" aria-hidden="true">${['年级','科目','玩法'].map((t,i)=>`<span class="${i+1<=step?'lit':''}">${i+1}　${t}</span>`).join('')}</div>
        <h2 tabindex="-1" id="entry-title">${path?path+' · ':''}${title}</h2>
        <div class="entry-list">${options.map(([key,label,note])=>`<button data-route="${key}"><span>${label}${note?`<small>${note}</small>`:''}</span><b aria-hidden="true">›</b></button>`).join('')}</div>
        <p>${subject?(options.length===1?'二年级英语目前只开放新版 3D。':'各玩法分别保存进度，切换不会清空记录。'):grade?'选好科目，再选想玩的版本。':'只显示已经开放的年级。'}</p>`
      if(box.open) box.querySelector('h2').focus()
    }
    box.oncancel=e=>{e.preventDefault();back()}
    box.onclick=e=>{
      const key=e.target.closest('[data-route]')?.dataset.route
      if(!key)return
      if(key==='back')return back()
      if(!grade){grade=key;return draw()}
      if(!subject){subject=key;return draw()}
      const row=choices(grade,subject).find(r=>r[0]===key)
      if(!row)return
      close()
      if(key==='classic' && onClassic)return onClassic(+grade,subjects[subject])
      const target=new URL(row[3],root)
      // The 3D router consumes the hash only at startup.
      const samePage=target.pathname===location.pathname && target.search===location.search
      location.href=target.href
      if(samePage && (key==='world'||key==='spring')) location.reload()
    }
    draw()
    box.showModal()
    box.querySelector('h2').focus()
  }
  window.TrailEntry={open,subjects,choices}
})()
