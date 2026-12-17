// Draw a reusable print at the current scale. The pointer reveals the original
// painting through a soft lens, without animating thousands of glyphs per frame.
const header = document.querySelector('header')
function pinHeader() { header.classList.toggle('pinned', scrollY > 12) }
pinHeader()
addEventListener('scroll', pinHeader, { passive: true })

// Keep the title above the introduction even when translations wrap.
const introBox = document.querySelector('.blurb')
if (introBox) {
  new ResizeObserver(() => {
    const bottom = parseFloat(getComputedStyle(introBox).bottom)
    introBox.parentElement.style.setProperty('--intro-height', (introBox.offsetHeight+bottom+14)+'px')
  }).observe(introBox)
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const clamp = n => Math.min(1, Math.max(0, n))
const glyphs = '   ...::--=+*xoo%##88&@@'

function printPlate(plate) {
  const image = plate.querySelector('img')
  const canvas = plate.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const flight = plate.classList.contains('flight')
  const hero = plate.classList.contains('wanderer')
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
    const cols = Math.round(w / (hero ? (w>480?6:4.65) : 5))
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
        const x = col*cw, y = row*ch, u = (col+.5)/cols, v = (row+.5)/rows
        const strength = flight
          ? clamp((1-luma)*1.6+.25)
          : clamp(((hero ? .826 : .91)-luma)/(hero ? .77 : 1.07))
        const fade = hero
          ? clamp((v-.30)*30) * clamp((1-v)*6.9) *
            clamp((v-.288-Math.abs(u-.5)*.31)*16) * clamp(Math.min(u,1-u)*6.3)
          : 1
        const tone = fade * (flight ? Math.sqrt(alpha/255) : alpha/255)
        if (tone<.015 || strength<.055) continue
        const wash = clamp((strength-(hero ? .39 : .47))*3.8) * tone
        if(wash>0) {
          ink.fillStyle='rgba('+[red*.45+149,green*.45+142,blue*.45+135,wash*.99].join(',')+')'
          ink.fillRect(x,y,cw+.23,ch+.23)
        }
        ink.fillStyle='rgba('+[red*.33+12,green*.33+10,blue*.33+10,tone*(.48+strength*.36)].join(',')+')'
        ink.fillText(glyphs[Math.floor(strength*(glyphs.length-1))],x+cw/2,y+ch*.54)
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
    if(hero && point[1]<h*.29) return clearLens()
    image.style.opacity = '1'
    image.style.filter = 'none'
    cancelAnimationFrame(frame)
    frame=requestAnimationFrame(draw)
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
document.querySelectorAll('.etch').forEach(printPlate)
if(!reduced.matches) {
  const observer = new IntersectionObserver(changes=>{
    for(const {target,isIntersecting} of changes) {
      if(!isIntersecting) continue
      observer.unobserve(target)
      target.dataset.cursor = '↖ Zihao'
      target.classList.add('enter')
      target.addEventListener('animationend', e=>{
        if(e.animationName === 'develop') target.classList.remove('enter')
      })
    }
  },{threshold:.14})
  document.querySelectorAll('.edit').forEach(el=>observer.observe(el))
}
