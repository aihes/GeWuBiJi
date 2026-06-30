# Claude Code 解剖 · 视频分镜脚本（v1）

> 配套特稿 `/claude-code/essay`。本文件是 18–22 分钟纪录片式视频论文的制作脚本：分镜表 + 旁白逐字稿 + 原声切片清单 + 资产清单。
> 状态：v1 草案，待导演/剪辑反馈。

---

## 0. 制作概要（One-pager）

| 项 | 设定 |
|---|---|
| 体裁 | 旁白驱动的视频论文（video essay），纪录片式真实原声切片 |
| 时长 | 主版 18–22 分钟；另剪 3 条 60–90s 竖版切片 |
| 语言 | 中文旁白 + 英文原声（原声配中英字幕） |
| 平台 | B站 / YouTube（主），竖版切片投视频号/Reels/Shorts |
| 命题（spine） | Claude Code 真正在定义的不是更聪明的补全，而是 agent 能长期、可控、可验证住进工程现场的工作台 |
| 视觉调性 | 李子黑 `#131019` + 鸢尾紫 `#A78BFA`，与站点/插画一致；终端录屏 + 档案馆卡片 |
| 招牌语言 | 「证据上屏」：每个判断右下角浮来源芯片（A 紫 / B 琥珀 / C 朱红），结尾汇总成证据墙 |
| 元结构 | 全片节奏复刻 Explore → Plan → Execute → Verify（视频自身也在探索→判断→执行→验证） |
| 核心资产 | 18 篇访谈真实音频（661MB）+ 4 张插画 + 2 张机制 SVG + 循环动画 + 时间线 |
| 真风险 | 作者原声公开再分发授权（发布前确认；退路：专业配音读引文 + 来源芯片） |

---

## 1. 分镜脚本表

> 列：场 | 时长 | 画面 | 声音（旁白 / 原声 / 音乐 / 音效） | 字幕 | 证据芯片
> 时间码为累计，便于粗剪。

### 冷开场 · 0:00–0:35（用不舒服的事实抓人）

| 场 | 画面 | 声音 | 字幕 | 证据 |
|---|---|---|---|---|
| C1 0:00 | 黑屏，紫色终端光标闪烁，敲击声 | 音效：键盘 + 低频嗡 | `claude code 解剖` | — |
| C2 0:04 | Boris 半身/音频波形动 | **原声（Boris）**："The model writes 100% of my code." | 同上 + 来源芯片 | A · Sequoia · 2026-05 |
| C3 0:10 | 数字砸屏（紫）：**150 PRs / 天**、**~80% Anthropic 代码由 agent 写**；右侧 SWE-bench 49%→76.8% 曲线一闪 | 音效：砸击 + 上升音 | 数字 + `SWE-bench 49%→76.8%` | A · Sequoia / Pragmatic Engineer / SWE-bench |
| C4 0:22 | 切紫色档案馆主视觉，标题浮出 | **旁白**："这不是一篇贩卖焦虑的视频。我们要认真解剖一件事——" | 同上 | — |
| C5 0:30 | 标题定格 + 副标题 | 音乐入（冷电子，低饱和） | **Claude Code 解剖：当 agent 写了 80% 的代码，工程师还剩什么** | — |

### 第一幕 · 意外（为什么是终端）4:00 段落

| 场 | 画面 | 声音 | 字幕 | 证据 |
|---|---|---|---|---|
| 1.1 | 时间线动画：AutoGPT(2023) → Aider → Devin → Copilot CLI → Claude Code(2024-09) 逐个点亮 | 旁白："terminal-first 的 coding agent，不是 Claude Code 发明的。它站在一条更长的线上。" | 时间线节点 | C · 本文 |
| 1.2 | 终端 vs IDE 能力边界对比图 | **原声（Boris）**："Because it runs in the terminal, it has access to a bunch of stuff... it can run bash commands, see all the files..." | 同上 | A · Latent Space · 2025-05 |
| 1.3 | YC 访谈音频波形 + 早期 Slack/demo 复原画面 | **原声（Boris）**："We started with the CLI because it was the cheapest thing... it just kind of stayed there." + "It was an accident." | 同上 | A · YC · 2026-02 |
| 1.4 | 内部 DAU 垂直增长曲线动画 | 旁白："2024 年 9 月一个周末的原型，内部 DAU 垂直增长。Dario 都问：你是不是逼工程师用？" | DAU 曲线 | A · YC |
| 1.5 | 落点卡：**「终端 = agent 第一次有了身体」** | 旁白收束 | 同上 | C · 本文 |

### 第二幕 · 身体（harness + Plan Mode）~7 分钟（全片重心）

| 场 | 画面 | 声音 | 字幕 | 证据 |
|---|---|---|---|---|
| 2.1 | harness 插画动起来：模型核心 → 工具节点连线点亮 | **原声（Boris）**："The model is its own thing. You give it tools... you don't make it a component of this larger system." | 同上 | A · Pragmatic Engineer |
| 2.2 | CLAUDE.md 文件特写 + 「教 agent 用工具」动效 | **原声（Boris）**："Give it bash tools, MCP tools... put it in the CLAUDE.md. That's all it takes." | 同上 | A · AI Engineer talk · 2025-07 |
| 2.3 | **循环动画主视觉登场**（Explore→Plan→Execute→Verify，脉冲沿路径流动） | 旁白："这就是 Claude Code 的核心循环。" + 音乐律动对齐 | 循环四步 | B · 多材料归纳 |
| 2.4 | Plan Mode 插画：模糊意图 → 结构化计划卡 | **原声（Cat）**："We kept being resistant to adding plan mode... enough users said they wanted it that we caved." | 同上 | A · Behind the Craft · 2025-09 |
| 2.5 | 计划卡被人类「审阅/否决」的交互演示（终端录屏） | 旁白："Plan Mode 不是让 agent 慢一点，是把意图变成人类可审查的对象。" | 同上 | C · 本文 |
| 2.6 | 落点卡：**「可控，才敢放手做长任务」** | 旁白收束 | 同上 | C · 本文 |

### 第三幕 · 代价与终局 ~6 分钟

| 场 | 画面 | 声音 | 字幕 | 证据 |
|---|---|---|---|---|
| 3.1 | Karpathy 推文截图浮出 | **旁白读**："give in to the vibes, embrace exponentials, and forget that the code even exists."（Karpathy 原推） | 同上 | A · Karpathy · 2025-02-02 |
| 3.2 | permission-classifier 流程图动起来：请求→分类器→放行/叫醒人类 | **原声（Boris）**："The human in the loop was supposed to improve security. But it's hurting security... prompt fatigue, people just say yes." | 同上 | A · Scale AI · 2026-06 |
| 3.3 | Jackie Bow 安全案例：CLUE 平台数据（12k 查询 / 误报 33%→7%） | **原声（Jackie Bow）**："The key is giving Claude boundaries... while leaving the strategy open." + "Every investigation can be audited." | 数据 + 原声 | A · Anthropic 安全博客 |
| 3.4 | 竞品对比表浮出（Claude Code/Cursor/Codex/Aider/Devin） | 旁白："竞争不是谁补全更好，而是谁定义 agent 的工作场。" | 对比表 | C · 本文 |
| 3.5 | 一个人类节点，周围亮起成百上千紫色 agent 节点（human-agent-team 插画动效） | **原声（Boris）**："Every night I have a few thousand agents doing deeper work." | 同上 | A · Sequoia |
| 3.6 | agent 节点渐暗，留一个孤零零的人类节点 | **原声（Fiona）**："It can start being a lonely experience, cuz we all started just working with our agent so much." | 同上 | A · Lenny(Fiona) · 2026-06 |
| 3.7 | 落点卡：**「工程师从执行者，变成 agent 工作系统的指挥者」** | 旁白收束 | 同上 | C · 本文 |

### 收尾 · 2 分钟

| 场 | 画面 | 声音 | 字幕 | 证据 |
|---|---|---|---|---|
| E1 | 七层 → 一个核心 的插画，向中心收束 | 旁白："七章，五个系统条件，收束到同一个判断。" | 同上 | C · 本文 |
| E2 | Boris 克制特写/波形 | **原声（Boris）**："We don't build for the model of today. We build for the model six months from now." + "We plan on a weekly or monthly cycle. We don't have a one-year plan." | 同上 | A · YC / Scale AI |
| E3 | 黑屏，一行字浮出 | 旁白（最后一句话）：**"剩下的不是写代码。是设计这个工作台，并决定让 agent 在里面，走多远。"** | 同上 | — |
| E4 | 证据墙（全部来源芯片汇聚）+ 站点 + 资料包二维码 | 音乐收 | `aihe.space/claude-code/essay · 每条判断可追溯` | — |

---

## 2. 旁白完整逐字稿（中文，配音用）

> 原声切片（英文）由本人原声呈现，不进旁白稿；旁白只承担"桥"。下文 【原声：X】 处插入对应切片。

**冷开场**
【原声：Boris · "The model writes 100% of my code."】
（数字砸屏）
这不是一篇贩卖焦虑的视频。我们要认真解剖一件事——一个能读你代码、改你文件、跑你测试的 agent，凭什么能被放心地放进真实的工程现场？

**第一幕 · 意外**
terminal-first 的 coding agent，不是 Claude Code 发明的。它站在一条更长的线上——AutoGPT、Aider、Devin，都在它之前。【原声：Boris · terminal 访问力】但 Boris 一开始，根本没打算做产品。
【原声：Boris · "cheapest thing" + "accident"】
一个周末的原型，给了终端和代码执行之后，内部 DAU 垂直增长。连 Dario 都问：你是不是逼工程师在用？终端，让 agent 第一次有了身体。

**第二幕 · 身体**
很多人以为 Claude Code 厉害是因为模型聪明。但作者们反复说：模型只是大脑，工作台才是身体。
【原声：Boris · harness 定义】
这套工作台，包括文件系统、shell、git、测试、权限、MCP、CLAUDE.md、sandbox。最被低估的是 CLAUDE.md。
【原声：Boris · 教 agent 用工具】
（循环动画）这就是它的核心循环：探索、计划、执行、验证。其中 Plan Mode 最有意思——团队一开始是抗拒它的。
【原声：Cat · 抗拒 Plan Mode】
Plan Mode 不是让 agent 慢一点，是把意图变成人类可读、可改、可否决的对象。可控，才敢放手做长任务。

**第三幕 · 代价与终局**
但放手，是有代价的。Karpathy 造了一个词。
【旁白读 Karpathy · "forget that the code even exists"】
"忘掉代码存在"——这句刺中了焦虑。Claude Code 的回答是：把验证做进产品。
【原声：Boris · prompt fatigue】
人审每一条权限，反而更不安全——因为会疲劳、会无脑点同意。所以 auto mode 把常规放行交给分类器，只在重要决策点叫醒人类。
【原声：Jackie Bow · boundaries + audit】
（竞品表）竞争不是谁补全更好，而是谁定义 agent 的工作场。
（agent 军队）Boris 现在的日常，不是一个 agent，而是一支军队。
【原声：Boris · 几千个 agent】
但 Fiona 指出了一个很少被讨论的代价。
【原声：Fiona · lonely】
工程师，正在从执行者，变成 agent 工作系统的指挥者。

**收尾**
七章，五个系统条件，收束到同一个判断。
【原声：Boris · 六个月后的模型 + 周/月计划】
剩下的不是写代码。是设计这个工作台，并决定让 agent 在里面，走多远。

---

## 3. 原声切片清单（18 篇可用音频，按出场序）

| # | 切片文本（定位用） | 来源访谈 | 音频文件位置（素材库 items/…/） | 时长建议 |
|---|---|---|---|---|
| 1 | "The model writes 100% of my code." | 15-sequoia | `15-…/audio/` | 4s |
| 2 | terminal 访问力（bash/files） | 01-latent-space | `01-…/audio/*.mp3` | 8s |
| 3 | "cheapest thing" + "accident" | 06-yc | `06-…/audio/*.m4a` | 10s |
| 4 | harness 定义（model is its own thing） | 08-pragmatic-engineer | **无音频** → 用 06/02 替代或配音 | 8s |
| 5 | 教 agent 用工具（CLAUDE.md） | 02-ai-engineer | `02-…/audio/*.m4a` | 10s |
| 6 | 抗拒 Plan Mode（we caved） | 03-behind-the-craft | `03-…/audio/*.m4a` | 12s |
| 7 | prompt fatigue（hurting security） | 16-scale-ai | `16-…/audio/*.m4a` | 10s |
| 8 | boundaries + audit（Jackie Bow） | 20-jackie-bow | `20-…/audio/*.m4a` | 12s |
| 9 | 几千个 agent（every night） | 15-sequoia | `15-…/audio/*.m4a` | 6s |
| 10 | "lonely experience"（Fiona） | 19-lenny-fiona | `19-…/audio/*.m4a` | 6s |
| 11 | "build for the model six months from now" + 周/月计划 | 06-yc + 16-scale-ai | 同上 | 12s |

> 注：08 Pragmatic Engineer、11 TechCrunch、17 Vergecast 无音频（见 sources.json hasAudio:false）。第 4 切片（harness 定义）缺音频，可从 06-yc 或 02-ai-engineer 找等义原话替代，或该条用旁白+来源芯片。
> 精确定位（哪一分哪一秒）需在剪辑时用逐字稿 `texts/*.txt` 对照音频波形定位。

---

## 4. 视觉资产清单

**已有（直接用）：**
- 4 张 gemini 概念插画（harness / plan-mode / human-agent-team / seven-layers）→ 做成轻微动效（节点点亮、收束）
- 2 张机制 SVG（permission-classifier / orchestrator-worker）→ 做成流程动效
- Explore→Plan→Execute→Verify 循环动画（PixiJS 版已有，可录屏或重制为 AE 版）
- 历史脉络时间线
- 站点紫色调 token（DESIGN.md）

**待制作：**
- 终端录屏（真实 Claude Code 跑一个任务：探索→计划→改→跑测试）
- 来源芯片动效模板（A/B/C 三色，可复用）
- 证据墙收尾合成
- 字幕条（中英双语）
- 配乐（冷电子，低饱和，律动对齐循环动画）

---

## 5. 配乐与音效方向

- **配乐**：冷电子 / ambient techno，低饱和，BPM 与循环动画脉冲对齐（第二幕 2.3 律动同步）。参考情绪：冷静、有推进感、不煽情。
- **音效**：键盘敲击（冷开场）、数字砸击（150 PRs）、节点点亮（ping）、权限分类器分流（whoosh 左右声道分。
- **原声处理**：访谈原声做轻度降噪 + 均衡，保持真实感；原声入/出做 dip（音乐让位）。

---

## 6. 竖版切片（3 条，分发用）

1. **"100% of my code"**（Boris 原声 + 150 PRs 数字）— 60s，冷开场精华。
2. **"我们一开始是抗拒 Plan Mode 的"**（Cat 原声 + 起源内幕）— 75s，产品决策故事。
3. **"prompt fatigue 反而更不安全"**（Boris 原声 + 分类器动效）— 75s，反直觉钩子。

---

## 7. 授权与发布备注

- **原声授权（唯一真风险）**：18 篇音频来自公开访谈/演讲的本地归档，用于视频论文的短切片 + 明确署名，多数情况下属合理使用；但 Latent Space / Lenny / YouTube 等平台的具体再分发条款需逐条确认。**发布前过一遍授权**。
- **退路**：任何一条拿不到授权，退回"专业配音读引文 + 来源芯片"，全片逻辑不受影响，但损失纪录片质感。
- **数据/基准**：SWE-bench 分数、80%/8x 等数字在字幕附来源（已在证据芯片）。
- **署名**：片尾证据墙列出全部来源 + 公开链接，呼应站点"每条判断可追溯"。

---

## 8. 下一步

- [ ] 你确认：中文主版 / 是否同时出英文版 / 配乐版权方向
- [ ] 剪辑师按分镜表粗剪（先用占位画面 + 原声切片对时间码）
- [ ] 我可：①把本脚本同步到飞书协作文档；②写第 2.3 场（循环动画主视觉）的 30 秒逐帧分镜；③生成竖版切片的独立脚本。
