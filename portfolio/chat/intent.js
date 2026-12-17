// A small trilingual nearest-neighbour intent classifier. Learn IDF from example
// questions, downweight shared terms and abstain when evidence is weak.
const examples = {
 intro:'hello|hey|hi|who is zihao|tell me about yourself|introduce him|quick summary of his background|你好|介绍一下自己|介绍肖子浩|他是谁|个人简介|你好你是谁|こんにちは|自己紹介|どんな人ですか|経歴の概要',
 projects:'what has he built|what products did you ship|which projects did he work on|portfolio|project experience|what are his biggest projects|做过什么项目|他的代表作|做过哪些产品|有哪些项目|项目经验|你开发了什么|代表项目|还有哪些项目|開発した製品|どんなプロジェクト|実績一覧|代表作',
 leadership:'leadership|team management|how many people does he manage|has he led a team|how big is his team|team size|how does he lead his team|how does he prioritize work|does he still code|lead engineers|带团队的经历|怎么带队|带了多少人|管理团队|带过几个人|团队多大|手下有多少人|团队规模|如何管理团队|管理经验|怎样分配工作|怎么排优先级|还写代码吗|チームの規模|何人のチームを率いていますか|チームマネジメント|リーダー経験|優先順位',
 skills:'technical skills|which tools does he use|tech stack|what technologies|programming languages|frontend skills|how strong is his frontend|technical background|技术能力|技术栈|擅长什么|用的什么框架|技术特长|前端水平|主要用什么技术|熟悉哪些技术|技术实力|技術スタック|得意な技術|技術力|プログラミング言語|フロントエンド',
 tech:'how does it work|what was the hardest technical problem|how was it implemented|design decisions|what challenges did he solve|architecture tradeoffs|technical details|biggest challenge|技术难点|什么挑战|技术方案|具体怎么实现|怎么解决的|架构设计|难在哪里|技术细节|为什么这样做|实现原理|技術的な課題|どのように実装|設計の工夫|難しかった点',
 overview:'what does it do|who is it for|how is it used|what problem does it solve|explain this product|具体是做什么的|产品介绍|是什么东西|服务哪些用户|解决什么问题|面向谁|什么产品|何ができる|どんな製品|誰向け|どんなサービス',
 role:'what was his role|what did he personally build|what did he contribute|what were his responsibilities|which parts did he own|personal contribution|individual work|具体负责什么|他做了什么|个人贡献|他自己写了哪些|本人负责哪一块|参与程度|职责是什么|他的角色|担当範囲|本人の役割|何を担当しましたか|貢献',
 impact:'business impact|what were the outcomes|business results|how many users|what value did it deliver|what changed for customers|how much funding|商业价值|业务成果|取得了什么成绩|落地效果|产生什么影响|数据表现|融资多少|用户规模|どんな成果|資金調達|ユーザー数|事業への効果',
 early:'previous jobs|prior experience|before ai|mobile development|what did he do before|earlier career|work history|entrepreneurship|以前做过什么|创业经历|之前在哪工作|工作经历|早期经历|移动端经验|職歴|以前の仕事|起業経験',
 education:'where did he study|academic background|education|university|which school|学历|教育背景|毕业院校|哪个大学|毕业于哪里|学歴|出身大学',
 hire:'why should we hire him|why hire zihao|what makes him worth hiring|为什么要招他|为什么值得面试|招他有什么优势|なぜ彼を採用すべきですか|採用する理由',
 judgment:'which tasks are suitable for ai|how does he decide where to use ai|what can we automate|哪些业务适合用AI|怎么判断该不该用人工智能|怎么把重复工作做成产品|AIをどの業務に使うか|どこにAIを導入するか',
 fit:'what is he looking for|open to work|job search|what role would suit him|good fit for our team|is he available for work|想找什么工作|求职意向|想做什么岗位|适合什么职位|在找工作吗|希望職種|転職希望',
 writing:'articles|blog|writing|medium|technical posts|写过哪些文章|博客|技术文章|技术笔记|技术写作|ブログ|技術記事',
 oss:'open source|github|public code|repositories|开源项目|源代码仓库|オープンソース|公開リポジトリ',
 resume:'cv|resume|résumé|download his resume|简历|履历|履歴書|職務経歴書',
 contact:'contact|reach him|how can I get in touch|email address|schedule interview|联系方式|联系他|约面试|邮箱|怎么约他聊聊|連絡先|問い合わせ|面接を依頼',
 example:'give me a concrete example|tell me more|what else|go deeper|show me an example|举个例子|能展开讲讲吗|还有呢|详细说说|再具体一点|もっと詳しく|具体例'
}
function features(input) {
  const terms = new Set()
  for (const token of input.match(/[a-z0-9é]+|[\p{Script=Han}ぁ-んァ-ヶー]+/gu) || []) {
    if (/^(what|which|how|does|that|is|he|him|his|her|you|they|of|a|i|the|and|to|at|in|it|did|do|can|for|me|about|zihao|xiao|on|has|was|please|s|tell|your|could|any|with)$/.test(token)) continue
    if (/^[a-z0-9é]/.test(token)) {
      terms.add('='+token)
      for(let i=0;i<=token.length-4;i++) terms.add(token.slice(i,i+4))
    } else {
      for(const n of [2,3]) for(let i=0;i<=token.length-n;i++) terms.add(token.slice(i,i+n))
    }
  }
  return [...terms]
}
const data=[], weights=new Map()
for(const [intent,phrases] of Object.entries(examples)) {
  for(const text of phrases.split('|')){
    const terms=features(text)
    data.push({intent,terms})
    for(const term of terms) weights.set(term,(weights.get(term)||0)+1)
  }
}
for (const [term,count] of weights)
  weights.set(term, Math.log((1+data.length)/(1+count))*(term.startsWith('=')?3:1))
const norm=terms=>Math.sqrt(terms.reduce((sum,t)=>sum+(weights.get(t)||4),0))||1
for (const sample of data) sample.size=norm(sample.terms)

export function classify(text) {
  const terms=features(text), size=norm(terms), query=new Set(terms)
  const scores=new Map()
  for(const row of data) {
    const shared=row.terms.filter(t=>query.has(t))
    if(!shared.some(t=>t.startsWith('=') || /[\u3000-\u9fff]/.test(t)) && shared.length<3) continue
    const cosine=shared.reduce((v,t)=>v+weights.get(t),0)/(size*row.size)
    scores.set(row.intent,Math.max(scores.get(row.intent)||0,cosine))
  }
  const [[topic,score]=[],[,next=0]=[]]=[...scores].sort((a,b)=>b[1]-a[1])
  return score>=.32 && score-next>.025 ? topic : null
}

// When the user already has a browser language model, let it resolve unfamiliar
// English/Japanese phrasings. Only a public topic ID can leave this boundary.
export async function resolveTopic(question,language,signal){
  const model=globalThis.LanguageModel
  if(!model || language===1) return null
  const options={expectedInputs:[{type:'text',languages:language===2?['en','ja']:['en']}],
    expectedOutputs:[{type:'text',languages:['en']}]}
  if(await model.availability(options)!=='available'||signal.aborted) return null
  const topics=Object.keys(examples)
  let session
  try {
    session=await model.create({...options,signal,initialPrompts:[{role:'system',
      content:'Classify a recruiter question. Return exactly one topic ID or unknown for unrelated or private requests. IDs and example questions: '+topics.map(t=>t+' = '+examples[t].split('|').slice(0,2).join(', ')).join('. ')}]})
    const answer=await session.prompt(question,{signal,responseConstraint:new RegExp('^('+topics.join('|')+'|unknown)$')})
    return topics.includes(answer.trim()) ? answer.trim() : null
  } finally {session?.destroy()}
}
