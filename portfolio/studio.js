// Draw a reusable print at the current scale. The pointer reveals the original
// painting through a soft lens, without animating thousands of glyphs per frame.
const header = document.querySelector('header')
function pinHeader() { header.classList.toggle('pinned', scrollY > 12) }
pinHeader()
addEventListener('scroll', pinHeader, { passive: true })

const clamp = n => Math.min(1, Math.max(0, n))
const glyphs = '   ...::--=+*xoo%##88&@@'

function printPlate(plate) {
  const image = plate.querySelector('img')
  const canvas = plate.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const mode = document.querySelector('.render-mode')
  const sheet = document.createElement('canvas')
  const ink = sheet.getContext('2d')
  const pixels = document.createElement('canvas')
  const sample = pixels.getContext('2d', {willReadFrequently:true})
  let w, h, prev, frame, point
  function draw() {
    ctx.clearRect(0,0,w,h)
    ctx.drawImage(sheet,0,0,w,h)
    if (!point) return
    const [x,y] = point
    const r = Math.min(113, w * .19)
    const mask = ctx.createRadialGradient(x,y,r*.28,x,y,r)
    mask.addColorStop(0,'black')
    mask.addColorStop(1,'transparent')
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = mask
    ctx.fillRect(0,0,w,h)
    ctx.globalCompositeOperation = 'source-over'
    image.style.maskImage = 'radial-gradient(circle '+r+'px at '+x+'px '+y+'px,black 30%,transparent 100%)'
  }
  function rasterize() {
    const dpr = Math.min(Math.max(devicePixelRatio,1.5),2)
    w = canvas.clientWidth
    h = canvas.clientHeight
    if (w<8 || h<12 || !image.naturalWidth || prev === w+':'+h+':'+dpr) return
    prev = w+':'+h+':'+dpr
    const cols = Math.round(w / (w<520 ? 3.8 : 5))
    const rows = Math.round(cols*h/w/1.62)
    const cw = w/cols, ch = h/rows
    pixels.width = cols
    pixels.height = rows
    sample.imageSmoothingQuality = 'high'
    sample.drawImage(image,0,0,cols,rows)
    const rgba = sample.getImageData(0,0,cols,rows).data
    canvas.width = sheet.width = Math.round(w*dpr)
    canvas.height = sheet.height = Math.round(h*dpr)
    ink.scale(dpr,dpr)
    ctx.scale(dpr,dpr)
    ink.font = 'bold '+(cw*1.56)+'px "SFMono-Regular",Menlo,monospace'
    ink.textBaseline = 'middle'
    ink.textAlign = 'center'
    for(let row=0;row<rows;row++) {
      for(let col=0;col<cols;col++) {
        const k = 4 * (row*cols+col)
        const [red,green,blue,alpha] = rgba.subarray(k,k+4)
        if (alpha < 12) continue
        const luma = (red*.27+green*.64+blue*.09)/255
        const x = col*cw, y = row*ch
        const strength = clamp((1-luma)/1.07)
        const tone = alpha/255
        if (tone<.015) continue
        ink.fillStyle='#090b0b'
        ink.fillRect(x,y,cw+.23,ch+.23)
        ink.fillStyle='rgba('+[red*1.3+12,green*1.36+14,blue*1.38+10,tone].join(',')+')'
        ink.fillText(glyphs[Math.floor(Math.pow(1-strength,.66)*(glyphs.length-1))],x+cw/2,y+ch*.54)
      }
    }
    draw()
    plate.classList.add('painted')
  }
  function clearLens() {
    point = null
    image.style.opacity = ''
    image.style.filter = ''
    image.style.maskImage = ''
    cancelAnimationFrame(frame)
    if(w) draw()
  }
  function focusLens(e) {
    if(!w || !prev) return
    const box = canvas.getBoundingClientRect()
    point = [e.clientX-box.left,e.clientY-box.top]
    image.style.opacity = '1'
    image.style.filter = 'none'
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(draw)
  }
  if (mode) {
    const label = mode.querySelector('span')
    const ascii = label.textContent
    mode.hidden = false
    mode.addEventListener('click', () => {
      const active = plate.classList.toggle('ascii')
      label.textContent = active ? mode.dataset.art : ascii
      if (active) rasterize()
      else clearLens()
    })
  }
  canvas.addEventListener('pointermove', focusLens)
  canvas.addEventListener('pointerdown', focusLens)
  canvas.addEventListener('pointerup', e=>{if(e.pointerType==='touch')clearLens()})
  canvas.addEventListener('pointerleave', clearLens)
  canvas.addEventListener('pointercancel', clearLens)
  image.addEventListener('load',rasterize)
  new ResizeObserver(rasterize).observe(canvas)
  rasterize()
}
const hero = document.querySelector('.sculpture')
if (hero) printPlate(hero)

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
const viewer = document.querySelector('dialog')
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
    if (buttons.length) {
      buttons.forEach((button,i) => button.addEventListener('click', () => select(i)))
      select(0)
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
