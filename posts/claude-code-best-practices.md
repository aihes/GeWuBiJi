---
title: "Claude Code 最佳实践"
date: "2026-06-01"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "用更稳的上下文、权限、验证和任务拆分方法，让 Claude Code 少走弯路。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 3
seriesSection: "入门与基础"
---
> 来自 Anthropic 内部团队和创造者 Boris Churnney 的实践建议

## 核心智模型

> *"Claude Code 不是聊天机器人，它是一个 Agent。你的工作是描述目标，Claude 的工作是弄清楚如何实现。"*

**关键转变：**
- ❌ 旧模式：告诉它要输入什么代码
- ✅ 新模式：描述你想要什么，让它探索、规划、实现

---

## 四大工作阶段

```
探索 → 规划 → 实现 → 验证
```

| 阶段 | 操作 | 关键命令 |
|------|------|----------|
| **探索** | 让 Claude 读代码，理解现状 | `Explore` subagent |
| **规划** | 创建实施计划 | `Shift+Tab` 进入 Plan Mode |
| **实现** | 逐步编写代码 | 保持专注，一次一个阶段 |
| **验证** | 运行测试，提交代码 | 验证后再继续 |

**核心理念：** 每个阶段之间清理上下文（`/clear`），保持对话精简。

---

## 上下文管理（最重要！）

> *"上下文越长，Claude 表现越差。这是最重要的成功因素。"*

**最佳实践：**

1. **不要超过 60% 上下文使用率**
2. **新话题开新会话** — 不要在一个对话中切换主题
3. **使用 ESC ESC 倒带** — 发现 bug 时，修复后倒带到修复前，保存代码但清理上下文
4. **精简 CLAUDE.md** — 只放项目特定指令，不要膨胀
5. **延迟加载 MCP** — 只加载真正需要的 MCP 服务器
   > 参考：Claude Code MCP 配置管理

**CLAUDE.md 优化：**
```markdown
# ✅ 好的 CLAUDE.md（简洁）
这是 TypeScript ESM 项目。无构建步骤。
入口：index.ts

# ❌ 避免（臃肿）
完整的 README 内容...
所有 API 文档复制粘贴...
```

---

## 五大提效技巧（Boris Churnney 推荐）

### 1. 先规划，后执行
- 使用 Plan Mode (`Shift+Tab`) 让 Claude 先做计划
- 逐行审查计划，纠正假设
- 一次专注一个阶段，完成后提交再继续

### 2. 要求澄清问题
```bash
# 明确告诉 Claude：
"如果你对如何进行没有 90% 的把握，请问我澄清问题"
```
这能防止 Claude "过度热心"（比如居中文本却引入 300 个库）

### 3. 提供多种方案
要求 Claude 提供多个解决路径，你选择最优方案

### 4. 使用 Memory (`#`)
- `#记住这个颜色作为品牌色`
- `#使用这个库的模式`
保存到 CLAUDE.md，全局可复用

### 5. 适时退出
- 同一个问题纠正两次仍未解决 → `/clear` 重新开始
- 写更好的初始提示，比反复修复更高效

---

## 高级工作流

### 并行 Agent 模式
```bash
# Claude Desktop 可视化管理多个会话
# 每个 session 获得独立的 worktree
```

**Writer/Reviewer 模式：**
- Session A：编写代码
- Session B：审查代码（新上下文，无偏见）

### Subagent（子代理）
```bash
# 明确告诉 Claude 使用子代理
"用 subagent 审查这段代码的安全问题"
"用 subagent 搜索这个函数的所有用法"
```

### 自定义 Slash Commands
在 `.claude/commands/` 目录创建：

```
review.md      # 代码审查
bug-triage.md  # Bug 分析
setup.md       # 环境设置
```

---

## `/insight` 命令 - 自我诊断与优化

> *"诊断你使用 Claude Code 的问题，帮你变得更好。"*

### 什么是 insight 命令

`/insight` 是 Claude Code 的内置诊断命令，它会分析你的使用模式，并提供个性化建议。

### 使用方法

```bash
# 在 Claude Code 中运行
/insight
```

### 输出内容

| 类别 | 说明 |
|------|------|
| **使用统计** | 会话次数、命令使用频率、上下文管理情况 |
| **问题诊断** | 识别常见模式（如上下文过长、频繁切换主题） |
| **优化建议** | 针对你的使用习惯提供改进建议 |
| **最佳实践提醒** | 提醒你可能遗漏的技巧 |

### 常见诊断与建议

| 问题 | 建议 |
|------|------|
| 上下文经常超过 80% | 使用 `/clear` 或 ESC ESC 更频繁地清理上下文 |
| 同一会话中频繁切换主题 | 新话题开新会话，保持上下文聚焦 |
| 很少使用 Plan Mode | 尝试 `Shift+Tab` 进入规划模式 |
| MCP 服务器过多 | 只加载真正需要的 MCP，延迟加载 |
| 纠正次数过多 | 考虑 `/clear` 重写更清晰的初始提示 |

### 定期使用建议

- **每周一次** — 检查使用模式，及时调整
- **感到卡顿时** — 看看是否有可优化的地方
- **学习新功能后** — 对比使用前后的差异

> "你无法优化你没有测量的东西。" — `/insight` 让你看见自己的使用模式

---

## 25 条实战技巧精华

| 类别 | 技巧 |
|------|------|
| **诊断** | `/insight` 自我诊断、`/usage` 查看配额、`/stats` 活动统计 |
| **上下文** | `/clear` 清理、`/compact` 压缩对话、ESC ESC 倒带 |
| **测试** | 给 Claude 自我验证的方法（写测试） |
| **Git** | 智能 commit 消息、分支管理、rebase 工作流 |
| **问题拆解** | 大问题 → 小问题 → 更小的子问题 |
| **复制输出** | `pbcopy`（Mac）、写文件后用编辑器打开 |
| **浏览器集成** | `/chrome` 切换、`open` 命令打开 URL |

---

## Authors' Favorites

**Boris Churnney（Claude Code 创造者）：**
1. Plan Mode - 广泛使用，让 Claude 先计划
2. ESC ESC - 修复 bug 后倒带对话
3. 精简 CLAUDE.md - 减少每次加载的开销

**社区高票：**
1. 四阶段工作流（探索→规划→实现→验证）
2. 60% 上下文原则
3. Writer/Reviewer 双 session 模式

---

## 快速上手检查清单

- [ ] 安装：`npm install -g @anthropic-ai/claude-code`
- [ ] 创建 `CLAUDE.md`（保持简洁）
- [ ] 学习基础 slash commands：`/` `/clear` `/usage` `/plan` `/insight`
- [ ] 设置自定义 commands 目录
- [ ] 理解四阶段工作流
- [ ] 实践：先规划，再编码
- [ ] 定期运行 `/insight` 检查使用模式

---

## 相关

- Claude Code MCP 配置管理 — MCP 服务器配置指南
- 主动性 Agent 设计方案 — 让 Claude 主动发现问题、提醒任务的自动化方案
- [Claude Agent Teams 多 Agent 协作](/blog/claude-agent-teams) — 多个 AI 队友并行工作，像真正的团队一样
- 2026-02-05-claude-code-cli-non-interactive — CLI 非交互式用法与自动化集成
- AI Coding 工作流指南 2026-新版 — 通用 AI 编程工作流
- Token焦虑与Spec使用 — 为什么不愿意用 Plan Mode 的心理分析
- 笔记组织方法论 — 知识管理体系
- 聊聊提效：AI 辅助实践的量化与落地 — 团队提效分享大纲
- Claude Code CLI 效率体系提升计划 — 四层自动化体系设计方案

---

#工具 #ClaudeCode #AI #编程 #最佳实践
