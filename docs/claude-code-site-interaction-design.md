# Claude Code 专题站交互设计讨论稿

状态：讨论稿，不是最终实现规范  
站点：`/claude-code`  
目标：重新思考“Claude Code 的一切”应该如何被用户理解、探索、引用和实践。

## 1. 当前直觉

现在的页面已经有了很多正确的材料：

- Claude Code 作者访谈
- 官方时间线
- claims 和证据
- PixiJS 知识图谱
- 竞品对比
- 实战文章入口
- 可下载研究资料包

但用户第一眼仍然可能不舒服。

原因不是内容少，而是进入方式不对。当前页面把用户直接放进一个资料档案馆，甚至一开始就让用户面对知识地图。对研究者来说这很爽，对第一次来的读者来说负担很重。

用户不是先想“探索一张图”。用户通常先带着一个问题来：

- Claude Code 为什么突然这么火？
- 它和 Cursor、Codex 到底差在哪？
- Boris、Cat Wu 他们到底是怎么想的？
- 我普通开发者应该怎么用？
- 如果 coding is solved，工程师到底还剩什么？
- 我该怎么把 Claude Code 用到自己的团队里？

所以新的交互不应该从“地图”开始，而应该从“问题”开始。

## 2. 设计判断

这个站点不应该只是“Claude Code 资料库”。

更好的定位是：

> Claude Code 的操作手册 + 思想地图 + 证据库。

其中三层关系是：

1. 操作手册：让用户知道自己该怎么用。
2. 思想地图：让用户理解为什么 Claude Code 会这样设计。
3. 证据库：每个重要判断都能追溯到作者访谈、官方博客、时间线和原始链接。

现在的页面更像第三层先行，证据库太早出场。应该把第一层和第二层放到前面。

## 3. 从作者访谈里应该思考什么

不要把作者访谈当成“名言素材”。也不要只提取观点摘要。

真正应该从访谈里提取的是产品动作。

也就是：

- 作者反复强调什么摩擦？
- 他们选择了什么交互，而不是另一个交互？
- 他们把人类放在哪个决策点？
- 他们把 agent 放在哪个执行点？
- 他们如何让模型看到上下文？
- 他们如何让用户看到计划？
- 他们如何让输出可以被验证？
- 他们如何处理权限、安全和可控性？

Claude Code 的产品哲学可以粗略压成一个循环：

```text
Explore -> Plan -> Execute -> Verify
```

对应到网站交互，也应该是：

```text
问题进入 -> 形成判断 -> 展开证据 -> 进入实践
```

这比“打开就是大图谱”更符合 Claude Code 本身。

## 4. 作者线索到交互原则

### Boris Cherny

核心线索：terminal、harness、loop、真实工程环境。

对应到网站：

- 不要把 Claude Code 讲成一个功能列表。
- 要讲“它为什么选择终端，而不是先做 IDE”。
- 页面要让用户看到一个任务如何在真实工程系统里流动：读代码、计划、编辑、运行测试、提交、复核。

可转成的交互：

- 做一个“Claude Code 工作流模拟器”。
- 用户选择任务：修 bug / 加功能 / 理解代码库 / 写测试。
- 页面展示 Claude Code 会如何分解：探索、计划、修改、验证。
- 每一步旁边挂作者访谈和官方文档证据。

### Cat Wu

核心线索：antfooding、demo、eval、launch room、短反馈循环。

对应到网站：

- 不只是讲产品功能，而要讲 Anthropic 团队如何用 Claude Code 构建 Claude Code。
- 用户应该看到“团队如何组织反馈”，而不是只看到“工具有什么按钮”。

可转成的交互：

- 做一条“AI-native team loop”导览。
- 每一步是一个团队动作：demo、dogfood、eval、launch room、修正产品优先级。
- 适合放在“产品哲学”主线里。

### Fiona Fung

核心线索：AI-native engineering org、验证、审查、安全、团队协作。

对应到网站：

- 站点不应该只服务个人开发者，也要解释团队负责人为什么需要重新设计工程流程。
- “工程师未来”不应该讲成鸡血文，而应该讲成职责迁移：写代码减少，验证、拆任务、定义标准、审查和系统设计增多。

可转成的交互：

- 做一个“工程师角色迁移图”。
- 左侧是过去：写代码、查文档、修 bug。
- 右侧是未来：定义任务、审查计划、验证输出、维护上下文、设计 agent 工作流。

### Thariq Shihipar

核心线索：seeing like an agent、progressive disclosure、工具如何被 agent 看见。

对应到网站：

- 交互本身也应该 progressive disclosure，也就是不要一次把所有东西都扔出来。
- 第一层只给方向，第二层给观点，第三层再给证据和原始资料。

可转成的交互：

- 默认只展示 3 条主线。
- 点击主线后，再展示 5-7 个关键判断。
- 每个判断可以展开证据抽屉。
- 地图默认收起来，作为“研究模式”打开。

### 安全与权限线索

核心线索：sandbox、permission classifier、审计、可控性。

对应到网站：

- 不要把“更自治”讲成无脑放手。
- 要把可控性讲成 Claude Code 能执行更长任务的前提。

可转成的交互：

- 在每个“agent 做更多事”的地方，都给出“人类检查点”。
- 页面上可以显式标记：哪里需要人审查计划，哪里需要权限确认，哪里需要验证测试。

## 5. 推荐的信息架构

建议把页面重构成 5 个主区域。

### 5.1 首屏：问题路由器

首屏不展示完整地图。

首屏展示一句强判断：

> Claude Code 不是一个更聪明的补全工具，而是 AI-native engineering 的工作台原型。

然后给三个入口：

1. 我想理解它为什么火
2. 我想学会它的真实工作流
3. 我想判断它和 Cursor、Codex 的差异

每个入口都不是普通按钮，而是一张“问题卡”：

- 问题
- 读完能获得什么
- 预计阅读时间
- 关键人物
- 进入路径

### 5.2 导览主线：故事优先

每条主线是一个故事，而不是资料列表。

建议首版三条：

1. 起源：为什么是终端里的 agent
2. 工作流：Claude Code 如何改变开发动作
3. 未来：coding is solved 之后，工程师还剩什么

每条主线结构：

```text
一句结论
3-5 个关键判断
每个判断的解释
证据入口
实践入口
```

这样用户先得到“可理解的叙事”，再按需进入证据。

### 5.3 证据抽屉：所有判断都可追溯

每个重要判断旁边放一个 `查看证据`。

打开后展示：

- claim 标题
- 解释
- 关联作者
- 关联访谈
- 官方来源
- 时间线位置
- 相关图谱节点
- 原始链接

证据抽屉不是主阅读路径，而是信任层。

这点很重要。普通用户不应该被证据淹没，但深度用户必须能一路追到底。

### 5.4 研究模式：知识图谱后置

PixiJS 地图保留，但从首屏核心体验变成“研究模式”。

入口可以叫：

- 打开研究地图
- 查看证据网络
- Research Mode

地图适合这些用户：

- 想找所有 Boris 访谈的人
- 想看 Plan Mode 和 subagents 的关系
- 想对比 Cursor、Codex、Claude Code 的产品分叉
- 想从一个 source 反查所有 claims

地图不适合做第一次访问的默认入口。

### 5.5 实战模式：把理解转成用法

增加一个更强的“实战模式”，不只是列 Claude 系列文章。

结构可以是：

1. 新手 30 分钟上手
2. 个人开发者工作流
3. 内容创作者工作流
4. 团队工程规范
5. 高阶：skills、subagents、MCP、hooks、sandbox

每个实战入口都应该回答：

- 适合谁
- 解决什么问题
- 需要准备什么
- 看哪些文章
- 对应作者访谈里的哪条产品哲学

## 6. 新首页线框草案

```text
┌──────────────────────────────────────────────┐
│ Claude Code 的一切                            │
│ 不是一个更聪明的补全工具，而是 AI-native       │
│ engineering 的工作台原型。                    │
│                                              │
│ [理解它为什么火] [学习真实工作流] [判断竞品格局] │
└──────────────────────────────────────────────┘

┌─────────────────────┬─────────────────────┬─────────────────────┐
│ 起源                 │ 工作流               │ 未来                 │
│ 为什么是终端里的 agent │ 从写代码到管 agent    │ coding is solved 后   │
│ Boris / Cat          │ Plan / Execute / Test│ Fiona / Boris        │
└─────────────────────┴─────────────────────┴─────────────────────┘

┌──────────────────────────────────────────────┐
│ 当前正在阅读：起源                             │
│ 结论：Claude Code 的核心不是 IDE，而是 harness。 │
│                                              │
│ 01 终端为什么重要                              │
│ 02 Aider 为什么是参照物                         │
│ 03 CLAUDE.md 为什么像团队记忆                   │
│ 04 Plan Mode 为什么改变交互                     │
│                                              │
│ [查看证据] [打开研究地图] [进入实战]              │
└──────────────────────────────────────────────┘

右侧或抽屉：
┌─────────────────────┐
│ 证据                 │
│ Latent Space         │
│ AI Engineer talk     │
│ 官方 best practices  │
│ 时间线：2025-02 -> ...│
└─────────────────────┘
```

## 7. 关键交互模式

### 7.1 Question-first

用户先选问题，而不是先看目录。

目录是作者视角，问题是用户视角。

### 7.2 Claim-first

每个章节先给判断，再给解释，再给证据。

不要让用户先读一堆材料后自己总结。这是站点应该替用户完成的工作。

### 7.3 Evidence-on-demand

证据按需展开。

默认不淹没用户，但任何观点都能追溯。

### 7.4 Map-as-mode

地图是模式，不是主页。

它服务深度探索，而不是承担所有导航。

### 7.5 Practice-after-theory

每条思想主线最后都接一个实战路径。

比如用户读完“Plan Mode 为什么重要”，下一步应该能看到：

- 如何让 Claude Code 先 plan 再改
- 如何写 CLAUDE.md
- 如何让 agent 输出可审查计划
- 如何做验证清单

## 8. 内容模型建议

现有数据层已经有：

- `Source`
- `Claim`
- `Story`
- `Timeline`
- `Graph`

建议补一层：

### Question

```ts
type Question = {
  id: string
  title: string
  audience: string[]
  promise: string
  readingTime: string
  storyIds: string[]
  claimIds: string[]
  practiceIds: string[]
}
```

用途：首屏的问题入口。

### Guide

```ts
type Guide = {
  id: string
  title: string
  thesis: string
  steps: {
    title: string
    summary: string
    claimIds: string[]
    sourceIds: string[]
    practiceLinks: string[]
  }[]
}
```

用途：三条主线的叙事结构。

### Practice

```ts
type Practice = {
  id: string
  title: string
  level: 'beginner' | 'builder' | 'team' | 'advanced'
  job: string
  requirements: string[]
  postSlugs: string[]
  relatedClaimIds: string[]
}
```

用途：把“理解”落到“怎么用”。

## 9. 如果目标是“非常深的原理站”

如果这个站点要真正把 Claude Code 原理钻深，它就不能只是“资料库”或“长文合集”。

它应该更像一个：

> Claude Code 解剖台。

核心问题不是“Claude Code 有哪些功能”，而是：

> 一个 coding agent 要真正进入工程现场，需要哪些系统条件？

围绕这个问题，可以把 Claude Code 拆成 7 层。

### 9.1 产品第一性原理

要解释 Claude Code 为什么不是补全工具，也不是普通 IDE 插件。

它的起点是：

> 把 agent 放进真实工程环境，让它能读、改、跑、验证、提交。

这一层回答：

- 为什么是 terminal
- 为什么不是先做 IDE
- 为什么不是聊天框
- 为什么 coding agent 需要接触真实文件系统、shell、git 和测试

### 9.2 Agent Harness

这是最核心的一层。

Claude Code 的关键不只是模型聪明，而是它给模型搭了一个工作台。

这个工作台包括：

- 文件系统
- shell
- git
- editor diff
- tests
- permissions
- MCP
- hooks
- CLAUDE.md
- context 管理
- sandbox

这一章可以叫：

> Claude Code 的 Harness 到底是什么。

要讲清楚：模型只是大脑，harness 才是让它进入工程现场的身体和工具系统。

### 9.3 Context Engineering

普通用户容易以为提示词最重要，但 Claude Code 的核心是上下文工程。

这一层回答：

- CLAUDE.md 为什么重要
- repo context 如何进入模型
- 长任务里上下文如何保留、压缩和刷新
- skills、rules、subagents、hooks 分别解决什么问题
- 为什么“让 agent 看见正确的信息”比“写一个神 prompt”更关键

### 9.4 Human-Agent Interaction

Claude Code 的交互不是“用户说一句，它做一句”。

更准确的循环是：

```text
Explore -> Plan -> Ask Permission -> Execute -> Verify -> Iterate
```

这里最值得深挖的是 Plan Mode。

Plan Mode 的意义不是单纯让 agent 慢一点，而是把 agent 的意图变成人类可审查的对象。它解释了为什么 Claude Code 能做更长任务，而不是变成不可控的自动执行器。

### 9.5 Verification Layer

深度站必须讲验证。

Claude Code 的未来不是“agent 自动写完所有代码”，而是：

> agent 负责产生变化，人类和系统负责验证变化。

这一层要讲：

- tests
- lint
- typecheck
- diff review
- checkpoint
- sandbox
- permission classifier
- audit trail
- rollback

这也是 Claude Code 和普通 vibe coding 的分界线。

### 9.6 Multi-Agent / Team Layer

再往深处是 subagents、parallel work 和 human-agent teams。

这一层回答：

- subagents 不是酷炫功能，它解决什么工程问题？
- 为什么代码库探索适合并行 agent？
- 多 agent 会带来什么新风险？
- team workspace 为什么是下一阶段？
- 工程组织从“写代码的人”变成“设计 agent 工作系统的人”意味着什么？

### 9.7 Industry Position

最后才是 Cursor、Codex、Aider、Devin 的坐标系。

不要做普通功能表格，而要按“工作场”比较：

- Claude Code：terminal-native harness
- Cursor：IDE-native workspace
- Codex：ChatGPT / cloud / CLI / app 统一工作场
- Aider：git-native pair programming
- Devin：更接近 autonomous software worker

这样用户会理解：竞争不是“谁补全更好”，而是谁定义未来工程师和 agent 共事的环境。

## 10. 深度站的核心互动：任务模拟器

如果要做出明显区别于普通长文的体验，最值得做的是：

> Claude Code 任务模拟器。

用户选择一个真实任务，例如：

- 给旧项目加一个登录功能
- 修一个线上 bug
- 理解一个陌生代码库
- 给现有模块补测试
- 做一次 PR review

页面展示 Claude Code 内部会经过什么：

1. 读项目结构
2. 找关键文件
3. 形成计划
4. 请求确认
5. 修改代码
6. 跑测试
7. 处理失败
8. 生成 diff
9. 总结风险

每一步旁边都挂：

- 对应机制
- 作者访谈
- 官方文档
- 竞品对比
- 实战文章

这会让“原理”变成可操作的体验。

用户不是读完一堆概念，而是看到一个 agentic engineering workflow 如何被拆开。

## 11. 证据等级与证据链

刚才讨论里最重要的一点是：深度判断必须能被证据支撑，但不能把所有判断都伪装成作者原话。

建议每个 claim 标一个证据等级。

### A 级：直接证据

可以由作者访谈、官方文档、官方博客直接支撑。

适合写成：

> 官方文档 / 作者访谈明确说明 X。

例子：

- Claude Code 是 terminal / CLI 里的 agent。
- Plan Mode 是先读文件、形成计划、等待用户批准，再改代码。
- CLAUDE.md、skills、subagents、memory 是上下文系统的一部分。
- permissions、sandbox、auto mode 是可控性设计的一部分。
- coding agent 适合软件工程，因为代码可以运行、测试、迭代和审查。

### B 级：多条证据归纳

不是某一句原话，但可以由多条材料合成。

适合写成：

> 多条作者访谈和官方材料共同指向 X。

例子：

- Claude Code 的核心不是 IDE，而是 agent harness。
- 真正关键不是 prompt，而是上下文工程和外部工作台。
- Claude Code 的产品速度来自短反馈循环。
- 工程师瓶颈从写代码转向验证、审查、拆任务、定义标准。
- subagents 让 Claude Code 从单次对话变成可并行探索的任务系统。

### C 级：本文分析判断

这是站点自己的观点，可以被证据支持，但不能写成作者原话。

适合写成：

> 本文的判断是 X。

例子：

- Claude Code 是 AI-native engineering 的操作系统原型。
- Claude Code、Cursor、Codex 的竞争不是补全，而是谁定义 agent 工作场。
- 网站交互应该复刻 Claude Code 的 Explore -> Plan -> Execute -> Verify。
- 任务模拟器是解释 Claude Code 原理的最佳互动形态。

### 证据链模板

每个重要观点都应该能展开成：

```text
观点
-> 直接证据
-> 多材料归纳
-> 本文解释
-> 可争议点
-> 继续阅读
```

这会让站点既有观点，又经得起追溯。

### 对数据模型的影响

现有 `Claim` 需要补字段：

```ts
type EvidenceLevel = 'A' | 'B' | 'C'

type Claim = {
  id: string
  title: string
  summary: string
  evidenceLevel: EvidenceLevel
  directEvidenceIds: string[]
  synthesisEvidenceIds: string[]
  interpretation: string
  disputedBy?: string[]
  sourceIds: string[]
  timelineIds: string[]
  relatedGuideIds: string[]
}
```

证据抽屉应该优先展示：

1. 这个 claim 的证据等级
2. 哪些是直接证据
3. 哪些是归纳证据
4. 哪些是本文判断
5. 还有什么地方可能有争议

这样读者会信任这个站，而不是觉得它只是“很会包装”。

## 12. 友好的深度交互设计

深度站最容易出的问题是：内容很强，但用户不知道从哪里进，也不知道自己现在读到哪里。

所以这个站点的交互目标不是“让用户看到更多”，而是：

> 让用户随时知道：我在回答什么问题，我现在在哪一层，我下一步可以去哪。

### 12.1 三种阅读模式

不要强迫所有用户用同一种方式阅读。

建议提供三种模式：

1. 快速理解
2. 深度研读
3. 证据研究

#### 快速理解

适合第一次来的用户。

页面行为：

- 默认展示 3 个入口问题。
- 每个问题给 5 分钟内能读完的导览。
- 每个导览最多 5 个关键判断。
- 证据默认折叠。
- 地图不默认出现。

目标：用户离开时能说清楚 Claude Code 到底为什么重要。

#### 深度研读

适合开发者、AI 工具重度用户、产品和技术负责人。

页面行为：

- 展示 7 层原理剖面。
- 每层有核心问题、关键机制、作者线索、实践启发。
- 允许打开任务模拟器。
- 允许在每层展开证据链。

目标：用户理解一个 coding agent 进入工程现场需要哪些系统条件。

#### 证据研究

适合要写文章、做研究、引用资料的人。

页面行为：

- 打开知识图谱。
- 支持从 source、claim、person、timeline 多入口检索。
- 证据等级 A/B/C 显式展示。
- 支持下载研究资料包。
- 支持复制 citation 或来源链接。

目标：用户可以验证每个判断从哪里来。

### 12.2 首屏交互：问题路由器

首屏只做一件事：帮用户选入口。

不应该先放巨大地图，也不应该先放长目录。

推荐首屏结构：

```text
Claude Code 的一切
一句强判断

你想先解决哪个问题？

[为什么它突然这么火]
[它到底怎么工作]
[它和 Cursor / Codex 差在哪]
[我该怎么用到自己的项目里]
```

每个入口卡片包含：

- 问题
- 适合谁
- 读完获得什么
- 预计时间
- 深度等级
- 关键人物

例子：

```text
它到底怎么工作？
适合：开发者 / 技术负责人
你会理解：terminal、harness、context、plan mode、verification 如何连成一套系统
预计：12 分钟
深度：中高
关键人物：Boris Cherny / Thariq Shihipar
```

这样用户先选“我关心什么”，而不是先学习站点结构。

### 12.3 页面骨架：左侧路线，中间叙事，右侧上下文

桌面端建议使用三栏，但不要像复杂 dashboard。

```text
┌──────────────┬──────────────────────────────┬────────────────────┐
│ 当前路线      │ 主阅读区                       │ 上下文              │
│ 起源          │ 标题 / 判断 / 解释 / 模拟步骤    │ 证据 / 时间线 / 人物 │
│ 工作流        │                              │                    │
│ 原理剖面      │                              │                    │
│ 竞品          │                              │                    │
└──────────────┴──────────────────────────────┴────────────────────┘
```

左侧不是普通目录，而是“路线”：

- 我为什么读到这里
- 这一段属于哪条主线
- 上一步是什么
- 下一步是什么

中间是主阅读区：

- 先给判断
- 再讲解释
- 再给互动
- 最后给下一步

右侧是上下文：

- 当前 claim 的证据等级
- 相关作者
- 相关访谈
- 时间线位置
- 实战文章

右侧上下文可以折叠。普通用户不需要一直看证据，深度用户可以随时打开。

### 12.4 原理剖面交互：一张可展开的系统图

7 层原理不能直接变成 7 大段文字。

它应该是一张“系统剖面图”：

```text
User Intent
    ↓
Human-Agent Interaction
    ↓
Agent Harness
    ↓
Context Engineering
    ↓
Tools / Files / Shell / Git
    ↓
Verification Layer
    ↓
Team / Multi-Agent Layer
```

交互方式：

- 默认只显示每层一句话。
- 点击一层，展开“它解决什么问题”。
- 再点“深入”，展开机制、证据、案例。
- 每层都有“看任务中的这一层”按钮，跳到任务模拟器对应步骤。

用户可以浅看，也可以钻深。

### 12.5 任务模拟器交互：像看一次 Claude Code 工作现场

任务模拟器要友好，不能像流程图教材。

推荐做成 stepper：

```text
任务：修复登录后偶发 401 的 bug

1 探索代码库
2 形成计划
3 请求确认
4 修改代码
5 运行测试
6 处理失败
7 输出 diff
8 总结风险
```

每一步分成 4 个小块：

- Claude 在做什么
- 背后的机制
- 人类要检查什么
- 证据来源

例如：

```text
步骤 2：形成计划

Claude 在做什么：
它先阅读 auth、session、middleware 相关文件，不直接修改。

背后的机制：
Plan Mode 把 agent 意图变成人类可审查对象。

人类要检查什么：
计划有没有误判数据流？有没有跳过测试？有没有扩大修改范围？

证据来源：
官方 common workflows / Boris 访谈 / best practices
```

关键是把“原理”嵌入任务，而不是把原理单独讲成教材。

### 12.6 证据抽屉交互：先信号，后细节

证据抽屉不要一打开就是一堆链接。

先展示信号：

```text
证据等级：B，多材料归纳
可信度：高
争议点：不是作者原话，是本文基于多条材料的解释
```

再展示详情：

- 直接证据
- 归纳证据
- 本文解释
- 可争议点
- 继续阅读

每条证据显示：

- 来源标题
- 作者 / 人物
- 日期
- 与当前 claim 的关系
- 原始链接

用户应该很快看懂：这个观点是硬证据，还是分析判断。

### 12.7 渐进披露：每屏只给一个主要动作

不要一屏同时出现：

- 地图
- 时间线
- 作者
- 文章
- 下载
- 搜索
- 筛选
- 证据
- 竞品表格

每屏只保留一个主要动作。

建议动作顺序：

```text
选择问题
-> 阅读判断
-> 展开证据
-> 看任务演示
-> 进入实践路径
-> 打开研究地图
```

这是 Claude Code 风格的 progressive disclosure：先把意图讲清楚，再逐步展开能力。

### 12.8 搜索交互：搜索问题，不只是搜索关键词

搜索框不应该只是全文搜索。

它应该支持用户输入自然问题：

- Claude Code 为什么不用 IDE？
- CLAUDE.md 到底有什么用？
- Plan Mode 为什么重要？
- Claude Code 和 Cursor 差异？
- subagents 适合什么任务？

搜索结果按类型分组：

- 直接回答
- 相关 claims
- 相关原理层
- 相关作者访谈
- 相关实战文章

这样搜索服务“理解”，不只是服务“定位资料”。

### 12.9 阅读进度：让用户知道自己走了多深

深度站需要进度感。

建议每条导览显示：

- 当前路线
- 已读节点数
- 剩余时间
- 当前深度
- 下一个建议动作

例如：

```text
路线：它到底怎么工作
进度：3 / 7
当前层：Context Engineering
预计剩余：8 分钟
下一步：看 Plan Mode 如何把意图变成可审查计划
```

这会降低深内容的心理负担。

### 12.10 移动端交互

移动端不能硬塞三栏和大图。

移动端默认结构：

```text
顶部：当前问题 + 进度
主体：单列阅读
底部：固定操作栏
```

底部操作栏：

- 路线
- 证据
- 模拟
- 下一步

知识图谱在移动端只提供概览，不承担主要导航。

### 12.11 友好但不浅

这个站点的交互气质应该是：

> 入口轻，证据硬，越读越深。

具体来说：

- 第一屏要轻。
- 每个判断要硬。
- 每个机制要能展开。
- 每个证据要能追溯。
- 每条路线要能收束到实践。

友好不是把内容变浅，而是让用户可以自己选择下潜深度。

### 12.12 对数据模型的影响

需要补充几个模型。

#### ReaderMode

```ts
type ReaderMode = 'quick' | 'deep' | 'research'
```

用途：控制页面默认展开程度。

#### Route

```ts
type Route = {
  id: string
  title: string
  question: string
  audience: string[]
  promise: string
  estimatedMinutes: number
  depth: 'intro' | 'intermediate' | 'advanced'
  guideIds: string[]
  defaultMode: ReaderMode
}
```

用途：首屏问题入口。

#### SimulationStep

```ts
type SimulationStep = {
  id: string
  title: string
  userVisibleAction: string
  mechanism: string
  humanCheck: string
  claimIds: string[]
  sourceIds: string[]
  practiceLinks: string[]
}
```

用途：任务模拟器。

#### EvidencePanel

```ts
type EvidencePanel = {
  claimId: string
  evidenceLevel: 'A' | 'B' | 'C'
  confidence: 'high' | 'medium' | 'low'
  directEvidenceIds: string[]
  synthesisEvidenceIds: string[]
  interpretation: string
  openQuestions: string[]
}
```

用途：证据抽屉。

## 13. 技术实现与动效选型

技术选型原则：

> 阅读和导航用 DOM，关系地图用 PixiJS，原理剖面用 SVG，动效先用 CSS。

不要把整个站点做成一个 canvas 应用。这个站点的核心是深度阅读、证据追溯和可分享 URL，主内容必须保持可读、可复制、可 SEO、可移动端适配。

### 13.1 Agent 可读设计系统：Google Stitch / DESIGN.md

这个项目后续应该有根目录级别的 `DESIGN.md`。

这里说的 `DESIGN.md` 不是普通设计备忘录，而是参考 Google Labs / Stitch 开源的 DESIGN.md 格式：

- GitHub: `https://github.com/google-labs-code/design.md`
- Stitch DESIGN.md specification: `https://stitch.withgoogle.com/docs/design-md/specification`
- Google Blog: `https://blog.google/innovation-and-ai/models-and-research/google-labs/stitch-design-md/`

Google 的定位是：`DESIGN.md` 用来描述视觉身份，让 coding agents 获得持续、结构化的设计系统理解。它由两层组成：

1. YAML front matter：机器可读的 design tokens。
2. Markdown body：人类和 agent 都能读懂的设计理由、组件规则和使用边界。

这和本站需求非常吻合。

本站的 `DESIGN.md` 应该服务这些 agent：

- Claude Code
- Codex
- Cursor
- 其他能读取项目文件的 coding agent

目标是让 agent 不再每次都重新猜：

- 颜色该用什么
- 字体层级是什么
- 卡片、抽屉、按钮、stepper 如何长
- PixiJS 什么时候能用，什么时候不能用
- 页面应该是技术档案馆、产品手册、终端任务流，而不是通用 AI SaaS 风

#### 推荐结构

```md
---
version: alpha
name: Claude Code Deep Research Site
colors:
  background: "#101814"
  surface: "#14201B"
  text: "#FBFFF9"
  muted: "#D6E4DC"
  accent: "#D9F99D"
  amber: "#F2C078"
  danger: "#E0715F"
typography:
  display:
    fontFamily: "..."
    fontSize: "..."
  body:
    fontFamily: "..."
    fontSize: "..."
spacing:
  sm: 8px
  md: 16px
  lg: 24px
rounded:
  sm: 4px
  md: 8px
---

## Overview
技术档案馆 + 产品手册 + 终端任务流。

## Interaction Principles
入口轻，证据硬，越读越深。

## Component Rules
...
```

#### 使用原则

Google DESIGN.md 负责“让 agent 稳定执行设计系统”，不是负责决定本站审美。

本站审美仍由我们定义：

```text
技术档案馆 + 产品手册 + 终端任务流
```

Google / Stitch / Material 3 只提供方法：

- DESIGN.md：agent 可读的设计系统格式
- Material 3：tokens、组件状态、navigation、motion、accessibility 的参考
- Stitch：可以作为设计方向探索工具，但不直接支配最终视觉

#### 验证与导出

Google DESIGN.md CLI 可以用于：

```bash
npx @google/design.md lint DESIGN.md
npx @google/design.md diff DESIGN.md DESIGN-v2.md
npx @google/design.md export --format json-tailwind DESIGN.md > tailwind.theme.json
```

它可以检查结构、token 引用、颜色对比度等问题，也能导出 Tailwind 相关 token。

需要注意：当前 DESIGN.md spec 仍是 `alpha`。所以本站可以参考它的格式，但不要把实现完全绑定死。第一版可以先写兼容 Google DESIGN.md 思路的 `DESIGN.md`，后续再逐步接入 lint/export。

#### 与现有方案的关系

`docs/claude-code-site-interaction-design.md` 是产品和交互方案。

根目录 `DESIGN.md` 应该是执行规范：

- 颜色 tokens
- 字体 tokens
- spacing / radius / shadow
- Material 3 借用原则
- 组件规则
- motion 规则
- responsive 规则
- PixiJS 使用边界
- React + SVG 原理剖面规则
- 证据抽屉、任务模拟器、阅读模式的视觉规则

换句话说：

```text
方案文档回答：这个站点为什么这样设计
DESIGN.md 回答：agent 写 UI 时必须怎么做
```

### 13.2 主交互：React + DOM + Tailwind / CSS

这些交互用普通 React 组件和 DOM 实现：

- 问题路由器
- 三种阅读模式
- 左侧路线导航
- 中间主阅读区
- 右侧上下文栏
- 证据抽屉
- 任务模拟器 stepper
- 阅读进度
- 移动端底部操作栏
- tabs / accordion / drawer / sticky panel

原因：

- 文字可被搜索引擎理解。
- 用户可以复制、引用、打开链接。
- 移动端更容易适配。
- 可访问性更好。
- 后期维护成本低。

### 13.3 动效：第一版优先 CSS transition

第一版动效不要过重。

先用 Tailwind / CSS transition 做：

- hover 状态
- active 状态
- 抽屉展开收起
- accordion 展开
- stepper 切换
- 进度条变化
- 当前路线高亮

如果后续需要更细腻的过渡，再考虑引入 `motion` / `framer-motion`。

可以考虑引入的场景：

- route 间共享布局动画
- 任务模拟器步骤切换
- 原理剖面层级展开
- 证据抽屉进入退出
- claim 卡片聚焦过渡

第一版不建议直接上 GSAP。它强，但对这个站点来说容易让动效复杂度压过内容。

### 13.4 知识图谱：PixiJS + pixi-viewport

当前项目已经使用：

- `pixi.js`
- `pixi-viewport`

它只负责“研究模式”里的复杂关系网络：

- source / claim / person / timeline 的关系图
- 可拖拽、缩放、聚焦
- 从节点打开证据抽屉
- 从 claim 反查 sources
- 从 person 反查访谈和观点

PixiJS 不负责：

- 主阅读区
- 正文内容
- 证据正文
- 任务模拟器正文
- 移动端主导航

原则：

> PixiJS 是研究地图，不是网站骨架。

### 13.5 原理剖面：React + SVG + DOM

7 层原理剖面不要用 PixiJS。

更适合用：

- React 管状态
- SVG 画连接线、流向和层级
- DOM 放标题、解释、按钮和证据入口
- CSS 做高亮、展开、折叠

原因：

- 原理剖面有大量文字。
- 需要响应式布局。
- 每一层要能展开证据和案例。
- 移动端需要变成单列结构。

结构示意：

```text
React state
  -> selectedLayer
  -> expandedLayerIds
  -> linkedSimulationStep

SVG
  -> layers
  -> connectors
  -> active path

DOM
  -> layer summary
  -> mechanism explanation
  -> evidence button
  -> jump to simulation
```

### 13.6 任务模拟器：React stepper

任务模拟器用 React stepper，不用 timeline canvas。

组件建议：

- `SimulationPicker`
- `SimulationStepper`
- `SimulationStepPanel`
- `MechanismCallout`
- `HumanCheckCard`
- `StepEvidenceDrawer`

交互状态：

- 当前任务
- 当前步骤
- 是否展开机制解释
- 是否展开证据
- 是否显示人类检查点

URL 可以同步：

```text
/claude-code?route=how-it-works&task=debug-auth&step=plan
```

这样用户可以分享某个具体任务步骤。

### 13.7 证据抽屉：React drawer + URL query

证据抽屉用 DOM 做，不用 canvas。

状态建议同步到 URL：

```text
/claude-code?claim=claim-terminal-first
/claude-code?source=01-latent-space-claude-code-terminal
```

好处：

- 每个证据可以分享。
- 用户刷新不丢状态。
- 搜索结果可以直接跳到证据。
- 知识图谱节点也能打开同一个抽屉。

### 13.8 阅读进度：IntersectionObserver

阅读进度和当前位置用 `IntersectionObserver`。

用途：

- 高亮当前章节
- 更新当前路线进度
- 计算已读节点
- 控制右侧上下文随章节切换
- 移动端顶部显示当前问题和进度

不要用 scroll 事件持续计算，容易抖动和影响性能。

### 13.9 搜索：首版本地静态索引

第一版不要接复杂后端。

先生成本地静态索引：

- questions
- routes
- guides
- claims
- sources
- timeline
- posts

搜索逻辑：

- 先用简单本地匹配。
- 后续再考虑 `MiniSearch` 或 `Fuse.js`。

搜索结果分组：

- 直接回答
- 相关 claims
- 原理层
- 作者访谈
- 实战文章

### 13.10 状态管理：React state + URL query

第一版不需要全局状态库。

用：

- React state
- `useMemo`
- `useEffect`
- URL query

需要同步的状态：

- route
- mode
- selected claim
- selected source
- selected graph node
- selected task
- selected simulation step

如果后续状态复杂，再考虑轻量状态库。

### 13.11 动效和性能边界

必须支持 `prefers-reduced-motion`。

动效原则：

- 动效只帮助理解状态变化。
- 不做纯装饰动画。
- 地图动画可以关闭。
- 阅读区不能因为动效阻塞。
- 首屏不要等待复杂 canvas 才能阅读。

性能边界：

- 主内容先渲染。
- PixiJS 地图 client-only lazy load。
- 地图只在研究模式或用户打开时加载。
- 移动端默认不加载完整地图。
- 100 个以内节点保持流畅。
- Canvas 卸载时必须 destroy，避免页面切换后内存泄漏。

### 13.12 暂不使用的技术

首版不建议使用：

- Three.js
- GSAP
- Lottie
- xterm.js
- 全站 canvas
- 重型状态管理库

原因：

这个站点的核心不是炫技，而是让用户：

```text
读得进去
钻得下去
证据追得到
下一步知道怎么做
```

### 13.13 技术选型总结

```text
设计系统执行规范：Google Labs DESIGN.md 风格的根目录 DESIGN.md
阅读 / 导航 / 抽屉 / stepper：React + Tailwind + CSS
知识图谱 / 研究地图：PixiJS + pixi-viewport
原理剖面图：React + SVG + DOM
阅读进度：IntersectionObserver
状态同步：React state + URL query
搜索：首版本地静态索引，后续 MiniSearch / Fuse
复杂页面动效：必要时再加 motion / framer-motion
```

## 14. 首版改造优先级

### P0：先改进入方式

- 首屏改成问题路由器。
- 地图从默认主角改为研究模式入口。
- 保留现有数据和组件，不大改底层。

这是最关键的。用户是否愿意继续看，取决于第一屏。

### P1：补三条导览主线

- 起源
- 工作流
- 未来

每条 5-7 个判断，不追求全。

### P2：做证据抽屉

- 从 claim 展开 sources、timeline、graph nodes。
- 把“资料库”变成每个观点背后的信任层。
- 增加 A/B/C 证据等级，区分直接证据、多材料归纳和本文分析。

### P3：重做实战入口

- 从文章列表升级成“使用路径”。
- 让用户知道自己应该先读哪几篇，为什么。

### P4：补原理剖面和任务模拟器

- 用 7 层模型解释 Claude Code 原理。
- 首版可以先做一个任务：理解陌生代码库或修 bug。
- 每一步都连接机制、证据和实践文章。

### P5：增强图谱

- 图谱只在研究模式出现。
- 支持从 claim、source、person、timeline 反向进入。

## 15. 视觉方向补充

当前视觉有“技术档案馆”的气质，这是对的，但需要降低首屏压迫感。

可以继续保持：

- 冷白
- 炭黑
- 氧化绿
- 少量琥珀或朱红
- 数据密度
- 终端感

但首屏不要像监控面板。它应该更像一张“可执行的研究目录”。

建议气质：

> 技术档案馆 + 产品手册 + 终端任务流。

避免：

- 纯资料墙
- 纯知识图谱
- 过度 dashboard 化
- 过度炫技的 canvas
- 每个区块都像卡片陈列

## 16. 判断一个版本好不好

可以用 10 个问题验收：

1. 用户 5 秒内知道这个页面回答什么问题吗？
2. 用户不用理解知识图谱，也能顺着一条线读下去吗？
3. 每个重要判断都能追溯到证据吗？
4. 读完之后，用户知道自己下一步怎么用 Claude Code 吗？
5. 这个交互是否体现了 Claude Code 的产品哲学，而不是只展示 Claude Code 的材料？
6. 用户能看懂一个 coding agent 进入工程现场需要哪些系统条件吗？
7. 页面有没有清楚区分作者原话、材料归纳和本文判断？
8. 用户能在快速理解、深度研读、证据研究之间自由切换吗？
9. 任务模拟器是否让原理变成可观察的工作过程？
10. 移动端是否仍然能单列顺畅阅读，而不是被地图和侧栏压垮？

如果答案都是 yes，这个站点就会比普通长文和普通资料库都强。

## 17. 继续讨论的问题

后面我们需要继续定几个关键选择：

1. 首屏的三个问题入口是否就是“起源 / 工作流 / 竞品”，还是要换成更用户化的表达？
2. 这个站点是更像“深度文章”，还是更像“交互课程”？
3. PixiJS 地图应该保留多少视觉存在感？
4. 是否要做一个“Claude Code 工作流模拟器”作为核心互动？
5. 是否要把作者人物页做强，例如 Boris、Cat Wu、Fiona 分别有独立人物线？
6. 竞品比较应该放早一点，还是放在用户理解 Claude Code 之后？
7. 下载资料包是辅助入口，还是每个证据抽屉都能导出局部资料？
8. 7 层原理模型是否就是最终骨架，还是要再压缩成 4-5 个更易传播的概念？
9. A/B/C 证据等级是否需要在前台显式展示，还是只在证据抽屉里展示？
10. 第一个任务模拟器应该选“修 bug”、“理解陌生代码库”，还是“加一个新功能”？
11. 三种阅读模式是否需要显式按钮，还是根据入口自动选择？
12. 右侧上下文栏在桌面端是否常驻，还是默认折叠？
13. 搜索是否要做成自然问题入口，而不是普通关键词搜索？
14. 移动端底部操作栏放哪些动作最合适？
15. 是否在第一版引入 motion，还是坚持纯 CSS transition？
16. PixiJS 地图是否延迟到用户点击研究模式后再加载？
17. 原理剖面图首版是否只做 SVG 静态展开，不做复杂动画？
18. 是否现在就按 Google Labs DESIGN.md 风格生成根目录 `DESIGN.md`？
19. `DESIGN.md` 是否第一版只作为 agent 设计规范，暂不接入 lint/export？

## 18. 当前建议

我的建议是：

先不要继续美化现有页面。

先把交互骨架改成：

```text
问题入口 -> 导览主线 -> claim -> evidence drawer -> practice path -> research map
```

同时把“深度原理”的骨架改成：

```text
产品第一性原理 -> harness -> context engineering -> human-agent interaction -> verification -> multi-agent/team -> industry position
```

每个 claim 都用：

```text
A/B/C 证据等级 + 证据链 + 可争议点
```

这条路径更像 Claude Code 本身：先理解意图，再形成计划，再展开执行，再验证证据。

同时，下一步应该从这份方案里提炼一个根目录 `DESIGN.md`。它参考 Google Labs / Stitch 的 DESIGN.md 思路，作为 coding agents 的设计源，而不是替代这份产品方案。

```text
docs/claude-code-site-interaction-design.md：讨论为什么这样设计
DESIGN.md：规定 agent 以后怎么实现 UI
```

如果这个骨架成立，视觉、动画、地图都会有位置。否则继续堆视觉，只会让页面更“厉害”，但不一定更好用。
