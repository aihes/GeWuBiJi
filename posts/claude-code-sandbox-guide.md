---
title: "Claude Sandbox 完全指南：让 AI 安全地自动工作"
date: "2026-05-19"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "用沙箱和权限边界控制 AI 自动化风险，让自动执行更可靠。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 16
seriesSection: "配置、安全与工作流"
---
![Claude Sandbox 知识图谱](https://aisdapp.aihe.space/typora/62662af0-3ea6-4fe1-87a4-9c4769b27aea.png)

---

## 📖 文章摘要

本文系统讲解 **Claude Code 的沙箱（Sandbox）安全机制**，帮助你在实现 AI 自动化开发的同时，确保系统安全。

**你将学到**：
- 🔐 **两层安全架构**：理解应用层权限控制与 OS 层沙箱的独立运作机制
- 🍎 **macOS Seatbelt**：SEATBELT_PROFILE 的 6 种内置模式及自定义配置
- 🐧 **Linux bubblewrap**：namespaces、seccomp、Landlock 三重隔离技术
- ⚙️ **完整配置示例**：从快速入门到生产环境的多租户配置
- 🛡️ **安全最佳实践**：敏感文件保护、危险命令防护、定期审计清单

**适用场景**：日常开发、代码审查、CI/CD 集成、企业级多租户部署

**核心价值**：实现「**边界内全自动、边界外零风险**」的理想状态——让 Claude 在你划定的安全范围内自由工作，无需反复确认；同时确保敏感数据和系统配置绝对安全。

---

## 你是否有这些困扰？

> 😰 "我想让 Claude 自动帮我写代码，但担心它乱改文件..."
>
> 😰 "每次都要点'允许'太烦了，但又不放心完全放开权限..."
>
> 😰 "要是能限制 Claude 只能访问特定目录就好了..."

如果你有以上任何一种担忧，这篇文章就是为你写的。

**核心问题**：如何在**限制 Claude 权限范围**的同时，又能**减少权限弹窗**实现自动授权？

**答案**：Claude 的 **Sandbox 模式** + **精细权限配置**。

![image-20260222191456249](https://aisdapp.aihe.space/typora/5f12fd4f-b60b-4cad-84d2-d793c35b69d1.png)

---

## 1. 理解 Claude 的安全架构

### 1.1 两层防护机制

Claude 提供了**两个层级**的安全控制：

```
┌─────────────────────────────────────────────────────────────────┐
│                      Claude 安全架构                             │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  第一层：权限控制系统（应用层）                                   │
│  ├── allowedTools / disallowedTools（工具白名单/黑名单）          │
│  ├── permission modes（权限模式）                                │
│  └── working directory（工作目录限制）                           │
│      ↓ bypassPermissions = true 时此层跳过                      │
│                                                                 │
│  第二层：Sandbox 沙箱（OS 层）                                    │
│  ├── macOS: Seatbelt (sandbox-exec) / VM + bubblewrap           │
│  ├── Linux: bubblewrap + Landlock + seccomp-bpf                 │
│  └── Docker: 容器隔离                                            │
│      ↓ 始终生效（除非禁用）                                       │
│                                                                 │
│  💡 关键：两层独立工作！bypassPermissions 只跳过第一层           │
└─────────────────────────────────────────────────────────────────┘
```

### 1.1.1 违规检测与通知机制

当沙箱内进程尝试访问受限资源时，完整的处理流程如下：

```
┌─────────────────────────────────────────────────────────────┐
│  1. 进程尝试受限操作                                         │
│     例如：open("/Users/xxx/.ssh/id_rsa", O_RDONLY)          │
└───────────────────────┬─────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│  2. OS 内核层拦截                                           │
│     - Linux: seccomp-bpf 返回 EPERM                        │
│     - macOS: Seatbelt 返回 EPERM                           │
│     - 用户空间收到 "Operation not permitted" 错误            │
└───────────────────────┬─────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│  3. 日志记录                                                │
│     - Linux: audit.log / dmesg                             │
│     - macOS: system.log / Console.app                      │
└───────────────────────┬─────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│  4. Claude Code 主进程接收通知                               │
│     - 检测到命令失败（返回码 + stderr）                       │
│     - 分析失败原因（是否为沙箱限制）                          │
└───────────────────────┬─────────────────────────────────────┘
                        ↓
┌─────────────────────────────────────────────────────────────┐
│  5. 用户交互                                                │
│     - 显示权限提示弹窗                                       │
│     - 询问是否允许禁用沙箱重试                               │
│     - 用户选择：Allow Once / Allow Always / Deny            │
└─────────────────────────────────────────────────────────────┘
```

**关键点**：
- 拦截发生在**内核层面**，进程无法绕过
- 即使 Claude 想绕过也做不到（除非禁用沙箱）
- 用户可以选择临时禁用沙箱（逃生舱口）

### 1.2 bypassPermissions 与 Sandbox 的关系

这是一个常见的误解：

```
❌ 错误理解：
   bypassPermissions = true → 所有安全限制都失效

✅ 正确理解：
   bypassPermissions = true → 只跳过"应用层权限弹窗"
   Sandbox 启用 → OS 层的文件/网络限制仍然有效
```

**实测结果**：

| 操作 | bypassPermissions | Sandbox | 结果 |
|-----|------------------|---------|------|
| 写入 `~/sandbox/test.txt` | ✅ 开启 | ✅ 启用 | ✅ 成功（在允许目录内） |
| 写入 `~/outside.txt` | ✅ 开启 | ✅ 启用 | ❌ 被阻止（OS 层拦截） |
| 读取外部目录 | ✅ 开启 | ⚠️ 需配置 | 取决于 Seatbelt 配置 |

### 1.3 四种权限模式

| 模式                    | 文件编辑 | 命令执行 | 适用场景        |
| --------------------- | ---- | ---- | ----------- |
| **default**           | 需确认  | 需确认  | 最安全，处理敏感数据  |
| **acceptEdits**       | ✅ 自动 | 需确认  | **推荐：开发日常** |
| **plan**              | ❌ 只读 | ❌ 只读 | 代码分析、规划     |
| **bypassPermissions** | ✅ 自动 | ✅ 自动 | ⚠️ 仅限完全沙箱环境 |

### 1.4 核心思路

```
传统方式：
  完全放开权限 → 风险高 ❌
  每次都确认 → 效率低 ❌

Sandbox 方式：
  1. 先设定安全边界（哪些目录/操作是安全的）
  2. 在边界内自动授权（bypassPermissions）
  3. 边界外被 OS 层阻止（Sandbox）

结果：安全 + 效率 ✅
```

---

## 2. 三步快速实现：限制目录 + 自动授权

### 🎯 目标

- Claude 只能访问 `~/my-project` 目录
- 在该目录内自动授权，不再弹窗
- 不能访问敏感文件（如 `.env`、`~/.ssh`）

### 步骤 1：创建配置文件

在项目根目录创建 `.claude/settings.json`：

```json
{
  "skipPermissions": true,
  "permissions": {
    "default": "deny",
    "allow": [
      "Read(**)",
      "Edit(**)",
      "Bash(npm run *)",
      "Bash(git *)"
    ],
    "deny": [
      "Read(.env*)",
      "Read(**/.env*)",
      "Bash(rm -rf *)",
      "Bash(sudo *)"
    ]
  },
  "sandbox": {
    "enabled": true
  }
}
```

### 5.2 启动 Sandbox 模式

```bash
# 进入项目目录
cd ~/my-project

# 启动 Claude（带严格 Seatbelt 配置）
SEATBELT_PROFILE=restrictive-closed claude --dangerously-skip-permissions
```

### 5.2.1 逃生舱口机制 (Escape Hatch)

Claude Code 提供了一个有意的逃生舱口，允许某些命令绕过沙箱执行：

**触发条件**：
1. 命令因沙箱限制失败
2. `allowUnsandboxedCommands` 设置为 `true`（默认）
3. Claude 判断需要禁用沙箱重试

**配置**：
```json
{
  "sandbox": {
    "enabled": true,
    "allowUnsandboxedCommands": true  // 允许逃生舱口（默认）
  }
}
```

**禁用逃生舱口**（最严格模式）：
```json
{
  "sandbox": {
    "enabled": true,
    "allowUnsandboxedCommands": false  // 完全禁止绕过
  }
}
```

**内部实现逻辑**：
```javascript
// Claude Code 内部逻辑（简化）
async function executeBashCommand(command, options) {
  if (options.sandbox?.enabled !== false) {
    try {
      return await runInSandbox(command);
    } catch (error) {
      if (isSandboxViolation(error) && settings.allowUnsandboxedCommands) {
        // 触发权限提示
        const approved = await askUserPermission(
          `命令 "${command}" 因沙箱限制失败，是否允许禁用沙箱重试？`
        );
        if (approved) {
          return await runWithoutSandbox(command, {
            dangerouslyDisableSandbox: true
          });
        }
      }
      throw error;
    }
  }
  return await runWithoutSandbox(command);
}
```

**安全建议**：
- ⚠️ 生产环境建议设置 `allowUnsandboxedCommands: false`
- ✅ 仅在开发环境或信任的场景下启用逃生舱口
- 📝 每次 `dangerouslyDisableSandbox: true` 都会触发权限确认

### 5.3 在会话内确认 Sandbox 生效

```
/sandbox
```

### ✅ 完成！

现在 Claude 可以：
- ✅ 自动读写项目目录内的文件
- ✅ 自动执行 npm 和 git 命令
- ❌ 无法写入项目目录外
- ❌ 无法访问 .env 文件（取决于 Seatbelt 配置）
- ❌ 无法执行 rm -rf 或 sudo

---

## 3. SEATBELT_PROFILE 深度解析

### 3.1 什么是 Seatbelt？

**Seatbelt** 是 macOS 的原生沙箱技术，使用 `sandbox-exec` 命令执行应用程序并强制执行安全策略。

```
┌─────────────────────────────────────────────────────────────────┐
│                    macOS Seatbelt 架构                           │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  用户启动 Claude Code                                            │
│       ↓                                                         │
│  SEATBELT_PROFILE=xxx 环境变量                                   │
│       ↓                                                         │
│  sandbox-exec 命令包装                                           │
│       ↓                                                         │
│  加载 .sb 配置文件（SBPL 语言）                                   │
│       ↓                                                         │
│  ┌─────────────────────────────────┐                            │
│  │      内核级策略执行              │                            │
│  │  ├── 文件系统访问控制            │                            │
│  │  ├── 网络连接控制                │                            │
│  │  ├── 进程执行控制                │                            │
│  │  └── 系统调用过滤                │                            │
│  └─────────────────────────────────┘                            │
│       ↓                                                         │
│  Claude 进程在沙箱内运行                                          │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3.2 SBPL（Sandbox Profile Language）语法

Seatbelt 使用声明式的 SBPL 语言定义策略：

```scheme
(version 1)

;; 默认策略：拒绝所有操作
(deny default)

;; 允许特定文件读取
(allow file-read* (subpath "/Users/you/project"))

;; 允许特定文件写入
(allow file-write* (subpath "/Users/you/project"))

;; 允许执行特定程序
(allow process-exec (literal "/bin/bash"))

;; 允许网络出站连接
(allow network-outbound (remote ip "127.0.0.1"))

;; 显式禁止敏感目录
(deny file-read* (subpath "/Users/you/.ssh"))
```

### 3.3 内置 SEATBELT_PROFILE 配置

| Profile | 文件系统 | 网络 | 适用场景 |
|---------|---------|------|---------|
| `permissive-open` | 写限制 | ✅ 允许 | 默认，日常开发 |
| `permissive-closed` | 写限制 | ❌ 禁止 | 离线开发 |
| `permissive-proxied` | 写限制 | 🔄 代理 | 企业网络 |
| `restrictive-open` | 严格限制 | ✅ 允许 | 高安全需求 |
| `restrictive-closed` | 最严格 | ❌ 禁止 | **敏感项目** |
| `restrictive-proxied` | 严格限制 | 🔄 代理 | 企业高安全 |
| `none` | 无限制 | 无限制 | ⚠️ 禁用沙箱 |

### 3.4 ⚠️ 重要：SEATBELT Profile 配置说明

#### 内置 Profile vs 自定义 Profile

Claude Code 主要使用**内置的 SEATBELT Profile**，这些 Profile 是 macOS 系统自带的：

| 内置 Profile | 文件系统 | 网络 | 说明 |
|-------------|---------|------|------|
| `permissive-open` | 限制写入 | ✅ 允许 | 默认配置 |
| `permissive-closed` | 限制写入 | ❌ 禁止 | 离线场景 |
| `restrictive-open` | 严格限制 | ✅ 允许 | 高安全需求 |
| `restrictive-closed` | 最严格 | ❌ 禁止 | **推荐：敏感项目** |

#### 配置方式

**方式 1：环境变量（推荐）**

```bash
# 使用内置 Profile
export SEATBELT_PROFILE=restrictive-closed
claude --dangerously-skip-permissions
```

**方式 2：settings.json**

```json
{
  "skipPermissions": true,
  "sandbox": {
    "enabled": true
  }
}
```

#### ⚠️ 关于自定义 .sb 文件

Claude Code 可能支持自定义 .sb 文件，推荐的配置路径是：

```
~/.config/claude-code/sandbox/custom.sb   # 用户级别
./.claude/sandbox/custom.sb               # 项目级别
```

在 settings.json 中配置：

```json
{
  "sandbox": {
    "profile": "custom",
    "profilePath": "~/.config/claude-code/sandbox/custom.sb"
  }
}
```

**⚠️ 注意**：自定义 .sb 文件的支持程度需要进一步验证。推荐优先使用内置 Profile。

#### 推荐做法

```bash
# 最可靠的方式：使用内置 restrictive-closed
cd ~/my-project
SEATBELT_PROFILE=restrictive-closed claude --dangerously-skip-permissions

# 在会话内确认
/sandbox
```

#### 自定义 .sb 文件示例（仅供参考）

如果你需要自定义，可以创建如下的 .sb 文件：

```scheme
(version 1)
;; 默认拒绝所有操作
(deny default (with no-log))

;; 允许执行必要程序
(allow process-exec
    (literal "/bin/sh")
    (literal "/bin/bash")
    (literal "/bin/ls")
    (literal "/bin/cat")
    (literal "/usr/bin/node")
    (literal "/usr/bin/git")
)

;; 只允许项目目录
(allow file-read* (subpath "/Users/you/project"))
(allow file-write* (subpath "/Users/you/project"))

;; 禁止敏感目录
(deny file-read* (subpath "/Users/you/.ssh"))
(deny file-read* (subpath "/Users/you/.aws"))

;; 允许本地网络
(allow network-outbound (remote ip "127.0.0.1"))
```

### 3.5 SEATBELT_PROFILE 生效原理

```
┌─────────────────────────────────────────────────────────────────┐
│                  SEATBELT_PROFILE 生效流程                       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. Claude Code 启动                                            │
│     ↓                                                           │
│  2. 检查 SEATBELT_PROFILE 环境变量                               │
│     ↓                                                           │
│  3. 查找对应的 Profile：                                         │
│     a. 如果是内置名称（permissive-open, restrictive-closed 等）   │
│        → 使用 macOS 系统内置的 Profile                           │
│     b. 如果是自定义名称                                          │
│        → 查找 ~/.config/claude-code/sandbox/<name>.sb           │
│        → 或项目内 .claude/sandbox/<name>.sb                      │
│     ↓                                                           │
│  4. 生成 sandbox-exec 命令：                                     │
│     sandbox-exec -p "<SBPL规则>" -- claude                      │
│     ↓                                                           │
│  5. macOS 内核强制执行策略                                       │
│     - 违规操作返回 EPERM（Operation not permitted）              │
│     - 即使 Claude 想绕过也无法做到                               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 3.5.1 macOS 高安全模式：Linux VM + Bubblewrap

除了原生的 Seatbelt 沙箱，macOS 版 Claude Code 还支持更高安全级别的 **VM 模式**：

```
┌──────────────────────────────────────────────────────────────┐
│  macOS Host                                                 │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Claude Desktop App (Electron + Swift)                 │ │
│  │ - @anthropic-ai/claude-swift (swift_addon.node)       │ │
│  │ - Virtualization.framework (ARM64, macOS 13+)         │ │
│  └──────────────────────┬─────────────────────────────────┘ │
│                         ↓ 创建/启动 VM                       │
│  ┌────────────────────────────────────────────────────────┐ │
│  │ Linux VM (claudevm.bundle)                            │ │
│  │ ┌────────────────────────────────────────────────────┐ │ │
│  │ │ Bubblewrap Sandbox                                 │ │ │
│  │ │ - seccomp-bpf 过滤 (unix-block.bpf)               │ │ │
│  │ │ - network namespace 隔离                          │ │ │
│  │ │ - 通过 virtio-socket 与主机通信                   │ │ │
│  │ └────────────────────────────────────────────────────┘ │ │
│  └────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

**两种模式对比**：

| 特性 | Seatbelt 模式 | VM 模式 |
|-----|--------------|---------|
| **隔离级别** | OS 层策略 | 硬件级 VM 隔离 |
| **启动速度** | 快 | 较慢（需启动 Linux VM） |
| **安全性** | 高 | 最高 |
| **适用架构** | Intel + ARM64 | 仅 ARM64 (Apple Silicon) |
| **系统要求** | macOS 任意版本 | macOS 13+ |

**适用场景**：
- 处理最高风险的代码
- 需要双重隔离的场景
- 企业安全合规要求

**限制**：
- 仅支持 ARM64 (Apple Silicon)
- 需要 macOS 13+
- 启动较慢（需要启动 Linux VM）

### 3.6 Linux Sandbox 深度解析

Linux 系统使用完全不同的沙箱技术栈，主要依赖以下技术：

#### 3.6.1 技术架构

```
┌─────────────────────────────────────────────────────────────────┐
│                    Linux Sandbox 架构                            │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  用户启动 Claude Code                                            │
│       ↓                                                         │
│  Claude Code 检测 Linux 环境                                     │
│       ↓                                                         │
│  使用 bubblewrap (bwrap) 包装                                    │
│       ↓                                                         │
│  ┌─────────────────────────────────────────────────────────┐    │
│  │            Linux 内核安全特性                            │    │
│  │  ├── namespaces (PID, Mount, Network, User, IPC)        │    │
│  │  ├── seccomp (系统调用过滤)                              │    │
│  │  └── Landlock (文件系统访问控制)                         │    │
│  └─────────────────────────────────────────────────────────┘    │
│       ↓                                                         │
│  Claude 进程在隔离环境中运行                                      │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

#### 3.6.2 核心技术组件

| 技术 | 功能 | 说明 |
|-----|------|------|
| **bubblewrap** | 容器包装器 | Flatpak 项目开发，创建轻量级命名空间 |
| **namespaces** | 资源隔离 | PID、Mount、Network、User、IPC 隔离 |
| **seccomp-bpf** | 系统调用过滤 | 使用 BPF 程序限制可用的系统调用 |
| **Landlock** | 文件系统控制 | 细粒度的文件访问控制（Linux 5.13+） |

#### 3.6.3 seccomp-bpf 深度实现

Claude Code 使用预生成的 **BPF 过滤器** 来实现系统调用级别的隔离：

**关键文件结构**：
```
vendor/seccomp/
├── x64/
│   ├── apply-seccomp      # 应用过滤器的二进制
│   └── unix-block.bpf     # 预生成的 BPF 过滤器（~104 bytes）
└── arm64/
    ├── apply-seccomp
    └── unix-block.bpf
```

**BPF 过滤器工作原理**：

```c
// BPF 程序拦截 socket() 系统调用
// 如果是 AF_UNIX (Unix domain socket)，返回 EPERM
BPF_STMT(BPF_LD+BPF_W+BPF_ABS, offsetof(struct seccomp_data, nr))
BPF_JUMP(BPF_JMP+BPF_JEQ+BPF_K, SYS_socket, 0, 3)
BPF_STMT(BPF_LD+BPF_W+BPF_ABS, offsetof(struct seccomp_data, args[0]))
BPF_JUMP(BPF_JMP+BPF_JEQ+BPF_K, AF_UNIX, 1, 0)
BPF_STMT(BPF_RET+BPF_K, SECCOMP_RET_ERRNO)  // 返回 EPERM
BPF_STMT(BPF_RET+BPF_K, SECCOMP_RET_ALLOW)
```

**为什么是 ~104 bytes**：
- BPF 过滤器非常紧凑，只拦截特定的系统调用
- 架构相关但 libc 无关，同时支持 glibc 和 musl
- 预生成避免运行时编译依赖

**两阶段应用过程**：
```
1. 主进程加载 BPF 过滤器到内存
2. 调用 apply-seccomp 二进制
3. apply-seccomp 通过 prctl(PR_SET_SECCOMP) 应用过滤器
4. 之后所有系统调用都经过 BPF 过滤
```

#### 3.6.4 网络隔离完整架构

Sandbox 内的所有网络流量都通过代理转发，实现精细化控制：

```
┌──────────────────────────────────────────────────────────────┐
│                     Sandbox 内部                              │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │  Claude 进程                                            │ │
│  │  环境变量：                                              │ │
│  │  HTTP_PROXY=localhost:3128                              │ │
│  │  HTTPS_PROXY=localhost:3128                             │ │
│  │  SOCKS_PROXY=localhost:1080                             │ │
│  └─────────────────────────────────────────────────────────┘ │
│           ↓ HTTP/HTTPS              ↓ SOCKS5                 │
│  ┌─────────────────┐        ┌─────────────────┐             │
│  │ localhost:3128  │        │ localhost:1080  │             │
│  │   (HTTP Proxy)  │        │  (SOCKS5 Proxy) │             │
│  └────────┬────────┘        └────────┬────────┘             │
│           ↓                          ↓                       │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │  socat 转发到 Unix Socket                                │ │
│  │  /tmp/claude-http-<id>.sock                             │ │
│  │  /tmp/claude-socks-<id>.sock                            │ │
│  └─────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
            ↓ bind-mount 到 sandbox
┌──────────────────────────────────────────────────────────────┐
│                     主机                                     │
│  ┌─────────────────────────────────────────────────────────┐ │
│  │  代理服务（带域名白名单）                                 │ │
│  │  - allowedDomains: ["github.com", "*.npmjs.org"]        │ │
│  │  - 拦截非白名单域名请求                                  │ │
│  └─────────────────────────────────────────────────────────┘ │
└──────────────────────────────────────────────────────────────┘
```

**关键实现机制**：

| 机制 | 说明 |
|-----|------|
| **网络命名空间移除** | Sandbox 内无法直接访问网络 |
| **代理转发** | 所有流量通过 HTTP/SOCKS5 代理 |
| **Unix Socket 桥接** | 通过 bind-mount 的 socket 与主机通信 |
| **域名白名单** | 代理层过滤，只允许特定域名 |
| **seccomp 辅助** | 阻止直接创建 AF_UNIX socket 绕过代理 |

**配置域名白名单**：
```json
{
  "sandbox": {
    "enabled": true,
    "network": {
      "allowedDomains": [
        "github.com",
        "*.github.com",
        "*.npmjs.org",
        "pypi.org"
      ]
    }
  }
}
```

#### 3.6.5 安装 bubblewrap

```bash
# Ubuntu/Debian
sudo apt update
sudo apt install bubblewrap

# Arch Linux
sudo pacman -S bubblewrap

# Fedora
sudo dnf install bubblewrap

# openSUSE
sudo zypper install bubblewrap

# 验证安装
bwrap --version
```

#### 3.6.6 bubblewrap 配置详解

Claude Code 在 Linux 上自动使用 bubblewrap，但你可以通过环境变量自定义：

```bash
# 基本启动（自动使用 bubblewrap）
claude --dangerously-skip-permissions

# 自定义 bubblewrap 参数（高级）
BUBBLEWRAP_ARGS="--unshare-all --new-session" claude

# 完全隔离网络
BUBBLEWRAP_ARGS="--unshare-net" claude
```

#### 3.6.7 常用 bubblewrap 安全选项

| 选项 | 说明 | 安全级别 |
|-----|------|---------|
| `--unshare-all` | 隔离所有命名空间 | ⭐⭐⭐⭐⭐ |
| `--unshare-net` | 隔离网络命名空间 | ⭐⭐⭐⭐ |
| `--unshare-pid` | 隔离 PID 命名空间 | ⭐⭐⭐⭐ |
| `--unshare-user` | 隔离 User 命名空间 | ⭐⭐⭐⭐ |
| `--new-session` | 创建新的会话 | ⭐⭐⭐ |
| `--die-with-parent` | 父进程退出时终止 | ⭐⭐⭐ |
| `--cap-drop ALL` | 丢弃所有 capabilities | ⭐⭐⭐⭐⭐ |

#### 3.6.8 手动 bubblewrap 沙箱示例

```bash
# 完全隔离的沙箱
bwrap \
  --ro-bind /usr /usr \
  --ro-bind /lib /lib \
  --ro-bind /lib64 /lib64 \
  --bind ~/sandbox /workspace \
  --dev /dev \
  --proc /proc \
  --unshare-all \
  --new-session \
  --die-with-parent \
  -- /bin/bash

# 允许网络但隔离文件系统
bwrap \
  --ro-bind /usr /usr \
  --ro-bind /lib /lib \
  --bind ~/project /workspace \
  --dev /dev \
  --proc /proc \
  --unshare-pid \
  --unshare-ipc \
  --share-net \
  -- /usr/bin/node your-app.js
```

#### 3.6.9 Landlock 配置（Linux 5.13+）

Landlock 提供更细粒度的文件系统控制：

```c
// Landlock 规则示例（概念代码）
// 只允许读取 /workspace，禁止写入其他位置

struct landlock_ruleset_attr ruleset_attr = {
    .handled_access_fs =
        LANDLOCK_ACCESS_FS_READ_FILE |
        LANDLOCK_ACCESS_FS_READ_DIR |
        LANDLOCK_ACCESS_FS_WRITE_FILE |
        LANDLOCK_ACCESS_FS_MAKE_DIR
};

// 允许 /workspace 完全访问
landlock_add_path("/workspace",
    LANDLOCK_ACCESS_FS_READ_FILE |
    LANDLOCK_ACCESS_FS_READ_DIR |
    LANDLOCK_ACCESS_FS_WRITE_FILE |
    LANDLOCK_ACCESS_FS_MAKE_DIR
);

// 其他路径默认拒绝
```

#### 3.6.10 官方 sandbox-runtime 组件

Anthropic 提供了官方的 sandbox 运行时组件：

**GitHub**：[anthropic-experimental/sandbox-runtime](https://github.com/anthropic-experimental/sandbox-runtime)

**包含内容**：
- `apply-seccomp` - 应用 seccomp 过滤器的静态二进制
- `unix-block.bpf` - 预生成的 BPF 过滤器（x64/arm64）
- 零运行时依赖，无需编译工具

**安装方式**：

```bash
# Arch Linux AUR
yay -S claude-code-seccomp

# Ubuntu/Debian（手动安装）
wget https://github.com/anthropic-experimental/sandbox-runtime/releases/latest/download/claude-code-seccomp-linux-x64.tar.gz
sudo mkdir -p /usr/lib/claude-code-seccomp
sudo tar -xzf claude-code-seccomp-linux-x64.tar.gz -C /usr/lib/claude-code-seccomp/

# 验证安装
ls /usr/lib/claude-code-seccomp/vendor/seccomp/x64/
# apply-seccomp  unix-block.bpf
```

**配置 settings.json**：
```json
{
  "sandbox": {
    "enabled": true,
    "seccomp": {
      "bpfPath": "/usr/lib/claude-code-seccomp/vendor/seccomp/x64/unix-block.bpf",
      "applyPath": "/usr/lib/claude-code-seccomp/vendor/seccomp/x64/apply-seccomp"
    }
  }
}
```

**验证 seccomp 是否生效**：
```bash
# 在 Claude 会话中执行
/sandbox

# 或手动检查
cat /proc/self/status | grep Seccomp
# Seccomp:    2  (2 表示已启用 BPF 过滤模式)
```

#### 3.6.11 Linux 自定义沙箱配置

与 macOS 的 `.sb` 文件类似，Linux 也支持自定义沙箱配置。

##### 配置文件位置

```
~/.config/claude-code/sandbox/
├── bubblewrap.conf     # bubblewrap 参数配置
├── seccomp.json        # seccomp 规则配置
└── landlock.conf       # Landlock 文件系统规则
```

##### bubblewrap 自定义配置

创建 `~/.config/claude-code/sandbox/bubblewrap.conf`：

```bash
# bubblewrap 配置文件
# 每行一个参数，支持注释

# 命名空间隔离
--unshare-all

# 网络配置（取消注释以允许网络）
# --share-net

# 会话管理
--new-session
--die-with-parent

# 文件系统绑定（只读）
--ro-bind /usr /usr
--ro-bind /lib /lib
--ro-bind /lib64 /lib64
--ro-bind /bin /bin
--ro-bind /sbin /sbin

# 临时文件系统
--tmpfs /tmp
--tmpfs /var/tmp

# Dev 目录（受控）
--dev /dev
--dev-bind /dev/null /dev/null
--dev-bind /dev/zero /dev/zero
--dev-bind /dev/random /dev/random
--dev-bind /dev/urandom /dev/urandom

# Proc 文件系统
--proc /proc

# 用户项目目录（读写）- 在启动时替换
# --bind ~/project /workspace
```

##### 在 settings.json 中引用配置

```json
{
  "sandbox": {
    "enabled": true,
    "bubblewrap": {
      "configPath": "~/.config/claude-code/sandbox/bubblewrap.conf",
      "extraArgs": [
        "--hostname", "claude-sandbox"
      ]
    }
  }
}
```

##### 自定义 seccomp 规则

创建自定义 BPF 过滤器（高级用户）：

```c
// custom-seccomp.c
// 编译: cc -o custom-seccomp custom-seccomp.c

#include <linux/seccomp.h>
#include <linux/filter.h>
#include <sys/prctl.h>
#include <unistd.h>

static struct sock_filter filter[] = {
    // 加载系统调用号
    BPF_STMT(BPF_LD | BPF_W | BPF_ABS, offsetof(struct seccomp_data, nr)),

    // 允许所有写操作
    BPF_JUMP(BPF_JMP | BPF_JGE | BPF_K, __NR_write, 0, 1),
    BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ALLOW),

    // 阻止 fork/clone（防止创建子进程）
    BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, __NR_fork, 1, 0),
    BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, __NR_clone, 0, 1),
    BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ERRNO),

    // 阻止 execve（防止执行新程序）- 可选
    // BPF_JUMP(BPF_JMP | BPF_JEQ | BPF_K, __NR_execve, 0, 1),
    // BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ERRNO),

    // 默认允许
    BPF_STMT(BPF_RET | BPF_K, SECCOMP_RET_ALLOW),
};

static struct sock_fprog prog = {
    .len = sizeof(filter) / sizeof(filter[0]),
    .filter = filter,
};

int main(void) {
    prctl(PR_SET_NO_NEW_PRIVS, 1, 0, 0, 0);
    prctl(PR_SET_SECCOMP, SECCOMP_MODE_FILTER, &prog);

    // 在此处执行你的程序
    char *argv[] = { "/bin/bash", NULL };
    execve("/bin/bash", argv, NULL);
    return 0;
}
```

**使用自定义 seccomp**：

```json
{
  "sandbox": {
    "enabled": true,
    "seccomp": {
      "enabled": true,
      "customPath": "~/.config/claude-code/sandbox/custom-seccomp.bpf"
    }
  }
}
```

##### Landlock 自定义规则（Linux 5.13+）

创建 Landlock 配置 `~/.config/claude-code/sandbox/landlock.conf`：

```
# Landlock 文件系统规则
# 格式: <操作> <路径>

# 允许完整访问项目目录
RW /home/user/project

# 允许只读访问系统库
R /usr/lib
R /usr/share

# 允许临时目录读写
RW /tmp

# 明确禁止（即使上面允许）
DENY /home/user/project/.env
DENY /home/user/project/**/secrets/**

# 允许特定缓存目录
RW /home/user/.cache/npm
RW /home/user/.cache/pip
```

##### 完整的 Linux 沙箱配置示例

```json
{
  "skipPermissions": true,
  "permissions": {
    "default": "deny",
    "allow": [
      "Read(**)",
      "Edit(./src/**)",
      "Edit(./tests/**)",
      "Bash(npm run *)",
      "Bash(git *)"
    ],
    "deny": [
      "Read(.env*)",
      "Read(**/.env*)",
      "Bash(rm -rf *)",
      "Bash(sudo *)"
    ]
  },
  "sandbox": {
    "enabled": true,
    "bubblewrap": {
      "configPath": "~/.config/claude-code/sandbox/bubblewrap.conf",
      "extraArgs": [
        "--hostname", "claude-sandbox",
        "--ro-bind", "/etc/resolv.conf", "/etc/resolv.conf"
      ]
    },
    "seccomp": {
      "enabled": true,
      "bpfPath": "/usr/lib/claude-code-seccomp/vendor/seccomp/x64/unix-block.bpf",
      "applyPath": "/usr/lib/claude-code-seccomp/vendor/seccomp/x64/apply-seccomp"
    },
    "landlock": {
      "enabled": true,
      "configPath": "~/.config/claude-code/sandbox/landlock.conf"
    },
    "network": {
      "allowedDomains": [
        "github.com",
        "*.github.com",
        "registry.npmjs.org",
        "pypi.org"
      ]
    }
  }
}
```

##### 启动脚本示例

创建 `~/sandbox/start-claude.sh`：

```bash
#!/bin/bash
# Linux 自定义沙箱启动脚本

PROJECT_DIR="${1:-$HOME/my-project}"
SANDBOX_CONFIG="$HOME/.config/claude-code/sandbox"

# 检查 bubblewrap
if ! command -v bwrap &> /dev/null; then
    echo "❌ bubblewrap 未安装"
    echo "   sudo apt install bubblewrap"
    exit 1
fi

# 检查 seccomp 组件
if [ ! -f "/usr/lib/claude-code-seccomp/vendor/seccomp/x64/apply-seccomp" ]; then
    echo "⚠️  官方 seccomp 组件未安装，使用基础沙箱"
    SECCOMP_ARGS=""
else
    SECCOMP_ARGS="--seccomp /usr/lib/claude-code-seccomp/vendor/seccomp/x64/unix-block.bpf"
fi

# 启动 Claude Code
cd "$PROJECT_DIR"

bwrap \
    --unshare-all \
    --share-net \
    --new-session \
    --die-with-parent \
    --ro-bind /usr /usr \
    --ro-bind /lib /lib \
    --ro-bind /lib64 /lib64 \
    --ro-bind /bin /bin \
    --bind "$PROJECT_DIR" /workspace \
    --dev /dev \
    --proc /proc \
    --tmpfs /tmp \
    --ro-bind /etc/resolv.conf /etc/resolv.conf \
    --setenv PATH "/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin" \
    --setenv HOME "/workspace" \
    $SECCOMP_ARGS \
    -- claude --dangerously-skip-permissions
```

#### 3.6.12 macOS vs Linux Sandbox 对比

| 特性 | macOS (Seatbelt) | Linux (bubblewrap) |
|-----|-----------------|-------------------|
| **配置方式** | SBPL 声明式 | 命令行参数 |
| **文件隔离** | 规则匹配 | 挂载绑定 |
| **网络隔离** | 规则控制 | 命名空间 |
| **自定义难度** | 中等 | 较高 |
| **内置 Profile** | ✅ 多种选择 | ⚠️ 需手动配置 |
| **官方支持** | ✅ 完善 | ⚠️ 基本支持 |

#### 3.6.13 Linux 推荐配置

```bash
# 方案 1：使用 Claude Code 默认配置
cd ~/my-project
claude --dangerously-skip-permissions

# 方案 2：添加额外隔离参数
cd ~/my-project
BUBBLEWRAP_ARGS="--unshare-net --new-session" claude

# 方案 3：完全手动控制（高级用户）
bwrap \
  --ro-bind /usr /usr \
  --ro-bind /lib /lib \
  --bind ~/my-project /workspace \
  --dev /dev \
  --proc /proc \
  --unshare-all \
  --new-session \
  --die-with-parent \
  --claude-wrapper claude --dangerously-skip-permissions
```

---

### 3.7 ⚠️ 重要注意事项

1. **macOS 推荐使用内置 Profile**：
   - `permissive-open`、`permissive-closed`、`restrictive-open`、`restrictive-closed`
   - 这些是 macOS 系统内置的，最可靠

2. **macOS 默认行为**：
   - 如果不设置 `SEATBELT_PROFILE`，使用 `permissive-open`
   - `permissive-open` **主要限制写入，不限制读取**
   - 要限制**读取**，使用 `restrictive-closed`

3. **Linux 推荐做法**：
   - 安装 bubblewrap（`sudo apt install bubblewrap`）
   - Claude Code 会自动检测并使用
   - 高级用户可通过 `BUBBLEWRAP_ARGS` 自定义

4. **自定义 .sb 文件**：
   - Claude Code 对自定义 .sb 的支持可能有限
   - 如需自定义，尝试放在 `~/.config/claude-code/sandbox/` 目录
   - 但建议优先使用内置 Profile

---

## 4. 本地 Sandbox vs Docker Sandbox

### 4.1 会话数据存储对比

| 特性 | 本地 Sandbox | Docker Sandbox |
|-----|-------------|----------------|
| **会话存储位置** | `~/.claude/` (本地) | 容器内 |
| **会话持久化** | ✅ 完全持久 | ⚠️ 容器删除后丢失 |
| **历史可查** | ✅ 随时查看 | ⚠️ 需在容器内 |
| **跨设备同步** | ✅ 可同步 | ❌ 无法同步 |

### 4.2 安全隔离对比

| 特性 | 本地 Sandbox | Docker Sandbox |
|-----|-------------|----------------|
| **隔离级别** | OS 层（Seatbelt） | 容器层 |
| **文件隔离** | ⚠️ 依赖配置 | ✅ 强隔离 |
| **网络隔离** | ⚠️ 依赖配置 | ✅ 强隔离 |
| **逃逸难度** | 中等 | 较高 |

### 4.3 便捷性对比

| 特性 | 本地 Sandbox | Docker Sandbox |
|-----|-------------|----------------|
| **启动速度** | ✅ 快 | ⚠️ 较慢 |
| **配置复杂度** | ⚠️ 中等 | 简单 |
| **依赖** | 无 | Docker Desktop 4.50+ |
| **调试** | ✅ 方便 | ⚠️ 较复杂 |

### 4.4 推荐选择

```
┌─────────────────────────────────────────────────────────────────┐
│                       如何选择？                                 │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  📌 日常开发 → 本地 Sandbox                                      │
│     - 会话完全保存在本地                                          │
│     - 配置好 SEATBELT_PROFILE 即可                               │
│     - 推荐命令：                                                  │
│       SEATBELT_PROFILE=restrictive-closed claude                │
│                                                                 │
│  🔒 高风险操作 → Docker Sandbox                                   │
│     - 处理不受信任的代码                                          │
│     - 需要最强隔离                                                │
│     - 推荐命令：                                                  │
│       docker sandbox run claude                                  │
│                                                                 │
│  ⚖️ 平衡方案 → 本地 Sandbox + 严格配置                            │
│     - 使用自定义 .sb 文件                                         │
│     - 明确禁止敏感目录                                            │
│     - bypassPermissions + Sandbox                               │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

### 4.5 Docker Sandbox 数据存储详情

如果使用 Docker Sandbox：

```
Docker Sandbox 数据存储
├── API Key → Docker Volume (docker-claude-sandbox-data)
│              挂载到 /mnt/claude-data
│
├── 会话历史 → 容器内 ~/.claude/
│              ⚠️ 容器删除后丢失
│
├── 项目文件 → 宿主机当前目录（挂载）
│              ✅ 完全持久
│
└── 安装的包 → 容器内
               ⚠️ 同 workspace 持久化
```

**Docker Sandbox 常用命令**：

```bash
# 基本启动
docker sandbox run claude

# 继续上一次会话
docker sandbox run claude -c

# 使用宿主机 Git/SSH 凭证
docker sandbox run claude --credentials host
```

---

## 5. Claude Code 完整配置指南

### 5.1 配置文件位置与优先级

| 位置 | 路径 | 优先级 | 用途 |
|-----|------|-------|------|
| 命令行参数 | `--allowedTools` | 最高 | 临时覆盖 |
| 本地配置 | `.claude/settings.local.json` | 高 | 个人配置（不提交） |
| 项目配置 | `.claude/settings.json` | 中 | 团队共享（提交到 git） |
| 用户配置 | `~/.claude/settings.json` | 低 | 全局默认 |

### 5.2 完整配置示例（严格模式）

```json
{
  "skipPermissions": true,

  "permissions": {
    "default": "deny",
    "allow": [
      "Read(**)",
      "Edit(**)",
      "Bash(npm run *)",
      "Bash(git *)",
      "Bash(node *)"
    ],
    "deny": [
      "Read(.env*)",
      "Read(**/.env*)",
      "Read(~/.ssh/**)",
      "Read(~/.aws/**)",
      "Bash(rm -rf *)",
      "Bash(sudo *)",
      "Bash(docker *)"
    ]
  },

  "sandbox": {
    "enabled": true,
    "autoAllowBashIfSandboxed": true,
    "excludedCommands": [
      "docker",
      "sudo",
      "chmod",
      "chown",
      "mount",
      "dd",
      "mkfs",
      "rm -rf"
    ],
    "network": {
      "allowedDomains": []
    }
  }
}
```

### 5.3 启动命令

```bash
# 推荐：本地 Sandbox + 严格配置
cd ~/my-project
SEATBELT_PROFILE=restrictive-closed claude --dangerously-skip-permissions

# 或者使用自定义配置
SEATBELT_PROFILE=strict claude --dangerously-skip-permissions

# 会话内确认
/sandbox
```

### 5.4 工具路径模式语法

| 模式 | 含义 | 示例 |
|-----|------|------|
| `**` | 任意深度目录 | `src/**/*.ts` |
| `*` | 单层任意字符 | `*.json` |
| `./` | 当前目录 | `./src/**` |
| `~/` | 用户目录 | `~/.config/**` |
| `//` | 绝对路径 | `//etc/passwd` |
| `:` | 命令参数分隔 | `Bash(git commit:*)` |

### 5.5 会话内命令

```
/sandbox          # 启用沙箱模式
/permissions      # 查看当前权限
/add-dir <path>   # 添加额外目录
```

### 5.6 Linux bubblewrap 配置

```bash
# 安装
sudo apt install bubblewrap  # Ubuntu/Debian
sudo pacman -S bubblewrap    # Arch Linux

# 启动
claude --dangerously-skip-permissions
```

---

## 6. Claude Agent SDK 完整配置指南

### 6.1 基础配置

```python
from claude_agent_sdk import ClaudeAgentOptions

options = ClaudeAgentOptions(
    # 工作目录限制
    cwd="/path/to/project",

    # 工具权限
    allowed_tools=["Read", "Edit", "Bash"],
    disallowed_tools=["Bash(rm -rf *)", "Bash(sudo *)"],

    # 权限模式
    permission_mode="acceptEdits",

    # 额外目录
    add_dirs=["../shared/", "/data/common/"]
)
```

### 6.2 完整 Sandbox 配置

```python
from claude_agent_sdk import ClaudeAgentOptions

options = ClaudeAgentOptions(
    cwd="/workspace/project",
    permission_mode="acceptEdits",

    allowed_tools=[
        "Read(./src/**)",
        "Read(./tests/**)",
        "Edit(./src/**)",
        "Edit(./tests/**)",
        "Bash(npm run build)",
        "Bash(npm run test)",
        "Bash(git status)",
        "Bash(git diff)"
    ],

    disallowed_tools=[
        "Read(.env*)",
        "Read(**/.env*)",
        "Read(~/.ssh/**)",
        "Bash(rm -rf *)",
        "Bash(sudo *)",
        "Bash(docker *)"
    ],

    sandbox={
        "enabled": True,
        "autoAllowBashIfSandboxed": True,
        "excludedCommands": [
            "docker", "sudo", "chmod", "chown",
            "mount", "dd", "mkfs", "rm -rf"
        ],
        "network": {
            "allowedDomains": ["github.com", "*.npmjs.org"]
        }
    }
)
```

### 6.3 多租户配置

```python
from pathlib import Path

def create_tenant_agent(tenant_id: str):
    return ClaudeAgentOptions(
        cwd=Path(f"/data/tenants/{tenant_id}"),
        add_dirs=["/data/shared/resources"],
        allowed_tools=["Read(./**)", "Edit(./src/**)", "Bash(npm run *)"],
        disallowed_tools=["Read(../**)", "Bash(sudo *)", "Bash(rm -rf *)"],
        sandbox={"enabled": True}
    )
```

### 6.4 自定义 Sandbox 配置路径

Claude Agent SDK 支持通过 `sandboxProfilePath` 参数指定自定义沙箱配置文件路径。

#### 6.4.1 macOS 自定义 .sb 文件

```python
from claude_agent_sdk import ClaudeAgentOptions

options = ClaudeAgentOptions(
    cwd="/workspace/project",
    permission_mode="acceptEdits",

    sandbox={
        "enabled": True,
        # 指定自定义 Seatbelt Profile 文件路径
        "profile": "custom",
        "profilePath": "/etc/claude-sandbox/custom-strict.sb"
    }
)
```

自定义 `.sb` 文件示例 (`/etc/claude-sandbox/custom-strict.sb`)：

```scheme
(version 1)
;; 自定义严格沙箱配置

;; 默认拒绝所有操作
(deny default (with no-log))

;; 允许执行必要程序
(allow process-exec
    (literal "/bin/sh")
    (literal "/bin/bash")
    (literal "/bin/ls")
    (literal "/bin/cat")
    (literal "/bin/mkdir")
    (literal "/bin/rm")
    (literal "/usr/bin/node")
    (literal "/usr/bin/npm")
    (literal "/usr/bin/git")
    (literal "/usr/bin/python3")
)

;; 只允许项目目录
(allow file-read* (subpath "/workspace/project"))
(allow file-write* (subpath "/workspace/project"))

;; 允许临时目录
(allow file-read* (subpath "/tmp"))
(allow file-write* (subpath "/tmp"))

;; 允许系统库（运行时需要）
(allow file-read* (subpath "/usr/lib"))
(allow file-read* (subpath "/usr/share"))

;; 明确禁止敏感目录
(deny file-read* (subpath "/root"))
(deny file-read* (subpath "/home"))
(deny file-read* (subpath "/etc/shadow"))
(deny file-read* (subpath "/etc/ssh"))

;; 网络控制
(allow network-outbound (remote ip "127.0.0.1"))
(allow network-outbound (remote ip "::1"))
;; 允许 DNS
(allow network-outbound (remote unix-socket (path "/var/run/mDNSResponder")))
```

#### 6.4.2 Linux 自定义 bubblewrap 配置

在 Linux 上，可以通过环境变量或配置对象自定义 bubblewrap 参数：

```python
import os
from claude_agent_sdk import ClaudeAgentOptions

# 方式 1：通过环境变量
os.environ["BUBBLEWRAP_ARGS"] = "--unshare-all --new-session --die-with-parent"

options = ClaudeAgentOptions(
    cwd="/workspace/project",
    sandbox={
        "enabled": True,
        # Linux 专用配置
        "bubblewrap": {
            "unshare_all": True,
            "unshare_net": False,  # 允许网络
            "new_session": True,
            "die_with_parent": True,
            # 自定义绑定
            "binds": [
                {"source": "/workspace/project", "target": "/workspace", "mode": "rw"},
                {"source": "/usr", "target": "/usr", "mode": "ro"},
                {"source": "/lib", "target": "/lib", "mode": "ro"},
            ]
        }
    }
)
```

#### 6.4.3 Docker 容器内的 Sandbox 配置

```python
from claude_agent_sdk import ClaudeAgentOptions

options = ClaudeAgentOptions(
    cwd="/workspace",

    # Docker 环境下使用宿主机的 namespaces
    sandbox={
        "enabled": True,
        "use_host_namespaces": True,
        # 自定义 Seccomp Profile
        "seccompProfile": "/etc/seccomp/claude-profile.json"
    }
)
```

#### 6.4.4 动态生成 Sandbox 配置

```python
import json
from pathlib import Path
from claude_agent_sdk import ClaudeAgentOptions

def create_sandbox_config(project_path: str, allowed_domains: list[str]):
    """动态生成沙箱配置"""

    return ClaudeAgentOptions(
        cwd=project_path,
        sandbox={
            "enabled": True,
            "autoAllowBashIfSandboxed": True,
            "network": {
                "allowedDomains": allowed_domains
            },
            # 动态生成的文件系统规则
            "filesystem": {
                "allow_read": [
                    project_path,
                    "/tmp",
                    "/usr/lib"
                ],
                "allow_write": [
                    project_path,
                    "/tmp"
                ],
                "deny": [
                    "/etc/shadow",
                    "/root/.ssh",
                    "**/.env"
                ]
            }
        }
    )

# 使用示例
options = create_sandbox_config(
    project_path="/workspace/my-app",
    allowed_domains=["github.com", "registry.npmjs.org"]
)
```

#### 6.4.5 生产环境最佳实践

```python
from claude_agent_sdk import ClaudeAgentOptions
from pathlib import Path
import os

def get_production_sandbox_config(tenant_id: str):
    """生产环境沙箱配置工厂"""

    # 租户工作目录
    tenant_workspace = Path(f"/data/tenants/{tenant_id}")
    tenant_workspace.mkdir(parents=True, exist_ok=True)

    # 共享资源目录（只读）
    shared_resources = Path("/data/shared/resources")

    # 沙箱配置文件目录
    sandbox_config_dir = Path("/etc/claude-sandbox")

    # 根据操作系统选择配置
    if os.uname().sysname == "Darwin":  # macOS
        sandbox_config = {
            "enabled": True,
            "profile": "tenant-strict",
            "profilePath": str(sandbox_config_dir / "tenant-strict.sb")
        }
    else:  # Linux
        sandbox_config = {
            "enabled": True,
            "bubblewrap": {
                "unshare_all": True,
                "unshare_net": True,  # 生产环境禁止网络
                "new_session": True,
                "die_with_parent": True
            }
        }

    return ClaudeAgentOptions(
        cwd=str(tenant_workspace),
        add_dirs=[str(shared_resources)],
        permission_mode="acceptEdits",

        allowed_tools=[
            f"Read({tenant_workspace}/**)",
            f"Read({shared_resources}/**)",
            f"Edit({tenant_workspace}/src/**)",
            f"Edit({tenant_workspace}/tests/**)",
            "Bash(npm run *)",
            "Bash(git status)"
        ],

        disallowed_tools=[
            "Read(**/.env*)",
            "Read(~/.ssh/**)",
            "Read(/etc/**)",
            "Bash(rm -rf *)",
            "Bash(sudo *)",
            "Bash(docker *)",
            "Bash(kubectl *)"
        ],

        sandbox=sandbox_config
    )

# 使用
config = get_production_sandbox_config("customer-123")
```

---

### 6.5 环境变量配置

```bash
export CLAUDE_AGENT_CWD="/path/to/project"
export CLAUDE_AGENT_PERMISSION_MODE="acceptEdits"
export SANDBOX_ALLOWED_DOMAINS="github.com,*.npmjs.org"
export SANDBOX_ALLOW_WRITE="/tmp,/workspace"
export SANDBOX_DENY_READ="/etc/shadow,/root"

# Linux bubblewrap 专用
export BUBBLEWRAP_ARGS="--unshare-all --new-session --die-with-parent"

# 自定义 Sandbox Profile 路径
export CLAUDE_SANDBOX_PROFILE="custom"
export CLAUDE_SANDBOX_PROFILE_PATH="/etc/claude-sandbox/custom.sb"
```

---

## 7. 高级场景配置

### 7.1 场景一：前端项目开发

```json
{
  "skipPermissions": true,
  "permissions": {
    "allow": [
      "Read(**)",
      "Edit(src/**)",
      "Edit(tests/**)",
      "Bash(npm run *)",
      "Bash(git *)"
    ],
    "deny": [
      "Read(.env*)",
      "Edit(package-lock.json)",
      "Bash(rm -rf *)",
      "Bash(npm publish)"
    ]
  },
  "sandbox": { "enabled": true }
}
```

### 7.2 场景二：代码审查（只读）

```json
{
  "permissions": {
    "allow": [
      "Read(**)",
      "Bash(git diff)",
      "Bash(git log)"
    ],
    "deny": [
      "Edit(**)",
      "Write(**)",
      "Bash(git commit)",
      "Bash(git push)"
    ]
  }
}
```

### 7.3 场景三：严格隔离沙箱

```bash
# 创建专门的沙箱目录
mkdir -p ~/sandbox/.claude

# 创建严格配置
cat > ~/sandbox/.claude/settings.json << 'EOF'
{
  "skipPermissions": true,
  "permissions": {
    "default": "deny",
    "allow": ["Read(**)", "Edit(**)", "Bash(*)"],
    "deny": [
      "Read(~/**)",
      "Read(~/.ssh/**)",
      "Bash(rm -rf /*)",
      "Bash(sudo *)"
    ]
  },
  "sandbox": { "enabled": true }
}
EOF

# 启动（使用内置严格 Profile）
cd ~/sandbox
SEATBELT_PROFILE=restrictive-closed claude --dangerously-skip-permissions
```

> **提示**：如果需要自定义 Seatbelt 配置，可以将 `.sb` 文件放在 `~/.config/claude-code/sandbox/` 目录，但建议优先使用内置的 `restrictive-closed` Profile。

---

## 8. 安全最佳实践

### 8.1 核心原则

```
1️⃣ 默认拒绝（Default Deny）
   从最严格的权限开始，按需逐步放开

2️⃣ 最小权限（Least Privilege）
   只给予完成任务所需的最小权限

3️⃣ 分层防护
   权限控制（应用层）+ Sandbox（OS 层）同时使用

4️⃣ 定期审计
   定期检查和清理权限配置
```

### 8.2 敏感文件清单

```json
{
  "deny": [
    "Read(.env*)",
    "Read(**/.env*)",
    "Read(~/.ssh/**)",
    "Read(~/.aws/**)",
    "Read(~/.gnupg/**)",
    "Read(/etc/shadow)",
    "Read(/etc/passwd)",
    "Read(**/credentials.json)",
    "Read(**/secrets/**)"
  ]
}
```

### 8.3 危险命令清单

```json
{
  "deny": [
    "Bash(rm -rf *)",
    "Bash(sudo *)",
    "Bash(chmod 777 *)",
    "Bash(chown *)",
    "Bash(dd *)",
    "Bash(mkfs *)",
    "Bash(mount *)",
    "Bash(docker exec *)"
  ]
}
```

### 8.4 安全检查清单

```
□ 已启用 Sandbox 模式
□ 已设置 SEATBELT_PROFILE（推荐 restrictive-closed）
□ 已配置 allowedTools 白名单
□ 已在 deny 中添加敏感文件和危险命令
□ 未使用 dangerouslyDisableSandbox: true
□ 工作目录已限制（非根目录启动）
□ 定期审计权限配置
```

---

## 9. 常见问题解答

### Q1：bypassPermissions + Sandbox 能限制文件访问吗？

**A**：**能！** 两层是独立的：

- `bypassPermissions` 只跳过**应用层**的权限弹窗
- `Sandbox` 在 **OS 层**仍然限制文件/网络访问

实测结果：写入 `~/outside.txt` 会被 Sandbox 阻止，即使 bypassPermissions 开启。

### Q2：为什么设置了 deny 还是能读取外部目录？

**A**：可能是 Seatbelt 配置问题：

1. **默认配置**：默认 Sandbox 主要限制**写入**，不限制读取
2. **解决方案**：使用 `SEATBELT_PROFILE=restrictive-closed` 或自定义 `.sb` 配置

```bash
# 使用严格配置
SEATBELT_PROFILE=restrictive-closed claude --dangerously-skip-permissions
```

### Q3：本地 Sandbox 和 Docker Sandbox 怎么选？

**A**：

| 场景 | 推荐 |
|-----|------|
| 日常开发（需要会话持久化） | 本地 Sandbox |
| 处理不受信任的代码 | Docker Sandbox |
| 需要最强隔离 | Docker Sandbox |

### Q4：会话数据存在哪里？

**A**：

| 模式 | 位置 |
|-----|------|
| 本地 Sandbox | `~/.claude/`（完全持久） |
| Docker Sandbox | 容器内（容器删除后丢失） |

### Q5：如何验证 Sandbox 是否生效？

**A**：在 Claude 中尝试：

```bash
# 应该被阻止（写入外部）
echo "test" > ~/outside.txt

# 应该成功（在允许目录内）
echo "test" > ~/sandbox/test.txt

# 应该被阻止（如果配置严格）
ls ~/Documents
```

---

## 总结

### 核心要点

1. **两层独立**：bypassPermissions（应用层）+ Sandbox（OS 层）
2. **SEATBELT_PROFILE**：控制 macOS 沙箱的严格程度
3. **本地 Sandbox**：会话保存在 `~/.claude/`，完全持久
4. **Docker Sandbox**：更强隔离，但会话不持久

### 推荐配置模板

```bash
# 日常开发最佳实践
cd ~/my-project
SEATBELT_PROFILE=restrictive-closed claude --dangerously-skip-permissions
```

### 一句话总结

> **先设边界，再放权限。**
>
> 用 Sandbox 定义安全范围，在范围内自动授权，范围外严格保护。

---

## 参考资源

- [Claude Code 官方文档](https://docs.anthropic.com/claude-code)
- [Claude Agent SDK](https://github.com/anthropics/claude-agent-sdk)
- [Docker AI Sandboxes](https://docs.docker.com/ai/sandboxes/claude-code/)
- [Claude Code GitHub](https://github.com/anthropics/claude-code)
- [macOS Seatbelt 文档](https://developer.apple.com/documentation/security)

---

*文档版本：2.3.0*
*最后更新：2026-02-22*

---

## 更新日志

### v2.3.0 (2026-02-22)
- 新增 Linux 自定义沙箱配置完整章节 (3.6.11)
- 新增 bubblewrap 配置文件示例 (bubblewrap.conf)
- 新增自定义 seccomp BPF 过滤器代码示例
- 新增 Landlock 配置文件格式说明 (landlock.conf)
- 新增 Linux 沙箱启动脚本示例 (start-claude.sh)
- 修正 Linux 章节编号 (3.6.1 - 3.6.13)

### v2.2.0 (2026-02-22)
- 新增 seccomp-bpf 底层实现详解（BPF 过滤器原理）
- 新增网络隔离完整架构图（代理 + Unix Socket 机制）
- 新增 macOS VM 模式（Virtualization.framework + Linux VM）
- 新增违规检测与通知机制完整流程
- 新增逃生舱口 (Escape Hatch) 机制详解
- 新增官方 sandbox-runtime 组件安装配置
- 修正架构图中添加 VM 模式说明

### v2.1.0 (2026-02-22)
- 新增 Linux Sandbox (bubblewrap) 深度解析
- 新增 Claude Agent SDK 自定义 Sandbox 配置路径
- 新增 Landlock 文件系统控制说明
- 新增生产环境最佳实践代码示例

### v2.0.1 (2026-02-22)
- 修正拼写错误：绑过 → 绕过
- 移除 Qwen Code 相关内容
- 场景三示例更新为使用内置 restrictive-closed Profile
- 统一自定义 .sb 文件路径说明

### v2.0.0 (2026-02-22)
- 重新组织文档结构
- 添加 SEATBELT_PROFILE 详细解析
- 添加本地 vs Docker Sandbox 对比

---

## 相关笔记

- Claude Code 完全指南 — Claude Code 系列文章索引
- [Claude Code 配置完全指南](/blog/claude-code-config-guide) — settings.json 详细配置
- [Claude Agent SDK 完全指南](/blog/claude-agent-sdk-guide) — Agent SDK 中的 Sandbox 配置
- [Claude Code MCP 使用大全](/blog/claude-code-mcp-guide) — MCP 工具权限控制

---

#ClaudeCode #Sandbox #安全 #配置 #macOS #Linux
