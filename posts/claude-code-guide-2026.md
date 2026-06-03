---
title: "Claude Code 终极使用指南：创始人实践与社区最佳技巧"
date: "2026-06-03"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "从安装、常用命令到创始人实践，快速建立 Claude Code 的完整使用地图。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 1
seriesSection: "入门与基础"
---
> 基于创始人 Boris Cherny 的亲身实践与全球开发者社区的智慧结晶

---

## 引言：为什么这篇指南值得一读

2025年5月，Anthropic 正式发布了 Claude Code——一个革命性的 AI 编程工具。仅仅半年多时间，它就从一个小众工具演变成了开发者的必备利器。2026年1月，Claude Code 迎来了它的「爆发时刻」，无数开发者在社交媒体上分享他们的使用心得。

但问题来了：**大多数人并没有真正发挥 Claude Code 的潜力。**

本文汇集了 Claude Code 创造者 Boris Cherny 的第一手经验、Anthropic 官方的最佳实践，以及全球开发者社区的集体智慧，为你呈现一份真正实用的终极指南。

---

## 第一章：认识 Claude Code 的创造者

### Boris Cherny 是谁？

Boris Cherny 是 Anthropic 的工程师，也是 Claude Code 的核心创造者。他的背景非常有趣——在加入 Anthropic 之前，他曾在 Facebook 和 Instagram 工作，是 TypeScript 社区的活跃贡献者。

更令人印象深刻的是他的工作效率数据：

| 指标 | 数值 |
|------|------|
| 30天内提交的 PR | **259 个** |
| 总提交数 | **497 次** |
| 新增代码行数 | **40,000 行** |
| 删除代码行数 | **38,000 行** |
| 连续使用天数 | **47 天**（满分） |
| 最长连续会话 | **1天18小时50分钟** |
| 消耗的 Token 总量 | **3.25 亿** |

这些数据不是炫耀，而是证明了：**正确的使用方法可以带来指数级的效率提升。**

### 核心哲学：「与 AI 共舞」

Boris 经常说一句话：

> **"Not taming AI, but dancing with AI."**
>
> 不是驯服 AI，而是与 AI 共舞。

这意味着 Claude Code 不是你需要「控制」的工具，而是一个需要培养默契的合作伙伴。建立信任、持续教育、形成协作节奏——这才是高效使用的关键。

---

## 第二章：创始人的十大工作流秘籍

### 1. 影分身之术：并行会话

这是 Boris 最强调的技巧，也是效率提升最显著的方法。

**具体做法：**
- 同时运行 **5 个终端窗口**，每个都有编号标签（1-5）
- 使用系统通知区分哪个会话需要输入
- 同时使用 **5-10 个网页版会话**（claude.ai/code）
- 通过 `&` 命令或 `--teleport` 在本地和网页间转移会话

**为什么有效：**
每个会话保持干净的上下文，避免任务交叉污染。当你等待一个会话完成时，可以切换到另一个继续工作。

### 2. 始终使用最强模型

Boris 的建议非常明确：

> **"Always use Opus 4.5 with thinking mode."**

虽然 Opus 4.5 更贵、更慢，但它能减少反复修正的次数，最终反而节省了 Token 和时间。他称之为「用过的最好的编程模型」。

### 3. 复杂任务必须先计划

**工作流：**
1. 按 **Shift+Tab 两次** 进入计划模式
2. 让一个 Claude 创建计划
3. 让另一个 Claude 作为「首席工程师」审查计划
4. 审查通过后再执行

**核心原则：** 如果执行偏离轨道，立即返回计划模式重新规划。

### 4. CLAUDE.md：项目的「活宪法」

CLAUDE.md 是 Claude Code 最重要的功能之一，但大多数人没有正确使用它。

**Boris 团队的做法：**
- 当 Claude 犯错时，立即说：「更新你的 CLAUDE.md，避免再犯这个错误」
- 每周团队会更新这个文件
- 文件被提交到 Git，成为团队知识的一部分

**效果：** Boris 的团队通过这个方法实现了 **70% 的错误率降低**。

### 5. Git Worktree 工作流

**推荐配置：**
```bash
# 创建 3-5 个独立的工作树
git worktree add ../project-za -b feature-a
git worktree add ../project-zb -b feature-b
git worktree add ../project-zc -b feature-c

# 设置 shell 别名快速切换
alias za='cd ../project-za'
alias zb='cd ../project-zb'
alias zc='cd ../project-zc'
```

每个工作树运行一个独立的 Claude 会话，互不干扰。

### 6. 永远不要跳过权限检查

Boris 强烈反对使用 `--dangerously-skip-permissions`：

> 这个 flag 太危险了。Claude 可能会意外删除你的工作成果。

使用 `/permissions` 命令预先批准安全的操作，而不是一刀切地跳过所有检查。

### 7. 子代理：扩展计算能力

当任务复杂时，在请求中加入「use subagents」：

```
分析这个复杂的代码库，使用子代理来并行处理不同模块
```

子代理有独立的上下文和系统提示，可以并行工作而不污染主会话。

### 8. 验证比执行更重要

Boris 最重要的建议：

> **"给 Claude 一个验证自己工作的方法"**

不要只说「修复这个 bug」，而要说：
- 「通过比较 main 和 feature 分支的行为来证明这有效」
- 「在提交 PR 之前，先通过你的测试来拷问我」

### 9. 语音输入：3 倍效率提升

Boris 使用 macOS 的双击 Fn 键激活语音输入：

> 语音输入比打字快 3 倍，而且会产生更详细的提示。说得越多，Claude 理解得越好。

### 10. 让 Claude 自己修复问题

**不要微管理。** 当遇到 CI 失败时：

```
去修复失败的 CI 测试
```

不需要告诉它怎么做。给 Slack MCP 访问权限，粘贴 bug 讨论，只说「修复」。

---

## 第三章：CLAUDE.md 终极配置指南

### 为什么 CLAUDE.md 如此重要？

Claude Code 有一个「会话后失忆」的问题——每次对话之间会丢失上下文。CLAUDE.md 就是解决方案：它是每个会话开始时 Claude 自动读取的项目说明书。

### 官方模板结构

Anthropic 官方推荐使用 `/init` 命令自动生成初始版本，然后手动精调。一个完整的 CLAUDE.md 应包含：

```markdown
# 项目名称

## 项目概述
一句话描述这个项目做什么。

## 目录结构
核心目录和入口文件位置。

## 常用命令
- 安装依赖：`npm install`
- 运行测试：`npm test`
- 构建项目：`npm run build`
- 开发模式：`npm run dev`

## 代码风格
- 格式化工具：Prettier
- 命名约定：camelCase for variables, PascalCase for components

## 禁止修改的文件
- 生成的文件（如 dist/）
- 锁文件（如 package-lock.json）
- 配置密钥

## 验收标准
- 所有测试通过
- Lint 无错误
- 代码已格式化
```

### 最佳实践原则

1. **保持简洁**：AI 只能可靠地跟随有限的指令
2. **只写项目特定的信息**：不要写通用知识
3. **包含推理过程**：不仅写结论，还要写为什么
4. **持续更新**：当问题被反复纠正时，添加到文件中
5. **无情删减**：定期清理不必要的内容

### 进阶技巧：路径导入

```markdown
# 在 CLAUDE.md 中引用其他文件

@./docs/architecture.md
@./docs/api-conventions.md
```

这允许你将知识分散在多个文件中，保持 CLAUDE.md 的简洁。

---

## 第四章：MCP——AI 界的 USB-C

### 什么是 MCP？

**Model Context Protocol (MCP)** 被称为「AI 界的 USB-C」——一个标准化的开放协议，让 Claude Code 可以连接数百种工具，而无需为每个集成单独开发代码。

### 支持的工具类别

| 类别 | 示例工具 |
|------|----------|
| 开发工具 | GitHub, GitLab, Sentry, Linear |
| 效率工具 | Notion, Slack, Jira, Gmail |
| 数据与研究 | Perplexity, PostgreSQL, Brave Search |
| 内容与通信 | Typefully, Buffer, Discord |

### 快速配置示例

```bash
# 添加文件系统 MCP
claude mcp add filesystem -- npx -y @modelcontextprotocol/server-filesystem ~/Projects

# 添加 HTTP 类型的 MCP（云端服务）
claude mcp add --transport http https://mcp.notion.com/mcp

# 查看已配置的 MCP
claude mcp list
```

### 实战案例：产品经理工作流自动化

**输入**：会议记录文本

**自动处理流程**：
1. 提取产品需求
2. 生成标准化 PRD
3. 同步到 Notion
4. 创建 Jira 任务
5. 发布到 Slack 通知
6. 更新产品路线图

**结果**：完全自动化的端到端流程，无需手动切换工具。

---

## 第五章：Skills 与 Commands——构建你的工具库

### 什么时候创建 Skill？

**经验法则**：任何每天执行超过一次的任务，都应该转化为 Skill 或斜杠命令。

### 实用案例

**1. 技术债务扫描**
```
/techdebt - 扫描并清理重复代码
```

**2. 上下文聚合**
```
/context-dump - 聚合过去 7 天的 Slack/Google Drive/Asana/GitHub 活动
```

**3. 数据分析**
```
/analyze - 使用 BigQuery CLI 进行实时数据分析
```

### 自定义命令配置

在 `.claude/commands.json` 中定义：

```json
{
  "run-tests": "npm run test",
  "deploy": "npm run build && rsync -av dist/ server:/var/www/",
  "review": "Create a pull request and request review from team"
}
```

---

## 第六章：高级工作流模式

### 1. 双代理审查模式

```
代理 A：编写代码
代理 B：同时审查安全性
```

这比顺序执行更快，而且能捕获更多问题。

### 2. OODA 分工模式

- **Observe（观察）**：一个代理收集信息
- **Orient（定位）**：一个代理分析数据
- **Decide（决策）**：一个代理制定计划
- **Act（行动）**：一个代理执行

### 3. 计划-执行分离

对于复杂任务：
1. 一个 Claude 专注做计划
2. 另一个 Claude 作为「首席工程师」审查计划
3. 审查通过后，由第三个 Claude 执行

### 4. 沙盒执行

在容器化环境中运行，只授予最小权限，确保安全。

---

## 第七章：常见错误与解决方案

### 错误 1：像使用 Copilot 一样使用 Claude Code

**错误做法**：一个问题，一次修改。

**正确做法**：给 Claude 一个完整的任务，让它规划、执行、验证。

### 错误 2：把 Claude 当作「魔法盒子」

**错误做法**：不提供计划，不验证结果，期待完美输出。

**正确做法**：像管理工程师一样管理 Claude——制定计划、设定期望、验证结果。

### 错误 3：忽视 CLAUDE.md 的维护

**错误做法**：创建后从不更新。

**正确做法**：每次 Claude 犯错后，立即更新 CLAUDE.md 以避免重复。

### 错误 4：使用危险的权限跳过

**错误做法**：使用 `--dangerously-skip-permissions`。

**正确做法**：使用 `/permissions` 预先批准安全的操作。

---

## 第八章：团队协作最佳实践

### 1. 知识库管理

- 维护一个团队共享的 CLAUDE.md
- 使用 PR 来「训练」Claude 新的使用模式
- 将 Skills 纳入版本控制

### 2. 配置即代码

将 AI 协作方法作为代码管理：
- 通过 Git 追踪变更
- 进行代码审查
- 支持回滚
- 经验可传递给新团队成员

### 3. 自动化规则更新

使用 GitHub Actions 在 PR 审查时自动添加规则到 CLAUDE.md。

---

## 第九章：2026 年的趋势与展望

### 近期更新

- **2026年2月**：新增代码漏洞扫描安全功能
- **2026年1月**：集成到团队订阅服务
- **Opus 4.6 速度模式**：处理速度提升 2.5 倍

### 未来方向

- **跨仓库分析**：分析仓库 A 的 API 文档，在仓库 B 中编写对应的调用
- **实时协作同步**：检查 Slack 频道的功能讨论
- **数据库验证**：直接查询 MySQL 验证用户界面实现

---

## 结语：从工具到队友

Claude Code 的真正力量不在于它的功能，而在于你如何将它融入工作流。

最成功的用户不是那些写出最花哨提示词的人，而是那些**像工程经理一样思考**的人——计划、委托、自动化、构建系统，而不仅仅是完成单个任务。

记住 Boris Cherny 的话：

> **"Claude Code works great out of the box."**
>
> 不需要复杂的配置。关键是学习如何引导 Claude，而不是堆砌复杂的设置。

开始简单，持续迭代，与 AI 共舞。

---

## 参考资料

### 官方资源
- [Anthropic Claude Code 官方文档](https://docs.anthropic.com/claude/docs/claude-code)
- [Claude Code GitHub](https://github.com/anthropics/claude-code)
- [Anthropic Best Practices Repository](https://github.com/anthropics/claude-code-best-practices)

### 社区资源
- Boris Cherny 的 Twitter/X 账号
- Claude Code 社区论坛
- MCP 服务器目录 (smithery.ai)

### 延伸阅读
- [Model Context Protocol 规范](https://modelcontextprotocol.io)
- [Claude-Mem 记忆插件](https://github.com/cli-utils/claude-mem)

---

*本文整理于 2026 年 2 月，基于创始人 Boris Cherny 的公开分享与全球开发者社区的智慧结晶。*

**版本：1.0 | 最后更新：2026-02-26**
