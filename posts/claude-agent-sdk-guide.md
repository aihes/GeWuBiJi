---
title: "Claude Agent SDK 完全指南：构建智能 Agent 应用"
date: "2026-05-24"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "从架构、工具调用到应用封装，理解 Claude Agent SDK 的开发方式。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 11
seriesSection: "MCP、Skills 与 Agent 能力"
---
> Claude Agent SDK 是 Anthropic 官方的 Agent 开发框架，让你用代码构建复杂的 AI Agent 应用。

---

## 目录

1. [什么是 Claude Agent SDK](#1-什么是-claude-agent-sdk)
2. [核心组件详解](#2-核心组件详解)
3. [快速开始](#3-快速开始)
4. [Agent SDK vs Claude Code 对比](#4-agent-sdk-vs-claude-code-对比)
5. [如何选择：SDK 还是 Claude Code](#5-如何选择sdk-还是-claude-code)
6. [Agent 设计模式](#6-agent-设计模式)
7. [最佳实践](#7-最佳实践)
8. [与 Claude Code 混用策略](#8-与-claude-code-混用策略)

---

## 1. 什么是 Claude Agent SDK

### 1.1 定义

**Claude Agent SDK** 是 Anthropic 官方提供的 Agent 开发框架，允许开发者用 Python 或 TypeScript 代码构建复杂的 AI Agent 应用。

### 1.2 核心定位

```
┌─────────────────────────────────────────────────────────────┐
│                    Anthropic 产品矩阵                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   Claude API        → 基础 API 调用                         │
│         ↓                                                   │
│   Claude Agent SDK  → Agent 开发框架（代码级）              │
│         ↓                                                   │
│   Claude Code       → 终端 AI 编程助手（CLI 工具）          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 1.3 一句话理解

> **Agent SDK = 用代码构建 Claude Agent 的官方框架**

### 1.4 核心价值

| 价值 | 说明 |
|------|------|
| **可编程** | 用代码定义 Agent 行为 |
| **可扩展** | 自定义 Tools、Prompts、Workflows |
| **可集成** | 嵌入到任何应用中 |
| **可部署** | 部署到服务器、云端、边缘 |

---

## 2. 核心组件详解

### 2.1 组件架构

```
┌─────────────────────────────────────────────────────────────┐
│                      Agent SDK 架构                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   ┌─────────────┐                                           │
│   │   Agent     │  ← 核心：协调 Model、Tools、Prompt        │
│   └──────┬──────┘                                           │
│          │                                                  │
│   ┌──────┴──────┬───────────────┬───────────────┐          │
│   │             │               │               │          │
│   ▼             ▼               ▼               ▼          │
│ ┌─────┐    ┌─────────┐   ┌──────────┐   ┌──────────┐       │
│ │Model│    │  Tool   │   │  Prompt  │   │ Workflow │       │
│ └─────┘    └─────────┘   └──────────┘   └──────────┘       │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 核心组件说明

| 组件 | 说明 | 示例 |
|------|------|------|
| **Agent** | 智能代理，协调所有组件 | `Agent(name="my-agent")` |
| **Model** | Claude 模型配置 | `Model("claude-sonnet-4-5")` |
| **Tool** | 自定义工具函数 | `@tool def search(query)` |
| **Prompt** | 系统提示词模板 | `Prompt("You are...")` |
| **Workflow** | 多步骤工作流 | `Workflow(steps=[...])` |

### 2.3 Tool 定义

```python
from claude_agent import tool

@tool
def search_web(query: str) -> str:
    """搜索网页内容"""
    # 实现搜索逻辑
    return f"搜索结果: {query}"

@tool
def read_file(path: str) -> str:
    """读取文件内容"""
    with open(path, 'r') as f:
        return f.read()
```

### 2.4 Prompt 模板

```python
from claude_agent import Prompt

system_prompt = Prompt("""
You are a helpful coding assistant.

Available tools:
- search_web: 搜索网页
- read_file: 读取文件

Instructions:
1. 先理解用户需求
2. 使用合适的工具
3. 给出清晰的回答
""")
```

---

## 3. 快速开始

### 3.1 安装

```bash
# Python
pip install claude-agent-sdk

# TypeScript
npm install @anthropic/agent-sdk
```

### 3.2 基础示例（Python）

```python
from claude_agent import Agent, Model, tool

# 定义工具
@tool
def get_weather(city: str) -> str:
    """获取城市天气"""
    # 模拟天气 API
    return f"{city} 今天晴天，温度 25°C"

# 创建 Agent
agent = Agent(
    name="weather-assistant",
    model=Model("claude-sonnet-4-5"),
    tools=[get_weather],
    system_prompt="你是一个天气助手"
)

# 运行 Agent
response = agent.run("北京今天天气怎么样？")
print(response)
```

### 3.3 基础示例（TypeScript）

```typescript
import { Agent, Model, tool } from '@anthropic/agent-sdk';

// 定义工具
const getWeather = tool({
  name: 'get_weather',
  description: '获取城市天气',
  parameters: {
    city: { type: 'string', description: '城市名称' }
  },
  execute: async ({ city }) => `${city} 今天晴天，温度 25°C`
});

// 创建 Agent
const agent = new Agent({
  name: 'weather-assistant',
  model: new Model('claude-sonnet-4-5'),
  tools: [getWeather],
  systemPrompt: '你是一个天气助手'
});

// 运行 Agent
const response = await agent.run('北京今天天气怎么样？');
console.log(response);
```

### 3.4 多工具 Agent

```python
from claude_agent import Agent, Model, tool

@tool
def search(query: str) -> str:
    """搜索信息"""
    return f"搜索结果: {query}"

@tool
def calculate(expression: str) -> float:
    """计算数学表达式"""
    return eval(expression)

@tool
def send_email(to: str, subject: str, body: str) -> str:
    """发送邮件"""
    return f"邮件已发送给 {to}"

agent = Agent(
    name="multi-tool-agent",
    model=Model("claude-sonnet-4-5"),
    tools=[search, calculate, send_email],
    system_prompt="你是一个多功能助手"
)

# Agent 会自动选择合适的工具
response = agent.run("帮我计算 123 * 456，然后搜索这个数字的含义")
```

---

## 4. Agent SDK vs Claude Code 对比

### 4.1 核心定位差异

| 维度 | Claude Agent SDK | Claude Code |
|------|------------------|-------------|
| **类型** | 开发框架（SDK） | 终端工具（CLI） |
| **使用方式** | 写代码 | 命令行对话 |
| **目标用户** | 开发者 | 所有用户 |
| **输出** | 可部署的应用 | 直接的代码/回答 |

### 4.2 功能对比

| 能力 | Agent SDK | Claude Code |
|------|-----------|-------------|
| **自定义 Agent** | ✅ 完全可控 | ⚠️ 有限 |
| **自定义 Tools** | ✅ 任意定义 | ⚠️ MCP 工具 |
| **集成到应用** | ✅ 原生支持 | ❌ 不支持 |
| **部署到服务器** | ✅ 支持 | ❌ 仅本地 |
| **终端编程** | ⚠️ 需开发 | ✅ 原生 |
| **文件操作** | ✅ 自定义 | ✅ 内置 |
| **MCP 支持** | ⚠️ 需集成 | ✅ 原生 |
| **交互式开发** | ❌ 不支持 | ✅ 支持 |

### 4.3 使用场景对比

| 场景 | 推荐方案 |
|------|----------|
| 构建聊天机器人 | Agent SDK |
| 开发自动化工具 | Agent SDK |
| 集成到 Web 应用 | Agent SDK |
| 日常编程开发 | Claude Code |
| 代码审查调试 | Claude Code |
| 快速原型验证 | Claude Code |

### 4.4 能力边界

**Agent SDK 擅长**：
- 构建可部署的 Agent 应用
- 需要深度定制的场景
- 嵌入到产品中
- 复杂的多步骤工作流

**Claude Code 擅长**：
- 日常编程开发
- 快速验证想法
- 交互式调试
- 代码生成和修改

---

## 5. 如何选择：SDK 还是 Claude Code

### 5.1 决策流程

```
开始
  │
  ├─ 需要集成到应用中？
  │   └─ 是 → Agent SDK
  │
  ├─ 需要部署到服务器？
  │   └─ 是 → Agent SDK
  │
  ├─ 需要深度自定义 Agent？
  │   └─ 是 → Agent SDK
  │
  ├─ 日常编程开发？
  │   └─ 是 → Claude Code
  │
  ├─ 快速验证想法？
  │   └─ 是 → Claude Code
  │
  └─ 交互式开发？
      └─ 是 → Claude Code
```

### 5.2 快速选择指南

| 你的需求 | 选择 |
|----------|------|
| 构建产品/服务 | Agent SDK |
| 日常开发编程 | Claude Code |
| 自动化工作流 | Agent SDK |
| 代码审查调试 | Claude Code |
| 嵌入到网站 | Agent SDK |
| 快速原型 | Claude Code |
| 需要部署 | Agent SDK |
| 本地使用 | Claude Code |

### 5.3 混合使用场景

很多场景下，两者可以配合使用：

1. **用 Claude Code 开发 Agent SDK 应用**
2. **用 Agent SDK 构建 Claude Code 的 MCP 工具**
3. **用 Claude Code 快速验证，用 SDK 产品化**

---

## 6. Agent 设计模式

### 6.1 单 Agent 模式

最简单的模式，一个 Agent 处理所有任务。

```python
agent = Agent(
    name="single-agent",
    model=Model("claude-sonnet-4-5"),
    tools=[tool1, tool2, tool3],
    system_prompt="你是一个多功能助手"
)
```

**适用**：简单任务、统一处理逻辑

### 6.2 多 Agent 协作模式

多个专业 Agent 协作处理复杂任务。

```python
# 研究员 Agent
researcher = Agent(
    name="researcher",
    tools=[search_web, read_docs],
    system_prompt="你负责研究和收集信息"
)

# 开发者 Agent
developer = Agent(
    name="developer",
    tools=[write_code, run_tests],
    system_prompt="你负责编写代码"
)

# 协调器
class Orchestrator:
    def run(self, task):
        # 1. 研究阶段
        research_result = researcher.run(task)

        # 2. 开发阶段
        code_result = developer.run(research_result)

        return code_result
```

**适用**：复杂任务、需要专业分工

### 6.3 层级 Agent 模式

主 Agent 管理多个子 Agent。

```python
# 子 Agents
sub_agents = {
    "research": Agent(name="research", ...),
    "develop": Agent(name="develop", ...),
    "test": Agent(name="test", ...)
}

# 主 Agent
master = Agent(
    name="master",
    tools=[
        Tool("delegate_research", sub_agents["research"].run),
        Tool("delegate_develop", sub_agents["develop"].run),
        Tool("delegate_test", sub_agents["test"].run)
    ],
    system_prompt="你是协调器，根据任务类型分配给合适的子 Agent"
)
```

**适用**：大型项目、需要统一协调

### 6.4 模式对比

| 模式 | 复杂度 | 适用场景 |
|------|--------|----------|
| 单 Agent | 低 | 简单任务 |
| 多 Agent | 中 | 专业分工 |
| 层级 Agent | 高 | 大型项目 |

---

## 7. 最佳实践

### 7.1 Tool 设计原则

```python
# ✅ 好：单一职责、清晰描述
@tool
def search_docs(query: str) -> str:
    """在项目文档中搜索内容

    Args:
        query: 搜索关键词

    Returns:
        匹配的文档片段
    """
    ...

# ❌ 不好：功能过多、描述模糊
@tool
def do_stuff(action: str, data: any) -> any:
    """执行各种操作"""
    ...
```

### 7.2 Prompt 设计原则

```python
# ✅ 好：明确指令、角色定义、边界说明
system_prompt = """
你是一个代码审查助手。

职责：
- 检查代码质量
- 发现潜在 Bug
- 提出改进建议

工具使用规则：
- 先用 read_file 读取代码
- 再用 search_docs 查找规范
- 最后给出审查报告

边界：
- 不修改代码
- 不执行代码
- 只提供建议
"""

# ❌ 不好：模糊指令
system_prompt = "你是一个助手"
```

### 7.3 错误处理

```python
from claude_agent import Agent, RetryPolicy

agent = Agent(
    name="robust-agent",
    tools=[...],
    retry_policy=RetryPolicy(
        max_retries=3,
        backoff="exponential",
        retry_on=[TimeoutError, APIError]
    )
)

# 带错误处理的运行
try:
    response = agent.run(user_input)
except AgentError as e:
    print(f"Agent 执行失败: {e}")
    # 降级处理
```

### 7.4 性能优化

```python
# 1. 选择合适的模型
agent = Agent(
    model=Model("claude-haiku-4-5"),  # 简单任务用 Haiku
    ...
)

# 2. 限制工具数量
agent = Agent(
    tools=[essential_tool1, essential_tool2],  # 只保留必要的
    ...
)

# 3. 使用缓存
from claude_agent import Cache

agent = Agent(
    cache=Cache(enabled=True, ttl=3600),
    ...
)
```

---

## 8. 与 Claude Code 混用策略

### 8.1 开发流程混用

```
┌─────────────────────────────────────────────────────────────┐
│                    混用开发流程                              │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│   1. 用 Claude Code 快速原型                                │
│          ↓                                                  │
│   2. 验证想法可行性                                         │
│          ↓                                                  │
│   3. 用 Agent SDK 产品化                                    │
│          ↓                                                  │
│   4. 部署到生产环境                                         │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 8.2 MCP 工具开发

用 Agent SDK 构建 Claude Code 的 MCP 工具：

```python
# 1. 用 Agent SDK 构建核心逻辑
core_agent = Agent(
    name="my-mcp-server",
    tools=[...],
    ...
)

# 2. 封装为 MCP 服务器
from mcp import MCPServer

server = MCPServer(
    name="my-server",
    tools=[
        Tool("my_function", core_agent.run)
    ]
)

# 3. 在 Claude Code 中使用
# claude mcp add my-server python server.py
```

### 8.3 实际混用案例

**场景：构建智能客服系统**

```
阶段 1：验证（Claude Code）
├── 用 Claude Code 快速设计对话流程
├── 测试不同 Prompt 的效果
└── 验证技术可行性

阶段 2：开发（Agent SDK）
├── 用 Agent SDK 实现核心逻辑
├── 添加数据库集成
├── 实现多轮对话
└── 添加工单系统

阶段 3：部署
├── 部署到云服务器
├── 集成到网站
└── 监控和优化
```

### 8.4 混用最佳实践

| 场景 | 使用 Claude Code | 使用 Agent SDK |
|------|-----------------|----------------|
| 原型验证 | ✅ | - |
| 设计 Prompt | ✅ | - |
| 测试想法 | ✅ | - |
| 产品实现 | - | ✅ |
| 部署服务 | - | ✅ |
| 集成应用 | - | ✅ |

---

## 总结

### 核心区别一句话

> **Claude Code 是「用 Claude 编程」，Agent SDK 是「编程构建 Claude」**

### 选择速查

| 需求 | 选择 |
|------|------|
| 日常开发 | Claude Code |
| 构建产品 | Agent SDK |
| 快速验证 | Claude Code |
| 需要部署 | Agent SDK |

### 混用原则

1. **先用 Claude Code 验证想法**
2. **确认可行后用 SDK 产品化**
3. **用 SDK 构建 Claude Code 的工具**
4. **两者配合，效率最大化**

---

## 相关

- Claude Code 完全指南 — Claude Code 使用大全
- [Claude Code Teams 完全指南](/blog/claude-code-teams-guide) — 多 Agent 协作
- [Claude Code Task 完全指南](/blog/claude-code-task-guide) — SubAgent 使用

---

#ClaudeAgentSDK #Agent开发 #AI编程 #Anthropic
