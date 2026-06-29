---
title: "Claude Code 解剖：一个 coding agent 是如何走进工程现场的"
subtitle: "基于 21 篇作者访谈与官方材料的深度特稿"
date: "2026-06-29"
authors: ["艾贺"]
estimatedMinutes: 32
summary: "不是更聪明的补全工具，而是 AI-native engineering 的工作台原型。用 Boris Cherny、Cat Wu、Fiona Fung、Thariq Shihipar 的访谈原话，解剖 Claude Code 从内部 side project 到 human-agent team 的全部产品逻辑。"
evidenceNote: "本文所有引文均来自公开访谈逐字稿与官方材料，标注 A/B/C 证据等级：A=作者/官方直接原话，B=多材料归纳，C=本文分析判断。"
---

<!-- EVIDENCE-LEVEL INTRO -->

> **怎么读这篇**：每个关键判断旁边有证据等级标记。**A** = 作者访谈/官方直接原话（引号内为逐字稿原文）；**B** = 多条材料共同指向的归纳；**C** = 本文自己的分析判断，可争议。文末附完整证据表。

---

## 序章：一个问题

2025 年下半年，Boris Cherny 在 Lenny 的播客里被问到那个所有人都在问的问题——"coding is solved"之后，软件工程师这个职业还剩什么。

他的回答不是鸡汤，也不是末日预言。在 Sequoia 的一场炉边对话里，他给出了一个让很多人不舒服的事实：

> "The model writes 100% of my code. I write somewhere, you know, usually a few dozen PRs every day." —— Boris Cherny，Sequoia 访谈 `[A]`

> "There was a day last week I did like 150 PRs in a day. That was like that was a record." —— 同上 `[A]`

这不是demo词，是日常。Pragmatic Engineer 的访谈给出了更宏观的数字：Claude Code 平均写出了 Anthropic 内部约 80% 的代码 `[A]`。而把镜头拉到模型能力的客观基准上，趋势同样清晰：在 SWE-bench Verified（真实 GitHub issue 自动修复基准）上，Claude 系列从 3.5 Sonnet 的约 49%，一路走到 Sonnet 4 的 72.7%、Opus 4 的 72.5%、4.5 Opus 的 76.8%`[^swebench]`。正是在这条能力曲线之上，"100% 由 agent 写"才从口号变成了可能。

如果你是一个正在学编程的学生，或者一个刚带团队的工程经理，这句话的冲击是结构性的。它不是在说"有个工具能帮你写得快一点"，而是在说：**写代码这件事，正在从一个手艺，变成一种调用**。

但这不是一篇渲染焦虑的文章。Claude Code 本身——这个由 Boris Cherny 在 2024 年 9 月用一个周末的原型启动的项目——恰好是理解"工程师还剩什么"最好的入口。因为它的每一个产品决策，都在回答同一个问题：**当一个 agent 真的要走进真实的工程现场，需要满足哪些条件？**

这篇文章试图用作者们自己的话，把这个问题拆开。我们会经过七层：从一个终端里的副作用，到 agent 的"身体"，到让意图变得可审查，到一支用 Claude Code 造 Claude Code 的团队，到自治的代价，最后回到那个关于"工程师还剩什么"的终局。

---

## 第一章 · 为什么是终端，而不是 IDE

今天回看，Claude Code 最反直觉的决策是：它选择活在终端里。

2024 年下半年，正是 Cursor、Windsurf 这类 AI-native IDE 起飞的时候。任何一个产品经理都会说，应该做一个插件，或者做一个完整的 IDE。但 Boris 没有。

他在 YC 的访谈里承认，这甚至不是一个"决策"——**它是一个副作用**：

> "We started with the CLI because it was the cheapest thing and it just kind of stayed there for a bit." —— Boris，YC 访谈 `[A]`

> "You built it in terminal just because it was the easiest way to get something up and running. Yes. Cuz I didn't have to build a UI. It was just me at that point." —— 同上 `[A]`

一个只有一个人的项目，最便宜的形态就是一个跑在终端里的小 chat app。但这个"便宜"的选择，后来被证明是一个第一性原理级别的正确。

因为**终端是唯一能让 agent 接触到真实工程环境的地方**。Boris 在 Latent Space 访谈里讲得很直白：

> "Because it runs in the terminal, it has access to a bunch of stuff that you just don't get if you're running on the web or on desktop or whatever. So it can run bash commands, it can see all of the files in the current directory, and it does all that agentically." —— Boris，Latent Space `[A]`

这不是一个 UI 偏好，这是一个**能力边界**。一个跑在浏览器沙箱里的 chat，看不到你的文件系统、跑不了你的 shell、读不了你的 git 历史。而一个跑在终端里的 agent，理论上能做到一个开发者能做到的几乎所有事。Cat Wu 在 Behind the Craft 里把它说得更彻底：

> "The beauty of the terminal is that it can through the terminal cloud code can access almost everything a developer can and this is what makes the onboarding so smooth." —— Cat Wu，Behind the Craft `[A]`

更深的哲学层，Boris 把 Claude Code 定义成一个 **Unix utility**，而不是一个应用：

> "We think of it as like a Unix utility. So it's like the same way that you would compose grep or cat... the same way you can compose code into workflows." —— Boris，Latent Space `[A]`

这意味着 Claude Code 不是要成为一个"目的地"——不是你打开它、进去工作——而是要成为管道里的一个节点，可以和 `cat`、`grep`、`pipe` 组合。Latent Space 访谈里有一个具体例子：有人把 CSV `cat` 出来管道给 Claude Code，直接问它关于这份数据的问题 `[A]`。

终端的另一个副产品，是**强制的极简主义**。Cat 指出，终端只有 ASCII，没有按钮可以加，这逼着团队对"展示什么功能"做出残酷的选择：

> "The terminal is also a very minimalist form factor. So unlike a web app, you can only use ASCII... And as a result, we've been very pragmatic and very almost like brutal about what features we decide to showcase." —— Cat Wu，Behind the Craft `[A]`

回头看，Boris 自己都觉得这个形态能活到现在是不可思议的：

> "It's unbelievable that we're still using a terminal. That was supposed to be the starting point. I didn't think that would be the ending point." —— Boris，YC 访谈 `[A]`

`[C]` **本文判断**：Claude Code 选择终端，不是"没来得及做 IDE"，而是一次有意识的能力优先于形态的选择。终端让 agent 第一次拥有了"身体"——能读、能写、能跑、能提交。这个判断是本文的分析，但它被上面所有 A 级原话支撑。

---

## 第二章 · Harness：模型是大脑，工作台才是身体

如果说终端是 Claude Code 的"出生地"，那么 **harness（工作台/挽具）** 就是它真正的核心。

一个常见的误解是：Claude Code 厉害，是因为 Claude 这个模型聪明。但作者们反复在说，**模型只是大脑，给它搭的工作台才是让它进入工程现场的关键**。

<figure class="cc-fig">
  <img src="/claude-code/essay/harness.png" alt="Harness 概念示意：发光的模型核心连接到文件系统、shell、git、tests、sandbox 等工具节点" />
  <figcaption>图 1 · Harness 是 agent 的「身体」：模型是大脑，工具节点是它能接触的真实工程系统（概念示意插画，非数据图）</figcaption>
</figure>

Boris 在 Pragmatic Engineer 访谈里给出了近乎定义式的表述：

> "The way to think about it is the model is its own thing. You give it tools. You give it programs that it can run. You let it run programs. You let it write programs. But you don't make it a component of this larger system in this way." —— Boris，Pragmatic Engineer `[A]`

这里有一个微妙但极其重要的设计哲学：**不要把模型硬塞进一个流水线当零件，而是给它一个有工具的环境，让它自己决定怎么用**。Boris 描述他第一次意识到这件事时的"AGI 时刻"：

> "He wrote some Apple script to script my Mac and look up the music in my music player. And you know, like I didn't think the model could do that. And that was my first I think ever real AGI moment where I was just like, 'Oh my god, the model it just wants to use tools. That's all it wants.'" —— Boris，YC 访谈 `[A]`

> "The model just wants to use tools. That's what I realized. Like if you give it a tool it will figure out how to use it to get the thing done." —— Boris，Pragmatic Engineer `[A]`

这个工作台包括什么？文件系统、shell、git、editor diff、tests、permissions、MCP、hooks、CLAUDE.md、context 管理、sandbox。这是一整套让 agent 能"住在"工程现场的基础设施 `[B]`。

而这套设施里，最被低估的是 **CLAUDE.md**。Boris 在 AI Engineer talk 里把它讲成了上下文工程的核心入口：

> "Give Claude more context. There's a bunch of ways to do this. CLAUDE.md is the easiest way. So take a file called CLAUDE.md, put it in the root of your repo." —— Boris，AI Engineer talk `[A]`

> "Teach Claude how to use your tools... For this new kind of coding tool, it can just use all your tools. So you give it bash tools, you give it MCP tools. Something I'll often say is here's the CLI tool, run --help. Take what you learn and then put it in the CLAUDE.md. And now Claude knows how to use the tool. That's all it takes." —— 同上 `[A]`

注意这里的关键转向：在过去（IDE 时代），让一个工具可用，需要写一个插件——Emacs 有 lisp，VS Code 有 extension API。而 Claude Code 的范式是，**你只要把"怎么用"写进一个 markdown 文件，agent 自己就能学会**。这是一个完全不同的扩展模型。

Thariq Shihipar 在 Agent SDK workshop 里更进一步，把这个问题提升到"**agent 如何看见世界**"的层面——agent 的能力边界，不取决于模型多聪明，而取决于它"看得见"哪些工具和信息 `[B]`。

`[B]` **多材料归纳**：真正的瓶颈不是 prompt，不是模型，而是**上下文工程 + 外部工作台**。让 agent 看见正确的信息，比写一个神级 prompt 更关键。这个判断由 Boris 的多段原话 + Thariq 的 agent 可见性论述共同支撑。

---

## 第三章 · Plan Mode：把意图变成可审查的对象

如果说 harness 给了 agent 身体，那么 **Plan Mode 给了人类一个把手**。

这一章要回答的问题是：当一个 agent 已经能读你的代码、改你的文件、跑你的测试，你怎么还敢让它放手去做？

<figure class="cc-fig">
  <img src="/claude-code/essay/plan-mode.png" alt="Plan Mode 概念示意：模糊意图流动转化为结构化的、人类可审阅的计划清单" />
  <figcaption>图 2 · Plan Mode 把模糊的意图，变成一份人类可读、可改、可否决的计划清单（概念示意插画，非数据图）</figcaption>
</figure>

<!-- AGENT-LOOP -->

Boris 在 AI Engineer talk 里给出的核心工作流只有一句话：

> "Have Claude code explore and make a plan and run it by me before it writes code." —— Boris，AI Engineer talk `[A]`

这就是后来被产品化为 Plan Mode 的东西。在同一场 talk 里他宣布了它的发布：

> "Today, we launched plan mode... anytime hit shift tab and Claude will switch to plan mode. So you can ask it to do something, but it won't actually do that yet. It'll just make a plan and it'll wait for approval." —— 同上 `[A]`

但 Plan Mode 最有意思的故事，不是它的发布，而是**团队一开始是抗拒它的**。Cat Wu 在 Behind the Craft 里讲了这个内幕：

> "We originally knew that people wanted plan mode because people kept saying, 'Hey, just like tell me what you're going to do, but don't write code yet.' And we kept being resistant to adding plan mode because we wanted to teach users to express what they wanted in natural language." —— Cat Wu，Behind the Craft `[A]`

> "Over the course of one or two months, enough users said that they just wanted to be really explicit... that we caved and said, 'Okay, we'll add an explicit plan mode.' But we were really hoping that we could teach users to directly ask the model to plan. And maybe in the future when the model is better... we might remove it." —— 同上 `[A]`

这段话信息量极大。它说明 Plan Mode 不是一个"功能"，而是一个**人机协作的界面契约**——它把 agent 的"意图"从一个不可见的内部状态，变成了一个人类可以读、可以改、可以否决的对象。团队本希望模型聪明到不需要这个契约，但现实是，**在模型还不够完美的漫长阶段，这个"先给我看计划"的开关，是让人类敢于放手让 agent 做更长任务的前提**。

Boris 本人的工作流几乎完全建立在 Plan Mode 之上。在 Pragmatic Engineer 访谈里，他描述了自己同时开多个 plan mode 会话的并行工作方式：

> "Almost every time I start in plan mode. So that's like shift tab twice in the terminal." —— Boris，Pragmatic Engineer `[A]`

> "I start one, I enter plan mode, I give it a prompt. As it's chugging along, I'll go to my second tab and I'll start the second Claude, also in plan mode, get it chugging along, then go to the third tab, go to the fourth one." —— 同上 `[A]`

这其实就是 Claude Code 自己的产品循环——**Explore → Plan → Execute → Verify**——在个人工作流层面的体现 `[B]`。先探索，再形成计划，让人审查，再执行，再验证。这和传统的"你说一句它做一句"是完全不同的交互模型。

`[C]` **本文判断**：Plan Mode 的真正意义不是"让 agent 慢一点"，而是**把 agent 的意图变成人类可审查的对象**。这解释了为什么 Claude Code 能承担更长、更自主的任务，而不会变成一个不可控的自动执行器。这是本文分析，但被 Cat 的起源故事和 Boris 的日常用法双重支撑。

---

## 第四章 · antfooding：用 Claude Code 造 Claude Code

如果说前三章讲的是"产品是什么"，这一章讲的是"**产品是怎么被造出来的**"——而这恰恰是 Claude Code 最独特的部分。

Anthropic 内部有一个词，叫 **antfooding**——他们的 dogfooding。Cat Wu 在 Every AI I Use Like Builders 里给出了它的规模：

> "Antfooding is our version of dogfooding. Internally over I think 70 or 80% of Anthropic's technical employees use Claude Code every day. And so every time we are thinking about a new feature, we push it out to people internally and we get so much feedback." —— Cat Wu，Every AI I Use Like Builders `[A]`

70-80% 的技术员工每天都在用。这不是一个"我们也在用自己产品"的姿态，而是一个**把整个公司变成产品研发回路**的机制。Cat 描述了这个回路的密度：

> "We're very lucky that Anthropic employees are extremely vocal about Claude Code feedback. So we have an internal chat with about a thousand maybe more Anthropic employees who've opted to join... We get a new piece of feedback every I want to say like 10 minutes or so." —— Cat Wu，Behind the Craft `[A]`

一个千人反馈频道，每 10 分钟一条。这意味着**优先级几乎是被反馈频率自然决定的**：

> "We get so much feedback that what we should prioritize becomes pretty clear because you'll hear it 10 times." —— Cat Wu，Behind the Craft `[A]`

`[C]` **本文判断**：这是 antfooding 最狠的地方——它把"决定做什么"这个最难的产品决策，外包给了真实摩擦的频率。Plan Mode 就是这样诞生的（上一章 Cat 说"用户说了一两个月我们才妥协"）。这不是一个 PM 在白板上画路线图，而是把整个公司当成一个持续的、高密度的用户研究。

这种回路直接转化成了产品速度。Cat 在 Lenny 播客里给出了一个惊人的数字：

> "We want to remove every single barrier to shipping things. The timelines for a lot of our product features have gone down from 6 months to 1 month and sometimes to even 1 day." —— Cat Wu，Lenny's Podcast `[A]`

从 6 个月到 1 天。这背后是一个叫 **evergreen launch room** 的流程——工程师把 dogfood 通过的功能发进去，文档、营销、DevRel 团队第二天就能把发布物料转出来 `[A]`。

而最有意思的是团队内部的"货币"已经变了：

> "People are just shifting their mindset from docs to demos. Like internally, our currency is actually demos. It's like you want people to be excited about your thing. Show us 15 seconds of what it can do." —— Cat Wu，Every AI I Use Like Builders `[A]`

`[B]` **多材料归纳**：Claude Code 的产品速度，不是来自更敏捷的流程，而是来自一个**更短的反馈回路**——从想法，到内部 dogfood，到真实反馈，到发布。模型能力的剧变让"猜用户要什么"变得不可能，antfooding 用真实使用替代了猜测。

---

## 第五章 · 自治的代价：验证层就是产品能力

到这里会出现一个自然的担忧：一个能读你代码、改你文件、跑你 shell 的 agent，如果放手让它自治，会不会失控？

这是所有"vibe coding"批评者最核心的顾虑。2025 年 2 月，Andrej Karpathy 造了那个后来引爆全行业的词：

> "There's a new kind of coding I call 'vibe coding', where you fully give in to the vibes, embrace exponentials, and forget that the code even exists." —— Andrej Karpathy，2025-02-02 推文`[^karpathy-vibe]`

"忘掉代码本身存在"——这句话精准地刺中了焦虑：如果开发者真的不再读自己部署的代码，谁来保证它是对的？Claude Code 的回答不是回避这个顾虑，而是**把答案做进了产品**：自治和可控不是对立的，越是要让它自治，越是要把可控性做成能力本身。

### 验证：把检查变成 agent 迭代循环的一部分

Boris 在 AI Engineer talk 里反复强调的，其实不是"让 agent 写代码"，而是"**给 agent 一个可以验证的目标，让它自己迭代**"：

> "If there's some way to verify the output, like a unit test, integration test, a way to screenshot in your iOS simulator, a way to screenshot in puppeteer... If it can see the output and you let it iterate, the result will be much better." —— Boris，AI Engineer talk `[A]`

> "Give it some kind of target to iterate against." —— 同上 `[A]`

他甚至给出一个具体的 TDD 工作流：让 Claude 先写测试（明确告诉它测试现在不会过），commit，再写代码，再 commit `[A]`。这里的深意是——**验证不再是人去逐行检查 agent 的产出，而是把验证本身变成 agent 迭代循环的一部分**。agent 产出一个变化，系统（测试/lint/typecheck）立刻给它反馈，它再修。人不用盯着每一次修改，只需要守住那个"可验证的目标"。

### 权限疲劳：人审每一条提示，反而更不安全

但比"验证产出"更微妙的是"**验证权限**"。一个能跑 shell 的 agent，每一次执行命令都该问人吗？直觉说"当然，越多人审越安全"。Boris 在 Scale AI 的炉边对话里，给出了完全相反的实证：

> "The goal of that human in the loop was to improve security. But actually what's happening is that it is hurting security because people are just like they have this prompt fatigue. They just keep saying yes without actually reading the details." —— Boris，Scale AI `[A]`

> "An engineer sitting there has to approve it or decline... over time it felt like you get kind of like a little lazy and... I just kept saying yes. I wasn't really reading the commands." —— 同上 `[A]`

这就是 prompt fatigue（提示疲劳）。让人审查每一条权限，听起来安全，实操中人会麻木、会无脑点 yes——**人这道防线在疲劳下是会失效的**。Claude Code 的解法是 auto mode：把常规放行交给一个权限分类器，只在真正重要的决策点叫醒人类。官方回顾里描述了团队最初有多抗拒这个想法：

> "The first time someone pitched it, I was like, route the prompt for a model? No way. That's not going to work. And then it actually turns out empirically, it works really, really well." —— Anthropic 官方回顾 `[A]`

> "We feel that auto mode is more safe than reading every single permission prompt, because it means that you're only paying attention to the most important thing." —— 同上 `[A]`

而 auto mode 还解锁了一个更重要的东西——**长任务**：

> "The thing that it unblocks is very long running agents. Because you don't have to sit there saying yes or no, it means I can now run Claude for hours or for days." —— Boris，Scale AI `[A]`

换句话说，可控性设计不是"拖慢 agent"，而是"让 agent 能被放出去做以小时甚至天计的任务"的前提。这正好回应了序章那个隐含问题：Boris 一天能提 150 个 PR，不是因为他盯着每一次修改，而是因为权限分类器 + 验证循环替他守住了底线。

<div class="cc-mech">
<svg viewBox="0 0 720 200" role="img" aria-label="权限分类器工作流：请求经分类器分流，常规放行、重要叫醒人类">
  <defs>
    <marker id="arrA" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L6,4 L0,8 z" fill="#a78bfa"/></marker>
  </defs>
  <g font-family="JetBrains Mono, monospace" font-size="12" fill="#d8d4e8">
    <rect x="16" y="78" width="120" height="44" rx="8" fill="none" stroke="#a78bfa" stroke-width="1.5"/>
    <text x="76" y="98" text-anchor="middle">agent 请求</text>
    <text x="76" y="114" text-anchor="middle" fill="#9a93ae" font-size="10">run / edit / shell</text>
    <line x1="136" y1="100" x2="262" y2="100" stroke="#a78bfa" stroke-width="1.5" marker-end="url(#arrA)"/>
    <rect x="266" y="66" width="150" height="68" rx="8" fill="rgba(167,139,250,0.08)" stroke="#a78bfa" stroke-width="1.5"/>
    <text x="341" y="92" text-anchor="middle" fill="#fbfff9" font-weight="600">permission</text>
    <text x="341" y="108" text-anchor="middle" fill="#fbfff9" font-weight="600">classifier</text>
    <text x="341" y="124" text-anchor="middle" fill="#9a93ae" font-size="10">route the prompt</text>
    <line x1="416" y1="86" x2="546" y2="46" stroke="#a78bfa" stroke-width="1.5" marker-end="url(#arrA)"/>
    <line x1="416" y1="114" x2="546" y2="154" stroke="#f2c078" stroke-width="1.5" marker-end="url(#arrA)"/>
    <rect x="550" y="24" width="150" height="44" rx="8" fill="none" stroke="#a78bfa" stroke-width="1.5"/>
    <text x="625" y="44" text-anchor="middle">常规：自动放行</text>
    <text x="625" y="60" text-anchor="middle" fill="#9a93ae" font-size="10">低风险 / 可审计</text>
    <rect x="550" y="132" width="150" height="44" rx="8" fill="none" stroke="#f2c078" stroke-width="1.5"/>
    <text x="625" y="152" text-anchor="middle" fill="#f2c078">重要：叫醒人类</text>
    <text x="625" y="168" text-anchor="middle" fill="#9a93ae" font-size="10">高风险 / 需确认</text>
  </g>
</svg>
<div class="mech-cap">图 5 · 权限分类器：把常规放行交给分类器，只在重要决策点叫醒人类——对抗 prompt fatigue，同时解锁长任务</div>
</div>

### 边界与审计：安全团队的真实案例

这一切不是理论。Anthropic 自己的安全团队用 Claude Code 建了一个叫 CLUE 的威胁检测平台——30 天内自动化了约 12,000 次查询和 27,000 次工具调用，节省约 1,870 小时（234 人日）的手工工作量，把误报率从约 33% 降到 7%`[^clue-case]`。负责这个项目的 Jackie Bow 给出了"如何让 agent 安全自治"最实在的配方——**给边界，留策略**：

> "The key is giving Claude boundaries (what tools it can use, what data it can access) while leaving the strategy open." —— Jackie Bow，Anthropic 安全团队 `[A]`

> "Every investigation can be audited for exactly what Claude examined and how it reached its conclusions." —— 同上 `[A]`

"留策略开放"意味着不把 agent 锢成死流程，而是给它目标和工具让它自己探索；"给边界"意味着它能动用的工具和数据是受限的；"可审计"意味着它走过的每一步都留痕、可回溯。这三件事合起来，才是"自治"能成立的工程条件。Boris 把同一层逻辑说得更直接：

> "Agents can introduce vulnerabilities the same way that people can." —— Boris，Scale AI `[A]`

> "We're actually getting to the point where Claude security is catching issues that even pen testers didn't catch." —— 同上 `[A]`

> "It's just all about like always red teaming, always pentesting, always looking, always having a threat model." —— Anthropic 官方回顾 `[A]`

### vibe coding 的边界：自治不是放手

回到 Karpathy 那句"忘掉代码本身存在"。Claude Code 的整个产品哲学，恰恰是对这句话的**修正**：你可以忘掉"逐行写代码"，但不能忘掉"验证产出"和"守住边界"。vibe coding 的危险不在于用 AI 写代码，而在于**跳过了验证循环**——写完就部署，祈祷它对。

`[C]` **本文判断**：这正是 Claude Code 和普通 vibe coding 的分界线。vibe coding 是放手让它写、然后祈祷；Claude Code 的产品哲学是——**agent 负责产生变化，人类和系统负责验证变化**。sandbox、permission classifier、audit trail、checkpoint、rollback，这些不是"限制 agent 的枷锁"，而是"让 agent 能被放心地放出去做长任务"的前提条件。一篇只有"放手"没有"验证"的叙事是不完整的，这也是为什么这一章必须同时讲 auto mode 的解放和它的代价。这是本文分析，由 Boris 的验证迭代论述、权限疲劳实证、Jackie Bow 的边界/审计案例共同支撑。

---

## 第六章 · 终局：从 single-player agent 到 human-agent team

现在可以回到序章那个问题了。

如果模型已经能写出 Anthropic 80% 的代码，如果 Boris 自己一天能提 150 个 PR——那工程师，还剩什么？

Fiona Fung（Anthropic 工程组织负责人）在 Lenny 播客里给出的，是一个关于**职责迁移**而不是**职业消亡**的回答：

> "Coding is no longer the bottleneck. It's lifted the ceiling of what anyone is able to do." —— Fiona Fung，Lenny's Podcast `[A]`

> "Everything is now possible in theory. Now, it's about how ambitious can you be?" —— 同上 `[A]`

她给出了一组数据：Anthropic 的工程师平均每季度 ship 的代码量，是 2021-2025 年间的 8 倍 `[A]`。瓶颈不在"能不能写出来"了，而在别的地方：

> "The people that seem to be doing best are taking the most initiative, getting the most proactive, have the most agency." —— Fiona Fung，Lenny's Podcast `[A]`

> "With high agency is also high accountability." —— 同上 `[A]`

`[B]` **多材料归纳**：综合 Boris 和 Fiona 的表述，工程师的瓶颈正在从"写代码"迁移到——**定义任务、审查计划、验证输出、维护上下文、设计 agent 工作流、做系统设计**。写代码从核心技能，变成了众多执行手段中的一种。这个判断由两位作者的多段原话共同指向。

而 Claude Code 自身的产品走向，正在印证这个迁移。Boris 在 Sequoia 访谈里描述了他现在的日常——不是一个 agent，而是一支**agent 军队**：

> "Usually have maybe five to 10 sessions. And then the sessions usually have a bunch of agents, so I think currently probably like a few hundred agents going." —— Boris，Sequoia `[A]`

> "Usually every night I have like a few thousand that are doing kind of deeper work." —— 同上 `[A]`

在 Big Technology 访谈里他给出了更具体的规模——白天五个并行，夜里成百上千：

> "Nowadays I run maybe five at a time. And then every night I run like hundreds of Claudes at a time all in parallel." —— Boris，Big Technology `[A]`

> "Hundreds, sometimes thousands. And this is something that I just wouldn't have imagined a year ago." —— 同上 `[A]`

这种规模的背后是惊人的 token 消耗和产出。在 Scale AI 炉边对话里，Boris 自曝：

> "Since March, I used 8 billion tokens. 1.7 thousand PRs. Added 400,000 lines, deleted 250,000 lines." —— Boris，Scale AI `[A]`

> "100% of my code has been written by Claude Code since Opus 4.5." —— 同上 `[A]`

而把这个趋势放到整个组织看，数字更直观——Boris 在 Big Technology 里给出了 Anthropic 自己的基线：

> "The amount of code written per engineer at Anthropic has grown something like 250% since we introduced Claude Code, while keeping code quality and reliability stable." —— Boris，Big Technology `[A]`

> "What happened with Claude is now many companies are reporting gains on the order of hundreds of percentage points." —— 同上 `[A]`

他甚至用 Claude Code 的 `/loop` 功能，让 cron 定时跑一些自治任务——比如盯着他的 PR、修 CI、自动 rebase、处理 flaky test `[A]`。

这已经不是"一个人用工具"，而是"**一个人指挥一支多 agent 团队**"。Anthropic 自己在工程博客里披露，他们用 orchestrator-worker（主控 + 并行子 agent）架构搭建多 agent 研究系统时，相比单 agent 取得了约 90.2% 的性能提升`[^multi-agent]`——这从工程上印证了"并行 subagents 能放大能力"。

<div class="cc-mech">
<svg viewBox="0 0 720 220" role="img" aria-label="orchestrator-worker 多 agent 架构：主控 agent 协调多个并行子 agent，结果汇入验证层">
  <defs>
    <marker id="arrB" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L6,4 L0,8 z" fill="#a78bfa"/></marker>
    <marker id="arrC" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0,0 L6,4 L0,8 z" fill="#8bd0c4"/></marker>
  </defs>
  <g font-family="JetBrains Mono, monospace" font-size="12" fill="#d8d4e8">
    <rect x="270" y="14" width="180" height="44" rx="8" fill="rgba(167,139,250,0.10)" stroke="#a78bfa" stroke-width="1.5"/>
    <text x="360" y="34" text-anchor="middle" fill="#fbfff9" font-weight="600">orchestrator（主控 agent）</text>
    <text x="360" y="50" text-anchor="middle" fill="#9a93ae" font-size="10">拆任务 · 汇总 · 验证</text>
    <line x1="300" y1="58" x2="120" y2="110" stroke="#a78bfa" stroke-width="1.5" marker-end="url(#arrB)"/>
    <line x1="360" y1="58" x2="360" y2="110" stroke="#a78bfa" stroke-width="1.5" marker-end="url(#arrB)"/>
    <line x1="420" y1="58" x2="600" y2="110" stroke="#a78bfa" stroke-width="1.5" marker-end="url(#arrB)"/>
    <rect x="40" y="114" width="160" height="44" rx="8" fill="none" stroke="#8bd0c4" stroke-width="1.5"/>
    <text x="120" y="134" text-anchor="middle">subagent · 探索</text>
    <text x="120" y="150" text-anchor="middle" fill="#9a93ae" font-size="10">并行 · 代码库 / 研究</text>
    <rect x="280" y="114" width="160" height="44" rx="8" fill="none" stroke="#8bd0c4" stroke-width="1.5"/>
    <text x="360" y="134" text-anchor="middle">subagent · 执行</text>
    <text x="360" y="150" text-anchor="middle" fill="#9a93ae" font-size="10">改代码 · 跑测试</text>
    <rect x="520" y="114" width="160" height="44" rx="8" fill="none" stroke="#8bd0c4" stroke-width="1.5"/>
    <text x="600" y="134" text-anchor="middle">subagent · 评审</text>
    <text x="600" y="150" text-anchor="middle" fill="#9a93ae" font-size="10">验证 · 审查</text>
    <line x1="120" y1="158" x2="300" y2="186" stroke="#8bd0c4" stroke-width="1.2" marker-end="url(#arrC)"/>
    <line x1="360" y1="158" x2="360" y2="186" stroke="#8bd0c4" stroke-width="1.2" marker-end="url(#arrC)"/>
    <line x1="600" y1="158" x2="420" y2="186" stroke="#8bd0c4" stroke-width="1.2" marker-end="url(#arrC)"/>
    <rect x="260" y="184" width="200" height="28" rx="6" fill="none" stroke="#f2c078" stroke-width="1.5" stroke-dasharray="4 3"/>
    <text x="360" y="202" text-anchor="middle" fill="#f2c078">验证层 · 汇总 · 可审计</text>
  </g>
</svg>
<div class="mech-cap">图 6 · orchestrator-worker：主控 agent 拆解任务、并行子 agent 执行、结果汇入验证层（Anthropic 多 agent 研究系统报告 +90.2% 提升）</div>
</div>

<figure class="cc-fig">
  <img src="/claude-code/essay/human-agent-team.png" alt="Human-agent team 概念示意：人类指挥者协调多个 agent 节点，外圈是验证与权限边界" />
  <figcaption>图 3 · Human-agent team：一个人类指挥者协调多个 agent，外圈是验证与权限边界（概念示意插画，非数据图）</figcaption>
</figure>

而这恰恰是 Claude Code 2026 年 6 月那篇官方博客《Building effective human-agent teams》的方向——从 single-player agent，延伸到多人类、多 agent 的 team workspace`[^human-agent-teams]`。Boris 对组织如何采用这套工具的建议，也指向同一个结论——**把 token 当成全公司的资源，而不只是工程师的**：

> "The most successful companies give everyone tokens, not just engineers, but also product managers, designers, data scientists." —— Boris，Scale AI `[A]`

> "Often the most innovative ideas come from an accountant somewhere in the corner of the org, or a marketing person the CEO has never heard of." —— 同上 `[A]`

但 Boris 也清醒地指出，放大杠杆并不等于不再需要人——恰恰相反，好的人变得更稀缺：

> "Even if the leverage per person goes up, you still just can't hire enough good people, because the demand is so insane and there's so much more to build." —— Boris，Big Technology `[A]`

但 Fiona 也指出了这种转变的代价，一个很少被讨论的维度——**孤独**：

> "It can start being a lonely experience cuz we all started just working with our agent so much." —— Fiona Fung，Lenny's Podcast `[A]`

`[C]` **本文判断**：Claude Code 的终局叙事，不是"取代工程师"，而是把工程师从"执行者"重构为"agent 工作系统的设计者与指挥者"。这个迁移的真正难题不在技术，而在组织——怎么重新定义 code review、怎么设定 agent 可自治的边界、怎么让人在 agent 军队里仍然保持协作感和责任感。这是本文分析，但被 Boris 的多 agent 日常 + Fiona 的组织观察双重支撑。

---

## 第七章 · 竞品格局：谁在定义 agent 的工作场

读到这里，一个自然的问题是：那 Cursor、Codex、Aider、Devin 呢？Claude Code 凭什么不是又一个被替代的工具？

本文不做等深度的竞品拆解（那需要它们各自的一手材料）`[^competitors-note]`，但有一个判断必须给出来，因为它决定了你怎么看这个赛道：**Claude Code、Cursor、Codex 的竞争，不是"谁补全更好"，而是谁在定义 agent 长期、可控、可验证地住在哪个工作场**。补全体验是短期变量；工作场是长期变量。

把这五个产品放到同一张坐标系里，差异就清楚了：

| 产品 | 形态 | 核心策略 | agent 自治度 | 定位 |
|---|---|---|---|---|
| **Claude Code** | Terminal + Desktop + SDK | 给 agent 一台 computer，把本地工程系统变成可执行环境 | 中高（Plan Mode + sandbox + auto mode） | terminal-native harness，agent 的工作台 |
| **Cursor** | AI-native IDE / workspace | 把编辑器重塑成 agent workspace，开发从 IDE 内部发生 | 中（rules + cloud agents + 团队流） | IDE-native workspace |
| **Codex** | ChatGPT + CLI + cloud + app | 统一账号 + 云沙箱，把 coding agent 带到更多知识工作场景 | 高（并行 cloud tasks + PR review） | cloud/CLI/app 统一工作场 |
| **Aider** | Terminal（开源） | git-native pair programming，git commit 为协作单元 | 中（人在回路，git 为锚） | git-native 结对编程 |
| **Devin** | Autonomous agent（Cognition） | 更接近 autonomous software worker，端到端完成任务 | 高（偏全自治） | autonomous software worker |

几个值得注意的分叉：

- **形态之争**：Claude Code 和 Aider 选了 terminal，Cursor 选了 IDE，Codex 选了云 + 多端。terminal 的优势是能力边界（能碰到真实工程系统，见第一章）；IDE 的优势是编辑体验；云的优势是并行与分发。这不是谁对谁错，而是不同的"工作场"假设。
- **Aider 是血缘**：terminal-first 的 coding agent 并非 Claude Code 首创——开源的 Aider（2023，Paul Gauthier）很早就用 git 作为协作锚、在终端里结对编程。Boris 多次把 Aider 当作参照物`[^aider]`。Claude Code 的差异化不在"终端"，而在它围绕终端搭起的整套 harness（context、Plan Mode、subagents、sandbox）。
- **自治度的光谱**：从 Aider（人在回路）到 Devin（偏全自治），Claude Code 选择了一个中间位置——足够自治以做长任务，但有 Plan Mode、permission classifier、audit 把人留在关键决策点上（见第五章）。这个"中间位置"恰恰是它能在可控性和能力之间取得平衡的原因。

`[C]` **本文判断**：这场竞争的终局，不取决于谁的补全更顺，而取决于谁定义的环境能让 agent 长期、可控、可验证地住进去。Claude Code 押注的是 terminal-native harness + 证据化验证 + human-agent team；Cursor 押注 IDE workspace；Codex 押注云与分发。谁的工作场假设更接近未来工程师和 agent 共事的真实形态，谁就拿到更长的牌。这是本文分析，承认其视角边界（见尾声）。

---

## 第八章 · 历史脉络：Claude Code 不是凭空出现的

最后退一步看血缘。terminal-first 的 coding agent 不是 Claude Code 发明的——它站在一条更长的线上。理解这条线，才能理解它真正差异化在哪。

<div class="cc-timeline">
  <div class="tl-item"><span class="tl-when">2023-03</span><span class="tl-title">AutoGPT</span><span class="tl-desc">「自主 agent」概念第一次大规模爆发：给 LLM 一个目标 + 工具循环，让它自己规划执行。早期 demo 炫但不可靠。</span></div>
  <div class="tl-item"><span class="tl-when">2023</span><span class="tl-title">Aider（Paul Gauthier，开源）</span><span class="tl-desc">terminal-first 的 AI 结对编程，以 git commit 为协作锚。最早证明了「在终端里 + 用 git」这条路线可行，Boris 多次把它当参照物。</span></div>
  <div class="tl-item"><span class="tl-when">2024-03</span><span class="tl-title">Devin（Cognition）</span><span class="tl-desc">「第一个全自主 AI 软件工程师」——把 agent 自治度推向极端，也暴露了全自治在真实工程里的可信度问题。</span></div>
  <div class="tl-item"><span class="tl-when">2024</span><span class="tl-title">Copilot CLI 等</span><span class="tl-desc">终端 agent 的早期形态陆续出现，但多数还停在「问答 + 单次生成」，没有真正的工程循环。</span></div>
  <div class="tl-item"><span class="tl-when">2024-09</span><span class="tl-title">Claude Code 原型</span><span class="tl-desc">Boris 在终端里的 side project，给了 terminal + 文件系统 + 代码执行后，内部 DAU 垂直增长（见第一章起源故事）。</span></div>
  <div class="tl-item"><span class="tl-when">2025-02 / 05</span><span class="tl-title">research preview → GA</span><span class="tl-desc">随 3.7 Sonnet 对外发布，Claude 4 时进入 GA，扩展到 GitHub Actions、VS Code、JetBrains。</span></div>
  <div class="tl-item"><span class="tl-when">2025-07</span><span class="tl-title">Plan Mode + 工作流成型</span><span class="tl-desc">Explore→Plan→Execute→Verify 成为正式交互；同年中国团队的多 agent 研究系统披露（见第六章）。</span></div>
  <div class="tl-item"><span class="tl-when">2026-06</span><span class="tl-title">human-agent teams</span><span class="tl-desc">从 single-player agent 延伸到多人类、多 agent 的 team workspace。</span></div>
</div>

`[C]` **本文判断**：这条线说明一件事——Claude Code 的差异化不在「终端」（Aider 早就在终端），也不在「agent」概念（AutoGPT/Devin 更早），而在它围绕终端搭起的**整套 harness + 可审查交互 + 验证层**，并把这套东西做成了一个能被组织采用的稳定产品。前面那些先驱验证了方向，Claude Code 把方向变成了工程现场能用的东西。

---

## 尾声：Claude Code 真正在定义的东西

回到开头那张线框图，回到那个首屏强判断——"不是一个更聪明的补全工具，而是 AI-native engineering 的工作台原型"。

走完这七章，这句话应该不再是口号。

Claude Code 真正在定义的，不是一个"更好的补全"，也不是"又一个 IDE"。它在回答一个更底层的问题：

> **一个 coding agent 要真正进入工程现场，需要哪些系统条件？**

答案就是这七章——一个能接触真实环境的身体（终端 + harness），一个让意图可被审查的界面（Plan Mode），一个把真实摩擦变成产品速度的组织方法（antfooding），一套把验证做成能力而非枷锁的可控性设计（sandbox + permission classifier），以及一个让人从执行者变成指挥者的协作模型（human-agent team）。

<figure class="cc-fig">
  <img src="/claude-code/essay/seven-layers.png" alt="七个系统条件向中心收束成一个核心判断的示意" />
  <figcaption>图 4 · 七章 / 五个系统条件，最终都收束到同一个判断：一个 coding agent 要进入工程现场，需要哪些系统条件（概念示意插画，非数据图）</figcaption>
</figure>

### 一个必须承认的边界

但在收尾之前，得诚实地说清楚这篇特稿的视角边界。本文的证据绝大部分来自 Anthropic 内部——Boris、Cat、Fiona、Thariq，以及 Anthropic 自己的官方材料。这是一篇**从内部视角解剖 Claude Code** 的文章，不是一份中立的行业评估。竞品（Cursor、Codex、Aider、Devin）有自己的、同样有力的叙事，本文没有同等篇幅去展开它们`[^competitors-note]`。Karpathy 的 vibe coding 批判也只是被引用，没有被充分辩论。

换句话说：这篇文章解释了 Claude Code **为什么这样设计**，但没有、也不可能证明它**一定会赢**。读者应当带着这个前提去判断。

### 不要看今天，看六个月后

Boris 在 YC 访谈里说过一句很适合收尾的话，关于他做产品的底层信念：

> "We don't build for the model of today. We build for the model six months from now." —— Boris，YC 访谈 `[A]`

但同样是他，在 Scale AI 的炉边对话里给出了一个更克制、更接近真实工作状态的注脚——这个领域变化太快，长计划是奢侈的：

> "This space is changing too fast. The exponential is crazy. You just have to hang on and plan a little bit at a time." —— Boris，Scale AI `[A]`

> "We plan on a weekly or monthly cycle. We don't have a one-year plan." —— 同上 `[A]`

而在 Big Technology 访谈里，他提醒每一个想用这套工具的人，保持一种"初学者心态"——因为下一个模型可能突然把之前做不到的事做对：

> "You always need this beginner mindset to retry the technology and use it for a thing it was not good at before, because the next model might just do it perfectly right." —— Boris，Big Technology `[A]`

> "Fundamentally what people are missing in this conversation is, in the end it's a person that has to talk to Claude to ask Claude to do this thing." —— 同上 `[A]`

最后这句尤其值得记住。无论 agent 多自治，**最终还是有一个具体的人，在用自然语言对它说出那个意图**。那个人要问对问题、要审对计划、要守住边界——这才是"coding is solved 之后，工程师还剩什么"的真正答案。

剩下的，不是写代码。是设计这个工作台，问对问题，并决定让 agent 在里面，走多远。

[^karpathy-vibe]: Andrej Karpathy 推文，2025-02-02，"vibe coding" 定义，https://x.com/karpathy/status/1886192184808149383 ，accessed 2026-06-29。
[^clue-case]: Anthropic 官方博客，How Anthropic's cybersecurity team built a threat detection platform with Claude Code，https://claude.com/blog/how-anthropic-uses-claude-cybersecurity ，accessed 2026-06-29。数据（12,000 次查询 / 27,000 次工具调用 / 1,870 小时 / 误报 33%→7%）来自该案例。
[^swebench]: SWE-bench Verified 公开排行榜，https://www.swebench.com/ ，accessed 2026-06-29。分数：Claude 3.5 Sonnet ≈49%、Sonnet 4 72.7%、Opus 4 72.5%、4.5 Opus 76.8%。
[^human-agent-teams]: Anthropic/Claude 官方博客，Building effective human-agent teams，2026-06-24，https://claude.com/blog/building-effective-human-agent-teams ，accessed 2026-06-29。
[^multi-agent]: Anthropic 工程博客，How we built our multi-agent research system，2025-06-13，https://www.anthropic.com/engineering/multi-agent-research-system ，accessed 2026-06-29。其中报告 orchestrator-worker 架构相比单 agent 取得约 90.2% 的性能提升。
[^competitors-note]: 竞品一手资料可见各官方渠道：Cursor（cursor.com/blog）、OpenAI Codex、Aider（aider.chat）、Devin（Cognition）。本文不做等深度展开。
[^aider]: Aider 官网，https://aider.chat/ ，accessed 2026-06-29。terminal-first 开源 AI 结对编程工具，2023 年由 Paul Gauthier 发起。

---

<h2 id="evidence-table">附录 · 证据表</h2>

本文每个关键判断的证据等级与支撑来源，由 `claims.json` + `sources.json` 程序生成（`npm run build:essay-evidence-table`），杜绝手工漂移。**A** = 作者/官方直接原话，**B** = 多材料归纳，**C** = 本文分析判断（可争议）。A 级里访谈原话（A¹）与官方文档（A²）均已逐条可核验。

<!-- EVIDENCE-TABLE:START -->
<!-- 由 scripts/build-essay-evidence-table.mjs 自动生成，勿手改 -->

### A 级 · 作者访谈 / 官方直接原话

引号内为逐字稿原文，可在对应访谈核验。

- **Claude Code 的第一性原理不是 IDE，而是 terminal-native agent harness。**
  - [Claude Code: Anthropic's Agent in Your Terminal](https://www.latent.space/p/claude-code) · Cat Wu+Boris Cherny · 2025-05-07
  - [Claude Code & the evolution of agentic coding](https://www.youtube.com/watch?v=Lue8K2jqfKk) · Boris Cherny · 2025-07-04
  - [Inside Claude Code With Its Creator Boris Cherny](https://www.youtube.com/watch?v=PQU9o_5rHC4) · Boris Cherny · 2026-02-17
- **Claude Code 团队最重要的产品方法是 antfooding。**
  - [Inside Claude Code: How an AI Native Team Actually Works](https://creatoreconomy.so/p/inside-claude-code-how-an-ai-native-actually-works-cat-wu) · Cat Wu · 2025-09-14
  - [How to Use Claude Code Like the People Who Built It](https://every.to/podcast/how-to-use-claude-code-like-the-people-who-built-it) · Cat Wu+Boris Cherny · 2025-10-29
  - [How Anthropic's product team moves faster than anyone else](https://www.lennysnewsletter.com/p/how-anthropics-product-team-moves) · Cat Wu · 2026-04-23
- **Plan Mode 是把 agent 从“立刻执行”改造成“先建立可审查意图”的关键交互。**
  - [Claude Code & the evolution of agentic coding](https://www.youtube.com/watch?v=Lue8K2jqfKk) · Boris Cherny · 2025-07-04
  - [How to Use Claude Code Like the People Who Built It](https://every.to/podcast/how-to-use-claude-code-like-the-people-who-built-it) · Cat Wu+Boris Cherny · 2025-10-29
- **Claude Code 越自治，sandbox、权限分类器和审计越成为产品能力的一部分。**
  - [How Anthropic's cybersecurity team built a threat detection platform with Claude Code](https://claude.com/blog/how-anthropic-uses-claude-cybersecurity) · Jackie Bow · 2026-05
  - [Fireside Chat with Boris Cherny](https://www.youtube.com/watch?v=Z47vatpsGPI) · Boris Cherny · 2026-06
  - [How Claude Code Claude Codes](https://www.theverge.com/podcast/883604/claude-code-ai-future-creator-privacy-vergecast) · Boris Cherny · 2026-06

### B 级 · 多材料归纳

非单句原话，由多条材料共同指向。

- **Claude Code 的起点更像内部 side project，而不是一开始就被规划好的大产品。**
  - [Inside Claude Code With Its Creator Boris Cherny](https://www.youtube.com/watch?v=PQU9o_5rHC4) · Boris Cherny · 2026-02-17
  - [Reflecting on a year of Claude Code](https://www.youtube.com/watch?v=Hth_tLaC2j8) · Boris Cherny+Cat Wu · 2026-06
  - [Boris Cherny on how his career grew](https://www.developing.dev/p/boris-cherny-creator-of-claude-code) · Boris Cherny · 2025-12
- **Agent 的瓶颈不是提示词，而是上下文工程和外部工作台。**
  - [Claude Code & the evolution of agentic coding](https://www.youtube.com/watch?v=Lue8K2jqfKk) · Boris Cherny · 2025-07-04
  - [Claude Agent SDK Full Workshop](https://www.youtube.com/watch?v=TqC1qOfiVcQ) · Thariq Shihipar · 2026
  - [Building Claude Code with Boris Cherny](https://newsletter.pragmaticengineer.com/p/building-claude-code-with-boris-cherny) · Boris Cherny · 2026-03-04
- **“Coding is solved”不是工程师消失，而是代码生产门槛和组织瓶颈重排。**
  - [Head of Claude Code: What happens after coding is solved](https://www.lennysnewsletter.com/p/head-of-claude-code-what-happens) · Boris Cherny · 2026-02-19
  - [Claude Code's creator on the end of the software engineer](https://www.platformer.news/boris-cherny-interview-ai-jobs/) · Boris Cherny · 2026-05-26
  - [What happens after coding is solved?](https://www.lennysnewsletter.com/p/building-the-most-ai-pilled-engineering) · Fiona Fung · 2026-06-21
- **Subagents 把 Claude Code 从单次对话扩展为可并行探索的任务系统。**
  - [Inside Claude Code With Its Creator Boris Cherny](https://www.youtube.com/watch?v=PQU9o_5rHC4) · Boris Cherny · 2026-02-17
  - [Claude Code Head Boris Cherny: Insane Growth, Tokenmaxxing, AI Agents' Next Frontier](https://www.youtube.com/watch?v=Z6IT4gjrcPE) · Boris Cherny · 2026-05-20
  - [Claude Agent SDK Full Workshop](https://www.youtube.com/watch?v=TqC1qOfiVcQ) · Thariq Shihipar · 2026
- **Claude Code 的产品速度来自更短的反馈回路，而不是更多流程。**
  - [Inside Claude Code: How an AI Native Team Actually Works](https://creatoreconomy.so/p/inside-claude-code-how-an-ai-native-actually-works-cat-wu) · Cat Wu · 2025-09-14
  - [How Anthropic's product team moves faster than anyone else](https://www.lennysnewsletter.com/p/how-anthropics-product-team-moves) · Cat Wu · 2026-04-23
  - [Anthropic's Cat Wu says AI will anticipate your needs](https://techcrunch.com/2026/05/13/anthropics-cat-wu-says-that-in-the-future-ai-will-anticipate-your-needs-before-you-know-what-they-are/) · Cat Wu · 2026-05-13
- **Claude Code 的终局叙事正在从个人效率工具转向 human-agent team。**
  - [How Claude Code Claude Codes](https://www.theverge.com/podcast/883604/claude-code-ai-future-creator-privacy-vergecast) · Boris Cherny · 2026-06
  - [What happens after coding is solved?](https://www.lennysnewsletter.com/p/building-the-most-ai-pilled-engineering) · Fiona Fung · 2026-06-21
  - [Anthropic's Cat Wu says AI will anticipate your needs](https://techcrunch.com/2026/05/13/anthropics-cat-wu-says-that-in-the-future-ai-will-anticipate-your-needs-before-you-know-what-they-are/) · Cat Wu · 2026-05-13

### C 级 · 本文分析判断（可争议）

本文自己的判断，被 A/B 级证据支持，但不伪装成作者原话。

- **Claude Code、Cursor、Codex 的竞争不是“谁补全更好”，而是谁定义 agent 的工作场。**
  - [Claude Code Head Boris Cherny: Insane Growth, Tokenmaxxing, AI Agents' Next Frontier](https://www.youtube.com/watch?v=Z6IT4gjrcPE) · Boris Cherny · 2026-05-20
  - [Claude Code's creator on the end of the software engineer](https://www.platformer.news/boris-cherny-interview-ai-jobs/) · Boris Cherny · 2026-05-26
  - [Boris Cherny on building Claude Code](https://www.youtube.com/watch?v=RkQQ7WEor7w) · Boris Cherny · 2026-06
- **访谈音频和字幕是复核语气与上下文的素材库，不应替代原始来源链接。**
  - [Claude Code: Anthropic's Agent in Your Terminal](https://www.latent.space/p/claude-code) · Cat Wu+Boris Cherny · 2025-05-07
  - [Reflecting on a year of Claude Code](https://www.youtube.com/watch?v=Hth_tLaC2j8) · Boris Cherny+Cat Wu · 2026-06
  - [What happens after coding is solved?](https://www.lennysnewsletter.com/p/building-the-most-ai-pilled-engineering) · Fiona Fung · 2026-06-21

<!-- EVIDENCE-TABLE:END -->

> C 级是本文自己的判断，被 A/B 级证据支持，但不伪装成作者原话。欢迎质疑。

---

*本文是「Claude Code 的一切」专题站的深度长文主干。每个判断都可以在专题站的研究地图里追到对应的 source、claim 与时间线节点。*
