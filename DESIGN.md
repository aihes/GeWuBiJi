---
version: alpha
name: Claude Code Deep Research Site
description: "技术档案馆 + 产品手册 + 终端任务流。/claude-code 专题站的视觉身份与组件执行规范，供 Claude Code / Codex / Cursor 等 coding agent 持续遵循。"
colors:
  primary: "#A78BFA"            # 鸢尾紫 — 唯一交互驱动色：主按钮、活跃态、A 级直接证据
  primary-hover: "#C4B5FD"      # 主色 hover
  secondary: "#8BD0C4"          # 冷薄荷 — 次级高亮、SVG 连线、图谱辅助（克制使用）
  tertiary: "#F2C078"           # 琥珀 — 进度、B 级归纳证据、警示提示
  danger: "#E0715F"             # 朱红 — 风险、争议点、C 级本文判断
  neutral: "#131019"            # 李子黑 — 页面底色（紫调暗底）
  surface: "#1B1626"            # 卡片 / 面板表面（紫调）
  surface-raised: "#241D33"     # 抬升表面：证据抽屉、弹层、hover 态
  on-surface: "#FBFFF9"         # 冷白 — 标题与主文字
  on-surface-muted: "#D8D4E8"   # 正文与次文字（淡紫白）
  on-surface-faint: "#9A93AE"   # 元信息、占位、极弱文字
  rule: "#322A42"               # 分隔线 / 描边（紫调实色，避免 alpha 干扰对比度校验）
typography:
  headline-display:
    fontFamily: "Noto Serif SC"
    fontSize: 64px
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.01em"
  headline-lg:
    fontFamily: "Noto Serif SC"
    fontSize: 40px
    fontWeight: 600
    lineHeight: 1.1
  headline-md:
    fontFamily: "IBM Plex Sans"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.25
  body-lg:
    fontFamily: "IBM Plex Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 1.7
  body-md:
    fontFamily: "IBM Plex Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.7
  body-sm:
    fontFamily: "IBM Plex Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.65
  label-caps:
    fontFamily: "JetBrains Mono"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: "0.08em"
  label-md:
    fontFamily: "JetBrains Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.4
  code:
    fontFamily: "JetBrains Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.6
rounded:
  none: 0px
  sm: 4px
  md: 8px
  lg: 12px
  xl: 20px
  full: 9999px
spacing:
  xs: 4px
  sm: 8px
  md: 16px
  lg: 24px
  xl: 40px
  gutter: 24px
  container-max: 1280px
  reading-max: 720px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral}"
    rounded: "{rounded.md}"
    padding: 12px
    typography: "{typography.label-md}"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: 12px
    typography: "{typography.label-md}"
  card-surface:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: 20px
  question-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: 24px
  question-card-hover:
    backgroundColor: "{colors.surface-raised}"
  story-line-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: 24px
  evidence-badge-a:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral}"
    rounded: "{rounded.sm}"
    typography: "{typography.label-caps}"
  evidence-badge-b:
    backgroundColor: "{colors.tertiary}"
    textColor: "{colors.neutral}"
    rounded: "{rounded.sm}"
    typography: "{typography.label-caps}"
  evidence-badge-c:
    backgroundColor: "{colors.danger}"
    textColor: "{colors.neutral}"
    rounded: "{rounded.sm}"
    typography: "{typography.label-caps}"
  chip:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.on-surface-muted}"
    rounded: "{rounded.sm}"
    typography: "{typography.label-caps}"
  route-step-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.neutral}"
    rounded: "{rounded.sm}"
    typography: "{typography.label-md}"
  eyebrow:
    textColor: "{colors.primary}"
    typography: "{typography.label-caps}"
  meta-caption:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.on-surface-faint}"
    rounded: "{rounded.sm}"
    typography: "{typography.label-caps}"
  divider:
    backgroundColor: "{colors.rule}"
    height: 1px
---

# Claude Code 专题站设计系统

本文件是 `/claude-code` 专题站的**执行规范**：规定 coding agent 写 UI 时必须怎么用颜色、字体、间距、组件、动效与边界。产品与交互的「为什么这样设计」在 `docs/claude-code-site-interaction-design.md`；本文件回答「agent 必须怎么做」。两份文档的关系：

```text
docs/claude-code-site-interaction-design.md  →  为什么这样设计
DESIGN.md（本文件）                           →  agent 写 UI 时必须怎么做
```

## Overview

气质三词：**技术档案馆 + 产品手册 + 终端任务流**。

不是通用 AI SaaS，不是资料墙，不是监控面板，也不是纯知识图谱。它是一份**可执行的研究目录**——入口轻，证据硬，越读越深。视觉上要传达「这里有人在严肃地解剖一个 coding agent」，而不是「这里在卖一个工具」。

情感目标：

- **可信**：每个判断都能追溯，密度高但不混乱。
- **冷静**：底色李子黑（紫调），大面积留白与节制的高亮，像深夜的工程现场。
- **可下潜**：默认信息量克制，但任何一处都能往下钻到证据原文。

目标读者：第一次来好奇 Claude Code 的人、重度开发者、技术负责人、要写文章引用资料的研究者。同一套视觉要同时服务「5 秒看懂」和「钻到底」。

视觉边界（必须遵守）：

- 主交互用 DOM（React + Tailwind/CSS），文字可读、可复制、可 SEO、可移动端。
- 关系地图用 PixiJS，**只在研究模式**，不是骨架。
- 原理剖面用 React + SVG + DOM，不用 canvas。
- 动效只用 CSS transition，不做纯装饰动画。

## Colors

调子 rooted in 李子黑（紫调暗底）+ 单一鸢尾紫交互驱动色 + 少量冷薄荷、琥珀、朱红做语义分级。所有彩色都偏哑光、低饱和，避免霓虹感和 SaaS 感。紫调暗底让鸢尾紫显得原生，而不是贴上去的。

- **primary（#A78BFA，鸢尾紫）：** 全站**唯一**的交互驱动色。主按钮、当前激活态、A 级直接证据徽章、关键数据、Hero 强调。一屏只允许一个最重要的动作用它。偏亮，永远配深色文字，不配白字。
- **secondary（#8BD0C4，冷薄荷）：** 次级高亮、SVG 剖面连线、图谱辅助色。出现频率必须低于 primary，克制使用。
- **tertiary（#F2C078，琥珀）：** 进度条、B 级归纳证据徽章、需要提醒但不紧急的提示。暖色，用来和 primary 的冷紫拉开层次。
- **danger（#E0715F，朱红）：** 风险标记、争议点、C 级本文判断徽章。克制使用，过量会显得告警疲劳。
- **neutral（#131019，李子黑）：** 页面底色。紫调暗底，比纯黑更柔，长时间阅读不刺眼，且让紫色主色显得原生。
- **surface（#1B1626）/ surface-raised（#241D33）：** 卡片、面板、抽屉的表面（紫调）。抬升只用一层（surface-raised），不要堆叠多层阴影。
- **on-surface（#FBFFF9，冷白）/ on-surface-muted（#D8D4E8）：** 主文字与正文。muted 用于正文段落，on-surface 仅用于标题与关键短句。
- **on-surface-faint（#9A93AE）：** 元信息、时间戳、占位、计数。绝不用来承载需要阅读的内容。
- **rule（#322A42）：** 所有分隔线与描边。用**实色**，不用 alpha 白，避免在 canvas/导出时对比度计算漂移。

证据等级配色（A/B/C）是本站的核心语义，必须稳定：A=primary 紫，B=tertiary 琥珀，C=danger 朱红。读者会靠颜色快速判断「这是硬证据还是分析判断」。

## Typography

三套字体，各司其职：

- **Noto Serif SC** 用于大标题（headline-display / headline-lg）。中文衬线给「这是一份严肃研究」的分量，区别于一般技术站的纯无衬线。
- **IBM Plex Sans** 用于正文与小标题（body-* / headline-md）。工程感、长文可读。
- **JetBrains Mono** 用于一切标签、元信息、数据、代码（label-* / code）。终端气质的主要来源。

规则：

- 等宽字（label-caps / label-md）**默认大写 + 字距加宽**，承担「状态、章节号、证据等级、计数」等机器味信息。
- 正文行高 1.7，保证长文阅读舒适。
- 一个屏幕内的字重组合不超过 3 种（regular 400 / semibold 600 / mono-medium 500）。
- 标题不用纯黑，用 on-surface 冷白；正文不用冷白，用 on-surface-muted，建立层级。

## Layout

桌面端三栏骨架（仅在深度阅读区启用，首屏不用）：

```text
左侧路线（窄）  ·  中间主阅读区（宽，reading-max 720px）  ·  右侧上下文（默认折叠，按需浮出）
```

首屏不用三栏，用**问题路由器**：一句强判断 + 4 张问题卡 + 三条主线，单列或两列，让用户先选入口。

间距走 4px 基准网格（xs 4 / sm 8 / md 16 / lg 24 / xl 40）。卡片内边距统一 20–24px。容器最大宽度 container-max 1280px，长文阅读区 reading-max 720px。**首屏不要塞满**，留出呼吸感降低压迫。

移动端：单列阅读，底部固定操作栏（路线 · 证据 · 模拟 · 下一步），不出现三栏，不加载完整 PixiJS 图谱。

## Elevation & Depth

深度靠**色调分层**，不靠重阴影。三层：neutral 底 → surface 卡片 → surface-raised 抽屉/弹层。

允许的阴影极轻，仅用于浮层（证据抽屉、下拉），且只用一层、低模糊、深色半透明。绝不用来给卡片「浮起」——卡片靠描边（rule 色）和底色差区分，不靠阴影。这与档案馆气质一致：东西是「摆放」上去的，不是「飘」起来的。

## Shapes

形状语言：**克制的工程直角感**。

- 卡片、面板、抽屉：rounded md（8px）。
- 徽章、chip、tag：rounded sm（4px）。
- 按钮：rounded md（8px）。
- 不用 full（胶囊）做按钮，保留给极少的状态圆点。
- 同一视图内不要混用多种圆角档位。

## Components

**问题卡（question-card）：** 首屏入口。深色表面、8px 圆角、24px 内边距。含：问题标题（headline-md）、「读完获得什么」一句（body-sm muted）、预计时间 + 深度（label-caps mono）、关键人物（chip）。hover 切到 surface-raised 并把标题染向暖白，**不要**变色跳动，只做明度位移。

**主线卡（story-line-card）：** 三条主线（起源 / 工作流 / 未来）。每张顶部一个 mono 章节号（01 / 起源），底部一句结论。结构与问题卡一致但更扁、更宽，强调「这是一条可读的线」。

**证据徽章（evidence-badge-a/b/c）：** A=primary 紫底深字、B=tertiary 琥珀底深字、C=danger 朱红底深字。**永远深色文字**（三个底色都偏亮，深字保证 WCAG AA）。前台作为 claim 旁的小标记，点开触发证据抽屉。

**主按钮（button-primary）：** primary 紫底 + neutral 深字。一屏只一个。secondary 按钮用 surface 底 + on-surface 字 + rule 描边。

**chip / tag：** surface-raised 底 + on-surface-muted 字 + 4px 圆角，mono 大写。承载主题、人物名、来源标签。

**左侧路线项（route-step）：** 默认透明，当前项 route-step-active（primary 紫底深字）。告诉用户「我在哪条线、走到第几步」。

**eyebrow：** 章节上方的小标签，primary 色 mono 大写，给区块定性（如 INTERVIEW LIBRARY、EVIDENCE）。

## Do's and Don'ts

- **Do** 一屏只保留一个主要动作（选问题 / 读判断 / 展证据 / 看模拟 / 进实践）。
- **Do** 让每个判断都能展开证据抽屉，且前台带 A/B/C 徽章。
- **Do** 保持 A=紫 / B=琥珀 / C=朱红 的证据语义稳定不变。
- **Do** 所有彩色徽章/按钮用深色文字保证 WCAG AA（4.5:1）。
- **Don't** 把 PixiJS 图谱放进首屏或主阅读区——它只属于研究模式。
- **Don't** 用 GSAP / Lottie / Three.js / 全站 canvas 做动效与装饰。
- **Don't** 把页面做成监控面板或资料墙——它是「可执行的研究目录」。
- **Don't** 同屏混用多种圆角档位或超过 3 种字重。
- **Don't** 用 alpha 白做描边/分隔线，统一用 rule 实色。
- **Don't** 让白字落在 primary / tertiary / danger 这类亮色底上。

## Motion

第一版**只用 CSS transition**，不引入 motion / framer-motion / GSAP。动效只服务于状态理解，不做纯装饰：

- hover / active：颜色与明度过渡（120–200ms ease-out）。
- 抽屉展开收起、accordion：max-height / opacity 过渡。
- stepper 切换、进度条变化、当前路线高亮：transform / width 过渡。
- 优先尊重 `prefers-reduced-motion`：开启时所有动效降至 1ms。

性能边界：主内容先渲染；PixiJS 地图 client-only lazy load，只在研究模式加载；移动端默认不加载完整图谱；canvas 卸载必须 destroy。

## Responsive

桌面（≥1024px）：深度阅读区可用三栏（路线 / 阅读 / 上下文），首屏用问题路由器两列。

平板（768–1023px）：两栏退化为单列，右侧上下文改为按需浮出抽屉。

移动（<768px）：纯单列。顶部只显示当前问题 + 进度；底部固定操作栏（路线 · 证据 · 模拟 · 下一步）；知识图谱只给概览缩略，不承担导航；不加载完整 PixiJS。

## 本站专用边界

**PixiJS（知识图谱）：** 只在「研究模式」出现。可拖拽、缩放、聚焦 source/claim/person/timeline 节点，从节点打开证据抽屉。**不负责**主阅读区、正文、证据正文、模拟器正文、移动端主导航。client-only + lazy load，首屏不等待 canvas。

**PixiJS 范围例外（agent 循环图）：** 特稿正文里**仅一个** PixiJS 互动图——Explore→Plan→Execute→Verify 循环（`/claude-code/essay` 第三章）。它是正文唯一例外，同样 client-only lazy load、卸载 destroy、尊重 `prefers-reduced-motion`。除此之外，PixiJS 仍只属于研究模式，不进入其它正文区域。

**原理剖面（React + SVG + DOM）：** 7 层系统剖面图用 SVG 画连接线与流向，DOM 放标题/解释/按钮/证据入口，CSS 做高亮与展开。默认每层只显示一句话，点击展开「解决什么问题」，再深入展开机制/证据/案例。不用 PixiJS，不用复杂动画。

**证据抽屉（React drawer + URL query）：** DOM 实现。先展示信号（证据等级 + 可信度 + 争议点），再展示详情（直接证据 / 归纳证据 / 本文解释 / 可争议点 / 继续阅读）。状态同步到 URL（`?claim=`、`?source=`），可分享、可刷新。

**任务模拟器（React stepper，首版留位）：** 选任务 → 9 步 stepper，每步四块（Claude 在做什么 / 背后机制 / 人类要检查什么 / 证据来源）。状态同步 URL（`?task=&step=`）。首版只留接口与最小占位，不实现完整逻辑。

**搜索：** 首版本地静态索引 + 关键词匹配，结果按 类型分组（直接回答 / claims / 原理层 / 访谈 / 实战文章）。自然语言问答后置。
