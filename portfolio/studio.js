const header = document.querySelector('header')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const limit = (v, lo=0, hi=1) => Math.min(hi,Math.max(lo,v))

function pinHeader() {
  header.classList.toggle('pinned', scrollY > 40)
}
pinHeader()
addEventListener('scroll',pinHeader,{passive:true})

const menu = header.querySelector('.menu-toggle')
function setMenu(open) {
  header.classList.toggle('expanded', open)
  menu.setAttribute('aria-expanded', String(open))
}
menu.hidden = false
menu.addEventListener('click', () => {
  setMenu(!header.classList.contains('expanded'))
  if (header.classList.contains('expanded')) header.querySelector('.menu a').focus()
})
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && header.classList.contains('expanded')) {
    setMenu(false)
    menu.focus()
  }
})
header.addEventListener('focusout', e => {
  if (e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false)
})
matchMedia('(max-width: 740px)').addEventListener('change', () => setMenu(false))

// Keep ordinary image links available when JavaScript or dialog support is absent.
const viewer = document.querySelector('dialog[aria-labelledby=caption]')
if (viewer?.showModal) {
  const frame = viewer.querySelector('.viewer')
  const caption = viewer.querySelector('#caption')
  const zoom = viewer.querySelector('.zoom')
  const close = viewer.querySelector('.close')
  let current, group
  function magnify(active) {
    frame.classList.toggle('large', active)
    zoom.setAttribute('aria-pressed', String(active))
    frame.scrollTop = 0
    frame.scrollLeft = 0
  }
  function show(index) {
    current = (index + group.length) % group.length
    const shot = group[current]
    const product = shot.closest('.gallery')?.dataset.name
    caption.textContent = [product, shot.dataset.caption].filter(Boolean).join(' · ')
    const image = shot.querySelector('img').cloneNode()
    image.loading = 'eager'
    frame.replaceChildren(image)
    viewer.querySelector('.pages').hidden = group.length < 2
    magnify(false)
  }
  document.querySelectorAll('.gallery, .repos').forEach(container => {
    const shots = [...container.querySelectorAll('.shot')]
    const buttons = [...container.querySelectorAll('.switches button')]
    function select(index) {
      shots.forEach((shot, i) => { shot.hidden = i !== index })
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
    }
    const opener=document.querySelector('[data-view="'+container.id.replace('screen-','')+'"]')
    opener?.addEventListener('click', e=>{
      e.preventDefault()
      group=shots
      show(shots.findIndex(shot=>!shot.hidden))
      viewer.showModal()
      close.focus()
    })
    if (buttons.length) {
      buttons.forEach((button,i) => button.addEventListener('click', () => select(i)))
      select(Math.max(0,buttons.findIndex(button=>button.getAttribute("aria-pressed")==="true")))
    }
    shots.forEach((shot, index) => shot.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      group = shots
      show(index)
      viewer.showModal()
      close.focus()
    }))
  })
  frame.addEventListener('click', () => magnify(!frame.classList.contains('large')))
  zoom.addEventListener('click', () => magnify(!frame.classList.contains('large')))
  close.addEventListener('click', () => viewer.close())
  viewer.addEventListener('click', e => { if(e.target === viewer) viewer.close() })
  viewer.querySelector('.prev').addEventListener('click', () => show(current-1))
  viewer.querySelector('.next').addEventListener('click', () => show(current+1))
  viewer.addEventListener('keydown', e => {
    if (frame.classList.contains('large')) return
    if (e.key === 'ArrowLeft') show(current-1)
    if (e.key === 'ArrowRight') show(current+1)
  })
}

// Keep the screen recording distinct from the screenshot viewer.
const cinema = document.querySelector('.cinema')
if (cinema?.showModal) {
  const film=cinema.querySelector('video')
  const loop=document.querySelector('.movie video')
  let onscreen=false
  const sync=()=>{
    if(onscreen && !cinema.open && !document.hidden && !reduced.matches)
      loop.play().catch(()=>{})
    else loop.pause()
  }
  new IntersectionObserver(([entry])=>{
    onscreen=entry.isIntersecting
    sync()
  }).observe(loop)
  reduced.addEventListener('change',sync)
  document.addEventListener('visibilitychange',sync)
  cinema.addEventListener('close',()=>{film.pause();sync()})
  cinema.addEventListener('click',e=>{
    if(e.target===cinema || e.target.closest('.close')) cinema.close()
  })
  for (const play of document.querySelectorAll('[data-play]')) {
    play.addEventListener('click',e=>{
      if(e.metaKey || e.ctrlKey) return
      e.preventDefault()
      cinema.showModal()
      sync()
      film.currentTime=0
      film.play().catch(()=>{})
    })
  }
}

// Store offsets separately from the layout, so a narrow viewport always has a usable grid.
const desk=document.querySelector('.desktop')
if(desk) {
  const wide=matchMedia('(min-width:901px)')
  const panes=desk.querySelectorAll('.pane')
  const reset=desk.querySelector('.reset')
  let level=1
  function restore() {
    for(const pane of panes) {
      pane.style.removeProperty('--dx')
      pane.style.removeProperty('--dy')
      pane.style.zIndex=''
    }
    level=1
    reset.hidden=true
  }
  desk.classList.add('ready')
  reset.addEventListener('click',restore)
  new ResizeObserver(restore).observe(desk)
  for(const pane of panes) {
    const handle=pane.querySelector('.handle')
    const raise=()=>{if(wide.matches) pane.style.zIndex=++level}
    pane.addEventListener('focusin',raise)
    pane.addEventListener('pointerdown',raise,true)
    let start=null
    handle.addEventListener('pointerdown',e=>{
      if(!wide.matches || e.button!==0 || e.target.closest('a,button')) return
      const rect=pane.getBoundingClientRect()
      start={x:e.clientX-rect.left,y:e.clientY-rect.top}
      handle.setPointerCapture(e.pointerId)
      pane.classList.add('moving')
    })
    handle.addEventListener('pointermove',e=>{
      if(!start) return
      const box=desk.getBoundingClientRect()
      const x=limit(e.clientX-start.x-box.left,0,box.width-pane.offsetWidth)
      const y=limit(e.clientY-start.y-box.top,45,box.height-pane.offsetHeight)
      pane.style.setProperty('--dx',x-pane.offsetLeft+'px')
      pane.style.setProperty('--dy',y-pane.offsetTop+'px')
      reset.hidden=false
    })
    handle.addEventListener('lostpointercapture',()=>{start=null;pane.classList.remove('moving')})
  }
}

// Retain the reader's place when switching between translated pages.
if(desk) {
  document.querySelectorAll('.lang a').forEach(a=>a.addEventListener('click',()=>{
    const point=innerHeight*.35
    const el=[...document.querySelectorAll('main section[id],#earlier,#contact')].find(el=>{
      const box=el.getBoundingClientRect()
      return box.top<=point && box.bottom>point
    })
    const selected=document.getElementById(location.hash.slice(1))
    const focused=selected && selected.getBoundingClientRect()
    a.hash=focused && focused.bottom>80 && focused.top<innerHeight ? selected.id : el?.id==='top'?'':el?.id||''
  }))
}

// Keep content readable on first paint, on deep links and when scripts are unavailable.
if (!reduced.matches && window.IntersectionObserver && Element.prototype.animate) {
  const appear = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue
      appear.unobserve(target)
      if (reduced.matches || target.matches(':focus-within')) continue
      target.animate([{opacity:.5, transform:'translateY(12px)'},{opacity:1, transform:'none'}],
        {duration:350, easing:'cubic-bezier(.22,.65,.33,1)'})
    }
  })
  for (const el of document.querySelectorAll('[data-compose],[data-rise]')) {
    if (el.getBoundingClientRect().top > innerHeight) appear.observe(el)
  }
}
