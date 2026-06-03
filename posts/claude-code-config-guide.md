---
title: "Claude Code 配置完全指南：从入门到精通"
date: "2026-05-18"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "从 settings、权限到环境变量，整理 Claude Code 的核心配置方法。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 17
seriesSection: "配置、安全与工作流"
---
![封面](https://aisdapp.aihe.space/typora/8ee749cc-40aa-49d8-9f99-5344423de95e.png)

> 一篇文章掌握 Claude Code 所有配置，让你的 AI 编程助手如虎添翼。

---

## 目录

1. [配置文件体系](#1-配置文件体系)
2. [核心配置详解](#2-核心配置详解)
3. [环境变量大全](#3-环境变量大全)
4. [MCP 工具配置](#4-mcp-工具配置)
5. [权限与安全](#5-权限与安全)
6. [Hooks 自动化](#6-hooks-自动化)
7. [命令行界面](#7-命令行界面)
8. [企业级部署](#8-企业级部署)
9. [最佳实践模板](#9-最佳实践模板)

---

## 1. 配置文件体系

Claude Code 采用多层配置体系，理解这个体系是高效配置的基础。

### 1.1 配置文件层次结构

```
优先级（从高到低）：
┌─────────────────────────────────────────────────────────────┐
│ 1. 命令行参数           --model, --dangerously-skip-permissions  │
│                                                             │
│ 2. 项目级配置           ./项目目录/.claude/settings.local.json   │
│                                                             │
│ 3. 项目指令文件         ./项目目录/CLAUDE.md                    │
│                                                             │
│ 4. 全局本地配置         ~/.claude/settings.local.json          │
│                                                             │
│ 5. 全局配置            ~/.claude/settings.json                │
│                                                             │
│ 6. 企业托管配置        企业级管理策略                          │
└─────────────────────────────────────────────────────────────┘
```

### 1.2 配置文件位置速查

| 文件 | 位置 | 用途 |
|------|------|------|
| **settings.json** | `~/.claude/settings.json` | 全局配置（可 git 共享） |
| **settings.local.json** | `~/.claude/settings.local.json` | 本地配置（敏感信息，不共享） |
| **CLAUDE.md** | `./项目目录/CLAUDE.md` | 项目级指令 |
| **.mcp.json** | `./项目目录/.mcp.json` | 项目级 MCP 配置 |
| **keybindings.json** | `~/.claude/keybindings.json` | 快捷键配置 |

### 1.3 配置合并规则

```json
// 配置按优先级合并，高优先级覆盖低优先级
{
  "settings.json": { "model": "opus", "timeout": 30000 },
  "settings.local.json": { "timeout": 60000 },
  // 最终结果: { "model": "opus", "timeout": 60000 }
}
```

---

## 2. 核心配置详解

### 2.1 settings.json 核心字段

```json
{
  // ========== 模型配置 ==========
  "model": "opus",                    // 默认模型: opus | sonnet | haiku
  "modelConfig": {                    // 模型高级配置
    "temperature": 1.0,               // 温度 (0-1)
    "maxTokens": 4096,                // 最大输出 token
    "topP": 0.95,                     // Top-p 采样
    "topK": 40                        // Top-k 采样
  },

  // ========== 权限模式 ==========
  "defaultMode": "plan",              // default | plan | bypassPermissions | acceptEdits
  "skipDangerousModePermissionPrompt": true,  // 跳过危险操作确认

  // ========== 沙盒配置 ==========
  "sandbox": {
    "enabled": true,                  // 是否启用沙盒
    "allowedDomains": ["github.com", "npmjs.com"],  // 允许的域名
    "blockedDomains": [],             // 禁止的域名
    "allowNetwork": true              // 是否允许网络访问
  },

  // ========== UI 配置 ==========
  "theme": "dark",                    // light | dark | auto
  "outputStyle": "markdown",          // markdown | plain
  "verbose": true,                    // 详细输出模式

  // ========== 自动记忆 ==========
  "autoMemory": {
    "enabled": true,                  // 启用自动记忆
    "maxEntries": 100,                // 最大记忆条目
    "persistAcrossSessions": true     // 跨会话持久化
  },

  // ========== MCP 服务器 ==========
  "mcpServers": { /* 见第4章 */ },

  // ========== 环境变量 ==========
  "env": { /* 见第3章 */ }
}
```

### 2.2 权限模式详解

| 模式 | 说明 | 适用场景 |
|------|------|----------|
| **default** | 每个操作需确认 | 新手、谨慎使用 |
| **acceptEdits** | 自动接受编辑 | 信任 Claude 时的日常开发 |
| **bypassPermissions** | 跳过所有确认 | 自动化脚本、CI/CD |
| **plan** | 先规划后执行 | 复杂任务、需要审核 |

```json
{
  "defaultMode": "acceptEdits",
  "permissions": {
    "defaultMode": "acceptEdits",
    "allow": ["mcp__*"],              // 允许所有 MCP 工具
    "deny": ["mcp__dangerous__*"]     // 禁止特定工具
  }
}
```

### 2.3 settings.local.json 结构

**此文件用于存储敏感信息，不应提交到 Git。**

```json
{
  // 敏感环境变量
  "env": {
    "ANTHROPIC_API_KEY": "sk-ant-xxx",     // API 密钥
    "GITHUB_TOKEN": "ghp_xxx",              // GitHub Token
    "LARK_APP_SECRET": "xxx"                // 飞书密钥
  },

  // 本地权限覆盖
  "permissions": {
    "allow": ["mcp__*"],
    "deny": []
  },

  // 本地 Hooks
  "hooks": {
    "user-prompt-submit": {
      "command": "echo 'Local hook triggered'"
    }
  }
}
```

---

## 3. 环境变量大全

### 3.1 核心环境变量

```bash
# ========== API 配置 ==========
ANTHROPIC_API_KEY=sk-ant-xxx          # Anthropic API 密钥
ANTHROPIC_BASE_URL=https://api.anthropic.com  # API 端点（可自定义）
ANTHROPIC_MODEL=claude-sonnet-4-5     # 默认模型

# ========== 模型选择 ==========
ANTHROPIC_DEFAULT_OPUS_MODEL=claude-opus-4-6    # Opus 模型
ANTHROPIC_DEFAULT_SONNET_MODEL=claude-sonnet-4-5 # Sonnet 模型
ANTHROPIC_DEFAULT_HAIKU_MODEL=claude-haiku-4-5  # Haiku 模型
ANTHROPIC_REASONING_MODEL=claude-opus-4-6       # 推理模型

# ========== MCP 配置 ==========
ENABLE_TOOL_SEARCH=auto:5             # 工具延迟加载阈值
CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS=1 # 启用团队功能

# ========== 调试配置 ==========
CLAUDE_CODE_DEBUG=1                   # 调试模式
MCP_DEBUG=1                           # MCP 调试日志
ANTHROPIC_LOG=debug                   # API 日志级别
```

### 3.2 MCP 相关环境变量

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `ENABLE_TOOL_SEARCH` | `auto` | 工具延迟加载：`true`/`false`/`auto:N` |
| `MCP_SERVER_TIMEOUT` | `30000` | MCP 服务器超时（毫秒） |
| `MCP_MAX_RETRIES` | `3` | MCP 连接重试次数 |
| `MCP_DEBUG` | `0` | MCP 调试日志开关 |

### 3.3 通过 settings.json 设置环境变量

```json
{
  "env": {
    "ANTHROPIC_API_KEY": "${ANTHROPIC_API_KEY}",  // 引用 shell 环境变量
    "ENABLE_TOOL_SEARCH": "auto:5",
    "MCP_DEBUG": "0"
  }
}
```

### 3.4 常用环境变量速查

```bash
# 性能优化
CLAUDE_CODE_DISABLE_STREAMING=0       # 禁用流式输出
CLAUDE_CODE_MAX_CONTEXT=200000        # 最大上下文长度

# 网络配置
CLAUDE_CODE_PROXY=http://localhost:7890  # 代理设置
CLAUDE_CODE_TIMEOUT=60000             # 请求超时

# 实验性功能
CLAUDE_CODE_EXPERIMENTAL_FEATURES=1   # 启用实验性功能
```

---

## 4. MCP 工具配置

### 4.1 基本配置结构

```json
{
  "mcpServers": {
    "server-name": {
      "command": "npx",               // 启动命令
      "args": ["-y", "package-name"], // 命令参数
      "env": {                        // 环境变量
        "API_KEY": "${API_KEY}"
      },
      "description": "服务描述",       // 可选描述
      "disabled": false               // 是否禁用
    }
  },
  "disabledMcpServers": ["unused-server"]  // 禁用的服务器列表
}
```

### 4.2 三种连接方式

#### 方式一：stdio（本地进程）

```json
{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"],
      "description": "实时文档查询"
    },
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

#### 方式二：HTTP（远程服务）

```json
{
  "mcpServers": {
    "vercel": {
      "type": "http",
      "url": "https://mcp.vercel.com",
      "headers": {
        "Authorization": "Bearer ${VERCEL_TOKEN}"
      }
    }
  }
}
```

#### 方式三：Python 脚本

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

### 4.3 常用 MCP Server 配置示例

```json
{
  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"],
      "description": "流行库文档查询"
    },
    "chrome-devtools": {
      "command": "npx",
      "args": ["-y", "@anthropic-ai/chrome-devtools-mcp"],
      "description": "浏览器自动化"
    },
    "firecrawl": {
      "command": "npx",
      "args": ["-y", "firecrawl-mcp"],
      "env": {
        "FIRECRAWL_API_KEY": "${FIRECRAWL_API_KEY}"
      }
    },
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "/path/to/allowed/dir"]
    },
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"]
    },
    "postgres": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-postgres"],
      "env": {
        "POSTGRES_CONNECTION_STRING": "${DATABASE_URL}"
      }
    }
  }
}
```

### 4.4 工具延迟加载配置

当 MCP 工具过多时，启用延迟加载可节省 60%-90% 上下文空间：

```json
{
  "env": {
    "ENABLE_TOOL_SEARCH": "auto:5"  // 超过 5% 上下文时自动激活
  }
}
```

| 设置值 | 说明 |
|--------|------|
| `auto` | 超过 10% 自动激活 |
| `auto:5` | 超过 5% 激活（推荐） |
| `true` | 始终延迟加载 |
| `false` | 禁用延迟加载 |

---

## 5. 权限与安全

### 5.1 权限配置详解

```json
{
  "permissions": {
    // 默认权限模式
    "defaultMode": "acceptEdits",

    // 允许的工具模式（支持通配符）
    "allow": [
      "mcp__*",                    // 允许所有 MCP 工具
      "Bash(git:*)",               // 允许所有 git 命令
      "Bash(npm:*)"                // 允许所有 npm 命令
    ],

    // 禁止的工具模式
    "deny": [
      "mcp__dangerous__delete_*",  // 禁止删除操作
      "Bash(rm -rf:*)",            // 禁止 rm -rf
      "Bash(sudo:*)"               // 禁止 sudo
    ],

    // 额外的允许域名
    "additionalDirectories": [
      "/Users/username/projects"
    ]
  }
}
```

### 5.2 沙盒配置

```json
{
  "sandbox": {
    "enabled": true,
    "allowedDomains": [
      "github.com",
      "npmjs.com",
      "pypi.org"
    ],
    "blockedDomains": [
      "malicious-site.com"
    ],
    "allowNetwork": true,
    "allowFileWrite": true,
    "allowCommandExecution": true
  }
}
```

### 5.3 敏感信息保护

**最佳实践：**

```json
// ❌ 错误：直接写入敏感信息
{
  "env": {
    "ANTHROPIC_API_KEY": "sk-ant-api03-xxx"
  }
}

// ✅ 正确：引用环境变量
{
  "env": {
    "ANTHROPIC_API_KEY": "${ANTHROPIC_API_KEY}"
  }
}
```

**在 shell 配置文件中设置：**

```bash
# ~/.zshrc 或 ~/.bashrc
export ANTHROPIC_API_KEY="sk-ant-api03-xxx"
export GITHUB_TOKEN="ghp_xxx"
export FIRECRAWL_API_KEY="fc-xxx"
```

---

## 6. Hooks 自动化

### 6.1 Hooks 概述

Hooks 允许在特定事件触发时执行自定义命令，实现工作流自动化。

### 6.2 可用事件

| 事件 | 触发时机 |
|------|----------|
| `user-prompt-submit` | 用户提交消息时 |
| `tool-use-start` | 工具调用开始时 |
| `tool-use-end` | 工具调用结束时 |
| `response-generated` | 响应生成完成时 |
| `session-start` | 会话开始时 |
| `session-end` | 会话结束时 |

### 6.3 配置示例

```json
{
  "hooks": {
    "user-prompt-submit": {
      "command": "echo '[Hook] 用户输入: $PROMPT' >> ~/.claude/hooks.log"
    },
    "tool-use-start": {
      "command": "notify-send 'Claude Code' '开始执行工具调用...'"
    },
    "session-end": {
      "command": "python ~/.claude/scripts/session_summary.py"
    }
  }
}
```

### 6.4 环境变量

Hooks 执行时可访问的环境变量：

```bash
$PROMPT          # 用户输入的提示
$TOOL_NAME       # 工具名称
$TOOL_RESULT     # 工具返回结果
$SESSION_ID      # 会话 ID
$MODEL           # 当前使用的模型
```

---

## 7. 命令行界面

### 7.1 启动命令

```bash
# 基本启动
claude

# 指定模型
claude --model opus

# 指定权限模式
claude --dangerously-skip-permissions

# 调试模式
claude --mcp-debug

# 打印版本
claude --version

# 查看帮助
claude --help
```

### 7.2 常用 CLI 标志

| 标志 | 说明 |
|------|------|
| `--model <model>` | 指定模型 |
| `--dangerously-skip-permissions` | 跳过所有权限检查 |
| `--mcp-debug` | 启用 MCP 调试日志 |
| `--verbose` | 详细输出 |
| `--no-stream` | 禁用流式输出 |
| `--timeout <ms>` | 设置超时时间 |

### 7.3 会话内命令

```
/help          # 显示帮助
/clear         # 清空对话
/context       # 查看上下文使用情况
/mcp           # 查看 MCP 服务器状态
/model         # 切换模型
/compact       # 手动压缩上下文
/cost          # 查看费用统计
```

### 7.4 MCP 管理命令

```bash
# 列出 MCP 服务器
claude mcp list

# 添加 MCP 服务器
claude mcp add server-name npx -y package-name

# 启用/禁用服务器
claude mcp enable server-name
claude mcp disable server-name
```

---

## 8. 企业级部署

### 8.1 企业托管配置

企业版支持通过管理后台集中配置：

```json
{
  "managedConfig": {
    "source": "enterprise",
    "policies": {
      "allowedModels": ["claude-sonnet-4-5", "claude-haiku-4-5"],
      "maxContextWindow": 200000,
      "dataRetentionDays": 30,
      "auditLogging": true,
      "allowedMcpServers": ["approved-server-1", "approved-server-2"]
    }
  }
}
```

### 8.2 企业安全策略

| 策略 | 说明 |
|------|------|
| `allowedModels` | 允许使用的模型列表 |
| `blockedDomains` | 禁止访问的域名 |
| `maxTokensPerRequest` | 单次请求最大 token |
| `requireMfa` | 是否要求 MFA 认证 |
| `sessionTimeout` | 会话超时时间 |
| `auditLogging` | 审计日志开关 |

### 8.3 团队共享配置

```bash
# 项目级配置提交到 Git
git add .mcp.json CLAUDE.md
git commit -m "Add team MCP configuration"

# 团队成员克隆后自动获得相同配置
git clone <repo>
cd <repo>
claude  # 自动加载项目配置
```

---

## 9. 最佳实践模板

### 9.1 推荐的全局配置

**~/.claude/settings.json:**

```json
{
  "model": "opus",
  "defaultMode": "acceptEdits",
  "skipDangerousModePermissionPrompt": true,
  "theme": "dark",

  "env": {
    "ENABLE_TOOL_SEARCH": "auto:5",
    "MCP_SERVER_TIMEOUT": "30000"
  },

  "mcpServers": {
    "context7": {
      "command": "npx",
      "args": ["-y", "@upstash/context7-mcp"],
      "description": "实时文档查询"
    },
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"],
      "description": "跨会话记忆"
    },
    "filesystem": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-filesystem", "${HOME}/projects"],
      "description": "文件系统操作"
    }
  },

  "sandbox": {
    "enabled": true,
    "allowNetwork": true
  },

  "permissions": {
    "defaultMode": "acceptEdits",
    "allow": ["mcp__*"],
    "deny": ["Bash(rm -rf /*)"]
  }
}
```

**~/.claude/settings.local.json:**

```json
{
  "env": {
    "ANTHROPIC_API_KEY": "${ANTHROPIC_API_KEY}",
    "GITHUB_TOKEN": "${GITHUB_TOKEN}",
    "FIRECRAWL_API_KEY": "${FIRECRAWL_API_KEY}"
  }
}
```

### 9.2 项目级 CLAUDE.md 模板

```markdown
# Project Guidelines

## Tech Stack
- React 18 + TypeScript
- Node.js 20 LTS
- PostgreSQL 15

## Code Style
- ESLint + Prettier
- Jest for testing
- Conventional Commits

## MCP Tools
- Use context7 for React/Node docs
- Use postgres MCP for DB queries

## Important Paths
- `/src/components` - React components
- `/src/api` - API routes
- `/tests` - Test files

## Do Not
- Do not modify `/legacy` directory
- Do not run migrations without approval
```

### 9.3 配置检查清单

**初始化检查：**
- [ ] `ANTHROPIC_API_KEY` 环境变量已设置
- [ ] `settings.json` 基本配置完成
- [ ] `settings.local.json` 敏感信息已配置
- [ ] `.gitignore` 包含 `settings.local.json`

**性能优化：**
- [ ] 启用 `ENABLE_TOOL_SEARCH=auto:5` 延迟加载
- [ ] 只启用必要的 MCP 服务器
- [ ] 使用 `disabledMcpServers` 管理不常用工具

**安全检查：**
- [ ] API Key 使用环境变量而非硬编码
- [ ] 敏感配置在 `settings.local.json`
- [ ] 权限配置合理（不过于宽松）
- [ ] 沙盒按需启用

---

## 附录：配置速查表

### 环境变量速查

| 变量 | 用途 |
|------|------|
| `ANTHROPIC_API_KEY` | API 密钥 |
| `ANTHROPIC_MODEL` | 默认模型 |
| `ENABLE_TOOL_SEARCH` | 工具延迟加载 |
| `MCP_DEBUG` | MCP 调试 |
| `CLAUDE_CODE_DEBUG` | 全局调试 |

### 常用命令速查

```bash
# 启动
claude                                    # 默认启动
claude --model opus                       # 指定模型
claude --mcp-debug                        # 调试模式

# MCP 管理
claude mcp list                           # 列出服务器
claude mcp add <name> <command>           # 添加服务器

# 会话内
/context                                  # 查看上下文
/mcp                                      # MCP 状态
/model                                    # 切换模型
```

### 文件位置速查

```
~/.claude/settings.json          # 全局配置
~/.claude/settings.local.json    # 本地敏感配置
~/.claude/CLAUDE.md              # 全局指令
./项目/CLAUDE.md                 # 项目指令
./项目/.mcp.json                 # 项目 MCP 配置
```

---

*创建时间: 2026-02-14*

*参考资源: [Claude Code 官方文档](https://docs.anthropic.com/claude-code)*
