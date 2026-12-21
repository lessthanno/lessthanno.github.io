// Sharing and contact actions stay in the browser.
;(() => {
  const local=(en,zh,ja)=>({'zh-CN':zh,ja}[document.documentElement.lang]||en)
  const english='https://lessthanno.github.io/'
  const host=document.querySelector('link[rel=canonical]')?.href || english
  const email='xiaozihao92@gmail.com'
  const copied=local('Copied','已复制','コピーしました')
  const timers=new WeakMap()
  async function copy(button,text){
    try{
      await navigator.clipboard.writeText(text)
      if(button.matches('.copy-email'))document.dispatchEvent(new Event('portfolio-email-copied'))
      const status=button.querySelector('span')||button
      if(!status.dataset.label)status.dataset.label=status.textContent
      status.textContent=copied
      clearTimeout(timers.get(button))
      timers.set(button,setTimeout(()=>{status.textContent=status.dataset.label},1900))
    }catch{
      window.prompt(local('Copy this text','请复制以下内容','コピーしてください'),text)
    }
  }
  for(const button of document.querySelectorAll('.share')){
    button.hidden=false
    button.setAttribute('aria-live','polite')
    button.addEventListener('click',async()=>{
      const target=new URL(button.dataset.link||host,location.href)
      if(target.origin===location.origin){
        target.searchParams.set('utm_source','share')
        target.searchParams.set('utm_medium','link')
      }
      const url=target.href
      if(navigator.share&&!button.closest('article')){
        try{
          await navigator.share({title:button.dataset.title||document.title,url})
          return
        }catch(error){if(error.name==='AbortError')return}
      }
      await copy(button,url)
    })
  }
  for(const button of document.querySelectorAll('.copy-email'))button.hidden=false
  document.addEventListener('click',event=>{
    const button=event.target.closest('.copy-email')
    if(button)copy(button,email)
  })
  if(!window.HTMLDialogElement)return
  const panel=document.createElement('dialog')
  panel.className='reach'
  panel.setAttribute('aria-labelledby','reach-name')
  panel.innerHTML=`
    <div class="reach-head">
      <img alt="" src="/assets/avatar.jpg" width="46" height="46"/>
      <div><strong id="reach-name">${local('Contact Zihao Xiao','联系肖子浩','肖子浩へのご連絡')}</strong><span>${local('Shanghai · Shenzhen · Hong Kong','上海 · 深圳 · 香港','上海・深圳・香港')}</span></div>
      <button type="button" class="close" aria-label="${local('Close','关闭','閉じる')}">×</button>
    </div>`
  const links=document.querySelector('.direct').cloneNode(true)
  links.querySelector(':scope > a:not(.network)')?.remove()
  const mail=links.querySelector('.address a')
  const copyButton=links.querySelector('.copy-email')
  copyButton.querySelector('span').textContent=copyButton.title
  panel.append(links)
  document.body.append(panel)
  panel.querySelector('.close').onclick=()=>panel.close()
  panel.addEventListener('click',event=>{
    if(event.target!==panel)return
    const r=panel.getBoundingClientRect()
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)panel.close()
  })
  for(const button of document.querySelectorAll('.discuss, header a[href$="#contact"], .available[href="#contact"]')){
    button.hidden=false
    button.setAttribute('aria-haspopup','dialog')
    button.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return
      event.preventDefault()
      const {topic}=button.dataset
      mail.href='mailto:'+email+(topic?'?subject='+encodeURIComponent(local('About '+topic,'聊聊「'+topic+'」',topic+' について')):'')
      panel.showModal()
    })
  }
})()
