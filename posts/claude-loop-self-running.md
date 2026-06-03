---
title: "Claude Loop：让 AI 编程助手真正\"自己干活\""
date: "2026-05-14"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "用 Loop 思路让 AI 编程助手从一次性回答走向持续执行。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 21
seriesSection: "Loop 自动化"
---
![Claude Loop 横幅图](https://aisdapp.aihe.space/typora/94d600b6-c025-4965-a53e-8ace2ede7e1c.png)

> Claude Code 的 Loop 功能让 AI 从"走一步问一下"变成"给目标自己跑"。官方 `/loop` 处理定时监控任务，社区 Ralph Loop 则实现目标驱动的持续开发——写好 PRD、设好成功标准，Claude 会持续迭代直到完成。本文详解两种 Loop 的区别、快速上手步骤、实际用例和避坑指南，帮你解放双手，让 AI 真正成为协作伙伴。

你有没有遇到过这种情况：让 AI 帮你写代码，它写完一段就停了，你还得继续追问、纠正、补充。一来一回，一上午就过去了。

Claude 的 Loop 功能（以及社区衍生的 Ralph Loop）就是为了解决这个问题——让 AI 真正"自己干活"，而不是每走一步都要你推一下。

## 两种 Loop，两种思路

### `/loop`：官方的定时任务

Claude Code 内置的 `/loop` 命令，本质上是一个**定时任务调度器**。

```bash
/loop 5m check deployment status
```

这行命令的意思是：每隔 5 分钟检查一次部署状态，直到你叫停。

**特点：**
- 最小间隔 1 分钟
- 会话期间持续运行
- 适合监控、轮询类的重复任务

**适用场景：**
- 监控 CI/CD 流水线状态
- 定期检查日志中的错误
- 自动化测试的定时执行

![image-20260312085853681](https://aisdapp.aihe.space/typora/ec2d9717-df1c-4929-94c7-2ff3558e84fe.png)


### Ralph Loop：社区的"持续工作"方案


https://ghuntley.com/ralph/

https://github.com/anthropics/claude-code/tree/main/plugins/ralph-wiggum


Ralph Loop（也叫 Ralph Wiggum 技术）是完全不同的思路——**让 Claude 持续工作直到任务完成**。

它的核心逻辑是：
1. 给 Claude 一个明确的目标（写在 `.ralph/PROMPT.md` 里）
2. Claude 开始工作，每次完成后自我检查
3. 如果没完成，继续迭代
4. 直到满足成功条件，或者你手动停止

**特点：**
- 目标驱动，不是时间驱动
- 维护上下文状态，避免"失忆"
- 可以连续工作数小时

**适用场景：**
- 从 PRD 直接构建完整功能
- 复杂的代码重构
- 长时间、多步骤的自主开发

**快速上手：**

Ralph Wiggum 是 Anthropic 官方提供的插件，安装非常简单：

**第一步：安装插件**

在 Claude Code 中执行：

```
/plugin
```

然后选择 "Discover"（插件市场），搜索 "Ralph"，找到后按回车安装。

![image-20260312090713181](https://aisdapp.aihe.space/typora/c89a37e7-b9a4-4629-ad8f-47e876ed9fd4.png)

或者直接执行：

```
/plugin install ralph-wiggum
```


也可以直接安装最原始命令行的社区版：https://mikeyobrien.github.io/ralph-orchestrator/

```
npm install -g @ralph-orchestrator/ralph-cli
```

**第二步：创建任务描述**

在项目根目录创建 `.ralph/PROMPT.md` 文件：

```markdown
## 目标
[描述你要完成什么]

## 背景
[必要的上下文信息]

## 成功标准
- [ ] 条件1
- [ ] 条件2
- [ ] 条件3

## 约束
- [不能做的事情]
- [技术栈限制]
```

**第三步：启动 Loop**

```
/ralph
```

Claude 会开始工作，持续迭代直到所有成功标准满足。

**第四步：查看进度**

Ralph 会生成 `progress.txt` 文件记录进度，你可以随时查看：

```bash
cat .ralph/progress.txt
```

**停止 Loop：**

按 `Ctrl+C` 或输入 `/stop`

## 实际用例：开发者怎么用这些工具

### 用例一：部署监控

```bash
/loop 10m check if staging deployment is complete and run smoke tests
```

设置后，Claude 每 10 分钟检查一次部署状态，完成后自动运行冒烟测试。你可以去喝咖啡，回来直接看结果。

### 用例二：自动化代码审查

```bash
/loop 30m review open PRs and comment on any that need attention
```

每半小时扫描一次待处理的 PR，自动在需要关注的代码下留言。

### 用例三：从零构建功能（Ralph Loop）

在 `.ralph/PROMPT.md` 中写：

```markdown
## 目标
实现用户登录功能，包含：
- 邮箱密码登录
- OAuth 登录（Google、GitHub）
- 登录失败次数限制
- 单元测试覆盖率 > 80%

## 成功标准
- 所有测试通过
- 可以用测试账号完成登录流程
- 代码通过 ESLint 检查
```

然后运行 Ralph Loop，Claude 会持续迭代，直到所有条件满足。

### 用例四：持续重构

让 Ralph Loop 接手一个遗留模块的重构：

```markdown
## 目标
重构 payment 模块，将代码从 Python 2 迁移到 Python 3，同时：
- 保持所有现有测试通过
- 添加类型注解
- 改善错误处理

## 成功标准
- mypy 检查无错误
- 所有现有测试通过
- 新增测试覆盖边缘情况
```

## 社区实践：几个关键认知

### 1. 委托，不是口述

用 Loop 功能的时候，心态要变。你不是在"教"AI 写代码，而是在**委托**一个同事完成一个任务。

这意味着：
- 给出清晰的目标和成功标准
- 提供必要的上下文（相关文件、技术栈、约束条件）
- 允许它自主决策实现细节

### 2. 测试是最好的护栏

Loop 模式下，AI 会连续运行。怎么确保它不会越跑越偏？

**测试。**

让 AI 每次改动后都运行测试套件，测试通过就是最好的反馈。Addy Osmani 说过："拥抱测试和自动化，让它们成为 AI 的力量倍增器。"

### 3. 并行是基线，不是技巧

在传统开发中，并行处理是"优化"。但在 AI 辅助开发中，并行应该是**默认模式**。

你可以同时开多个 Loop：
- 一个跑测试
- 一个监控部署
- 一个处理代码审查
- 一个做文档更新

### 4. 规划比提示词更重要

很多人花大量时间优化提示词，但真正重要的是**规划**。

在启动 Loop 之前，花 5 分钟想清楚：
- 这个任务的边界在哪里？
- 什么样的结果算"完成"？
- 有哪些硬性约束不能违反？

规划清楚了，提示词自然就简洁了。

## 两种 Loop 的选择

| 需求 | 选择 |
|------|------|
| 定期检查某个状态 | `/loop` |
| 重复执行简单任务 | `/loop` |
| 复杂多步骤开发 | Ralph Loop |
| 需要持续数小时的自主工作 | Ralph Loop |
| 从 PRD 构建完整功能 | Ralph Loop |
| 任务有明确的"完成"定义 | Ralph Loop |

很多开发者两个都用：
- `/loop` 处理日常监控和重复任务
- Ralph Loop 处理需要"憋大招"的开发工作

## 一些坑

### 上下文衰减

长时间运行的 Loop 会遇到"失忆"问题——Claude 逐步忘记早期的上下文。

Ralph Loop 通过定期注入上下文来缓解这个问题，但你自己也要注意：任务描述不要太依赖会话历史，关键信息要写在文件里。

### 成本控制

Loop 模式下 token 消耗会显著增加。建议：
- 设置明确的成功条件，让 Loop 及时停止
- 使用成本监控工具（如 claude-loop toolkit）
- 复杂任务拆分成多个阶段，每个阶段单独跑

### 过度依赖

Loop 很方便，但不是万能的。有些任务不适合：
- 需要频繁人工决策的
- 涉及敏感操作的（数据库迁移、权限变更）
- 对结果质量要求极高但没有自动化验证手段的

## 资源

**官方文档：**
- [Claude Code Scheduled Tasks](https://code.claude.com/docs/en/scheduled-tasks)
- [Claude Code Common Workflows](https://code.claude.com/docs/en/common-workflows)

**社区工具：**
- [ralph-claude-code (GitHub)](https://github.com/frankbria/ralph-claude-code) - Ralph Loop 的实现
- [claude-loop toolkit (GitHub)](https://github.com/li0nel/claude-loop) - 成本监控和迭代管理

**深度阅读：**
- [Claude Code /loop — 3 Autonomous Loops For Daily Work](https://alirezarezvani.medium.com/claude-code-loop-here-are-3-autonomous-loops-for-my-daily-work-f571c61ff9b5)
- [The Ralph Wiggum Technique Guide](https://www.atcyrus.com/stories/ralph-wiggum-technique-claude-code-autonomous-loops)
- [My LLM Coding Workflow Going Into 2026](https://addyosmani.com/blog/ai-coding-workflow/)

**视频教程：**
- [Claude Code Loops in 7 Minutes](https://www.youtube.com/watch?v=pWZh37iRnDA)
- [How to Run Claude Code For Hours Autonomously](https://www.youtube.com/watch?v=o-pMCoVPN_k)
- [21 Essential Tips for Claude Code in 2026](https://www.youtube.com/watch?v=nH79dqiOEJ4)

---

Loop 功能的本质，是把 AI 从"问答工具"升级为"协作伙伴"。你不再需要盯着它的一举一动，而是可以给它一个目标，然后去做别的事情。

当然，它还不是完全自主的——你仍然需要设计好目标、设置好护栏。但在正确的场景下，它能显著提升开发效率，让你从重复性工作中解放出来。

关键是：**选对工具，设好边界，然后放手让它跑。**
