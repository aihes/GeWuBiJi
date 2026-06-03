---
title: "Claude Code Task 完全指南：SubAgent 的艺术"
date: "2026-05-23"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "理解 Task/SubAgent 的使用边界，把复杂问题拆给合适的子代理。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 12
seriesSection: "MCP、Skills 与 Agent 能力"
---
> Task 是 Claude Code 的「分身术」，掌握它，你就能同时处理多个任务。

---

## 目录

1. [什么是 Task 工具](#1-什么是-task-工具)
2. [Task 参数详解](#2-task-参数详解)
3. [SubAgent 类型全解析](#3-subagent-类型全解析)
4. [如何选择 SubAgent 类型](#4-如何选择-subagent-类型)
5. [Task vs Teams 对比](#5-task-vs-teams-对比)
6. [Task 最佳实践](#6-task-最佳实践)
7. [高级用法](#7-高级用法)
8. [常见问题速查](#8-常见问题速查)

---

## 1. 什么是 Task 工具

### 1.1 核心概念

**Task 工具** 是 Claude Code 用于启动「子代理 (SubAgent)」的机制。它允许 Claude 在处理复杂任务时，创建专门的子代理来并行或串行执行子任务。

### 1.2 一句话理解

> **Task = 启动一个专门的子代理来处理特定任务**

```
┌─────────────────────────────────────────────────────────────┐
│                     主 Agent (你对话的 Claude)               │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   Task({ subagent_type: "Explore", prompt: "..." })         │
│                          │                                  │
│                          ▼                                  │
│   ┌──────────────────────────────────────────────┐          │
│   │            SubAgent (探索型子代理)            │          │
│   │  - 独立的上下文                               │          │
│   │  - 专门的工具集                               │          │
│   │  - 完成后返回结果                             │          │
│   └──────────────────────────────────────────────┘          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 1.3 核心价值

| 价值 | 说明 |
|------|------|
| **并行处理** | 同时启动多个子代理处理独立任务 |
| **专业分工** | 不同类型子代理有不同工具和专长 |
| **上下文隔离** | 子代理有独立上下文，不污染主对话 |
| **节省时间** | 复杂任务拆分后并行执行 |

---

## 2. Task 参数详解

### 2.1 完整参数列表

```javascript
Task({
  // === 必需参数 ===
  subagent_type: "general-purpose",  // 子代理类型
  prompt: "你的任务描述...",          // 任务指令

  // === 可选参数 ===
  description: "简短描述",            // 3-5字描述（显示在进度中）
  name: "agent-name",                // 子代理名称
  model: "sonnet",                   // 使用的模型
  mode: "default",                   // 权限模式
  team_name: "team-name",            // 加入的团队名称
  resume: "agent-id",                // 恢复之前的子代理
  max_turns: 10,                     // 最大交互轮次
  run_in_background: true            // 后台运行
})
```

### 2.2 参数详解

| 参数 | 类型 | 必需 | 说明 |
|------|------|------|------|
| `subagent_type` | string | ✅ | 子代理类型，决定可用工具 |
| `prompt` | string | ✅ | 任务指令，告诉子代理做什么 |
| `description` | string | ⚪ | 简短描述，显示在进度指示器 |
| `name` | string | ⚪ | 子代理名称，用于标识和恢复 |
| `model` | string | ⚪ | 模型：sonnet/opus/haiku |
| `mode` | string | ⚪ | 权限模式 |
| `team_name` | string | ⚪ | 加入团队时指定 |
| `resume` | string | ⚪ | 恢复之前的子代理 ID |
| `max_turns` | number | ⚪ | 最大 API 调用轮次 |
| `run_in_background` | boolean | ⚪ | 是否后台运行 |

### 2.3 返回值结构

```javascript
// Task 返回结果
{
  agentId: "abc123",           // 子代理 ID（可用于恢复）
  output: "任务完成的结果...", // 子代理的输出
  usage: {
    total_tokens: 12345,       // 使用的 token 数
    tool_uses: 5,              // 工具调用次数
    duration_ms: 30000         // 执行时间
  }
}
```

---

## 3. SubAgent 类型全解析

### 3.1 可用类型列表

| 类型 | 用途 | 可用工具 |
|------|------|----------|
| **general-purpose** | 通用任务 | 所有工具 |
| **Bash** | 命令执行 | Bash 命令 |
| **Explore** | 代码探索 | Glob, Grep, Read, WebSearch |
| **Plan** | 架构规划 | 所有工具（只规划不执行） |
| **claude-code-guide** | Claude Code 文档查询 | Glob, Grep, Read, WebFetch, WebSearch |

### 3.2 各类型详解

#### general-purpose（通用型）

```javascript
Task({
  subagent_type: "general-purpose",
  prompt: "研究 MCP 协议并写一份报告"
})
```

**特点**：
- 拥有所有工具的访问权限
- 适合复杂、多步骤任务
- 可以读取、写入、执行命令

**适用场景**：
- 研究任务
- 内容创作
- 复杂工作流

#### Bash（命令执行型）

```javascript
Task({
  subagent_type: "Bash",
  prompt: "运行测试套件并收集结果"
})
```

**特点**：
- 只能执行 Bash 命令
- 专注于终端操作
- 更安全、更受限

**适用场景**：
- 运行测试
- 构建项目
- Git 操作
- 系统命令

#### Explore（探索型）

```javascript
Task({
  subagent_type: "Explore",
  prompt: "找出这个项目的认证流程"
})
```

**特点**：
- 只读工具（Glob, Grep, Read, WebSearch）
- 专注代码探索和分析
- 不会修改任何内容

**适用场景**：
- 代码审查
- 项目结构分析
- 文档查找
- 依赖分析

#### Plan（规划型）

```javascript
Task({
  subagent_type: "Plan",
  prompt: "规划用户认证系统的实现方案"
})
```

**特点**：
- 可以使用所有工具进行调研
- 只输出规划，不执行
- 返回实现步骤

**适用场景**：
- 架构设计
- 功能规划
- 技术方案评估

#### claude-code-guide（文档查询型）

```javascript
Task({
  subagent_type: "claude-code-guide",
  prompt: "Claude Code 如何配置 MCP？"
})
```

**特点**：
- 专门查询 Claude Code 文档
- 快速获取官方信息

**适用场景**：
- 学习 Claude Code 功能
- 查找配置方法
- 了解最佳实践

### 3.3 类型对比表

| 能力 | general-purpose | Bash | Explore | Plan |
|------|-----------------|------|---------|------|
| **读取文件** | ✅ | ❌ | ✅ | ✅ |
| **写入文件** | ✅ | ❌ | ❌ | ❌ |
| **执行命令** | ✅ | ✅ | ❌ | ❌ |
| **网络搜索** | ✅ | ❌ | ✅ | ✅ |
| **修改代码** | ✅ | ❌ | ❌ | ❌ |
| **安全性** | 低 | 中 | 高 | 高 |

---

## 4. 如何选择 SubAgent 类型

### 4.1 决策流程

```
开始
  │
  ├─ 只需要执行命令？
  │   └─ 是 → Bash
  │
  ├─ 只需要探索/分析（不修改）？
  │   └─ 是 → Explore
  │
  ├─ 需要规划但暂不执行？
  │   └─ 是 → Plan
  │
  ├─ 查询 Claude Code 文档？
  │   └─ 是 → claude-code-guide
  │
  └─ 需要完整能力？
      └─ 是 → general-purpose
```

### 4.2 快速选择指南

| 任务类型 | 推荐类型 | 原因 |
|----------|----------|------|
| 运行测试 | Bash | 专注命令执行 |
| 代码审查 | Explore | 只读，更安全 |
| 功能开发 | general-purpose | 需要读写 |
| 架构规划 | Plan | 只规划不执行 |
| 搜索文档 | Explore 或 claude-code-guide | 快速查找 |
| 研究写作 | general-purpose | 需要完整能力 |

### 4.3 安全性考虑

| 安全级别 | 推荐类型 |
|----------|----------|
| **最高**（只读） | Explore |
| **高**（规划） | Plan |
| **中**（命令） | Bash |
| **低**（完整） | general-purpose |

---

## 5. Task vs Teams 对比

### 5.1 核心区别

| 维度 | Task (SubAgent) | Teams |
|------|-----------------|-------|
| **生命周期** | 临时，任务完成即结束 | 持久，直到手动删除 |
| **通信** | 单向（返回结果） | 双向消息 |
| **协调** | 无内置协调 | 共享任务列表 |
| **存储** | 内存中 | 文件持久化 |
| **适用** | 单次任务 | 长期协作 |

### 5.2 使用场景对比

| 场景 | 推荐方案 |
|------|----------|
| 单次搜索 | Task (Explore) |
| 并行独立任务 | 多个 Task |
| 需要协调的多任务 | Teams |
| 长期项目 | Teams |
| 快速查询 | Task |

### 5.3 配合使用

```javascript
// 在 Teams 中使用 Task
Task({
  team_name: "my-team",
  subagent_type: "Explore",
  prompt: "..."
})

// 主 Agent 可以同时用 Task 和 Teams
Task({ subagent_type: "Explore", prompt: "搜索1" })  // 临时子代理
Task({ subagent_type: "Explore", prompt: "搜索2" })  // 另一个临时子代理
// 同时有一个 Team 在后台运行
```

---

## 6. Task 最佳实践

### 6.1 Prompt 设计原则

```javascript
// ❌ 不好：模糊的任务
Task({
  prompt: "看看这个项目"
})

// ✅ 好：明确的目标和范围
Task({
  description: "分析认证流程",
  prompt: `分析这个项目的用户认证流程：
1. 找出认证相关的文件
2. 理解认证流程的步骤
3. 列出关键函数和它们的作用
重点关注 src/auth/ 目录`
})
```

### 6.2 并行执行

```javascript
// 并行启动多个独立任务
// 这些任务会同时执行
Task({ subagent_type: "Explore", prompt: "分析前端架构" })
Task({ subagent_type: "Explore", prompt: "分析后端架构" })
Task({ subagent_type: "Explore", prompt: "分析数据库结构" })
```

### 6.3 后台运行

```javascript
// 后台运行，不阻塞主对话
Task({
  subagent_type: "general-purpose",
  prompt: "研究 React 18 的新特性",
  run_in_background: true
})

// 之后检查结果
// 使用返回的 agentId
```

### 6.4 限制资源

```javascript
// 限制最大轮次（防止无限循环）
Task({
  subagent_type: "general-purpose",
  prompt: "调试这个问题",
  max_turns: 10
})
```

### 6.5 模型选择

```javascript
// 简单任务用 Haiku（更快更便宜）
Task({
  subagent_type: "Explore",
  model: "haiku",
  prompt: "列出所有 TypeScript 文件"
})

// 复杂任务用 Opus
Task({
  subagent_type: "Plan",
  model: "opus",
  prompt: "设计微服务架构方案"
})
```

---

## 7. 高级用法

### 7.1 恢复子代理

```javascript
// 首次启动
const result = Task({
  name: "my-researcher",
  subagent_type: "general-purpose",
  prompt: "开始研究..."
})

// 之后恢复
Task({
  resume: result.agentId,  // 或 "my-researcher"
  prompt: "继续研究下一部分"
})
```

### 7.2 链式任务

```javascript
// 任务链：第一个任务的结果传给第二个
const result1 = Task({
  subagent_type: "Explore",
  prompt: "找出所有 API 端点"
})

const result2 = Task({
  subagent_type: "general-purpose",
  prompt: `基于以下 API 端点，生成文档：
${result1.output}`
})
```

### 7.3 Map-Reduce 模式

```javascript
// Map：并行处理多个文件
const files = ["a.ts", "b.ts", "c.ts"]
const results = files.map(file =>
  Task({
    subagent_type: "Explore",
    prompt: `分析 ${file} 的代码质量`
  })
)

// Reduce：汇总结果
const summary = Task({
  subagent_type: "general-purpose",
  prompt: `汇总以下分析结果：
${results.map(r => r.output).join("\n")}`
})
```

### 7.4 条件任务

```javascript
// 根据条件决定是否启动任务
if (needsDeepAnalysis) {
  Task({
    subagent_type: "general-purpose",
    model: "opus",
    prompt: "深度分析..."
  })
} else {
  Task({
    subagent_type: "Explore",
    model: "haiku",
    prompt: "快速扫描..."
  })
}
```

---

## 8. 常见问题速查

### Q1：何时使用 Task？

| 情况 | 使用 Task |
|------|-----------|
| 需要并行处理 | ✅ |
| 需要专业能力 | ✅ |
| 需要上下文隔离 | ✅ |
| 简单单步任务 | ❌ 直接执行 |

### Q2：Task 和直接执行有什么区别？

| 维度 | Task | 直接执行 |
|------|------|----------|
| 上下文 | 独立 | 共享 |
| 并行 | 支持 | 不支持 |
| 专业性 | 类型化 | 通用 |
| 开销 | 较高 | 较低 |

### Q3：如何调试 Task？

```javascript
// 使用详细输出
Task({
  subagent_type: "general-purpose",
  prompt: "...",
  // 检查返回的 usage 信息
})
```

### Q4：Task 会占用多少 token？

- 每个子代理有独立上下文
- 会消耗额外的 API 调用
- 建议用 Haiku 处理简单任务

### Q5：如何取消正在运行的 Task？

- 目前不支持主动取消
- 可以设置 `max_turns` 限制

---

## 总结

### Task 核心要点

1. **Task = 启动子代理**
2. **选择合适的 subagent_type 是关键**
3. **并行执行是最大优势**
4. **明确 prompt 提高效率**

### 类型选择速查

| 需要... | 选择 |
|---------|------|
| 只读探索 | Explore |
| 命令执行 | Bash |
| 规划设计 | Plan |
| 完整能力 | general-purpose |

### 最佳实践清单

- [ ] 明确任务目标和范围
- [ ] 选择最受限的类型
- [ ] 利用并行执行
- [ ] 设置合理的 max_turns
- [ ] 简单任务用 Haiku

---

## 相关

- Claude Code 完全指南 — 总索引
- [Claude Code Teams 完全指南](/blog/claude-code-teams-guide) — 团队协作
- Claude Code 深度探索指南 — 性能优化

---

#ClaudeCode #Task #SubAgent #并行处理
