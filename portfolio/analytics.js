// Anonymous tab-level counts. Never send URLs, queries, message text or visitor IDs.
;(() => {
  if (location.hostname !== 'lessthanno.github.io' || navigator.globalPrivacyControl ||
      navigator.doNotTrack === '1' || window.doNotTrack === '1') return
  const endpoint = 'https://kwkfubsunccuoqthvwcl.supabase.co/rest/v1/site_events'
  const publishableKey = 'sb_publishable_O_mwL2xaAD7DuSEz6Cy_SQ_9JMoJmx-'
  const sources = 'linkedin github boss liepin maimai bonjour wechat weibo medium zhihu juejin xiaohongshu douyin telegram discord x google bing baidu sogou so duckduckgo yahoo yandex ecosia brave chatgpt perplexity gemini claude copilot grok deepseek doubao yuanbao kimi exa qwen genspark resume share email referral lagou job51 zhaopin jobsdb indeed wellfound v2ex notion other unknown'.split(' ')
  const hosts = {
    'linkedin.com':'linkedin','lnkd.in':'linkedin','github.com':'github','zhipin.com':'boss',
    'liepin.com':'liepin','maimai.cn':'maimai','weixin.qq.com':'wechat','wechat.com':'wechat',
    'weibo.com':'weibo','medium.com':'medium','zhihu.com':'zhihu','juejin.cn':'juejin',
    'xiaohongshu.com':'xiaohongshu','douyin.com':'douyin','t.me':'telegram','telegram.org':'telegram',
    'discord.com':'discord','t.co':'x','twitter.com':'x','x.com':'x','google.com':'google',
    'google.com.hk':'google','google.co.jp':'google','google.cn':'google','bing.com':'bing',
    'baidu.com':'baidu','sogou.com':'sogou','so.com':'so','duckduckgo.com':'duckduckgo',
    'yahoo.com':'yahoo','yahoo.co.jp':'yahoo','yandex.ru':'yandex','ecosia.org':'ecosia',
    'search.brave.com':'brave','chatgpt.com':'chatgpt','chat.openai.com':'chatgpt',
    'perplexity.ai':'perplexity','gemini.google.com':'gemini','claude.ai':'claude',
    'copilot.microsoft.com':'copilot','grok.com':'grok','deepseek.com':'deepseek',
    'doubao.com':'doubao','yuanbao.tencent.com':'yuanbao','kimi.com':'kimi','kimi.moonshot.cn':'kimi',
    'exa.ai':'exa','qwen.ai':'qwen','genspark.ai':'genspark','lagou.com':'lagou',
    '51job.com':'job51','zhaopin.com':'zhaopin','jobsdb.com':'jobsdb','indeed.com':'indeed',
    'wellfound.com':'wellfound','v2ex.com':'v2ex','notion.so':'notion'
  }
  const host = (()=>{try{return new URL(document.referrer).hostname}catch{return ''}})()
  const external = host && host !== location.hostname
  const domain = external && Object.keys(hosts).filter(d=>host===d || host.endsWith('.'+d))
    .sort((a,b)=>b.length-a.length)[0]
  const ref = external ? (hosts[domain] || 'other') : 'unknown'
  const query = new URLSearchParams(location.search)
  const raw = (query.get('utm_source') || '').toLowerCase()
  const source = sources.includes(raw) ? raw : Object.hasOwn(hosts,raw) ? hosts[raw] : ref
  const medium = query.get('utm_medium')
  const channel = ['profile','post','pdf','message','qr','link','article','application'].includes(medium)
    ? medium : raw ? 'tagged' : external ? 'referrer' : 'unknown'
  const lang = document.documentElement.lang.split('-')[0]
  const page = location.pathname.match(/\/(cv|blog)\//)?.[1] || 'home'
  const key = 'portfolio:channel:1'
  let state
  try { state = JSON.parse(sessionStorage.getItem(key)) } catch {}
  const fresh = () => ({source,ref,channel,entry:lang+'_'+page,seen:[],last:Date.now()})
  const expired = () => !state || !Array.isArray(state.seen) || !Number.isFinite(state.last) || Date.now()-state.last > 1800000
  const reload = performance.getEntriesByType('navigation')[0]?.type==='reload'
  if (expired() || ((raw || external) && !reload)) state=fresh()
  function count(action) {
    if (expired()) { state=fresh(); count('visit'); count(page) }
    state.last=Date.now()
    const sent=state.seen.includes(action)
    if (!sent) state.seen.push(action)
    try { sessionStorage.setItem(key,JSON.stringify(state)) } catch {}
    if (sent) return
    const {source,ref,channel,entry} = state
    const event = {source,ref,channel,entry,action,lang}
    // Insert-only. The database rolls up validated fields in the same transaction.
    fetch(endpoint,{
      method:'POST',credentials:'omit',referrerPolicy:'no-referrer',keepalive:true,
      headers:{apikey:publishableKey,'Content-Type':'application/json'},
      body:JSON.stringify(event)
    }).catch(()=>{})
  }
  count('visit')
  count(page)
  document.addEventListener('portfolio-answer',()=>count('answer'))
  document.addEventListener('portfolio-email-copied',()=>count('copy_click'))
  function click(e) {
    const el=e.target.closest('a,button')
    if(!el) return
    if(el.matches('.share')) return count('share_click')
    if(el.matches('.discuss, a[aria-haspopup=dialog][href$="#contact"]')) return count('discuss')
    if(el.protocol==='mailto:') return count('email_click')
    if(el.hostname==='www.linkedin.com') return count('linkedin_click')
    if(el.hostname==='github.com') {
      const repo=el.pathname.split('/')[2]
      if(['Layntra','engram-agent','codex-morning-tab','xpense'].includes(repo)) count('code_'+repo)
      return count('github_click')
    }
    if(el.hostname===location.hostname && /\/resume\.pdf$/.test(el.pathname)) return count('pdf_click')
    if(el.matches('.update') || el.closest('article') && el.hostname && el.hostname!==location.hostname) count('article_click')
  }
  document.addEventListener('click',click,true)
  document.addEventListener('auxclick',e=>{if(e.button===1)click(e)},true)
  if (!window.IntersectionObserver) return
  const timers = new Map()
  const observer = new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      clearTimeout(timers.get(target))
      if(isIntersecting) timers.set(target,setTimeout(()=>{
        if(!document.hidden) {count('project_'+target.id);observer.unobserve(target)}
      },1500))
    }
  },{rootMargin:'-15% 0px -15% 0px'})
  for(const id of ['xerpaai','tavi','x-agent','uxlink']){
    const node=document.getElementById(id)
    if(node) observer.observe(node)
  }
})()
