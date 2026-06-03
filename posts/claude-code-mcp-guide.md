---
title: "Claude Code MCP (Model Context Protocol) 使用大全"
date: "2026-05-26"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "系统梳理 Claude Code 中 MCP 的配置、场景、权限和常见集成方式。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 9
seriesSection: "MCP、Skills 与 Agent 能力"
---
> 由多智能体调研团队合力完成 | 2026年2月

---

## 目录

1. [MCP 基础概念](#1-mcp-基础概念)
2. [配置文件详解](#2-配置文件详解)
3. [工具索引与发现机制](#3-工具索引与发现机制)
4. [常用 MCP Server 实践案例](#4-常用-mcp-server-实践案例)
5. [最佳实践与常见问题](#5-最佳实践与常见问题)

---

## 1. MCP 基础概念

### 1.1 什么是 MCP？

**MCP (Model Context Protocol)** 是 Anthropic 开发的开放协议，用于连接 AI 助手与外部工具、数据源和服务。它解决了 AI 模型与外部系统交互的标准化问题。

```
┌─────────────────┐      MCP Protocol      ┌─────────────────┐
│                 │ ◄──────────────────────► │                 │
│   Claude Code   │                         │   MCP Server    │
│   (MCP Client)  │ ◄──────────────────────► │   (工具/服务)    │
│                 │                         │                 │
└─────────────────┘                         └─────────────────┘
```

### 1.2 核心组件

| 组件 | 说明 |
|------|------|
| **Resources** | 只读数据源（如文件内容、数据库记录） |
| **Tools** | 可执行函数（如发送消息、创建文件） |
| **Prompts** | 预定义的提示模板 |

### 1.3 传输协议

| 协议 | 适用场景 | 特点 |
|------|----------|------|
| **stdio** | 本地工具、命令行 | 简单、无网络配置 |
| **SSE** (HTTP) | 远程服务、Web服务 | 支持多客户端、实时推送 |
| **Streamable HTTP** | 现代远程服务 | 双向通信、推荐用于远程部署 |

---

## 2. 配置文件详解

### 2.1 配置文件位置

Claude Code 支持多层级的 MCP 配置：

```
优先级（从高到低）：
┌─────────────────────────────────────────────────────────────┐
│ 1. 项目级: ./项目目录/.mcp.json          (仅当前项目可用)     │
│ 2. 全局级: ~/.claude/settings.json      (所有项目可用)       │
│ 3. 插件级: ~/.claude/plugins/...        (插件自带配置)       │
└─────────────────────────────────────────────────────────────┘
```

**Claude Desktop 配置位置**（如果使用 Claude Desktop）：
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`

### 2.2 配置文件结构

#### 项目级配置 (`.mcp.json`)

```json
{
  "mcpServers": {
    "server-name": {
      "command": "npx",
      "args": ["-y", "package-name"],
      "env": {
        "API_KEY": "your-api-key"
      },
      "description": "服务描述"
    }
  },
  "disabledMcpServers": ["server-to-disable"]
}
```

#### 全局级配置 (`~/.claude/settings.json`)

```json
{
  "env": {
    "ANTHROPIC_API_KEY": "your-key"
  },
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": {
        "Authorization": "Bearer ${GITHUB_TOKEN}"
      }
    }
  }
}
```

### 2.3 如何添加新的 MCP Server

#### 方法一：使用 npx（推荐）

```json
{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"],
      "description": "实时文档查询"
    }
  }
}
```

#### 方法二：使用 HTTP 连接

```json
{
  "mcpServers": {
    "vercel": {
      "type": "http",
      "url": "https://mcp.vercel.com",
      "description": "Vercel 部署管理"
    }
  }
}
```

#### 方法三：使用 Python

```json
{
  "mcpServers": {
    "custom-server": {
      "command": "python",
      "args": ["-m", "my_mcp_server"],
      "env": {
        "PYTHONPATH": "/path/to/server"
      }
    }
  }
}
```

### 2.4 如何禁用/关闭 MCP Server

#### 完全禁用某个 Server

```json
{
  "disabledMcpServers": ["github", "slack"]
}
```

#### 禁用特定工具

在 `settings.local.json` 中配置权限：

```json
{
  "permissions": {
    "deny": [
      "mcp__github__create_repo",
      "mcp__slack__send_message"
    ]
  }
}
```

### 2.5 环境变量与敏感信息

**最佳实践：使用环境变量存储敏感信息**

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_TOKEN}"
      }
    }
  }
}
```

在 shell 配置文件中设置：
```bash
# ~/.zshrc 或 ~/.bashrc
export GITHUB_TOKEN="ghp_xxxxxxxxxxxx"
```

---

## 3. 工具索引与发现机制

### 3.1 Deferred Tools（延迟加载工具）

Claude Code 使用延迟加载机制来管理大量 MCP 工具：

```
┌─────────────────────────────────────────────────────────────┐
│                      工具加载流程                            │
├─────────────────────────────────────────────────────────────┤
│  1. Claude Code 启动                                        │
│       ↓                                                     │
│  2. 加载核心工具（Read, Write, Bash 等）                      │
│       ↓                                                     │
│  3. 注册 Deferred Tools（仅记录工具名，不加载）                │
│       ↓                                                     │
│  4. 用户调用时 → ToolSearch 加载 → 执行                       │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 ToolSearch 工具使用

**ToolSearch** 是发现和加载 deferred tools 的核心工具：

**激活条件**：当 MCP 工具描述超过上下文窗口的 **10%**（约 10K tokens）时自动启用。

#### 三种搜索模式

| 模式 | 语法 | 示例 |
|------|------|------|
| **关键字搜索** | `query="keyword"` | `ToolSearch(query="slack send")` |
| **直接选择** | `query="select:tool_name"` | `ToolSearch(query="select:mcp__slack__read_channel")` |
| **强制前缀** | `query="+server keyword"` | `ToolSearch(query="+linear create")` |

#### 工作流程

```
用户请求任务
    ↓
检查是否有相关 MCP 工具
    ↓
调用 ToolSearch 搜索关键字 → 返回匹配工具（最多 5 个）
    ↓
工具自动加载到当前会话
    ↓
调用工具执行任务
```

#### 当前环境的 Deferred Tools

| 服务器 | 工具前缀 |
|--------|----------|
| Context4Code | `mcp__Context4Code__*` |
| chrome-devtools | `mcp__chrome-devtools__*` |
| claude-in-chrome | `mcp__claude-in-chrome__*` |
| codebase | `mcp__codebase__*` |
| context7-remote | `mcp__context7-remote__*` |
| firecrawl | `mcp__firecrawl__*` |
| lark-mcp | `mcp__lark-mcp__*` |
| semantic-scholar | `mcp__semantic-scholar-mcp__*` |
| tavily | `mcp__tavily__*` |

### 3.3 ListMcpResourcesTool 使用

查看 MCP 服务器提供的资源：

```json
// 调用 ListMcpResourcesTool
{
  "server": "semantic-scholar-mcp"  // 可选：指定服务器
}

// 返回结果
[
  {
    "name": "Paper Fields Reference",
    "uri": "semantic-scholar://fields/paper",
    "description": "论文相关工具的可用字段列表",
    "mimeType": "text/markdown",
    "server": "semantic-scholar-mcp"
  }
]
```

### 3.4 查看可用工具列表

**方法一：通过系统提示**

Claude Code 会在系统提示中列出当前可用的 MCP 工具。

**方法二：通过调试模式**

```bash
claude --mcp-debug
```

这会显示 MCP 连接状态和可用工具详情。

---

## 4. 常用 MCP Server 实践案例

### 4.1 文档查询 - context7

**用途**: 实时获取流行库/SDK的最新文档

```json
{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"]
    }
  }
}
```

**使用场景**：
- React, Vue, Angular 等前端框架
- Express, FastAPI, Django 等后端框架
- Prisma, Drizzle 等 ORM
- Stripe, Twilio 等第三方 API

---

### 4.2 浏览器自动化 - chrome-devtools

**用途**: 控制 Chrome 浏览器进行自动化操作

```json
{
  "mcpServers": {
    "chrome-devtools": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/chrome-devtools-mcp"]
    }
  }
}
```

**常用工具**：
- `navigate_page` - 导航到 URL
- `take_screenshot` - 截图
- `click` - 点击元素
- `fill` - 填充表单
- `evaluate_script` - 执行 JavaScript

---

### 4.3 飞书集成 - lark-mcp

**用途**: 与飞书/Lark 进行集成

```json
{
  "mcpServers": {
    "lark-mcp": {
      "command": "npx",
      "args": ["-y", "lark-mcp-server"],
      "env": {
        "LARK_APP_ID": "${LARK_APP_ID}",
        "LARK_APP_SECRET": "${LARK_APP_SECRET}"
      }
    }
  }
}
```

**常用工具**：
- `im_v1_message_create` - 发送消息
- `im_v1_message_list` - 获取消息列表
- `docx_v1_document_rawContent` - 获取文档内容
- `bitable_v1_appTableRecord_search` - 搜索多维表格

---

### 4.4 网页抓取 - firecrawl

**用途**: 网页抓取和数据提取

```json
{
  "mcpServers": {
    "firecrawl": {
      "command": "npx",
      "args": ["-y", "firecrawl-mcp"],
      "env": {
        "FIRECRAWL_API_KEY": "${FIRECRAWL_API_KEY}"
      }
    }
  }
}
```

**常用工具**：
- `firecrawl_scrape` - 抓取单个页面
- `firecrawl_crawl` - 爬取整个网站
- `firecrawl_search` - 搜索网页
- `firecrawl_extract` - 提取结构化数据

---

### 4.5 GitHub 集成

**用途**: GitHub 仓库、Issue、PR 管理

```json
{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_PERSONAL_ACCESS_TOKEN": "${GITHUB_TOKEN}"
      }
    }
  }
}
```

---

### 4.6 更多常用 MCP Server 一览

| Server | 用途 | 配置命令 |
|--------|------|----------|
| **filesystem** | 文件系统操作 | `@modelcontextprotocol/server-filesystem` |
| **memory** | 跨会话持久化记忆 | `@modelcontextprotocol/server-memory` |
| **sequential-thinking** | 链式思维推理 | `@modelcontextprotocol/server-sequential-thinking` |
| **supabase** | Supabase 数据库 | `@supabase/mcp-server-supabase` |
| **postgresql** | PostgreSQL 数据库 | `@modelcontextprotocol/server-postgres` |
| **sqlite** | SQLite 数据库 | `@modelcontextprotocol/server-sqlite` |
| **slack** | Slack 消息 | `@modelcontextprotocol/server-slack` |
| **linear** | Linear Issue 管理 | `@anthropic-ai/linear-mcp` |
| **vercel** | Vercel 部署 | `type: http, url: https://mcp.vercel.com` |
| **cloudflare** | Cloudflare Workers | `type: http, url: https://docs.mcp.cloudflare.com/mcp` |
| **brave-search** | 网络搜索 | `@modelcontextprotocol/server-brave-search` |
| **puppeteer** | 浏览器自动化 | `@anthropic-ai/puppeteer-mcp` |
| **duckduckgo** | 搜索 | `mcp-duckduckgo` |
| **figma** | 设计协作 | `@anthropic-ai/figma-mcp` |
| **notion** | 文档管理 | `@anthropic-ai/notion-mcp` |

### 4.7 2025 热门 MCP Server 推荐

| Server | 用途 | 特点 |
|--------|------|------|
| **Firecrawl** | 网页抓取 | 139.4K 热度，支持爬取/搜索/提取 |
| **DuckDuckGo** | 网络搜索 | 79.5K 热度，隐私友好 |
| **Figma Context** | 设计协作 | 70.3K 热度，设计稿转代码 |
| **Airbnb** | 旅行规划 | 智能行程推荐 |
| **AWS-S3** | 云存储 | AWS 资源管理 |

---

## 5. 最佳实践与常见问题

### 5.1 配置最佳实践

#### 团队共享配置

```bash
# 将 .mcp.json 添加到 Git 仓库
git add .mcp.json
git commit -m "Add MCP configuration for team"

# 团队成员克隆后自动获得相同的 MCP 配置
```

#### 分层配置策略

```
全局配置 (~/.claude/settings.json)
├── 通用工具 (context7, memory)
└── 敏感信息 (API keys)

项目配置 (./项目/.mcp.json)
├── 项目特定工具
└── 覆盖全局配置
```

### 5.2 性能优化

#### 控制启用的 MCP 数量

```json
// 建议：保持启用的 MCP Server 数量 < 10
{
  "_comments": {
    "context_warning": "Keep under 10 MCPs enabled to preserve context window"
  }
}
```

#### 使用 disabledMcpServers 管理不常用的服务

```json
{
  "disabledMcpServers": [
    "rarely-used-server-1",
    "rarely-used-server-2"
  ]
}
```

### 5.3 调试技巧

#### 启用 MCP 调试模式

```bash
claude --mcp-debug
```

#### 查看工具加载日志

```bash
# 查看 MCP 连接状态
claude --mcp-debug 2>&1 | grep -i "mcp"
```

### 5.4 常见问题

#### Q1: MCP Server 连接失败

**检查步骤**：
1. 确认 npx 可用：`which npx`
2. 确认包名正确：`npx -y package-name --version`
3. 检查环境变量是否设置
4. 使用 `--mcp-debug` 查看详细错误

#### Q2: 工具调用超时

**解决方案**：
- 检查网络连接
- 增加 MCP Server 的超时配置
- 考虑使用本地 stdio 方式替代 HTTP

#### Q3: 权限被拒绝

**检查 settings.local.json**：
```json
{
  "permissions": {
    "allow": ["mcp__*"],  // 允许所有 MCP 工具
    "deny": []             // 无拒绝项
  }
}
```

#### Q4: 上下文窗口溢出

**解决方案**：
- 减少启用的 MCP Server 数量
- 使用 `disabledMcpServers` 禁用不常用的
- 分项目使用不同的 MCP 配置

### 5.5 工具命名规范

如果你要开发自己的 MCP Server，遵循以下命名规范：

| 类型 | 命名格式 | 示例 |
|------|----------|------|
| Python Server | `{service}_mcp` | `slack_mcp` |
| Node Server | `{service}-mcp-server` | `slack-mcp-server` |
| Tool | `{service}_{action}_{resource}` | `slack_send_message` |

### 5.6 安全建议

1. **永远不要在配置文件中硬编码 API Key**
2. **使用环境变量存储敏感信息**
3. **定期轮换 API Key**
4. **使用最小权限原则配置 Token**
5. **在 `.gitignore` 中排除敏感配置文件**

---

## 附录：快速参考卡片

### 配置文件位置

```
~/.claude/settings.json        # 全局设置
~/.claude/settings.local.json  # 本地权限设置
./项目目录/.mcp.json            # 项目级 MCP 配置
```

### 常用命令

```bash
# 启动调试模式
claude --mcp-debug

# 查看当前配置
cat ~/.claude/settings.json | jq '.mcpServers'
```

### 工具调用格式

```
mcp__{server-name}__{tool-name}

示例：
- mcp__github__create_issue
- mcp__slack__send_message
- mcp__firecrawl__firecrawl_scrape
```

---

## 附录 B：官方资源与参考链接

### 官方文档
- [MCP 官方文档](https://modelcontextprotocol.io/)
- [MCP 规范 (2025-11-25)](https://modelcontextprotocol.io/specification/)
- [Claude Code MCP 文档](https://code.claude.com/docs/en/mcp)
- [构建 MCP Server 指南](https://modelcontextprotocol.io/docs/develop/build-server)

### GitHub 资源
- [MCP 官方 GitHub](https://github.com/modelcontextprotocol)
- [MCP Servers 参考](https://github.com/modelcontextprotocol/servers)
- [Awesome MCP 列表](https://github.com/ruanyf/weekly/issues/7160)

### MCP Server 目录
- [MCP Server Hub](https://mcpserverhub.net/zh/featured)
- [MCP 中文站](https://mcpcn.mintlify.app/examples)
- [精选 MCP 服务器](https://mcp.aibase.cn/)

---

## 附录 C：MCP 版本信息

| 属性 | 值 |
|------|-----|
| **当前协议版本** | `2025-11-25` |
| **版本格式** | `YYYY-MM-DD`（最后不兼容变更日期） |
| **消息协议** | JSON-RPC 2.0 |
| **编码** | UTF-8 |

### 安全特性（2025 版）
- OAuth 2.0 + PKCE 授权
- Resource Indicators (RFC 8707)
- Scope Control 权限管理
- 增强的访问控制

---

*本文档由 MCP 调研团队合力完成*
*调研时间: 2026年2月14日*
