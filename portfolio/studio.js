const translate = (en,zh,ja) => ({'zh-CN':zh,ja}[document.documentElement.lang] || en)
const header = document.querySelector('header')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const limit = (v, lo=0, hi=1) => Math.min(hi,Math.max(lo,v))

function pinHeader() {
  header.classList.toggle('pinned', scrollY > 40)
}
pinHeader()
addEventListener('scroll',pinHeader,{passive:true})

// Bake a single print at the size of the page. Move only a masked patch of color.
function printPlate(plate) {
  const image = plate.querySelector('img')
  const canvas = plate.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const primary = plate.classList.contains('sculpture')
  const symbols = '  ..::;~-=+!*#%8@'
  const data = document.createElement('canvas')
  const mini = data.getContext('2d', {willReadFrequently:true})
  let frame, visible=false, held=false, last=-5000, width, height
  let x=.38, y=.43, targetX=x, targetY=y, radius=1
  const canMove=()=>visible && !document.hidden && plate.classList.contains('ascii')
  function render(now) {
    frame = 0
    if(!canMove()) return
    const idle = !held && now-last>2600
    if(idle && !reduced.matches) {
      targetX = .45 + .18*Math.sin(now/2500)
      targetY = .44 + .12*Math.cos(now/1870)
    }
    const speed = reduced.matches ? 1 : idle ? .04 : .22
    x += (targetX-x)*speed
    y += (targetY-y)*speed
    radius += ((held?2.4:1)-radius)*(reduced.matches?1:.14)
    const r = Math.round(radius*Math.min(width*.27,Math.max(64,width*.19)))
    image.style.maskImage='radial-gradient(circle '+r+'px at '+Math.round(x*width)+'px '+Math.round(y*height)+'px, black 34%,transparent 100%)'
    if(!reduced.matches) frame=requestAnimationFrame(render)
  }
  function reset() {
    cancelAnimationFrame(frame)
    frame=0
    if(canMove()) render(performance.now())
  }
  function rasterize() {
    if(!image.naturalWidth) return
    width=plate.clientWidth
    height=plate.clientHeight
    if(!width || !height) return
    const dpr=limit(devicePixelRatio,1.5,2)
    const cols=Math.max(76,Math.round(width/(primary?5.6:5)))
    const rows=Math.round(height*cols/width/1.63)
    data.width=cols
    data.height=rows
    mini.imageSmoothingQuality='high'
    mini.drawImage(image,0,0,cols,rows)
    const rgb=mini.getImageData(0,0,cols,rows).data
    canvas.width=Math.round(width*dpr)
    canvas.height=Math.round(height*dpr)
    ctx.scale(dpr,dpr)
    const w=width/cols, h=height/rows
    ctx.font='bold '+w*1.64+'px Menlo,monospace'
    ctx.textAlign='center'
    ctx.textBaseline='middle'
    for(let idx=0;idx<rgb.length;idx+=4) {
      const alpha=rgb[idx+3]/255
      if(alpha<.1) continue
      const luma=(rgb[idx]*.26+rgb[idx+1]*.62+rgb[idx+2]*.12)/255
      const amount=limit((1-luma)*(primary?1:1.5))
      const left=(idx/4%cols)*w, top=Math.floor(idx/4/cols)*h
      ctx.globalAlpha=alpha
      ctx.fillStyle=primary?'#eae6da':'#e6dfce'
      ctx.fillRect(left,top,w+.45,h+.45)
      ctx.globalAlpha=alpha*(.07+.46*amount)
      ctx.fillStyle='#191319'
      ctx.fillRect(left,top,w+.16,h+.16)
      ctx.globalAlpha=alpha*(.46+.54*amount)
      ctx.fillText(symbols[Math.round(amount*(symbols.length-1))],left+w/2,top+h*.53)
    }
    plate.classList.add('painted')
    reset()
  }
  function aim(e) {
    const r=plate.getBoundingClientRect()
    targetX=(e.clientX-r.left)/r.width
    targetY=(e.clientY-r.top)/r.height
    last=performance.now()
    if(!frame) reset()
  }
  plate.addEventListener('pointermove',aim)
  plate.addEventListener('pointerdown',e=>{
    if (e.button!==0) return
    held=true
    plate.setPointerCapture(e.pointerId)
    aim(e)
  })
  plate.addEventListener('lostpointercapture',()=>{held=false; reset()})
  plate.classList.add('ascii')
  image.addEventListener('load',rasterize)
  new ResizeObserver(rasterize).observe(plate)
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;reset()},{rootMargin:'80px'}).observe(plate)
  document.addEventListener('visibilitychange',reset)
  reduced.addEventListener('change',reset)
}
document.querySelectorAll('.sculpture,.print').forEach(printPlate)


const languagePicker = header.querySelector('.lang')
document.addEventListener('click', event => {
  if (!languagePicker.contains(event.target)) languagePicker.open = false
})
languagePicker.addEventListener('keydown', event => {
  if (event.key === 'Escape' && languagePicker.open) {
    languagePicker.open = false
    languagePicker.querySelector('summary').focus()
  }
})
languagePicker.addEventListener('focusout', event => {
  if (event.relatedTarget && !languagePicker.contains(event.relatedTarget)) languagePicker.open = false
})
window.addEventListener('pageshow', () => { languagePicker.open = false })

// Show the current chapter as the reader scrolls, without changing browser history.
const sections = [...document.querySelectorAll('main section[id],#contact')]
const navLinks = [...header.querySelectorAll('.menu a[href*="#"]')]
let readingFrame
function trackReading(){
  if(readingFrame) return
  readingFrame=requestAnimationFrame(()=>{
    readingFrame=0
    const end=document.documentElement.scrollHeight-innerHeight
    const ratio=end>0 ? limit(scrollY/end) : 0
    let current=''
    for (const el of sections) {
      if(el.getBoundingClientRect().top <= innerHeight*.32) current=el.id
    }
    if(current.startsWith('story-')) current='results'
    if(ratio>.99 && document.getElementById('contact')) current='contact'
    header.style.setProperty('--read',String(ratio))
    for(const link of navLinks){
      if(link.pathname===location.pathname && link.hash==='#'+current){
        if(!link.hasAttribute('aria-current')) link.setAttribute('aria-current','location')
      }else if(link.getAttribute('aria-current')==='location') link.removeAttribute('aria-current')
    }
  })
}
new ResizeObserver(trackReading).observe(document.body)
addEventListener('scroll',trackReading,{passive:true})
addEventListener('resize',trackReading)
trackReading()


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
  const pages = viewer.querySelector('.pages')
  const thumbnails = document.createElement('div')
  thumbnails.className = 'thumbs'
  pages.insertBefore(thumbnails, pages.querySelector('.next'))
  caption.setAttribute('aria-live','polite')
  const zoomLabel = zoom.textContent
  const fitLabel = translate('Fit','还原','全体表示')
  function buildThumbs(){
    thumbnails.replaceChildren(...group.map((shot, index) => {
      const button = document.createElement('button')
      button.type = 'button'
      const preview = shot.querySelector('img').cloneNode()
      preview.alt = ''
      button.setAttribute('aria-label',shot.dataset.caption || shot.getAttribute('aria-label') || String(index+1))
      button.append(preview)
      button.addEventListener('click', () => show(index))
      return button
    }))
  }
  function magnify(active, point) {
    const image = frame.querySelector('img')
    const rect = frame.getBoundingClientRect()
    const scale = Math.min(rect.width / (image.naturalWidth || 1), rect.height / (image.naturalHeight || 1))
    const x = point && image.naturalWidth ? .5 + (point.clientX - rect.left - rect.width/2)/(scale*image.naturalWidth) : .5
    const y = point && image.naturalHeight ? .5 + (point.clientY - rect.top - rect.height/2)/(scale*image.naturalHeight) : .5
    zoom.textContent = active ? fitLabel : zoomLabel
    frame.classList.toggle('large', active)
    zoom.setAttribute('aria-pressed', String(active))
    frame.scrollLeft = active ? limit(x)*frame.scrollWidth - frame.clientWidth/2 : 0
    frame.scrollTop = active ? limit(y)*frame.scrollHeight - frame.clientHeight/2 : 0
  }
  function show(index) {
    current = (index + group.length) % group.length
    const shot = group[current]
    const product = shot.closest('.gallery')?.dataset.name
    caption.textContent = [product, shot.dataset.caption].filter(Boolean).join(' · ')
    const image = shot.querySelector('img').cloneNode()
    image.loading = 'eager'
    frame.replaceChildren(image)
    pages.hidden = group.length < 2
    if (!viewer.open) buildThumbs()
    Array.from(thumbnails.children).forEach((button,i)=>button.setAttribute('aria-pressed', String(i === current)))
    if (viewer.open && !reduced.matches) image.animate([{opacity:.45},{opacity:1}],{duration:165})
    magnify(false)
  }
  document.querySelectorAll('.gallery, .repos').forEach(container => {
    const shots = [...container.querySelectorAll('.shot')]
    const buttons = [...container.querySelectorAll('.switches button')]
    function select(index) {
      shots.forEach((shot, i) => { shot.hidden = i !== index })
      buttons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)))
    }
    const project = container.id.replace('screen-','')
    const openers = document.querySelectorAll('[data-view="'+project+'"],[data-open-screen="'+project+'"]')
    for(const opener of openers) {
      opener.hidden=false
      opener.setAttribute('aria-haspopup','dialog')
      opener.addEventListener('click', e=>{
        if(e.ctrlKey || e.metaKey || e.shiftKey) return
        e.preventDefault()
        group=shots
        show(shots.findIndex(shot=>!shot.hidden))
        viewer.showModal()
        close.focus()
      })
    }
    if (buttons.length) {
      buttons.forEach((button,i) => button.addEventListener('click', () => select(i)))
      select(Math.max(0, buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true')))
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
  // Keep native scrolling available while a zoomed picture is being explored.
  let start, ignoreTapUntil = 0
  frame.addEventListener('touchstart', e=>{
    start=e.touches.length===1 && !frame.classList.contains('large') ? e.touches[0] : null
    ignoreTapUntil=0
  },{passive:true})
  frame.addEventListener('touchend', e=>{
    if(!start || e.touches.length) return
    const dx=e.changedTouches[0].clientX-start.clientX
    const dy=e.changedTouches[0].clientY-start.clientY
    start=null
    if(group.length>1 && Math.abs(dx)>45 && Math.abs(dx)>1.4*Math.abs(dy)){
      ignoreTapUntil=performance.now()+350
      show(current+(dx<0?1:-1))
    }
  },{passive:true})
  frame.addEventListener('touchcancel',()=>{start=null})
  frame.addEventListener('click', event=>{
    if(performance.now()>=ignoreTapUntil) magnify(!frame.classList.contains('large'),event)
  })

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
  // A small screen shows a single product. The desktop keeps its movable windows.
  const galleries=[...desk.querySelectorAll('.gallery')]
  const picker=document.createElement('div')
  picker.className='project-picker'
  picker.setAttribute('role','group')
  picker.setAttribute('aria-label',translate('Choose a product','选择产品','製品を選択'))
  const switches=galleries.map(gallery=>{
    const button=document.createElement('button')
    button.type='button'
    button.textContent=gallery.dataset.name
    button.setAttribute('aria-controls',gallery.id)
    button.dataset.screen=gallery.id
    button.addEventListener('click',()=>chooseGallery(gallery))
    picker.append(button)
    return button
  })
  desk.querySelector('.film').after(picker)
  let activeGallery
  function chooseGallery(gallery){
    activeGallery=gallery
    galleries.forEach((pane,index)=>{
      pane.hidden=!wide.matches && pane!==activeGallery
      switches[index].setAttribute('aria-pressed',String(!wide.matches && pane===activeGallery))
    })
    picker.hidden=wide.matches
    if(!wide.matches && !reduced.matches) gallery.animate([{transform:'translateY(5px)',opacity:.6},{transform:'translateY(0)',opacity:1}],{duration:210})
  }
  const targetGallery=()=>galleries.find(item=>'#'+item.id===location.hash)
  chooseGallery(targetGallery()||galleries[0])
  wide.addEventListener('change',()=>chooseGallery(activeGallery))
  window.addEventListener('hashchange',()=>{
    const target=targetGallery()
    if(!target)return
    chooseGallery(target)
    if(!wide.matches)picker.scrollIntoView({block:'start'})
  })
  if(!wide.matches && targetGallery())window.addEventListener('load',()=>picker.scrollIntoView({block:'start'}),{once:true})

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

// Only carry anchors that exist across translations. Keep the page path from the link.
for (const link of languagePicker.querySelectorAll('a')) {
  link.addEventListener('click', () => {
    const selected = document.getElementById(location.hash.slice(1))
    const rect = selected?.getBoundingClientRect()
    const point = innerHeight * .35
    const current = [...document.querySelectorAll('main section[id], main .job[id], main article[id], #earlier, #contact')].reverse().find(node => {
      const box = node.getBoundingClientRect()
      return box.top <= point && box.bottom > point
    })
    const gallery = desk?.querySelector('.project-picker button[aria-pressed=true]')
    const pickerTop = gallery?.getBoundingClientRect().top
    const visibleProject = current?.id === 'projects' && pickerTop < innerHeight * .6 && gallery.dataset.screen
    const anchor = rect && rect.height && rect.bottom > 80 && rect.top < innerHeight ? selected : current
    const focusedCase = current?.classList.contains('job') && selected?.id !== 'stages' && current.id
    link.hash = scrollY < 40 || anchor?.id === 'top' ? '' : visibleProject || focusedCase || anchor?.id || ''
    languagePicker.open = false
  })
}

// Draw over real, selectable text. Never hide content in the unloaded page.
function setupCompositor(){
  if (!window.IntersectionObserver || !Element.prototype.animate || reduced.matches) return
  const surface = document.createElement('div')
  surface.className='composition'
  surface.setAttribute('aria-hidden','true')
  document.body.append(surface)
  const active=new Map()
  const ease=t=>1-(1-limit(t))**3
  const compact=matchMedia('(max-width:740px)')
  const layers=[['PRODUCT','#9b3224'],['DESIGN','#315773'],['BUILDER','#24231f']].map(([label,color])=>{
    const cursor=document.createElement('span')
    cursor.className='collaborator'
    cursor.style.background=color
    cursor.textContent=label
    cursor.style.opacity='0'
    surface.append(cursor)
    return {cursor,x:0,y:0}
  })
  let tracing,frame
  function finish(node){
    const item=active.get(node)
    if(!item)return
    item.animations.forEach(animation=>animation.cancel())
    active.delete(node)
    if(tracing?.node===node){
      tracing.guide.remove()
      tracing=null
      layers.forEach(({cursor})=>cursor.style.opacity='0')
    }
  }
  function draw(now){
    frame=0
    if(!tracing)return
    const {node,guide,start,duration,rows}=tracing
    const time=now-start
    const rect=node.getBoundingClientRect()
    const end=duration+390
    if(time>end || rect.bottom<0 || rect.top>innerHeight || document.hidden){
      finish(node)
      return
    }
    const w=rect.width+12, h=rect.height+10
    const left=rect.left-6, top=rect.top-5
    const open=ease(time/325)
    const fade=limit((end-time)/250)
    guide.style.cssText='transform:translate3d('+left+'px,'+top+'px,0);width:'+w*open+'px;height:'+h*open+'px;opacity:'+fade
    const line=limit((time-165)/duration)*rows
    const row=Math.min(rows-1,Math.floor(line))
    const points=[[left+w*open,top-39],[left+w*(1-ease((time-55)/360)),top-39],[left+w*(line-row),top+h*(row+.4)/rows]]
    if(time>duration+130)points[2][1]=top+h-39
    layers.forEach((layer,i)=>{
      if(compact.matches && i===1)return
      const {cursor}=layer
      const pos=points[i]
      const toX=limit(pos[0]+9,16,innerWidth-76)
      const toY=limit(pos[1]+12,78,innerHeight-26)
      if(!layer.x || now-layer.last>450){
        layer.x=toX+(i===1?-72:45)
        layer.y=toY+52
      }
      const follow=limit((now-(layer.last||now-16))/(i===2?40:70))
      layer.last=now
      layer.x+=(toX-layer.x)*follow
      layer.y+=(toY-layer.y)*follow
      cursor.style.transform='translate3d('+layer.x+'px,'+layer.y+'px,0)'
      cursor.style.opacity=limit((time-i*63)/120)*fade*(i===2?limit((duration+200-time)/135):1)
    })
    frame=requestAnimationFrame(draw)
  }
  function compose(node,delay){
    const rect=node.getBoundingClientRect()
    if(!rect.width||rect.top<76||node.matches(':focus-within')||node.closest(':target,.filters'))return
    const animations=[]
    const rise=(el,distance,ms,wait)=>animations.push(el.animate([
      {opacity:.22,translate:'0 '+distance+'px'}, {opacity:1,translate:'0 0'}
    ],{duration:ms,delay:wait,fill:'backwards',easing:'cubic-bezier(.18,.76,.24,1)'}))
    const feature=node.matches('h2,h3,.lead')
    if(feature&&!tracing){
      const lineHeight=parseFloat(getComputedStyle(node).lineHeight)||rect.height
      const rows=limit(Math.round(rect.height/lineHeight),1,5)
      const duration=limit(node.innerText.length*13,380,780)
      const guide=document.createElement('div')
      guide.className='guide'
      guide.append(...Array.from({length:4},()=>document.createElement('b')))
      surface.append(guide)
      tracing={node,guide,start:performance.now(),duration,rows}
      const clips=[]
      for(let i=0;i<rows;i++){
        for(const edge of [0,100]){
          const y=i/rows*100, bottom=(i+1)/rows*100
          clips.push({clipPath:'polygon(-4% -12%,104% -12%,104% '+y+'%,'+edge+'% '+y+'%,'+edge+'% '+bottom+'%,-4% '+bottom+'%)',offset:(i+edge/100)/rows})
        }
      }
      animations.push(node.animate(clips,{delay:165,duration,easing:'linear',fill:'backwards'}))
      frame=requestAnimationFrame(draw)
    }else{
      rise(node,feature?15:10,feature?435:340,delay)
    }
    const item={animations}
    active.set(node,item)
    if(tracing?.node!==node) animations[0].onfinish=()=>finish(node)
  }
  const watch=new IntersectionObserver(entries=>{
    let count=0
    for(const entry of entries){
      const node=entry.target
      if(!entry.isIntersecting)continue
      watch.unobserve(node)
      if(reduced.matches||document.hidden||document.querySelector('dialog[open]')) continue
      compose(node,[0,75,128,165][Math.min(count++,3)])
    }
  },{rootMargin:'0px 0px -5% 0px'})
  const selectors=[
    '.bio .lead','.statement','.numbers>div','.feature h2','.feature .print','.feature .story p',
    '.section-title','.desktop','.spread .print','.spread h3','.heading h2','.repos article',
    '.job .case h3','.job .credit time','.entries article h2','.entries article .meta','.invitation h2','#earlier dl','.signal h2',
    '.cv-row .copy h3','.cv-row .rail h2','.cv-row .copy dl','.journal .additional h2','.touch'
  ]
  for(const node of document.querySelectorAll(selectors.join(','))){
    if(!node.closest('[hidden]')&&node.getBoundingClientRect().top<innerHeight*.55)continue
    watch.observe(node)
  }
  function interrupt(event){
    for(const node of active.keys())if(node.contains(event.target))finish(node)
  }
  document.addEventListener('pointerdown',interrupt,true)
  document.addEventListener('focusin',interrupt,true)
  function stop(){
    for(const node of active.keys())finish(node)
    cancelAnimationFrame(frame)
  }
  document.addEventListener('visibilitychange',stop)
  window.addEventListener('beforeprint',stop)
  window.addEventListener('hashchange',stop)
  reduced.addEventListener('change',()=>{if(reduced.matches){watch.disconnect();stop()}})
}
setupCompositor()

// The artwork and name travel at different speeds. Native scrolling stays in control.
function setupArtwork(){
  const cover=document.querySelector('.cover')
  const projects=document.querySelectorAll('.job')
  const fine=matchMedia('(hover:hover) and (pointer:fine)')
  let raf=0
  function paint(){
    raf=0
    const distance=limit(scrollY,0,innerHeight)
    cover.style.setProperty('--drift', reduced.matches?'0px':distance*.145+'px')
  }
  function scroll(){if (!raf) raf=requestAnimationFrame(paint)}
  if(cover){
    paint()
    window.addEventListener('scroll',scroll,{passive:true})
    reduced.addEventListener('change',paint)
  }
  for(const project of projects){
    const preview=project.querySelector('.case-preview')
    if(!preview)continue
    project.addEventListener('pointermove',event=>{
      if(reduced.matches||!fine.matches||event.pointerType==='touch')return
      const r=project.getBoundingClientRect()
      const dx=(event.clientX-r.left)/r.width-.5
      const dy=(event.clientY-r.top)/r.height-.5
      preview.style.setProperty('--angle',dx*5+'deg')
      preview.style.setProperty('--offset',dy*24+'px')
    })
    project.addEventListener('pointerleave',()=>{preview.style.removeProperty('--angle');preview.style.removeProperty('--offset')})
  }
}
setupArtwork()

for (const link of document.querySelectorAll('[data-preview]')) {
  const shot = document.querySelector('#screen-' + link.dataset.preview + ' .shot[href="' + link.getAttribute('href') + '"]')
  if (shot && viewer?.showModal) link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    shot.click()
  })
}

// Keep both perspectives readable in print or without JavaScript.
const perspectives = document.querySelector('.perspectives')
if (perspectives) {
  const buttons = [...perspectives.querySelectorAll('button')]
  const compact = matchMedia('(max-width: 740px)')
  let active = buttons[0]
  function renderSpread() {
    perspectives.hidden = !compact.matches
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button === active))
      document.getElementById(button.getAttribute('aria-controls')).hidden = compact.matches && button !== active
    }
  }
  for (const button of buttons) button.addEventListener('click', () => {
    active = button
    renderSpread()
  })
  compact.addEventListener('change', renderSpread)
  renderSpread()
}
