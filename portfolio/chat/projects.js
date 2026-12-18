export default {
  "x-agent": {
    "overview": [
      "X-Agent turns a plain-language request into a working app. The agent writes and runs the code. Users can try the app, make changes and publish it from the editor.",
      "X-Agent 让用户用自然语言搭建应用。用户描述需求，Agent 生成并运行代码。用户可以在编辑器里试用、修改，确认后再发布。",
      "X-Agentでは、作りたいアプリを言葉で伝えると、AIエージェントがコードを生成して実行します。利用者はエディタで動作を確かめ、修正してから公開できます。"
    ],
    "tech": [
      "An X-Agent app can outlast the temporary E2B sandbox that runs it. Zihao designed a way to restore the source code from a saved version so users can keep editing after the sandbox shuts down. The workflow uses checkpoints and version checks, with a recovery action in the UI after a failed run.",
      "X-Agent 用来运行应用的 E2B 沙箱可能在用户下次打开应用前就被回收。肖子浩设计了源码恢复方案，让用户能从已保存的版本接着改。他把检查点和版本校验接入流程，执行失败时，界面会反馈出错状态并提供恢复入口。",
      "X-Agentでアプリを動かすE2Bのサンドボックスは、次に開くまでに停止していることがあります。肖子浩さんは、保存済みのバージョンからソースコードを復元し、編集を再開できる仕組みを設計しました。チェックポイントとバージョン照合を組み合わせ、失敗時には画面から復元を選べるようにしました。"
    ],
    "role": [
      "As Tech Lead at Silu Zhilian, Zihao led the team that built X-Agent’s app editor. Users can generate, test and publish an app in one place. Zihao wrote the preview and publishing interfaces and designed how the agent finds skills and connects to MCP tools.",
      "肖子浩在丝路智联担任 Tech Lead，带队开发了 X-Agent 编辑器。用户可以在里面生成、试用和发布应用。他编写了预览和发布的核心界面，也设计了 Skills 检索和 MCP 工具绑定机制。",
      "肖子浩さんはSilu ZhilianのTech Leadとして、X-Agentでアプリを生成し、プレビューを経て公開するまでの開発を率いました。プレビューと公開の画面を実装し、Skillsの検索とMCPツールの紐付けも設計しました。"
    ],
    "impact": [
      "X-Agent users can publish a price tracker and return the next day to add a chart. Even if the original environment is gone, they can build on the saved version without generating the app again from scratch.",
      "用户今天用 X-Agent 发布行情看板，明天想加一张图表，即使原来的运行环境已经失效，也能在保存的版本上修改，省去从头生成应用的步骤。",
      "X-Agentで価格ボードを公開した翌日にグラフを追加したくなっても、最初から作り直す手間が省けます。元の実行環境がなくなっていても、保存したバージョンを編集できます。"
    ]
  },
  "tavi": {
    "overview": [
      "Tavi is a personal AI assistant for people who want to delegate tasks in a messaging app. Users can give it instructions in Telegram and manage the assistant on the web.",
      "Tavi 是一款个人 AI 助理。用户可以在 Telegram 里交代任务，在网页端管理自己的助理。",
      "Taviは、普段のメッセージアプリから仕事を依頼できる個人向けAIアシスタントです。Telegramで指示を出し、Web上でアシスタントを管理できます。"
    ],
    "tech": [
      "Tavi separates asking for a quote in chat from approving a swap. In the demo, it checks the balance and shows a quote, then waits for the user to decide on a separate confirmation screen.",
      "Tavi 把聊天里的询价和交易授权分成两步。演示里，用户问“能换到多少？”，Tavi 查余额、显示报价后就停下来，等用户在确认页决定是否继续。",
      "Taviは、チャットでの見積もり依頼と取引の承認を分けています。デモでは残高を確認して見積もりを提示し、確認画面でユーザーが判断するのを待ちます。"
    ],
    "role": [
      "As Tech Lead at Silu Zhilian, Zihao led the team that shipped Tavi’s Telegram integration, Mini App, account and wallet features. The team connected requests in chat to a separate approval screen.",
      "肖子浩在丝路智联担任 Tech Lead，带队交付了 Tavi 的 Telegram 接入、Mini App、账户和钱包功能。团队把聊天里的任务请求和后续的确认页面串联起来。",
      "肖子浩さんはSilu ZhilianのTech Leadとして、TaviのTelegram連携、Mini App、アカウント、ウォレット機能の開発を率いました。チームはチャットでの依頼から確認画面に進めるようにしました。"
    ],
    "impact": [
      "In the Tavi demo, people can check how much they would receive in a swap and stop there. They can review the quote before deciding whether to authorize a transaction.",
      "在 Tavi 演示中，用户可以先查清楚能换到多少，再决定是否授权交易。只想了解价格的人看到报价就可以结束操作。",
      "Taviのデモでは、ユーザーは交換で受け取れる金額を先に確認できます。見積もりを見てから取引を承認するか、そのまま終了するかを選べます。"
    ]
  },
  "xerpaai": {
    "overview": [
      "XerpaAI helps marketing teams create content to attract customers. Editors can give several models the same brief, compare drafts side by side and choose which one to publish.",
      "XerpaAI 帮企业营销团队创作内容、吸引客户。编辑可以把同一份需求交给多个模型，并排比较不同的稿件，再决定发布哪一篇。",
      "XerpaAIは、企業のマーケティングチームがコンテンツを通じて顧客を獲得するためのツールです。編集者は複数のモデルに同じ条件で執筆を依頼し、原稿を並べて比較してから公開する一本を選べます。"
    ],
    "tech": [
      "XerpaAI needed to support several models, tool calls and streaming responses in the same editorial workflow. Zihao led the design of a layered architecture for skills and coordinated the team’s work on those integrations. The three skill layers connect distribution channels, scheduling and sandbox execution.",
      "XerpaAI 要在同一套内容创作流程里支持多种模型、工具调用和流式回复。肖子浩主导了 Skills 的分层设计，组织团队完成各项接入。这套三层 Skills 架构把渠道接入、调度和沙箱执行串了起来。",
      "XerpaAIでは、一連の編集作業の中で複数のモデル、ツール呼び出し、回答のストリーミングに対応する必要がありました。肖子浩さんはSkillsの階層設計を主導し、チームを率いて各機能を組み込みました。Skillsを3層に分け、チャネル接続、スケジューリング、サンドボックス実行を連携させました。"
    ],
    "role": [
      "From May 2025 to March 2026, Zihao led XerpaAI development as Tech Lead at Silu Zhilian. He designed a process editors could use for each campaign, from choosing a topic and comparing drafts to distribution and performance analysis. He led the team that built a data analysis system to track keywords and content rankings. Editors use those results and reader feedback to choose their next topic.",
      "2025 年 5 月至 2026 年 3 月，肖子浩以丝路智联 Tech Lead 的身份负责 XerpaAI 研发。他把编辑每次都要做的选题、写稿、比稿、分发和效果分析，设计成一套可以反复使用的流程，带队接入模型和工具。他还带队搭建了增长数据分析系统，跟踪关键词和内容排名，让编辑结合读者反馈安排下一轮选题。",
      "肖子浩さんは2025年5月から2026年3月まで、Silu ZhilianのTech LeadとしてXerpaAIの開発を率いました。編集者が企画ごとに繰り返すテーマ選定、執筆、原稿比較、配信、効果分析を一つの流れにまとめ、モデルとツールの連携をチームで進めました。キーワードと記事の順位を追跡するデータ分析システムの開発も率い、編集者が読者の反応を次の企画に生かせるようにしました。"
    ],
    "impact": [
      "XerpaAI lets marketers see how readers responded to published content and use that feedback to plan the next piece. XerpaAI raised $6 million in seed funding.",
      "营销团队可以用 XerpaAI 查看文章发布后的读者反应，据此安排下一次选题。XerpaAI 项目获得了 600 万美元种子轮融资。",
      "XerpaAIでは、マーケティング担当者が配信後の読者の反応を確認し、次の企画に生かせます。XerpaAIはシードラウンドで600万米ドルを調達しました。"
    ]
  },
  "uxlink": {
    "overview": [
      "UXLINK is a Web3 platform for communities and their members. It brings together community rewards, a multichain wallet, NFTs and staking, and lets members vote based on their stake.",
      "UXLINK 是面向 Web3 社群及其成员的平台，提供社群激励、多链钱包、NFT 和质押功能。成员可以参与投票，投票权按质押数量计算。",
      "UXLINKは、Web3コミュニティとその参加者向けのプラットフォームです。コミュニティ報酬、マルチチェーンウォレット、NFT、ステーキングに対応し、参加者はステーキング残高に応じた投票権を持ちます。"
    ],
    "tech": [
      "Staked balances can change while a UXLINK vote is open. Zihao implemented a snapshot rule that calculates every voter’s voting power from the balance at the same designated block.",
      "UXLINK 的投票期间，成员的质押余额可能一直在变。肖子浩实现了指定区块快照策略，用同一个区块对应的质押余额计算每个人的投票权。",
      "UXLINKでは投票期間中もステーキング残高が変動します。肖子浩さんは、指定したブロック時点の残高を記録し、全員の投票権を同じ時点のデータで計算する仕組みを実装しました。"
    ],
    "role": [
      "As Tech Lead at Happy Fair, Zihao led product and engineering for UXLINK and co-wrote its white paper. His team delivered community incentives, a multichain wallet, NFTs, staking and unified accounts.",
      "肖子浩在 Happy Fair 担任 Tech Lead，负责 UXLINK 的产品和技术研发，参与撰写白皮书。他带队交付了社群激励、多链钱包、NFT、质押和统一账户功能。",
      "肖子浩さんはHappy FairのTech LeadとしてUXLINKの企画と開発を統括し、ホワイトペーパーの執筆に参加しました。チームを率いてコミュニティ報酬、マルチチェーンウォレット、NFT、ステーキング、共通アカウントを提供しました。"
    ],
    "impact": [
      "UXLINK raised $15 million in total. OKX, Bybit, Upbit and Bithumb listed its token in 2024. UXLINK reported more than 40 million registered users by 2025. The token’s fully diluted valuation once exceeded $1 billion.",
      "UXLINK 项目累计融资 1,500 万美元。2024 年，UXLINK 代币在 OKX、Bybit、Upbit 和 Bithumb 等交易所上线。据项目方披露，截至 2025 年注册用户已超过 4,000 万。代币的完全稀释估值（FDV）曾超过 10 亿美元。",
      "UXLINKの累計調達額は1,500万米ドルです。2024年にUXLINKトークンはOKX、Bybit、Upbit、Bithumbなどに上場しました。プロジェクトの発表によると、2025年時点で登録ユーザー数は4,000万人を超えました。トークンの完全希薄化後評価額（FDV）は一時10億米ドルを超えました。"
    ]
  }
}
