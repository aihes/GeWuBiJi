---
title: "Claude Code Teams 完全指南：多 Agent 协作的终极方案"
date: "2026-05-22"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "用多 Agent 协作模式处理研究、实现、评审和验证等复合任务。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 13
seriesSection: "MCP、Skills 与 Agent 能力"
---
> 掌握 Teams，让多个 AI Agent 像真正团队一样协作完成任务。

---

## 目录

1. [什么是 Claude Code Teams](#1-什么是-claude-code-teams)
2. [Teams 核心概念](#2-teams-核心概念)
3. [创建和管理 Teams](#3-创建和管理-teams)
4. [Teams vs SubAgent 深度对比](#4-teams-vs-subagent-深度对比)
5. [如何选择：Teams 还是 SubAgent](#5-如何选择teams-还是-subagent)
6. [Teams 最佳实践](#6-teams-最佳实践)
7. [常见团队模式](#7-常见团队模式)
8. [问题速查：何时用什么](#8-问题速查何时用什么)

---

## 1. 什么是 Claude Code Teams

### 1.1 核心定义

**Claude Code Teams** 是一种多 Agent 协作机制，允许你创建一个由多个专业 Agent 组成的「团队」，这些 Agent 可以：
- 并行工作
- 通过任务列表协调
- 相互通信
- 共享上下文

### 1.2 一句话理解

> **Teams = 多个 Agent + 共享任务列表 + 通信机制**

```
┌─────────────────────────────────────────────────────────────┐
│                      Team (团队)                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌─────────┐   ┌─────────┐   ┌─────────┐                 │
│   │ Agent 1 │   │ Agent 2 │   │ Agent 3 │                 │
│   │ 研究员  │   │ 开发者  │   │ 测试员  │                 │
│   └────┬────┘   └────┬────┘   └────┬────┘                 │
│        │             │             │                        │
│        └─────────────┼─────────────┘                        │
│                      │                                      │
│              ┌───────▼───────┐                              │
│              │  共享任务列表  │                              │
│              │  TaskList     │                              │
│              └───────────────┘                              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. Teams 核心概念

### 2.1 关键组件

| 组件 | 说明 | 工具 |
|------|------|------|
| **Team** | 团队本身 | `TeamCreate`, `TeamDelete` |
| **Teammate** | 团队成员 Agent | `Task` tool with `team_name` |
| **Task List** | 共享任务列表 | `TaskCreate`, `TaskList`, `TaskUpdate`, `TaskGet` |
| **Message** | 成员间通信 | `SendMessage` |

### 2.2 存储结构

```
~/.claude/teams/<team-name>/
├── config.json           # 团队配置
└── tasks/                # 任务列表目录
```

**config.json 示例**：

```json
{
  "team_name": "research-team",
  "description": "深度研究团队",
  "members": [
    {
      "name": "researcher-1",
      "agentId": "xxx",
      "agentType": "general-purpose"
    }
  ]
}
```

### 2.3 通信机制

| 通信类型 | 工具 | 说明 |
|----------|------|------|
| **广播** | `SendMessage` type: `broadcast` | 发给所有成员 |
| **私信** | `SendMessage` type: `message` | 发给指定成员 |
| **关闭请求** | `SendMessage` type: `shutdown_request` | 请求成员关闭 |
| **关闭响应** | `SendMessage` type: `shutdown_response` | 响应关闭请求 |

---

## 3. 创建和管理 Teams

### 3.1 创建团队

```javascript
// 使用 TeamCreate 工具
TeamCreate({
  team_name: "my-research-team",
  description: "深度研究团队，负责调研和撰写"
})
```

**创建后**：
- 生成 `~/.claude/teams/my-research-team/config.json`
- 生成对应的任务列表目录

### 3.2 添加团队成员

```javascript
// 使用 Task tool，指定 team_name
Task({
  name: "researcher-1",
  team_name: "my-research-team",
  description: "调研技术主题",
  prompt: "你是研究员，负责深度调研...",
  subagent_type: "general-purpose"
})
```

### 3.3 管理任务

```javascript
// 创建任务
TaskCreate({
  subject: "调研 MCP 协议",
  description: "深入研究 MCP 的架构和使用方法",
  activeForm: "调研 MCP 协议"
})

// 查看任务列表
TaskList()

// 更新任务状态
TaskUpdate({
  taskId: "1",
  status: "in_progress",
  owner: "researcher-1"
})

// 获取任务详情
TaskGet({ taskId: "1" })
```

### 3.4 成员间通信

```javascript
// 私信
SendMessage({
  type: "message",
  recipient: "researcher-1",
  content: "调研进度如何？",
  summary: "询问进度"
})

// 广播
SendMessage({
  type: "broadcast",
  content: "紧急：所有成员请注意",
  summary: "紧急通知"
})
```

### 3.5 关闭团队

```javascript
// 1. 先关闭所有成员
SendMessage({
  type: "shutdown_request",
  recipient: "researcher-1",
  content: "任务完成"
})

// 2. 等待所有成员关闭后，删除团队
TeamDelete()
```

---

## 4. Teams vs SubAgent 深度对比

### 4.1 本质区别

| 维度 | Teams | SubAgent (Task tool) |
|------|-------|---------------------|
| **本质** | 持久化团队 | 临时子进程 |
| **生命周期** | 长期存在，直到删除 | 任务完成即结束 |
| **通信** | 双向消息传递 | 单向（结果返回） |
| **协调** | 共享任务列表 | 无内置协调 |
| **上下文** | 独立上下文 | 继承主上下文 |
| **存储** | 持久化到文件 | 内存中 |

### 4.2 架构对比

**SubAgent 模式**：
```
┌─────────────┐
│   主 Agent  │
└──────┬──────┘
       │ spawn
       ▼
┌─────────────┐
│  SubAgent   │ ──→ 返回结果 ──→ 结束
└─────────────┘
```

**Teams 模式**：
```
┌─────────────────────────────────────────────────────────────┐
│                      Team Lead (主 Agent)                   │
└─────────────────────────────┬───────────────────────────────┘
                              │
        ┌─────────────────────┼─────────────────────┐
        │                     │                     │
        ▼                     ▼                     ▼
┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│  Member 1   │◄─────►│  Member 2   │◄─────►│  Member 3   │
└─────────────┘       └─────────────┘       └─────────────┘
        │                     │                     │
        └─────────────────────┼─────────────────────┘
                              │
                      ┌───────▼───────┐
                      │  Task List    │
                      └───────────────┘
```

### 4.3 能力对比

| 能力 | Teams | SubAgent |
|------|-------|----------|
| **并行执行** | ✅ 原生支持 | ✅ 支持 |
| **任务协调** | ✅ 内置 | ❌ 需手动 |
| **成员间通信** | ✅ 双向 | ❌ 无 |
| **状态持久化** | ✅ 文件存储 | ❌ 无 |
| **任务依赖** | ✅ blockedBy | ❌ 无 |
| **进度追踪** | ✅ TaskList | ❌ 无 |
| **长时间运行** | ✅ 适合 | ⚠️ 不适合 |

### 4.4 成本对比

| 场景 | Teams | SubAgent |
|------|-------|----------|
| 单次简单任务 | 较高（创建开销） | **较低** |
| 多任务协调 | **较低**（共享上下文） | 较高（重复传递） |
| 长时间项目 | **较低**（持久化） | 不适用 |

---

## 5. 如何选择：Teams 还是 SubAgent

### 5.1 决策流程

```
开始
  │
  ├─ 任务是否需要多个 Agent 协作？
  │   ├─ 否 → SubAgent 或直接执行
  │   └─ 是 ↓
  │
  ├─ 任务是否需要协调和状态跟踪？
  │   ├─ 否 → 多个 SubAgent
  │   └─ 是 ↓
  │
  ├─ 任务是否跨多个会话？
  │   ├─ 否 → Teams（单次使用）
  │   └─ 是 → Teams（持久化）
  │
  └─ 是否需要成员间通信？
      ├─ 否 → 评估其他方案
      └─ 是 → **Teams**
```

### 5.2 选择指南

| 场景 | 推荐 | 原因 |
|------|------|------|
| 单次搜索/查询 | SubAgent | 快速、简单 |
| 并行独立任务 | 多个 SubAgent | 无需协调 |
| 多步骤研究 | **Teams** | 需要协调 |
| 代码审查 + 测试 | **Teams** | 需要协调 |
| 长期项目 | **Teams** | 持久化 |
| 实时协作 | **Teams** | 双向通信 |

### 5.3 快速决策表

| 问题 | 是 | 否 |
|------|-----|-----|
| 需要协调多个任务？ | Teams | SubAgent |
| 需要跟踪进度？ | Teams | SubAgent |
| 需要成员间通信？ | Teams | SubAgent |
| 任务简单且独立？ | SubAgent | Teams |
| 只执行一次？ | SubAgent | Teams |

---

## 6. Teams 最佳实践

### 6.1 团队设计原则

1. **角色明确**：每个成员有清晰的职责
2. **任务原子化**：任务足够小，可独立完成
3. **依赖最小化**：减少任务间的阻塞
4. **通信精简**：只在必要时通信

### 6.2 任务分配策略

```javascript
// 好的任务设计
TaskCreate({
  subject: "调研 MCP 协议",        // 明确目标
  description: "研究 MCP 的核心概念...",  // 详细说明
  activeForm: "调研 MCP 协议",      // 进度显示
  owner: "researcher-1"            // 指定负责人
})

// 任务依赖
TaskUpdate({
  taskId: "2",
  addBlockedBy: ["1"]  // 任务2 依赖任务1
})
```

### 6.3 通信规范

| 场景 | 通信方式 |
|------|----------|
| 紧急通知 | `broadcast` |
| 任务分配 | `message` + `TaskUpdate` |
| 进度汇报 | `message` |
| 问题求助 | `message` |
| 任务完成 | `TaskUpdate` status: `completed` |

### 6.4 避免常见问题

| 问题 | 解决方案 |
|------|----------|
| 任务过大 | 拆分为小任务 |
| 依赖混乱 | 使用 blockedBy 明确依赖 |
| 通信过多 | 批量汇报，减少消息 |
| 成员闲置 | 使用 TaskList 分配新任务 |
| 上下文膨胀 | 定期总结，清理任务 |

---

## 7. 常见团队模式

### 7.1 研究团队

```
Team: research-team
├── researcher-1: 概念研究
├── researcher-2: 实践案例
└── writer: 整合撰写

工作流：
1. researcher-1 调研概念 → 完成任务
2. researcher-2 收集案例 → 完成任务
3. writer 整合内容 → 输出文章
```

### 7.2 开发团队

```
Team: dev-team
├── planner: 任务规划
├── developer-1: 前端开发
├── developer-2: 后端开发
└── tester: 测试验证

工作流：
1. planner 创建任务列表
2. developer-1/2 并行开发
3. tester 验证完成后
4. planner 审核并关闭
```

### 7.3 审查团队

```
Team: review-team
├── code-reviewer: 代码质量
├── security-reviewer: 安全检查
└── performance-reviewer: 性能分析

工作流：
1. 并行审查不同维度
2. 各自提交审查报告
3. 汇总形成完整审查
```

### 7.4 调试团队

```
Team: debug-team
├── analyzer: 问题分析
├── fixer: 修复实现
└── verifier: 验证确认

工作流：
1. analyzer 定位根因
2. fixer 实现修复
3. verifier 验证解决
```

---

## 8. 问题速查：何时用什么

### 8.1 快速参考

| 我想... | 用什么 |
|---------|--------|
| 搜索一个信息 | SubAgent (`Explore`) |
| 研究一个复杂主题 | **Teams** (研究团队) |
| 写一篇博客文章 | **Teams** (研究+写作) |
| 开发一个功能 | **Teams** (开发团队) |
| 审查代码 | SubAgent 或 **Teams** |
| 调试一个问题 | SubAgent (简单) / **Teams** (复杂) |
| 并行多个独立任务 | 多个 SubAgent |
| 需要协调的复杂任务 | **Teams** |

### 8.2 召唤 Teams 的方法

```javascript
// 1. 创建团队
TeamCreate({
  team_name: "my-team",
  description: "团队描述"
})

// 2. 添加成员（自动召唤）
Task({
  name: "member-1",
  team_name: "my-team",
  subagent_type: "general-purpose",
  prompt: "你的任务..."
})

// 3. 创建任务
TaskCreate({
  subject: "任务名称",
  description: "任务描述"
})

// 4. 分配任务
TaskUpdate({
  taskId: "1",
  owner: "member-1"
})
```

### 8.3 精确找到 Teams

| 需求 | 方法 |
|------|------|
| 查看所有团队 | 检查 `~/.claude/teams/` 目录 |
| 查看团队成员 | 读取 `config.json` |
| 查看任务状态 | `TaskList()` |
| 联系特定成员 | `SendMessage` to member name |

---

## 总结

### Teams 适用场景

✅ 需要 **多个 Agent 协作**
✅ 需要 **任务协调和跟踪**
✅ 需要 **成员间通信**
✅ **长期运行**的项目
✅ **复杂多步骤**任务

### SubAgent 适用场景

✅ **简单独立**的任务
✅ **一次性**执行
✅ **无需协调**的并行任务
✅ **快速查询**类任务

### 核心区别一句话

> **Teams 是「团队协作」，SubAgent 是「临时帮手」**

---
