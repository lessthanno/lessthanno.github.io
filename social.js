// Only public case links are shared. Drafts and questions stay in the page.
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
  if(!window.HTMLDialogElement)return
  const panel=document.createElement('dialog')
  panel.className='reach'
  panel.setAttribute('aria-labelledby','reach-name')
  panel.innerHTML=`
    <div class="reach-head">
      <img alt="" src="/assets/avatar.jpg" width="46" height="46"/>
      <div><strong id="reach-name">${local('Zihao Xiao','肖子浩','肖子浩')}</strong><span>${email}</span></div>
      <button type="button" class="close" aria-label="${local('Close','关闭','閉じる')}">×</button>
    </div>
    <label for="draft-message"></label>
    <textarea rows="6" id="draft-message" maxlength="650"></textarea>
    <p>${local('Edit your draft, then send it from your mail app.','可直接修改，打开邮件应用后由你发送。','内容を編集し、メールアプリから送信してください。')}</p>
    <div class="reach-actions"><a class="email-draft">${local('Open email draft','打开邮件草稿','メールで開く')} ↗</a><button type="button" aria-live="polite">${local('Copy message','复制消息','文面をコピー')}</button></div>`
  document.body.append(panel)
  const field=panel.querySelector('textarea')
  const subject=panel.querySelector('label')
  const mail=panel.querySelector('.email-draft')
  const drafts=new Map()
  function update(){
    drafts.set(subject.textContent,field.value)
    mail.href='mailto:'+email+'?subject='+encodeURIComponent(subject.textContent)+'&body='+encodeURIComponent(field.value)
  }
  field.addEventListener('input',update)
  panel.querySelector('.close').onclick=()=>panel.close()
  panel.querySelector('.reach-actions button').onclick=event=>copy(event.currentTarget,field.value)
  panel.addEventListener('click',event=>{
    if(event.target!==panel)return
    const r=panel.getBoundingClientRect()
    if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)panel.close()
  })
  for(const button of document.querySelectorAll('.discuss')){
    button.hidden=false
    button.setAttribute('aria-haspopup','dialog')
    button.addEventListener('click',()=>{
      const {topic,url}=button.dataset
      subject.textContent=local('About '+topic,'聊聊「'+topic+'」',topic+' について')
      const greeting=local('Hi Zihao, I saw your work on '+topic+' and would love to talk.','子浩你好，我看了你的「'+topic+'」，想和你聊聊。','肖子浩さん、こんにちは。'+topic+' について、ぜひお話ししたいです。')
      const intro=local('Hi Zihao, I’d like to talk about a role on our team.','子浩你好，我想和你聊聊我们团队的工作机会。','肖子浩さん、こんにちは。私たちのチームでの仕事についてご相談したいです。')
      field.value=drafts.get(subject.textContent)??((url.includes('#')?greeting:intro)+'\n\n'+url)
      update()
      panel.showModal()
    })
  }
})()
