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

这不是demo词，是日常。Pragmatic Engineer 的访谈给出了更宏观的数字：Claude Code 平均写出了 Anthropic 内部约 80% 的代码 `[A]`。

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

这是所有"vibe coding"（凭感觉让 AI 写代码）批评者的核心顾虑。而 Claude Code 的回答是：**自治和可控不是对立的，相反，越是要让它自治，越是要把可控性做成产品能力本身**。

Boris 在 AI Engineer talk 里反复强调的，其实不是"让 agent 写代码"，而是"**给 agent 一个可以验证的目标，让它自己迭代**"：

> "If there's some way to verify the output, like a unit test, integration test, a way to screenshot in your iOS simulator, a way to screenshot in puppeteer... If it can see the output and you let it iterate, the result will be much better." —— Boris，AI Engineer talk `[A]`

> "Give it some kind of target to iterate against." —— 同上 `[A]`

他甚至给出了一个具体的 TDD 工作流：让 Claude 先写测试（明确告诉它测试现在不会过），commit，再写代码，再 commit `[A]`。这里的深意是：**验证不再是人去检查 agent 的产出，而是把验证本身变成 agent 迭代循环的一部分**。

而在权限和安全层面，Claude Code 官方的回顾里有一个很有意思的反直觉观点——关于 auto mode（自动批准权限）：

> "The first time someone pitched it, I was like, route the prompt for a model? No way. That's not going to work. And then it actually turns out empirically, it works really, really well." —— Anthropic 官方回顾 `[A]`

> "We feel that auto mode is more safe than reading every single permission prompt, because it means that your only paying attention to the most important thing." —— 同上 `[A]`

这是一个深刻的洞察：**让人审查每一个权限提示，反而更不安全**——因为人会疲劳、会无脑点同意。把常规的放行交给一个分类器，只在真正重要的决策点叫醒人类，反而让人保持警觉。这就是 Boris 说的"route the prompt for a model"——用一个模型来做权限分类。

> "Security is one of these things. Like you can talk about it and then it's a totally different thing to actually do it correctly." —— Anthropic 官方回顾 `[A]`

> "It's just all about like always red teaming, always pentesting, always looking, always having a threat model." —— 同上 `[A]`

`[C]` **本文判断**：这正是 Claude Code 和普通"vibe coding"的分界线。vibe coding 是放手让它写，然后祈祷；Claude Code 的产品哲学是——**agent 负责产生变化，人类和系统负责验证变化**。sandbox、permission classifier、audit trail、checkpoint、rollback，这些不是"限制 agent 的枷锁"，而是"让 agent 能被放心地放出去做长任务"的前提条件。这是本文分析，由 Boris 的验证迭代论述 + 官方安全论述支撑。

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

他甚至用 Claude Code 的 `/loop` 功能，让 cron 定时跑一些自治任务——比如盯着他的 PR、修 CI、自动 rebase、处理 flaky test `[A]`。

这已经不是"一个人用工具"，而是"**一个人指挥一支多 agent 团队**"。而这恰恰是 Claude Code 2026 年 6 月那篇官方博客《Building effective human-agent teams》的方向——从 single-player agent，延伸到多人类、多 agent 的 team workspace `[A]`。

但 Fiona 也指出了这种转变的代价，一个很少被讨论的维度——**孤独**：

> "It can start being a lonely experience cuz we all started just working with our agent so much." —— Fiona Fung，Lenny's Podcast `[A]`

`[C]` **本文判断**：Claude Code 的终局叙事，不是"取代工程师"，而是把工程师从"执行者"重构为"agent 工作系统的设计者与指挥者"。这个迁移的真正难题不在技术，而在组织——怎么重新定义 code review、怎么设定 agent 可自治的边界、怎么让人在 agent 军队里仍然保持协作感和责任感。这是本文分析，但被 Boris 的多 agent 日常 + Fiona 的组织观察双重支撑。

---

## 尾声：Claude Code 真正在定义的东西

回到开头那张线框图，回到那个首屏强判断——"不是一个更聪明的补全工具，而是 AI-native engineering 的工作台原型"。

走完这七章，这句话应该不再是口号。

Claude Code 真正在定义的，不是一个"更好的补全"，也不是"又一个 IDE"。它在回答一个更底层的问题：

> **一个 coding agent 要真正进入工程现场，需要哪些系统条件？**

答案就是这七章——一个能接触真实环境的身体（终端 + harness），一个让意图可被审查的界面（Plan Mode），一个把真实摩擦变成产品速度的组织方法（antfooding），一套把验证做成能力而非枷锁的可控性设计（sandbox + permission classifier），以及一个让人从执行者变成指挥者的协作模型（human-agent team）。

Boris 在 YC 访谈里说过一句很适合收尾的话，关于他做产品的底层信念：

> "We don't build for the model of today. We build for the model six months from now." —— Boris，YC 访谈 `[A]`

这句话既是 Claude Code 的产品哲学，也是这篇特稿想留给读者的判断：**理解 Claude Code，不要看它今天能做什么，要看它为"六个月后的模型"搭好了什么样的工作台。**

而那个工作台——agent 的 harness、可审查的 Plan Mode、验证层、human-agent team——恰恰就是"coding is solved 之后，工程师还剩下什么"这个问题的答案本身。

剩下的，不是写代码。是设计这个工作台，并决定让 agent 在里面，走多远。

---

## 附录 · 证据表

本文使用的全部一手来源，按证据等级分组。

### A 级 · 作者访谈 / 官方直接原话

| 来源 | 人物 | 日期 | 本文引用处 |
|---|---|---|---|
| Sequoia《Why coding is solved》炉边对话 | Boris Cherny | 2026 | 序章（100% 代码 / 150 PRs）、第六章（多 agent 军队、loops） |
| Pragmatic Engineer《Building Claude Code》 | Boris Cherny | 2025 | 序章（80% 数据）、第二章（harness 定义）、第三章（Plan Mode 工作流） |
| Latent Space《Claude Code: Agent in Your Terminal》 | Boris Cherny + Cat Wu | 2025-05 | 第一章（终端访问力、Unix utility、CSV 管道） |
| YC《Inside Claude Code》 | Boris Cherny | 2025 | 第一章（CLI 起源、反直觉）、起源故事（2024-09 原型、DAU 垂直增长）、尾声（为六个月后的模型而建） |
| AI Engineer World's Fair talk | Boris Cherny | 2025-07 | 第二章（CLAUDE.md、教 agent 用工具）、第三章（Plan Mode 发布、验证迭代、TDD） |
| Behind the Craft / Peter Yang | Cat Wu | 2025-09 | 第一章（终端极简）、第三章（Plan Mode 起源内幕）、第四章（反馈密度、优先级） |
| Every AI I Use Like Builders / Dan Shipper | Cat Wu + Boris Cherny | 2025-10 | 第四章（antfooding 70-80%、demos 是货币） |
| Lenny's Podcast（Cat） | Cat Wu | 2025 | 第四章（6 个月→1 天、launch room、research preview） |
| Lenny's Podcast（Fiona） | Fiona Fung | 2026 | 第六章（8 倍 ship、high agency、孤独感） |
| Anthropic 官方回顾《Reflecting one year》 | 官方 | 2026 | 第五章（auto mode、安全 red teaming） |
| Anthropic 官方博客《Building effective human-agent teams》 | 官方 | 2026-06-24 | 第六章（team workspace 方向） |

### B 级 · 多材料归纳（非单句原话，多条材料共同指向）

- **harness 的完整组成**（文件系统/shell/git/tests/permissions/MCP/hooks/CLAUDE.md/sandbox）：由第二章多条 Boris 原话 + Thariq Agent SDK workshop 共同指向。
- **"瓶颈是上下文工程而非 prompt"**：Boris 多段关于 CLAUDE.md 与"教 agent 用工具"的论述归纳。
- **Explore → Plan → Execute → Verify 循环**：Boris 在 AI Engineer talk + Pragmatic Engineer 的工作流描述归纳。
- **antfooding = 短反馈循环替代猜测**：Cat 在 Behind the Craft + Every AI + Lenny 多段归纳。
- **工程师职责迁移**：Boris（coding is solved 表态）+ Fiona（high agency / 8x ship）共同指向。

### C 级 · 本文分析判断（可争议）

- "终端是能力优先于形态的有意识选择"（第一章）
- "Plan Mode 把意图变成可审查对象"（第三章）
- "antfooding 把产品决策外包给摩擦频率"（第四章）
- "验证是能力而非枷锁，是与 vibe coding 的分界"（第五章）
- "终局是从执行者到 agent 工作系统指挥者的迁移"（第六章）

> 这些是本文自己的判断。它们被 A/B 级证据支持，但不伪装成作者原话。欢迎质疑。

---

*本文是「Claude Code 的一切」专题站的深度长文主干。每个判断都可以在专题站的研究地图里追到对应的 source、claim 与时间线节点。*
