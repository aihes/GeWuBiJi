---
title: "CLAUDE.md 最佳实践指南"
date: "2026-05-30"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "把项目经验写进 CLAUDE.md，让 AI 编程助手真正理解仓库约定。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 5
seriesSection: "入门与基础"
---
![CLAUDE.md Best Practices Banner](https://aisdapp.aihe.space/typora/ffe7c19d-e3db-4219-be5c-4023eadd51de.png)

> 如何写出高效的 Claude Code 项目配置文件，让 AI 成为你的得力助手。

---

<!-- OVERVIEW_START -->
## Overview

CLAUDE.md 是 Claude Code 的「项目宪法」——每次对话开始时自动加载，为 AI 提供持久化的上下文。

| 属性 | 说明 |
|------|------|
| **定位** | 项目配置文件，自动加载 |
| **核心约束** | 上下文窗口是有限资源 |
| **失败模式** | 臃肿的 CLAUDE.md 会导致 Claude 随机忽略内容 |
| **核心哲学** | Less is More |

<!-- OVERVIEW_END -->

---

<!-- PRINCIPLES_START -->
## 核心原则

### 1. 行数控制

| 文件类型 | 建议行数 | 来源 |
|----------|----------|------|
| 全局配置 (`~/.claude/CLAUDE.md`) | < 15 行 | abhishekray07 |
| 项目配置 (`./CLAUDE.md`) | < 60 行 | HumanLayer, Boris Cherny |
| 绝对上限 | < 150 行 | shanraisshan |
| 理想状态 | < 60 行 | 行业标准 |

### 2. 内容筛选测试

**删除测试**：对于每一行，问自己：
> 「删除这行会导致 Claude 犯错吗？」

| 结果 | 行动 |
|------|------|
| 不会 | 删掉它 |
| 会 | 保留并解释原因 |

### 3. 应该写什么 vs 不应该写什么

| ✅ 应该写 | ❌ 不应该写 | 替代方案 |
|----------|------------|----------|
| Claude 无法猜测的命令 | Claude 可从代码推断的内容 | - |
| 与默认不同的代码风格 | 标准语言约定 | Linter |
| 测试说明和测试运行器 | 详细 API 文档 | 链接文档 |
| 仓库礼仪（分支命名、PR 约定） | 频繁变化的信息 | Skills |
| 项目特定的架构决策 | 逐文件描述代码库 | Agent Guides |
| 开发环境 quirks | 不言自明的实践 | - |

<!-- PRINCIPLES_END -->

---

<!-- HIERARCHY_START -->
## 文件层级系统

Claude Code 支持多级配置，按优先级加载：

```
~/.claude/CLAUDE.md        # Level 1: 用户级 - 个人全局偏好
├── project/CLAUDE.md      # Level 2: 项目级 - 团队共享，提交 git
│   ├── CLAUDE.local.md    # Level 3: 本地覆盖 - 个人偏好 (.gitignore)
│   └── src/CLAUDE.md      # Level 4: 子目录 - 模块专属指令
```

### 决策指南

| 规则示例 | 放置位置 | 原因 |
|----------|----------|------|
| "Run tests after changes" | Global | 适用于所有项目 |
| "Use shadcn/ui components" | Project | 团队约定 |
| "I use Ghostty terminal" | Local | 仅个人需要 |
| "Never use `any` in TS" | Project | 团队标准 |
| "Prices are in src/lib/config" | Project | 项目特定知识 |

<!-- HIERARCHY_END -->

---


---

<!-- ADVANCED_START -->
## 高级技巧

### 1. 文件引用 (@ syntax)

```markdown
## Key Files
- Architecture: @docs/architecture.md
- API: @docs/api-conventions.md
```

| ⚠️ 注意 | 说明 |
|--------|------|
| 不要过度使用 | @ 引用会把整个文件加载到上下文 |
| 推荐用法 | 用于必要的架构文档引用 |

### 2. 与 Skills 配合

```
.claude/
├── CLAUDE.md              # 核心规则（自动加载）
└── skills/
    ├── database/SKILL.md  # 数据库操作（按需加载）
    └── deploy/SKILL.md    # 部署流程（按需加载）
```

| 特性 | CLAUDE.md | Skills |
|------|-----------|--------|
| 加载时机 | 每次会话自动加载 | 按需加载 |
| 适用内容 | 广泛适用的规则 | 领域特定知识 |
| 上下文影响 | 占用上下文空间 | 不膨胀上下文 |

### 3. 上下文管理

| 策略 | 说明 |
|------|------|
| `/compact` 时机 | 50% 上下文使用率时执行 |
| 子任务大小 | 小到能在 50% 上下文内完成 |
| 复杂任务 | 先用 Plan Mode |

### 4. Monorepo 加载机制

| 加载方式 | 说明 |
|----------|------|
| 祖先加载 | 启动时向上遍历目录树 |
| 后代加载 | 进入子目录时向下加载 |

<!-- ADVANCED_END -->

---

<!-- ANTI_PATTERNS_START -->
## 常见错误

### ❌ 反模式：过于冗长

```markdown
# Bad Example - Too Long

## Introduction
This project is a comprehensive e-commerce platform...
[100 行项目历史]

## File Structure
[逐个文件描述 50+ 个文件]

## Coding Standards
We believe in writing clean code...
[大段泛泛而谈的哲学]
```

### ✅ 正确做法：精简聚焦

```markdown
# Good Example - Focused

## Project
E-commerce platform. Next.js + Prisma + Stripe.

## Critical Rules
- All prices in cents (integer), never float
- Stripe webhooks MUST verify signature
- Inventory changes require database transaction

## Commands
npm run dev | npm run test | npm run build
```

<!-- ANTI_PATTERNS_END -->

---

<!-- MAINTENANCE_START -->
## 维护建议

| 策略 | 说明 |
|------|------|
| **从约束开始** | 每次 Claude 犯错后添加对应约束 |
| **定期修剪** | Claude 已能正确执行的操作，删除对应规则 |
| **团队共享** | 提交到 git，让团队共同贡献 |
| **版本控制** | 价值会随时间复利增长 |

### 维护循环

```
Claude 犯错 → 添加约束 → 测试效果 → 修剪冗余 → 迭代优化
```

<!-- MAINTENANCE_END -->

---

<!-- CHECKLIST_START -->
## 快速检查清单

发布 CLAUDE.md 前的自查表：

| 检查项 | 状态 |
|--------|------|
| 行数 < 60 行（项目级）或 < 15 行（全局级） | ☐ |
| 每条规则都通过了「删除测试」 | ☐ |
| 包含项目技术栈说明 | ☐ |
| 包含常用命令及注释 | ☐ |
| 关键规则用强调标记（NEVER/MUST） | ☐ |
| 长文档使用文件引用而非内联 | ☐ |
| 没有「写高质量代码」这类废话 | ☐ |
| 已提交到 git（团队共享） | ☐ |

**全部打勾？恭喜，你的 CLAUDE.md 已准备就绪！**

<!-- CHECKLIST_END -->

---

<!-- RESOURCES_START -->
## 资源链接

| 资源 | 链接 | 说明 |
|------|------|------|
| 官方文档 | [code.claude.com/docs](https://code.claude.com/docs/en/best-practices) | Anthropic 官方 |
| 模板仓库 | [davila7/claude-code-templates](https://github.com/davila7/claude-code-templates) | 100+ 模板 |
| 最佳实践 | [shanraisshan/claude-code-best-practice](https://github.com/shanraisshan/claude-code-best-practice) | 完整参考实现 |
| HumanLayer 指南 | [humanlayer.dev](https://www.humanlayer.dev/blog/writing-a-good-claude-md) | 60 行限制来源 |

<!-- RESOURCES_END -->

---

<!-- SUMMARY_START -->
## 总结

### 核心哲学

| 原则 | 说明 |
|------|------|
| **Less is More** | 每行都在争夺 Claude 的注意力 |
| **渐进式披露** | 精简、通用、指向而非复制 |
| **活文档** | 随项目演进持续优化 |

### 一句话原则

> **只写 Claude 无法从代码中推断的内容。**

<!-- SUMMARY_END -->
