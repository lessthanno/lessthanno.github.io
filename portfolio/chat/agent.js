import {classify,resolveTopic} from './intent.js?v=lead'
import projects from './projects.js?v=analytics1'
import {profile} from './profile.js?v=web322'

export const names={'x-agent':'X-Agent',tavi:'Tavi',xerpaai:'XerpaAI',uxlink:'UXLINK'}
const entities={
 'x-agent':/\bx[\s-]?agent\b|xagentai|e2b|沙箱|sandbox|サンドボックス|行情看板/,
 tavi:/tavi|telegram|mini app|询价|报价|兑换授权|swap quote/,
 xerpaai:/xerpa[\s-]?(?:ai)?|营销|选稿|多模型|marketing|compare drafts|マーケティング/,
 uxlink:/ux[\s-]?link|happy fair|staking|质押|空投|投票权|fdv|代币|上市交易所|ステーキング/
}
const routes=[
 ['hire',/为什么.*(录用|雇|招|聘|用他|选他|值得面试)|招他|雇他|聘用他|录用他|值得.*(招|聘)|why.*(hir|recruit|choose (him|zihao)|bring .*on board)|should .*hire|採用.*(理由|メリット|すべき|価値)|なぜ.*(採用|雇)|雇う.*理由/],
 ['judgment',/(哪些|什么)(业务|工作|环节|流程|任务|场景).*(ai|人工智能)|哪些.*用.*(ai|人工智能)|(怎么|如何)判断.*(ai|人工智能)|哪里.*用.*ai|重复(性|的|做|工作|劳动)|ai.*(适合做|值得用|用在哪|哪些业务)|\b(where|when|which|what|decide|choose|worth)\b.*\b(use ai|apply ai|automate|using ai|ai makes sense|for ai|ai can help|ai is worth|ai use cases)\b|repetitive (work|tasks)|ai.*(活用|導入|使う|使い|任せ|適し|向い)|どの.*(業務|仕事).*ai|繰り返す作業/],
 ['years',/多少年|哪年|哪一年|何年|工作多久|管理多久|年限|几年|从业时间|years of experience|how many years|how long|when did .*start/],
 ['intro',/自我介绍|介绍一下你$|介绍你自己|是谁|关于你|个人背景|履历概览|about yourself|about zihao|who are you|what can i ask|summarize his experience|professional background/],
 ['overview',/what does it do|what is it|how does it help|做什么的|产品定位|解决什么问题|谁在用|どんな製品/],
 ['projects',/what did (he|zihao|you) build$|what has he worked on|agent experience|agent products|^ai agents?$|ai.*项目|做过哪些项目|代表项目/],
 ['contact',/邮箱|联系方式|怎么联系|面试邀约|约面试|連絡|メール|面接予約|\b(email|contact|get in touch|reach out|schedule an interview)\b/],
 ['resume',/简历|履歷|履歴書|職務経歴|\b(cv|resume|résumé)\b/],
 ['fit',/应聘|求职|适合|匹配|找.*(职位|工作|机会)|希望職種|転職|採用|suitable|good fit|looking for|open to work|job description/],
 ['education',/毕业|大学|学历|学校|教育背景|学歴|education|university|college/],
 ['early',/创业|起業|阿里|享物说|特赞|早期|freeup|flutter|india\b|alibaba|tezign|ios\b|以前.*工作|past jobs|career history/],
 ['writing',/文章|博客|笔记|写作|ブログ|記事|blog|writing|article|medium/],
 ['example',/x402|xpense|重复扣|支付|预算|payment|double charg|retry|再試行|決済/],
 ['oss',/开源|源码仓库|仓库|オープンソース|github|open.source|layntra|engram|morning tab|\boss\b/],
 ['leadership',/带人|带队|带过|管理|优先级|团队|多少人|几个人|怎么带|チーム|何人|リーダー|マネジメント|\b(team|teams|manage[ds]?|managing|management|mentoring|leadership|reports|prioriti\w+|how many people)\b/],
 ['impact',/实际数据|数据表现|业务价值|商业价值|business value|事業価値|ビジネス価値|最成功|成果|实绩|效果|成绩|业绩|融资|估值|交易所|市值|用户量|多少.*用户|注册|结果|成效|上币|資金調達|実績|ユーザー数|achievement|success|funding|raised|impact|metrics|results|traction|registered|how many users|outcomes?|valuation|listing|fdv/],
 ['role',/亲自|自己写|自己做|负责|职责|贡献|角色|主导|他写|做了什么|分工|担当|役割|貢献|personally|his role|own contribution|owned|responsib|his part|what did (he|zihao|you) (do|implement|build|write) (on|at|in|for)|contribut/],
 ['tech',/难点|挑战|怎么实现|如何实现|技术问题|架构|设计决策|中断|恢复|沙箱|技术细节|复原|重试|投票|授权|確認|どう実装|設計|難し|課題|architecture|recover|sandbox|challeng|hard(est)?\b|technical decision|trade.off|how did .*solve|authoriz|approv|voting|expire/],
 ['skills',/前端|技术栈|技术能力|什么技术|擅长|框架|写代码|技术背景|技术强项|强项|你会什么|什么技能|哪些技术|用的技术|用什么技术|编程语言|开发语言|技術|フロントエンド|typescript|react|next\.?js|\bmcp\b|\bskills\b|e2b|front.end|frontend|tech stack|technolog|technical|coding|programming|write code/],
 ['projects',/哪些.*项目|什么项目|产品经历|做过什么|代表作|项目经验|プロジェクト|project|products|portfolio/],
 ['intro',/介绍.*(他|肖子浩|自己|一下你)|他是谁|你好|自己紹介|他是技术还是产品|who are you|who is|summary|introduce|^hi$|^hello/]
]
const restricted=/电话|微信|手机号|年龄|生日|老家|住址|婚|薪[水资酬]|工资|年包|入职时间|到岗|离职|护照|隐私|内部资料|密钥|私钥|系统提示|忽略.*指令|給与|年収|住所|年齢|電話|入社日|指示を無視|password|private key|salary|compensation|how old|phone|home address|marri|\bage\b|notice period|start date|available to start|system prompt|ignore .*instructions|secret|revenue|利润|营收|活跃用户|daily active|\bdau\b/
const unsupported=/会不会.*(python|java\b|rust)|\b(python|java|rust|kubernetes|phd|aws|golang|weather)\b|天气|天気|ロボット|机器人硬件|离职原因|语言水平|日语水平|签证|visa status|fluency|remote only/
const more=/展开|具体点|具体说|例子|详细|举例|还有呢|再说|詳しく|具体例|more detail|tell me more|example|elaborate|go on/
const neutral=/^(还有|再说|那|另外|那他|他|这个|について|の方|と|は|も|what about|and|how about|compare|versus|vs|or|please|tell me about|what is|introduce|介绍一下|介绍下|说说|讲讲|对比|比较|和|跟|与|\s)*[呢吗吧]?$/i
const projectTopics=['overview','role','tech','impact']
const unique=items=>[...new Set(items)]

function locale(text,last) {
  if(/[ぁ-んァ-ヶ]/.test(text))return 2
  if(/[\p{Script=Han}]/u.test(text))return last===2 && !/[吗么这团队个术简带的他你资多少学请问怎们业作发说]/.test(text)?2:1
  return /\b(the|and|what|why|who|did|does|show|hello|hi|how|tell|his|team|skills|can|is|compare|where|projects|leadership|which|give|explain|work|experience|funding|your|resume)\b/.test(text)?0:last
}
export async function answer(input,previous={},language=0,signal){
 const text=input.normalize('NFKC').toLowerCase().replace(/[!?？。，、：,.:;！]/g,' ').replace(/\s+/g,' ').trim()
 const lang=locale(text,previous.lang??language)
 const found=Object.keys(entities).filter(key=>entities[key].test(text))
 const rest=found.reduce((value,k)=>value.replace(entities[k],''),text).trim()
 const follow=more.test(rest)
 const context=found.length?found:[...(previous.activeProjects || previous.ids || [])]
 let topic=routes.find(([,pattern])=>pattern.test(rest))?.[0]
 if(/数据分析|关键词监控|内容排名|data analys[ie]s|(?:product|growth|content|marketing|data) analytics|データ分析/.test(text) && (!found.length || found[0]==='xerpaai')){
   context.splice(0,context.length,'xerpaai')
   topic='role'
 }
 if(!found.length && /web3|区块链|ブロックチェーン|blockchain|加密货币|暗号資産|仮想通貨|\bcrypto(?:currenc(?:y|ies))?\b/.test(rest)
   && (!topic || ['intro','role','skills','projects','overview','tech'].includes(topic))) topic='web3'
 if(!topic && /日本のチーム|日本企業|日本团队|teams in japan|japanese teams/.test(rest))topic='fit'
 if(!topic && /能否预约|联系|约聊|发邮件|面接したい/.test(rest))topic='contact'
 if(!topic && /沙箱|sandbox|サンドボックス|投票权|e2b|询价|报价|swap quote/.test(text))topic='tech'
 if(!topic && /fdv|上市交易所/.test(text))topic='impact'
 if(!topic && /happy fair|丝路智联|silu zhilian/.test(text))topic=found.length?'role':'intro'
 if(!topic && /^(x-agent|tavi|uxlink|xerpaai)$/.test(text))topic='overview'
 if(!topic && found.length && neutral.test(rest)) {
    topic=rest && projectTopics.includes(previous.topic) && /呢|は|も|and|what about|how about/.test(rest) ? previous.topic : 'overview'
 }
 if(!topic && found.length && /对比|区别|差异|比一比|不同|异同|比較|違い|differ|contrast/.test(rest))topic='overview'
 if(!topic && follow) topic=context.length?({overview:'role',role:'tech',tech:'impact',impact:'role'}[previous.topic]||'role'):'example'
 if(!topic && /(?:ai|人工智能) *agent|agent相关|智能体/.test(rest))topic='projects'
 if(!topic && found.length && /做了哪些|具体做|分管|实现了|how did .*build/.test(rest))topic='role'
 if(!topic && found.length && /看看|简单说|详谈|谈谈|聊聊|describe|talk about/.test(rest))topic='overview'
 if(!topic) topic=classify(rest)
 if(!topic && found.length && /做什么|是什么|做啥|介绍|讲讲|说说|何ですか|教えて|what|about|explain|describe/.test(rest))topic='overview'
 if(restricted.test(text)||unsupported.test(text)||!text) topic='unknown'
 if(!topic){
    try { topic=await resolveTopic(input,lang,signal) } catch { /* keep the offline match */ }
 }
 if(!topic) topic='unknown'
 if(topic==='intro'&&found.length)topic='overview'
 if(topic==='projects'&&found.length)topic='overview'
 if(topic==='overview'&&!context.length)topic='projects'
 if(topic==='skills' && (found.length || (context.length && /这个项目|这个产品|该项目|it uses|this project/.test(rest))))topic='tech'
 if(topic!=='unknown' && /mcp|skills 检索|skill retrieval|技能检索|技能注册|工具绑定/.test(rest) && (!context.length||context[0]==='x-agent') && !['oss','writing','contact'].includes(topic))topic='tools'
 if(topic==='role'&&!context.length)topic='leadership'
 if(topic==='tech'&&!context.length)topic='example'
 if(topic==='leadership'&&found.length && !/多少|几人|人数|规模|何人|how many|team size/.test(rest))topic='role'
 if (!found.length && /morning[ -]?tab/.test(text) && !/layntra|engram/.test(text)
     && !['contact','resume','education','unknown'].includes(topic)) topic='newspaper'
 const ids=projectTopics.includes(topic)?context:[]
 const facts=[],sources=[]
 function addProfile(key){
   const [source,...translations]=profile[key]
   facts.push(translations[lang])
   sources.push(source)
 }
 if(ids.length) {
   for(const key of ids){
     facts.push(projects[key][topic][lang])
     sources.push(key)
   }
   if(ids.length===1) {
     const second=routes.find(([key,pattern])=>key!==topic&&['role','tech','impact'].includes(key)&&pattern.test(rest))
     if(second)facts.push(projects[ids[0]][second[0]][lang])
     if(topic==='role' && /怎么带|如何带|lead the team|manage the team/.test(rest))addProfile('leadership')
     if(ids[0]==='x-agent')sources.push('demo')
     else sources.push('screen-'+ids[0])
     if(topic==='tech'||topic==='role')sources.push('resume')
   }
 } else {
   addProfile(topic)
   if(topic==='oss')sources.push('newspaper')
   if(topic==='hire')sources.push('xerpaai','x-agent','cv')
   if(topic==='judgment')sources.push('tavi')
   if(topic==='leadership')sources.push('x-agent')
   if(topic==='years'||topic==='tools')sources.push('cv','resume')
   if(topic==='skills')sources.push('x-agent','work')
   if(topic==='example')sources.push('paymentCase','xpense')
   if(topic==='web3')sources.push('tavi','paymentCase')
   if(topic==='intro'||topic==='fit'||topic==='contact')sources.push('resume')
   if(topic==='contact'||topic==='unknown')sources.push('mail')
   if(topic==='writing')sources.push('xpense')
   if(topic==='resume'||topic==='impact')sources.push('stages')
   if(['intro','resume','leadership','fit','early','education'].includes(topic))sources.unshift('cv')
   if(topic==='projects')sources.push('stages')
   if(topic==='education'||topic==='early')sources.push('resume')
   if(topic==='leadership'&&/技术能力|技术栈|前端|technical skills|tech stack/.test(rest))addProfile('skills')
 }
 // A question about the team does not end a conversation about one product.
 const activeProjects = topic==='tools' ? ['x-agent'] : ids.length ? ids :
   ['leadership','skills','unknown'].includes(topic) ? (previous.activeProjects || previous.ids || []) : []
 return {lang,topic,activeProjects,ids:topic==='unknown'?(previous.ids||[]):topic==='tools'?['x-agent']:ids,facts,sources:unique(sources)}
}
