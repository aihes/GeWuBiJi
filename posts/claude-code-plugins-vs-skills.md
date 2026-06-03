---
title: "Claude Code Plugins vs Skills 完全指南"
date: "2026-05-25"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "区分 Plugins、Skills 与 MCP 的职责边界，选择合适的扩展机制。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 10
seriesSection: "MCP、Skills 与 Agent 能力"
---
![封面](https://aisdapp.aihe.space/typora/009f4632-1401-44ab-9c25-f93ca0775049.png)

> Plugins 是「扩展包」，Skills 是「技能文件」——理解两者的区别，才能高效扩展 Claude Code。

---

## 目录

1. [核心概念对比](#1-核心概念对比)
2. [Plugins 详解](#2-plugins-详解)
3. [Skills 详解](#3-skills-详解)
4. [核心区别对比](#4-核心区别对比)
5. [如何选择使用](#5-如何选择使用)
6. [结合使用策略](#6-结合使用策略)
7. [最佳实践](#7-最佳实践)
8. [常见问题](#8-常见问题)

---

## 1. 核心概念对比

### 1.1 一句话理解

| 机制 | 一句话定义 |
|------|-----------|
| **Plugins** | 打包好的扩展包，可包含 Skills、MCP 服务器、配置等 |
| **Skills** | 单独的技能文件（SKILL.md），定义特定领域的知识 |

### 1.2 层级关系

```
┌─────────────────────────────────────────────────────────────┐
│                      Plugin（扩展包）                        │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  可以包含：                                          │   │
│  │  ├── skills/        (技能文件)                       │   │
│  │  ├── mcp-servers/   (MCP 服务器)                     │   │
│  │  ├── commands/      (自定义命令)                     │   │
│  │  ├── hooks/         (钩子配置)                       │   │
│  │  └── config.json    (插件配置)                       │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                      Skill（技能文件）                       │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  SKILL.md                                            │   │
│  │  ├── YAML frontmatter (name, description)            │   │
│  │  └── Markdown 内容 (指令、工作流)                     │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### 1.3 关系总结

> **Plugin 可以包含多个 Skills，但 Skill 可以独立存在**

---

## 2. Plugins 详解

### 2.1 什么是 Plugins

**Plugins** 是 Claude Code 的扩展包机制，用于打包和分发一组相关功能。

### 2.2 插件目录结构

```
~/.claude/plugins/
├── marketplaces/
│   └── anthropic-agent-skills/    # 官方市场
│       ├── superpowers/            # Superpowers 插件
│       └── mcp-builder/            # MCP Builder 插件
│
└── local/                          # 本地安装的插件
    └── my-plugin/
        ├── plugin.json             # 插件配置
        ├── skills/                 # 包含的技能
        │   ├── skill-a/
        │   │   └── SKILL.md
        │   └── skill-b/
        │       └── SKILL.md
        └── mcp-servers/            # 包含的 MCP 服务器
            └── my-server/
```

### 2.3 插件配置文件

**plugin.json 示例**：

```json
{
  "name": "my-plugin",
  "version": "1.0.0",
  "description": "我的自定义插件",
  "author": "your-name",
  "skills": [
    "skills/skill-a",
    "skills/skill-b"
  ],
  "mcpServers": {
    "my-server": {
      "command": "node",
      "args": ["mcp-servers/my-server/index.js"]
    }
  },
  "commands": {
    "my-command": "执行自定义命令"
  }
}
```

### 2.4 安装插件

```bash
# 从市场安装
/plugin marketplace add anthropic-agent-skills
/plugin install superpowers

# 从本地安装
/plugin install /path/to/my-plugin

# 查看已安装的插件
/plugin list
```

### 2.5 插件能做什么

| 能力 | 说明 |
|------|------|
| **打包 Skills** | 一组相关技能打包分发 |
| **包含 MCP 服务器** | 自动配置 MCP 服务器 |
| **自定义命令** | 添加 `/my-command` |
| **配置 Hooks** | 自动设置钩子 |
| **共享配置** | 团队共享配置 |

---

## 3. Skills 详解

### 3.1 什么是 Skills

**Skills** 是单独的技能文件，定义特定领域的知识和工作流。

### 3.2 Skills 目录结构

```
~/.claude/skills/                   # 用户级技能
├── code-review/
│   └── SKILL.md
├── blog-writer/
│   └── SKILL.md
└── debugging/
    └── SKILL.md

./项目目录/.claude/skills/          # 项目级技能
└── project-specific/
    └── SKILL.md
```

### 3.3 SKILL.md 结构

```markdown
---
name: code-review
description: Comprehensive code review with security focus. Use when reviewing code, pull requests, or asking for code quality analysis.
argument-hint: [files-to-review]
allowed-tools: [Read, Grep, Glob]
---

# Code Review Skill

## Overview
This skill helps perform comprehensive code reviews.

## Checklist

### 1. Security Review
- Check for hardcoded credentials
- Validate input sanitization
- Review authentication/authorization

### 2. Performance Review
- Identify potential bottlenecks
- Check for N+1 queries

### 3. Code Quality
- Follow project conventions
- Check for code duplication

## Usage
Files to review: {{args}}
```

### 3.4 YAML Frontmatter 详解

| 字段 | 必需 | 说明 |
|------|------|------|
| `name` | ✅ | 技能名称（用于 `/skill-name` 调用） |
| `description` | ✅ | 描述（用于自动触发匹配） |
| `argument-hint` | ⚪ | 参数提示 |
| `allowed-tools` | ⚪ | 允许使用的工具 |

### 3.5 触发机制

**方式 1：自动触发（基于 description 匹配）**

Claude 会根据 description 内容自动判断是否使用该技能。

**方式 2：手动调用**

```
/code-review src/auth/
```

### 3.6 Skills vs CLAUDE.md

| 维度 | Skills | CLAUDE.md |
|------|--------|-----------|
| **粒度** | 单一技能 | 项目级指令 |
| **触发** | 按需加载 | 始终加载 |
| **组织** | 模块化 | 单文件 |
| **共享** | 可单独分发 | 项目绑定 |

---

## 4. 核心区别对比

### 4.1 定位差异

| 维度 | Plugins | Skills |
|------|----------|--------|
| **定位** | 扩展包（容器） | 技能文件（内容） |
| **范围** | 可包含多个功能 | 单一技能 |
| **分发** | 打包分发 | 单文件或打包 |
| **复杂度** | 高（完整包） | 低（单文件） |

### 4.2 能力对比

| 能力 | Plugins | Skills |
|------|----------|--------|
| **包含 MCP 服务器** | ✅ | ❌ |
| **包含多个技能** | ✅ | 单一 |
| **自定义命令** | ✅ | ❌ |
| **配置 Hooks** | ✅ | ❌ |
| **快速创建** | ⚠️ 需要配置 | ✅ 简单 |
| **独立使用** | ⚠️ 需安装 | ✅ 直接可用 |

### 4.3 使用场景对比

| 场景 | 推荐 |
|------|------|
| 快速添加一个技能 | Skill |
| 打包分发一组功能 | Plugin |
| 需要 MCP 服务器 | Plugin |
| 简单知识/工作流 | Skill |
| 团队共享完整方案 | Plugin |
| 个人快速实验 | Skill |

---

## 5. 如何选择使用

### 5.1 决策流程

```
开始
  │
  ├─ 只需要一个技能？
  │   └─ 是 → 创建 Skill
  │
  ├─ 需要打包分发？
  │   └─ 是 → 创建 Plugin
  │
  ├─ 需要 MCP 服务器？
  │   └─ 是 → 创建 Plugin
  │
  ├─ 需要自定义命令？
  │   └─ 是 → 创建 Plugin
  │
  ├─ 快速实验？
  │   └─ 是 → 创建 Skill
  │
  └─ 团队共享？
      └─ 是 → 创建 Plugin
```

### 5.2 选择速查表

| 需求 | 选择 | 原因 |
|------|------|------|
| 添加代码审查技能 | Skill | 单一技能，简单 |
| 创建团队工具包 | Plugin | 需要打包分发 |
| 实验 Prompt 优化 | Skill | 快速迭代 |
| 集成内部 MCP | Plugin | 需要 MCP 配置 |
| 个人工作流 | Skill | 简单直接 |
| 开源分享 | Plugin | 完整打包 |

---

## 6. 结合使用策略

### 6.1 Plugin 包含 Skills 的模式

```
my-plugin/
├── plugin.json
├── skills/
│   ├── research/
│   │   └── SKILL.md       # 技能 1
│   ├── write/
│   │   └── SKILL.md       # 技能 2
│   └── review/
│       └── SKILL.md       # 技能 3
└── mcp-servers/
    └── internal-api/      # MCP 服务器
```

**效果**：安装一个 Plugin，获得多个 Skills + MCP 服务器。

### 6.2 独立 Skills 模式

```
~/.claude/skills/
├── code-review/SKILL.md
├── debugging/SKILL.md
└── documentation/SKILL.md
```

**效果**：每个 Skill 独立管理，按需创建。

### 6.3 混合模式（推荐）

```
# 项目结构
项目/
├── .claude/
│   └── skills/           # 项目级 Skills
│       └── project-api/SKILL.md
│
~/.claude/
├── skills/               # 个人通用 Skills
│   ├── code-review/SKILL.md
│   └── debugging/SKILL.md
│
└── plugins/              # 安装的 Plugins
    └── marketplaces/
        └── anthropic-agent-skills/
            └── superpowers/  # 包含多个 Skills
```

### 6.4 加载优先级

```
1. 项目级 Skills (.claude/skills/)
2. 用户级 Skills (~/.claude/skills/)
3. Plugin 中的 Skills (~/.claude/plugins/)
```

---

## 7. 最佳实践

### 7.1 创建 Skill 的最佳实践

```markdown
---
name: my-skill
description: 简洁描述，包含触发关键词。Use when user mentions X, Y, Z.
argument-hint: [optional-args]
---

# Skill Title

## 概述
简短说明这个技能做什么。

## 工作流
1. 步骤一
2. 步骤二
3. 步骤三

## 模板/示例
提供具体模板。

参数: {{args}}
```

**要点**：
- description 包含触发关键词
- 内容精简，避免冗余
- 使用 `{{args}}` 接收参数

### 7.2 创建 Plugin 的最佳实践

```
my-plugin/
├── plugin.json           # 清晰的配置
├── README.md             # 使用说明
├── skills/               # 相关技能
│   ├── skill-1/SKILL.md
│   └── skill-2/SKILL.md
└── mcp-servers/          # 如果需要
```

**要点**：
- 提供清晰的 README
- 技能之间逻辑相关
- 版本管理

### 7.3 组织建议

| 场景 | 组织方式 |
|------|----------|
| 个人技能 | `~/.claude/skills/` |
| 项目技能 | `./.claude/skills/` |
| 团队共享 | Plugin + Git |
| 开源分享 | Plugin + Marketplace |

---

## 8. 常见问题

### Q1：Skill 和 Plugin 可以互相转换吗？

**可以**：
- Skill 可以打包进 Plugin
- Plugin 中的 Skill 可以提取为独立 Skill

### Q2：一个项目可以有多个 Skills 吗？

**可以**：
```
./.claude/skills/
├── api-review/SKILL.md
├── db-migration/SKILL.md
└── testing/SKILL.md
```

### Q3：如何调试 Skill？

1. 使用 `/skill-name` 手动调用
2. 检查 description 是否包含正确关键词
3. 查看 Claude 是否正确触发

### Q4：Plugin 和 Skill 可以同名吗？

**不建议**：可能导致混淆，建议使用不同的命名空间。

### Q5：如何卸载？

```bash
# 卸载 Plugin
/plugin uninstall plugin-name

# 删除 Skill
rm -rf ~/.claude/skills/skill-name
```

---

## 总结

### 核心区别一句话

> **Plugin 是「扩展包」，Skill 是「技能文件」。Plugin 可以包含多个 Skills。**

### 选择速查

| 需求 | 选择 |
|------|------|
| 单一技能 | Skill |
| 完整工具包 | Plugin |
| 快速实验 | Skill |
| 团队分发 | Plugin |

### 最佳组合

```
日常开发：
├── 安装社区 Plugins（如 Superpowers）
├── 创建个人 Skills（快速迭代）
└── 项目级 Skills（团队共享）
```

---

## 相关

- Claude Code 完全指南 — 总索引
- Claude Code Skills 完全指南 — Skills 深度使用
- [Claude Code MCP 使用大全](/blog/claude-code-mcp-guide) — MCP 配置

---

#ClaudeCode #Plugins #Skills #扩展
