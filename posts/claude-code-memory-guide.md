---
title: "Claude Code Memory 完全指南：让 AI 记住你的经验"
date: "2026-05-29"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "理解 Claude Code Memory 的分层、写入边界和可复用经验沉淀方式。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 6
seriesSection: "记忆与会话"
---
![封面](https://aisdapp.aihe.space/typora/8ee749cc-40aa-49d8-9f99-5344423de95e.png)

> 解决 AI 助手"每个会话从零开始"的问题，让 Claude 真正成为理解你项目的智能伙伴。

---

## 目录

1. [Memory 系统概述](#1-memory-系统概述)
2. [记忆层级架构](#2-记忆层级架构)
3. [Auto Memory 详解](#3-auto-memory-详解)
4. [CLAUDE.md 最佳实践](#4-claudemd-最佳实践)
5. [工作流沉淀方法](#5-工作流沉淀方法)
6. [MCP Memory Server 增强](#6-mcp-memory-server-增强)
7. [常见问题与解决方案](#7-常见问题与解决方案)

---

## 1. Memory 系统概述

### 1.1 为什么需要 Memory？

传统 AI 助手的痛点：
- 每次会话都从零开始，不记得之前的对话
- 重复解释项目背景、技术栈、编码规范
- 相同的错误反复出现
- 工作流经验无法积累

**Claude Code Memory 解决这些问题**，让 AI 能够：
- 跨会话记住用户偏好
- 积累项目特定的知识
- 沉淀工作流最佳实践
- 避免重复犯错

### 1.2 两套记忆系统

| 系统 | 编写者 | 内容类型 | 共享性 |
|------|--------|----------|--------|
| **CLAUDE.md** | 用户 | 指令、规则、偏好 | 可团队共享 |
| **Auto Memory** | Claude | 学习笔记、发现、洞察 | 仅个人使用 |

```
┌─────────────────────────────────────────────────────────────┐
│                    记忆系统协作关系                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  CLAUDE.md ──────────────────────────────────────────────►  │
│     │                                                       │
│     │  "告诉 Claude 如何工作"                                │
│     │                                                       │
│     ▼                                                       │
│  Claude Code ◄──────────────────────────────────────────   │
│     │                                                       │
│     │  "Claude 记录自己的经验"                               │
│     │                                                       │
│     ▼                                                       │
│  Auto Memory ────────────────────────────────────────────►  │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 2. 记忆层级架构

### 2.1 六层记忆结构

```
优先级（从高到低）：
┌─────────────────────────────────────────────────────────────┐
│ 1. CLAUDE.local.md    → 个人项目偏好（不提交 Git）            │
│                                                             │
│ 2. ./CLAUDE.md        → 项目级团队共享指令                    │
│                                                             │
│ 3. ./.claude/CLAUDE.md → 项目级（替代位置）                   │
│                                                             │
│ 4. ./.claude/rules/*.md → 模块化规则文件                      │
│                                                             │
│ 5. ~/.claude/CLAUDE.md → 用户级全局偏好（所有项目）            │
│                                                             │
│ 6. 系统级策略          → 组织级 IT 管理（仅 macOS/Linux）     │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 存储位置速查

| 文件 | 位置 | 用途 |
|------|------|------|
| **项目 CLAUDE.md** | `./CLAUDE.md` | 团队共享的项目指令 |
| **项目规则目录** | `./.claude/rules/*.md` | 模块化规则文件 |
| **本地项目偏好** | `./CLAUDE.local.md` | 个人项目特定偏好 |
| **全局用户偏好** | `~/.claude/CLAUDE.md` | 所有项目通用的个人偏好 |
| **Auto Memory** | `~/.claude/projects/<project>/memory/` | Claude 自动记录 |

### 2.3 加载规则

- **更具体的指令优先**：项目级覆盖用户级
- **向上递归加载**：从工作目录向上到根目录
- **子目录按需加载**：进入子目录时加载

---

## 3. Auto Memory 详解

### 3.1 什么是 Auto Memory？

Auto Memory 是 Claude Code 在工作过程中**自动记录**学习内容的持久化目录。与 CLAUDE.md 不同，这是 **Claude 为自己编写的笔记**。

### 3.2 存储结构

```
~/.claude/projects/<project>/memory/
├── MEMORY.md              # 索引文件，每次会话加载前 200 行
├── debugging.md           # 调试相关笔记
├── api-conventions.md     # API 设计决策
├── architecture.md        # 架构笔记
└── user-preferences.md    # 用户偏好记录
```

### 3.3 Claude 记住的内容

| 类型 | 示例 |
|------|------|
| **项目模式** | 构建命令、测试约定、代码风格 |
| **调试洞察** | 棘手问题的解决方案、常见错误原因 |
| **架构笔记** | 关键文件、模块关系、重要抽象 |
| **用户偏好** | 沟通风格、工作流习惯、工具选择 |

### 3.4 工作原理

```
会话开始
    │
    ▼
加载 MEMORY.md 前 200 行
    │
    ▼
Claude 工作过程中实时读写
    │
    ├── 发现新模式 → 写入 memory
    ├── 解决问题 → 记录解决方案
    ├── 学习用户偏好 → 保存偏好
    │
    ▼
会话结束，记忆持久化
```

### 3.5 启用/禁用 Auto Memory

```bash
# 强制启用（默认行为）
export CLAUDE_CODE_DISABLE_AUTO_MEMORY=0

# 强制禁用
export CLAUDE_CODE_DISABLE_AUTO_MEMORY=1
```

> **注意**：变量名使用双重否定逻辑：`DISABLE=0` 表示"不禁用"（启用）

### 3.6 查看/编辑 Auto Memory

```bash
# 在会话中使用命令
/memory

# 或直接编辑文件
vim ~/.claude/projects/<project>/memory/MEMORY.md
```

---

## 4. CLAUDE.md 最佳实践

### 4.1 推荐的文件结构

![markdown-preview](https://aisdapp.aihe.space/typora/79edaa2a-e2d8-48ad-a322-6084278b3c44.png)

### 4.2 模块化规则目录

大型项目推荐使用规则目录组织：

```
your-project/
├── CLAUDE.md                    # 主入口，保持精简
└── .claude/
    └── rules/
        ├── frontend/
        │   ├── react.md         # React 组件规范
        │   └── styles.md        # CSS/Tailwind 规范
        ├── backend/
        │   ├── api.md           # API 设计规范
        │   └── database.md      # 数据库规范
        ├── testing.md           # 测试约定
        └── security.md          # 安全要求
```

### 4.3 路径特定规则

使用 YAML frontmatter 限定规则作用范围：

```markdown
---
paths:
  - "src/api/**/*.ts"
  - "src/controllers/**/*.ts"
---

# API Development Rules

- 所有端点必须包含输入验证
- 使用标准错误响应格式
- 包含 OpenAPI 文档
```

### 4.4 使用 @import 分离详细内容

```markdown
# CLAUDE.md（保持精简）

## Code Style
See @docs/csharp-standards.md for C# conventions.
See @docs/web-standards.md for JS/TS/CSS conventions.

## API Patterns
Read @docs/api-patterns.md for REST API conventions.
```

**特性**：
- 支持相对路径和绝对路径
- 最大导入深度：5 层
- 代码块内的导入不会被解析

---

## 5. 工作流沉淀方法

### 5.1 渐进式积累策略

```
┌─────────────────────────────────────────────────────────────┐
│                    工作流积累循环                            │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. 从最小可用开始                                           │
│        ↓                                                    │
│  2. 遇到问题时添加规则                                       │
│        ↓                                                    │
│  3. 从 PR Review 中提取规则                                  │
│        ↓                                                    │
│  4. 定期 Review 和精简                                       │
│        ↓                                                    │
│  5. 回到步骤 2，持续迭代                                     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### 5.2 实时添加规则

在会话中直接告诉 Claude：

```
"Add to CLAUDE.md: always use logger instead of console.log"

"记住：我们用 pnpm，不是 npm"

"Save to memory: API 测试需要本地 Redis"
```

### 5.3 从错误中学习

当 Claude 做出你不想要的假设时：

```
# 差：只是纠正这次
"No, use pnpm install"

# 好：让它记住
"Add to CLAUDE.md: always use pnpm, never npm"
```

### 5.4 PR Review 反馈循环

```markdown
## 从 Code Review 提取规则

当 PR 揭示未记录的约定时：
1. Reviewer 发现模式违规 → 添加到 CLAUDE.md
2. 发现代码风格不一致 → 更新 Code Style 部分
3. 发现架构偏差 → 更新 Architecture 部分
4. 标签 @claude："@claude add to CLAUDE.md: [rule]"
```

### 5.5 工作流沉淀示例

#### 示例 1：API 开发工作流

```markdown
## Workflows

### Creating/Modifying API Endpoints

When creating new API endpoints:

1. **Plan**: Document new endpoint changes (methods, paths, request payloads)
2. **Confirm**: Get user approval on proposed changes
3. **Implement**: Write the endpoint code
4. **Document**: Add/update endpoint in .http file
5. **Test**: Run tests using the .http file

Example test command:
```bash
docker run --rm -i -t -v $PWD:/workdir jetbrains/intellij-http-client api/users.http
```
```

#### 示例 2：Bug 修复工作流

```markdown
### Bug Fix Workflow

1. Use Plan Mode (Shift+Tab twice) to analyze the issue
2. Identify root cause before making changes
3. Create minimal fix with test case
4. Verify fix doesn't break existing tests
5. Update relevant documentation if needed
```

#### 示例 3：部署工作流

```markdown
### Deployment Workflow

1. Run full test suite: `pnpm test:all`
2. Build production: `pnpm build`
3. Update changelog
4. Create release PR
5. After merge, deploy to staging
6. Verify staging, then deploy to production
```

---

## 6. MCP Memory Server 增强

### 6.1 为什么需要 MCP Memory？

内置 Memory 的局限：
- Auto Memory 只在当前项目有效
- 跨项目知识无法共享
- 复杂的知识图谱无法表示

**MCP Memory Server** 提供更强大的记忆能力。

### 6.2 官方 Knowledge Graph Memory Server

```json
// settings.json
{
  "mcpServers": {
    "memory": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-memory"],
      "env": {
        "MEMORY_FILE_PATH": "/path/to/custom/memory.jsonl"
      }
    }
  }
}
```

**核心概念**：

| 概念 | 说明 |
|------|------|
| **Entities** | 知识图谱节点，包含名称、类型和观察 |
| **Relations** | 实体间的有向连接 |
| **Observations** | 关于实体的离散信息 |

### 6.3 MCP Memory Keeper（推荐）

功能更丰富的第三方方案：

```bash
# 安装
claude mcp add memory-keeper npx mcp-memory-keeper
```

**特性**：
- 会话管理和检查点系统
- Git 集成和全文搜索
- 知识图谱和语义搜索
- 频道（Channel）功能实现主题组织
- 导出/导入功能

### 6.4 工具配置

```bash
# 最小配置（8 个工具）
TOOL_PROFILE=minimal npx mcp-memory-keeper

# 标准配置（22 个工具）
TOOL_PROFILE=standard npx mcp-memory-keeper

# 完整配置（38 个工具）
TOOL_PROFILE=full npx mcp-memory-keeper
```

### 6.5 使用场景对比

| 场景 | 使用方案 |
|------|---------|
| 单项目经验积累 | 内置 Auto Memory |
| 团队共享规范 | CLAUDE.md（Git 管理） |
| 跨项目知识管理 | MCP Memory Server |
| 复杂知识图谱 | MCP Memory Keeper |

---

## 7. 常见问题与解决方案

### 7.1 记忆过载

**问题**：CLAUDE.md 太长，Claude 忽略部分内容

**解决方案**：

```markdown
# 1. 使用 @import 分离
See @docs/standards.md for detailed conventions.

# 2. 使用规则目录
.claude/rules/frontend.md
.claude/rules/backend.md

# 3. 保持精简
- 推荐不超过 300 行
- 每行都必须有价值
```

### 7.2 规则冲突

**问题**：不同层级的规则冲突

**解决方案**：
- 更具体的规则优先
- 定期 Review 合并冲突规则
- 使用路径限定规则范围

### 7.3 Claude 忽略规则

**问题**：Claude 不遵守 CLAUDE.md 中的规则

**解决方案**：

```markdown
# 1. 规则要具体
# 差
"Format code properly"

# 好
"Use 2-space indentation, semicolons required, single quotes"

# 2. 检查是否过载
/context  # 查看上下文使用情况

# 3. 使用强调（谨慎使用）
"IMPORTANT: Never modify files in /legacy directory"
```

### 7.4 敏感信息泄露

**问题**：API Key 等敏感信息写入 CLAUDE.md

**解决方案**：

```bash
# 使用 CLAUDE.local.md（自动被 .gitignore 忽略）
echo "CLAUDE.local.md" >> .gitignore

# 在 CLAUDE.local.md 中存放
## Test URLs
- Test API: https://test.example.com
- Admin credentials: admin/admin123
```

### 7.5 Auto Memory 不生效

**问题**：Claude 没有自动记录

**解决方案**：

```bash
# 1. 检查是否启用
echo $CLAUDE_CODE_DISABLE_AUTO_MEMORY  # 应该是 0 或空

# 2. 强制启用
export CLAUDE_CODE_DISABLE_AUTO_MEMORY=0

# 3. 检查目录是否存在
ls ~/.claude/projects/
```

---

## 附录：最佳实践清单

### 文件组织

- [ ] 项目根目录放置 `CLAUDE.md`
- [ ] 复杂项目使用 `.claude/rules/` 模块化
- [ ] 个人偏好使用 `CLAUDE.local.md`
- [ ] 全局偏好使用 `~/.claude/CLAUDE.md`
- [ ] 详细规范使用 `@import` 引用

### 内容编写

- [ ] **具体明确**："2 空格缩进" > "正确格式化"
- [ ] **结构清晰**：使用标题和项目符号
- [ ] **保持精简**：每行都必须有价值
- [ ] **定期清理**：删除过时内容

### 工作流

- [ ] 从 `/init` 开始，然后精简
- [ ] 遇到问题时添加规则
- [ ] PR Review 后更新 CLAUDE.md
- [ ] 定期 Review 和清理
- [ ] 版本控制团队共享规则

### 记忆维护

- [ ] 使用 `/memory` 查看和编辑
- [ ] 直接告诉 Claude 要记住什么
- [ ] 定期检查 Auto Memory 内容
- [ ] 清理不再相关的记忆

---

## 参考资料

- [Claude Code Memory 官方文档](https://code.claude.com/docs/en/memory)
- [How to Write a Good CLAUDE.md - Builder.io](https://www.builder.io/blog/claude-md-guide)
- [MCP Memory Keeper - GitHub](https://github.com/mkreyman/mcp-memory-keeper)
- [@modelcontextprotocol/server-memory - NPM](https://www.npmjs.com/package/@modelcontextprotocol/server-memory)

---

*创建时间: 2026-02-14*
