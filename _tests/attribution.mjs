import vm from 'node:vm'
import assert from 'node:assert/strict'
import fs from 'node:fs'
const code=fs.readFileSync(new URL('../portfolio/analytics.js',import.meta.url),'utf8')
const session=new Map()
const sessionStorage={getItem:k=>session.get(k),setItem:(k,v)=>session.set(k,v)}
const events=[]
function visit(referrer,search='',pathname='/',gpc=false) {
 let handlers={}
 let context={fetch:async(url,opts)=>{
  assert.equal(opts.referrerPolicy,'no-referrer')
  assert.equal(opts.credentials,'omit')
  const event=JSON.parse(opts.body)
  assert.deepEqual(Object.keys(event).sort(),['action','channel','entry','lang','ref','source'])
  events.push(event)
 },navigator:{globalPrivacyControl:gpc},location:{hostname:'lessthanno.github.io',search,pathname},performance:{getEntriesByType:()=>[]},URL,URLSearchParams,sessionStorage,events,document:{referrer,documentElement:{lang:'zh-CN'},addEventListener:(k,v)=>handlers[k]=v},window:{}}
 vm.runInNewContext(code,context)
 return handlers
}
visit('https://www.linkedin.com/in/name?secret=abc','?utm_source=linkedin&utm_medium=profile')
let handlers=visit('https://lessthanno.github.io/','','/zh/cv/')
handlers['portfolio-answer']()
handlers['portfolio-answer']()
handlers['portfolio-email-copied']()
handlers['portfolio-email-copied']()
handlers.click({target:{closest:()=>({matches:()=>false,protocol:'mailto:',href:'mailto:name?body=secret'})}})
assert.deepEqual(events.map(a=>a.action),['visit','home','cv','answer','copy_click','email_click'])
assert(events.every(a=>a.source==='linkedin'&&a.entry==='zh_home'))
for(let [host,channel] of [['gemini.google.com','gemini'],['chatgpt.com','chatgpt'],['www.baidu.com','baidu'],['www.google.com.hk','google'],['cn.bing.com','bing'],['www.zhipin.com','boss'],['linkedin.com.example.com','other']]){
 visit('https://'+host+'/secret')
 assert.equal(events.at(-1).source,channel)
}
visit('','?utm_source=resume&utm_medium=pdf')
assert.equal(events.at(-1).source,'resume')
visit('https://www.linkedin.com/','?utm_source=wechat&utm_medium=message')
assert.equal(events.at(-1).source,'wechat')
assert.equal(events.at(-1).ref,'linkedin')
assert.equal(events.at(-1).channel,'message')
const n=events.length
visit('https://github.com/','','/',true)
assert.equal(events.length,n)
assert(!JSON.stringify(events).includes('secret'))
console.log('PASS local-only attribution fixture. No network requests.')
