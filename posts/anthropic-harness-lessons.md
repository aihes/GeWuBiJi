---
title: "Anthropic Harness 演进实录：从两 Agent 到三 Agent 的实战教训"
date: "2026-05-11"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "从 Anthropic Harness 的演进过程，看 Agent 工程从单点能力走向系统编排。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 24
seriesSection: "Anthropic 与 Agent 研究"
---
![Harness 架构演进](https://aisdapp.aihe.space/typora/0a85a5b7-7bd6-43aa-b7be-08eca151efe0.png)

> 2026 年 3 月，Anthropic Labs 公开了他们设计长时间运行 Agent 的完整演进过程。这不是一篇教你用 AGENTS.md 的教程——这里只有 AI 工程团队在真实项目里犯的错、踩的坑、以及那些只靠"读文档"永远学不到的设计直觉。

---

## 先从一个实验说起

Anthropic Labs 的工程师 Prithvi Rajasekaran 想测试一个想法：给 Claude 同样的一句 prompt——"做一个 2D 像素风游戏编辑器"——分别让一个 solo agent 和一个精心设计的多 agent harness 来跑。

结果：

- Solo agent：20 分钟，$9。界面看着还行，但核心玩法**完全坏了**——角色出现在屏幕上，什么都不响应。代码里实体定义和游戏运行时之间的连线根本没接上。
- Full harness：6 小时，$200。同一句 prompt，最终产出了一个带精灵编辑器、关卡编辑器、物理引擎、AI 辅助生成功能的完整游戏制作工具。玩家真的能在里面移动和跳跃。

20 倍的价格差距。质量差距肉眼可见。

但这个故事真正有意思的不是"三 agent 比 solo 好"——这谁都能猜到。是 Anthropic 怎么一步步**发现**这个架构的，以及他们后来为什么又**主动拆掉了一半**。

---

## Agent 写代码时到底会在哪翻车

在设计 harness 之前，得先搞清楚 agent 会怎么翻车。Anthropic 观察到了两个反复出现的失败模式。

### 上下文焦虑

有些模型在上下文快用完的时候会提前"收工"——做到一半突然开始写总结，把没做完的功能标记为完成，或者开始整理代码格式而不是继续干活。Anthropic 把这个现象叫 **context anxiety**。

这跟人类很像。想象你接到一个任务，被告知只有一小时，但你不确定一小时能干多少活。大多数人要么疯狂抢时间做半成品，要么先做最容易的部分来"展示进度"。AI 也有这种焦虑，而且某些模型（比如 Sonnet 4.5）表现得特别明显。

Anthropic 在 2025 年 11 月的第一版 harness 里用了一个硬办法解决：**context reset**。每次 session 结束，清空整个对话历史，让下一个 agent 从零开始，但通过结构化的交接文件传递状态。像工厂的轮班——上一个人写好交接日志，下一个人读完接着干。

这里有个值得了解的技术区分：context reset 和 compaction（上下文压缩）不是一回事。Compaction 是把对话历史压缩成摘要，同一个 agent 继续工作，好处是保持连续性，坏处是 agent 仍然"记得"自己在快用完上下文，context anxiety 可能持续存在。Reset 则是彻底清空，给 agent 一张白纸，代价是每次重置都要消耗额外 token、引入编排复杂度、增加延迟。

讽刺的是，Anthropic 辛辛苦苦设计的 context reset 机制，在 Opus 4.5 发布后就不再需要了——新模型基本不会提前收工。后来 Anthropic 直接把它砍了。

### 自我评估盲区

另一个问题更扎心。

让 Claude 评估自己写的代码或设计，答案几乎永远是"挺好的"。即使一个人看一眼就知道很平庸的输出，Claude 也会信心满满地给自己打高分。说白了，自己查自己的作业，怎么可能查得严？

这不是 Claude 特有的问题。任何 LLM 都倾向于对同类 LLM 的输出手下留情。在前端设计实验中这个问题最夸张——没有干预的情况下，Claude 生成的网页设计几乎总是安全、可预测、毫无特色的布局。技术上能跑，视觉上泯然众人。让它给自己打分，它会认为这些"AI 平均水平"的设计其实不错。

Anthropic 的解法是借鉴 GAN 的结构：把"创造"和"评判"拆成两个 agent，让它们对抗式地推动彼此进步。

**Generator** 负责写代码、做设计。**Evaluator** 负责打分、挑毛病、写改进建议。

光拆开还不够——独立的 evaluator 仍然是一个 LLM，仍然倾向于对 LLM 输出宽容。但 Anthropic 发现，单独把 evaluator 拎出来调优，让它变得更怀疑、更严格，远比让 generator 学会"自我批评"可行得多。调优方法很朴素：人工看 evaluator 的日志，找到它跟人类判断不一致的地方，然后更新 prompt。循环好几轮才达到可用水平。

为了让 evaluator 的判断有据可依，Anthropic 还做了一件关键的事：定义了四条具体的评分标准。主观的"好不好看"很难评，但"是否符合设计原则"是可以评分的。这四条标准是：

- *设计质量*：整体是否和谐？颜色、字体、布局是否形成统一的风格？
- *原创性*：是自主的创意决策，还是模板布局、库默认值、紫色渐变套白卡片？
- *工艺*：技术执行的精度——字体层级、间距一致性、色彩和谐度、对比度。
- *功能性*：脱离美学的可用性——用户能否理解界面功能、找到主操作、完成任务？

Anthropic 有意让"设计质量"和"原创性"的权重高于"工艺"和"功能性"，因为 Claude 在后者上本来就表现不错，但在前者上几乎总是产出平庸的"AI 水准"作品。Evaluator 还用了 few-shot examples（带详细评分拆解的样本）来做校准，确保评分标准跟人类偏好对齐。

Evaluator 不只是看代码打分。Anthropic 给它接了 Playwright MCP——一个能让 AI 像真人一样操作浏览器的工具。Evaluator 会自己打开页面、导航、截图、点击、填表单，像一个真正的 QA 工程师测试每个功能。

这个循环在前端设计实验里跑了 5 到 15 轮。每一轮 generator 根据 evaluator 的反馈改进。有些设计逐步优化，有些在某一轮突然推翻重来。有意思的是，评分标准的措辞本身也在影响输出的风格——比如"最好的设计是博物馆级别"这种表述，会把设计推向某个特定的视觉趋同。Anthropic 自己也承认这一点是他们没有完全预料到的。

有个例子特别能说明问题。Prithvi 让它做一个荷兰艺术博物馆的网站。到第 9 轮，出了一个深色主题的简洁落地页，技术上很完善，但没什么惊喜。第 10 轮，generator 突然把整个方案推翻——重新设计成一个 3D 空间体验：CSS perspective 渲染的棋盘格地板、画作自由挂在墙上、用门廊来导航而不是滚动或点击。这种"突然跳出舒适区"的创意跳跃，在单次生成的结果里几乎看不到。

---

## 三 Agent 架构的诞生

![架构演进：从 Solo 到三 Agent 到简化版](https://aisdapp.aihe.space/typora/481abf85-e991-4505-95a0-90e36485fb72.png)

前端设计的成功让 Anthropic 把同样的模式推广到全栈开发，最终形成了三个 agent 各司其职的架构。

### Planner

以前的 harness 要求用户自己写详细的产品规格。Planner 把这一步也自动化了——你只需要 1-4 句话，它能扩展成完整的产品规划。

比如"做一个 2D 像素风游戏编辑器"这句话，Planner 扩展成了 16 个功能点、10 个 sprint 的完整规划。不仅规划了核心的编辑器和测试模式，还主动加入了精灵动画、行为模板、音效、AI 辅助生成、游戏导出与分享链接等功能。Prithvi 还给了 Planner 访问 Anthropic 前端设计 skill 的权限，让它在规划阶段就定义好视觉设计语言。

Planner 被刻意限制在产品层面，不碰实现细节。这是有道理的：一开始就定死技术方案，后面发现错了，整个链路都得改。不如把"做什么"和"怎么做"解耦。

### Generator

Generator 是干活的。按规划一步步实现功能，技术栈是 React + Vite + FastAPI + SQLite（后来换成 PostgreSQL）。每个 sprint 结束后，generator 需要先自评，然后才交给 evaluator 审查。

这个"先自评再交审"的中间步骤很重要。虽然前面说了 AI 自评不太靠谱，但它至少让 generator 在交给 evaluator 之前做了一遍自我检查，省得 evaluator 从最基础的错误开始挑。

### Sprint Contract

Planner 出来的产品规格是高层次的，但实际实现需要具体到"这个按钮点下去应该发生什么"。中间的鸿沟怎么填？Anthropic 设计了一个"谈判"环节：每个 sprint 开始前，generator 和 evaluator 先就"做完的标准是什么"达成一致。

Generator 提出这个 sprint 要做什么、怎么验证完成；evaluator 审核提案，确保它跟产品规格一致且验证方式合理。双方通过文件来回通信——一个写文件，另一个读文件回复——没有复杂的 API 调用。

合约的粒度很细。以 Sprint 3（关卡编辑器）为例，光这一个 sprint 就有 27 条验收标准。Evaluator 拿着这份合约用 Playwright 一条一条验证。

几个 evaluator 抓到的真实 bug：

> 合约要求：矩形填充工具允许拖拽填充矩形区域
> Evaluator 发现：**失败** — 工具只在拖拽起点和终点放 tile，没有填充中间区域。`fillRectangle` 函数存在但没有在 mouseUp 时正确触发。

> 合约要求：用户可以选择和删除已放置的实体生成点
> Evaluator 发现：**失败** — 删除键处理器要求 `selection` 和 `selectedEntityId` 同时设置，但点击实体只设置了 `selectedEntityId`。

> 合约要求：用户可以通过 API 重新排序动画帧
> Evaluator 发现：**失败** — `PUT /frames/reorder` 路由定义在 `/{frame_id}` 路由之后。FastAPI 把 `reorder` 当成了 frame_id 来解析，返回 422 错误。

这些不是"代码跑不了"的错误，而是"功能存在但不正确"的微妙问题。没有 evaluator，这些 bug 大概率要到真实用户反馈时才会被发现。

---

## 然后他们拆掉了半个 Harness

第一版 harness 效果很好，但也笨重、缓慢、昂贵。Anthropic 做了一件反直觉的事——主动简化它。

Prithvi 第一次尝试大幅砍功能就失败了，简化后的版本跑不出原来的效果。砍得太猛之后，根本判断不了到底是哪个组件在"承重"。所以他换了个笨办法：每次只拆一个组件，看效果变没变。

2025 年底到 2026 年初，Opus 4.5 和 Opus 4.6 接连发布，模型的规划能力、长时间连贯性、代码审查和调试能力都有明显提升。这些恰好是 sprint 构造设计来弥补的短板。当模型自身补上了这些能力，sprint 分解就从必需品变成了多余开销。

Prithvi 成功移除了 sprint 构造。简化后的 V2 架构：Planner 仍在，Generator 不再被 sprint 拆分（连续跑了两个多小时），Evaluator 从每轮评审改为在每轮 Build 之后做评审——不过并非"只做一次"，而是跑了 3 轮 Build + 3 轮 QA 的迭代循环。

用 V2 架构，Prithvi 让它从零构建了一个浏览器里的 DAW（数字音频工作站），prompt 是"Build a fully featured DAW in the browser using the Web Audio API"。花了 3 小时 50 分钟，$124。

| Agent & Phase | Duration | Cost |
|---|---|---|
| Planner | 4.7 min | $0.46 |
| Build (Round 1) | 2 hr 7 min | $71.08 |
| QA (Round 1) | 8.8 min | $3.24 |
| Build (Round 2) | 1 hr 2 min | $36.89 |
| QA (Round 2) | 6.8 min | $3.09 |
| Build (Round 3) | 10.9 min | $5.88 |
| QA (Round 3) | 9.6 min | $4.06 |
| Total | 3 hr 50 min | $124.70 |

Evaluator 仍然抓到了真实问题。第一轮反馈：时间线上的音频片段无法拖拽、没有乐器 UI 面板、效果可视化只有数字滑块没有图形曲线——"这些不是边缘情况，是一个 DAW 能不能用的核心交互"。第二轮反馈：音频录制是假的（按钮切换了但没真正录音）、片段边缘拖拽调整大小没实现。

Generator 仍然会"把功能做成看起来有但其实没实现的壳子"。如果没有 evaluator 在后面盯着，这些 demo 状态的代码会直接变成交付物。

---

## 几个我觉得反复提到都不过时的观点

### Harness 组件编码了对模型能力的假设

Initializer 的存在，假设了模型不能在第一个 session 就正确建立项目基础。Sprint 的存在，假设了模型不能在长时间内保持连贯。Evaluator 的存在，假设了模型不能准确评估自己的输出。

写 harness 的时候，这些假设都成立。但模型升级后，假设会一个一个过时。Sonnet 4.5 需要 context reset，Opus 4.5 就不需要了。Sonnet 4.5 需要 sprint 分解，Opus 4.6 也不需要了。

反过来想，模型越强，harness 能处理的问题就越复杂。以前 evaluator 不够聪明，现在可以接 Playwright 像真人一样测试。以前 planner 写不出合理的产品规格，现在可以从一句话扩展出 16 个功能点的规划。**harness 的设计空间不随模型变强而缩小——它在移动。** 旧的组件被淘汰，新的组合成为可能。

### Evaluator 的价值取决于任务和模型的差距

任务完全在模型"闭着眼都能做好"的范围内，evaluator 就是在浪费 token。任务刚好在模型能力的边缘——能做到但容易犯细节错误——evaluator 的投入产出比就很高。

用 Sonnet 4.5 跑全栈项目时，generator 经常在能力边缘挣扎，evaluator 每轮都能抓到有意义的问题。换到 Opus 4.6，很多以前需要 evaluator 兜底的功能 generator 自己就能做好。但还是有一些更难的部分需要 evaluator 把关。

说白了，evaluator 不是万能药也不是摆设——看情况。

### 自己查自己的作业不靠谱

这个道理不限于 Anthropic 的 harness 设计。你让 Claude 写了一段代码，它告诉你"测试通过了"——这有多靠谱？取决于"测试"是谁写的、怎么跑的。Claude 自己写测试自己跑自己判断通过，基本等于没有测试。

所以下次 Claude 跟你说"测试通过了"，留个心眼。自己跑一遍，或者开个新对话让它帮你 review。

---

## 回到日常

你可能不需要搭三 agent 架构。但这些发现对日常用 AI 编程有直接参考。

我自己用 Claude 写代码时养了几个习惯。扔给它之前先花五分钟把需求写清楚——Planner agent 做的事本质上就是这个，你也可以自己做。大任务拆成小步骤，每步验证——sprint 构造的核心思想，手动拆也一样管用。写完代码后开一个新会话让它 review，效果比在同一个对话里让它"检查一下"好得多。

还有一条容易被忽视：新模型出来后，回头看看你之前的工作流，可能有一半已经多余了。Anthropic 自己就是这么做的——每次新模型发布，就重新审视 harness 里哪些组件还在承重、哪些已经变成了多余开销。

---

## 参考资料

- [Harness design for long-running application development](https://www.anthropic.com/engineering/harness-design-long-running-apps) — Anthropic Labs, 2026.03（本文核心来源）
- [Effective harnesses for long-running agents](https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents) — Anthropic Engineering, 2025.11（前一代 harness 设计）
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents) — Anthropic Research, 2024.12（Agent 设计模式基础框架）

---

## 相关

- Harness Engineering - AI Agent 时代的软件工程新范式 — Mitchell Hashimoto 提出的 Harness 概念全景
- Harness Engineering - 快速上手指南 — 用 AGENTS.md 快速实践 harness
- AI Coding 工作流指南 2026 — 更通用的 AI 辅助编程方法论
- 当AI开始自己优化推荐系统-YouTube自进化系统深度拆解 — LLM Agent 在工业级推荐系统中的自主优化实践

---

#Harness #Anthropic #Agent架构 #AI编程 #多Agent
