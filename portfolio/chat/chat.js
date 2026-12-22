import {answer,names} from './agent.js?v=web322'

const language = {en:0,'zh-CN':1,ja:2}[document.documentElement.lang] ?? 0
const local = (...options)=>options[language]
const entry = document.querySelector('.ask-entry')
const floating = entry.cloneNode(true)
floating.classList.add('ask-float')
const modal = document.createElement('dialog')
modal.id='ask'
modal.className='interview'
modal.setAttribute('aria-labelledby','assistant-name')
const close=local('Close','关闭','閉じる')
const reset=local('Clear chat','清空对话','会話を消去')
const send=local('Send question','发送问题','送信')
const label=local('Ask about his work…','输入你想问的问题…','仕事について質問する…')
const title=local('Ask about <i>Zihao.</i>','想了解<i>肖子浩</i>？','<i>肖子浩</i>について')
const lead=local('As an AI Agent Tech Lead, Zihao turns repetitive work into products a team can use every day.',
 '肖子浩是 AI Agent 技术负责人。他把团队每天重复的手工操作变成可复用的产品。',
 'AIエージェント開発テックリードとして、日々の手作業をチームで使えるプロダクトに変えます。')
const assistant=['Zihao’s AI assistant','肖子浩的 AI 助手','肖子浩のAI']
// Only authored UI strings are templated. Questions and answers use textContent.
modal.innerHTML=`
 <div class="chat-bar">
   <img src="/assets/avatar.jpg" alt="" width="40" height="40">
   <strong id="assistant-name">${local(...assistant)}</strong>
   <button class="chat-reset" hidden>${reset}</button>
   <button class="chat-close" aria-label="${close}"><svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="m4 4 12 12M4 16 16 4"/></svg></button>
 </div>
 <div class="conversation">
   <div class="welcome"><h2>${title}</h2><p>${lead}</p></div>
   <div class="exchanges" role="log" aria-live="polite" aria-relevant="additions"></div>
   <div class="prompts"></div>
 </div>
 <form class="composer">
   <div class="chat-input">
    <textarea rows="1" maxlength="600" placeholder="${label}" aria-label="${label}"></textarea>
    <button type="submit" aria-label="${send}" disabled><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 20V4M5 11l7-7 7 7"/></svg></button>
   </div>
   <p>${local('Public sources only · Chat stays on this page','仅依据公开资料 · 对话只保留在当前页面','公開情報のみ使用 · 会話はこのページ内のみ')}</p>
 </form>`
document.querySelector('nav .brand').after(floating)
document.body.append(modal)
const select = selector=>modal.querySelector(selector)
const log=select('.exchanges'),prompts=select('.prompts'),input=select('textarea')
const clear=select('.chat-reset'),submit=select('button[type=submit]'),welcome=select('.welcome')
const questions={
  value:['What business value does he bring?', '他能带来什么商业价值？', 'どんな事業価値を生み出しましたか？'],
  hire:['Why hire him?', '为什么要招他？', 'なぜ彼を採用すべきですか？'],
  judgment:['Where should we use AI?', '哪些业务适合用 AI？', 'どの業務にAIを使いますか？'],
  xagent:['What did he build on X-Agent?', '他在 X-Agent 负责什么？','X-Agentで何を担当しましたか？'],
  xerpa:['What was his role on XerpaAI?', '他在 XerpaAI 负责什么？','XerpaAIで何を担当しましたか？'],
  recovery:['How does X-Agent recover an app?', 'X-Agent 如何恢复源码？','X-Agentの復元機能はどう実装しましたか？'],
  leadership:['How does he lead his team?', '他怎么带团队？','チームをどう率いていますか？'],
  skills:['What’s his tech stack?', '他擅长哪些技术？','得意な技術は何ですか？'],
  overview:['What does it do?', '产品是做什么的？','何ができる製品ですか？'],
  role:['What was his role?', '他具体负责什么？','本人の役割は？'],
  tech:['What was the challenge?', '技术难点是什么？','技術的な課題は？'],
  impact:['What was the impact?', '带来了什么成果？','どんな成果がありましたか？'],
  projects:['Which projects?', '做过哪些项目？','代表作は？'],
  contact:['Get in touch','怎么联系他？','連絡先は？']
}
const onCV = document.body.classList.contains('cv-page')
const home = ['/','/zh/','/ja/'][language]
const links={
 cv:['cv/','Full CV','网页版简历','職務経歴書'],
 results:['#results','Profile & results','个人贡献与项目成果','経歴と実績'],
 projects:['#projects','Product demos','产品演示','製品デモ'],
 stages:['#stages','Project decisions','产品决策','設計判断'],
 approach:['#approach','Leading a team','如何带团队','チーム運営'],
 contact:['#contact','Contact Zihao','联系肖子浩','連絡先'],
 earlier:['#earlier','Career & education','早期经历与教育','職歴と学歴'],
 newspaper:["work/morning-tab/#tests", "Morning Tab tests", "Morning Tab 测试", "Morning Tab のテスト"],
 work:['#work','Open source','开源作品','OSS'],
 blog:['blog/','Engineering notes','技术笔记','技術ノート'],
 paymentCase:['work/xpense/','Xpense · Payment retries','Xpense · 支付重试','Xpense · 決済の再試行'],
 xpense:['blog/#xpense','Xpense notes','Xpense 笔记','Xpense の記事'],
 resume:['resume.pdf','Résumé PDF','简历 PDF','職務経歴書 PDF'],
 demo:['/portfolio/demo.mp4','Watch demo','播放演示','デモを見る'],
 mail:['mailto:xiaozihao92@gmail.com','Email','发送邮件','メール']
}
for(const [id,name] of Object.entries(names)){
 links[id]=['#'+id,name,name,name]
 links['screen-'+id]=['#screen-'+id,'See interface','查看界面','画面を見る']
}
function element(tag,cls,text){
 const node=document.createElement(tag)
 node.className=cls
 node.textContent=text
 return node
}
let state,job
const defaultLabel = floating.lastChild.textContent
const resumeLabel = local('Continue chat','继续问','続けて質問')
function setLabel(hasChat) {
 floating.lastChild.textContent = hasChat ? resumeLabel : defaultLabel
}
function suggest(){
 const lang=state?.lang??language
 let next=['value','hire','judgment','leadership']
 if(state?.activeProjects?.length)next=['role','tech','impact','overview'].filter(key=>key!==state.topic).slice(0,3)
 else if(state?.topic==='hire')next=['judgment','xagent','skills']
 else if(state?.topic==='judgment')next=['xerpa','projects','leadership']
 else if(state?.topic==='impact')next=['xerpa','recovery','contact']
 else if(state?.topic==='leadership')next=['xagent','skills','contact']
 else if(state?.topic==='unknown')next=['contact','projects','skills']
 else if(state)next=['projects','leadership','skills','contact'].filter(key=>key!==state.topic).slice(0,3)
 const options=state?.topic==='projects'?Object.values(names).map(n=>[n,n,n]):next.map(k=>questions[k])
 prompts.lang=['en','zh-CN','ja'][lang]
 prompts.replaceChildren(...options.map(words=>{
   const product=state?.activeProjects?.length===1 ? names[state.activeProjects[0]] : ''
   const button=element('button','prompt',words[lang])
   if(product)button.setAttribute('aria-label',product+' · '+words[lang])
   button.addEventListener('click',()=>ask(words[lang]))
   return button
 }))
 if(state?.activeProjects?.length===1){
   const active=state.activeProjects[0]
   const context=element('div','chat-project','')
   context.append(element('strong','',names[active]))
   const change=element('button','change-project',['Switch project','换项目','製品を変更'][lang]+' ↗')
   change.type='button'
   change.onclick=()=>{
     const alternatives=Object.entries(names).filter(([key])=>key!==active)
     prompts.replaceChildren(...alternatives.map(([,name])=>{
       const choice=element('button','prompt',name)
       choice.onclick=()=>ask(['What about '+name+'?', '那 '+name+' 呢？', name+'は？'][lang])
       return choice
     }))
     const back=element('button','prompt',['Back','返回','戻る'][lang])
     back.onclick=()=>{suggest();prompts.querySelector('button').focus()}
     prompts.append(back)
     prompts.querySelector('button').focus()
   }
   context.append(change)
   prompts.prepend(context)
 }

}
function response(result){
 const block=element('div','response','')
 block.lang=['en','zh-CN','ja'][result.lang]
 block.append(element('span','speaker',assistant[result.lang]))
 for(const fact of result.facts)block.append(element('p','',fact))
 const sources=element('div','evidence','')
 for (const id of result.sources){
   const [href,...labels]=links[id]
   const link=element('a','',labels[result.lang]+' ↗')
   link.href=href.startsWith('#')&&!onCV || href.startsWith('/') || href.startsWith('mailto:') ? href : home+href
   if(!onCV && (href.startsWith('#')||id==='demo')){
     link.addEventListener('click',e=>{
       if(e.metaKey||e.ctrlKey||e.shiftKey)return
       e.preventDefault()
       const preview = id==='demo' ? document.querySelector('.hero-copy [data-play]') :
         id.startsWith('screen-') ? document.querySelector('[data-view="'+id.slice(7)+'"]') : null
       if(preview){
         // Native dialogs stack. The answer and its scroll position stay in place.
         preview.click()
         return
       }
       modal.close()
       if(id==='earlier')document.querySelector('#earlier').open=true
       location.hash=href
       document.querySelector(href).scrollIntoView({block:'start'})
     })
   }else{
     if(!href.startsWith('#') && !href.startsWith('mailto:'))link.target='_blank'
     link.rel='noopener noreferrer'
   }
   sources.append(link)
 }
 block.append(sources)
 return block
}
function resize(){
 input.style.height='auto'
 input.style.height=Math.min(input.scrollHeight,108)+'px'
 submit.disabled=Boolean(job)||!input.value.trim()
}
async function ask(value){
 const question=value.trim()
 if(!question||job)return
 const task=job=new AbortController()
 const query=element('div','question',question)
 const pending=element('div','chat-pending',local('Checking the portfolio…','正在查阅作品集…','資料を確認中…'))
 log.append(query,pending)
 welcome.hidden=true
 setLabel(true)
 clear.hidden=false
 prompts.replaceChildren()
 input.value=''
 resize()
 if(modal.open)query.scrollIntoView({block:'start'})
 const timeout=setTimeout(()=>task.abort(),4500)
 try{
   const result=await answer(question,state,language,task.signal)
   if(job!==task)return
   pending.replaceWith(response(result))
   document.dispatchEvent(new Event('portfolio-answer'))
   state=result
   suggest()
 }catch{
   if(job!==task)return
   pending.textContent=local('Please try again or contact Zihao directly.','请重试或直接联系肖子浩。','再試行するか本人にご連絡ください。')
   input.value=question
 }finally{
   clearTimeout(timeout)
   if(job===task){
     job=null
     resize()
     if(modal.open)query.scrollIntoView({block:'start'})
     if(modal.open && matchMedia('(pointer:fine)').matches)input.focus({preventScroll:true})
   }
 }
}
select('form').addEventListener('submit',e=>{e.preventDefault();ask(input.value)})
input.addEventListener('input',resize)
input.addEventListener('keydown',e=>{
 if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&e.keyCode!==229){e.preventDefault();ask(input.value)}
})
clear.onclick=()=>{
 job?.abort()
 job=null;state=undefined
 log.replaceChildren()
 input.value=''
 setLabel(false)
 clear.hidden=true
 welcome.hidden=false
 suggest()
 resize()
 if(matchMedia('(pointer:fine)').matches)input.focus()
 else select('.chat-close').focus()
}
select('.chat-close').onclick=()=>modal.close()
modal.addEventListener('click',e=>{
 if(e.target!==modal)return
 const r=modal.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()
})
function openChat(){
 if(!modal.open){
   // Avoid covering the suggested questions with a touch keyboard.
   input.autofocus=matchMedia('(pointer:fine)').matches
   modal.showModal()
 }
 resize()
}
modal.addEventListener('close',()=>{
 if(!modal.open && location.hash==='#ask')history.replaceState(null,'',location.pathname+location.search)
})
for(const link of [entry,floating]){
 link.setAttribute('aria-haspopup','dialog')
 link.addEventListener('click',e=>{
  if(e.metaKey||e.ctrlKey||e.shiftKey)return
  e.preventDefault()
  openChat()
 })
}
suggest()
entry.hidden=false
new IntersectionObserver(([item])=>{floating.hidden=item.boundingClientRect.bottom>0}).observe(entry)
addEventListener('hashchange',()=>{
 if(location.hash==='#ask')openChat()
 else if(modal.open)modal.close()
})
if(location.hash==='#ask')openChat()

for(const link of document.querySelectorAll('[data-question]')){
 link.hidden=false
 link.setAttribute('aria-haspopup','dialog')
 link.addEventListener('click',event=>{
  event.preventDefault()
  openChat()
  const last=log.lastElementChild
  if(last?.classList.contains('response') && last.previousElementSibling?.textContent===link.dataset.question){
    last.previousElementSibling.scrollIntoView({block:'start'})
    return
  }
  ask(link.dataset.question)
 })
}
