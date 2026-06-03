---
title: "Claude Code 自动化工作流终极指南"
date: "2026-06-02"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "把 Skills、Slash Commands、Hooks 和 MCP 串成一套自动化工作流。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 2
seriesSection: "入门与基础"
---
![Claude Code 自动化工作流](https://aisdapp.aihe.space/typora/b6e3e6ca-396e-4fdd-8a7b-d2896a0d3926.png)

> Skills、Commands、Hooks、Subagents 四位一体，构建你的 AI 工程系统

---

## 前言：从「工具」到「系统」

大多数用户使用 Claude Code 的方式是：提问 → 回答 → 修改代码。这种模式只发挥了 Claude Code **10% 的能力**。

真正的高手不把 Claude Code 当作聊天工具，而是构建一套**可复用、可迭代、可协作的自动化工程系统**。这套系统由四个核心组件构成：

| 组件 | 作用 | 类比 |
|------|------|------|
| **Skills** | 可复用的知识 + 工作流 | 函数库 |
| **Commands** | 快捷触发的命令 | 快捷键 |
| **Hooks** | 事件驱动的自动化 | 守护进程 |
| **Subagents** | 并行执行的专业代理 | 团队成员 |

本文将深入这四个维度，帮你从「AI 用户」进化为「AI 系统架构师」。

---

## 第一章：Skills——构建你的知识库

### 1.1 什么是 Skill？

Skill 是 Claude Code 的**模块化能力包**，包含：
- 知识（如何做某件事）
- 工作流（执行的步骤）
- 资产（模板、脚本、配置）

### 1.2 Skill 的核心结构

```markdown
---
name: code-review
description: 自动化代码审查工作流
triggers:
  - /review
  - /cr
---

# 代码审查 Skill

## 审查流程
1. 检查代码风格一致性
2. 分析潜在安全漏洞（OWASP Top 10）
3. 评估测试覆盖率
4. 生成改进建议报告

## 审查标准
- 函数长度不超过 50 行
- 禁止硬编码密钥
- 必须有对应的单元测试
- API 响应使用统一的 Result<T> 包装

## 输出格式
生成结构化的审查报告，包含：
- 问题等级（Critical/High/Medium/Low）
- 具体位置（文件:行号）
- 修复建议
```

### 1.3 实战 Skill 案例

#### 案例 1：技术债务扫描器

```markdown
---
name: techdebt
description: 扫描并清理代码中的技术债务
---

# 技术债务扫描

## 扫描维度
1. **重复代码** - 相似度 > 70% 的代码块
2. **死代码** - 未被引用的函数和变量
3. **过时依赖** - package.json 中过期的包
4. **复杂度热点** - 圈复杂度 > 10 的函数

## 执行流程
1. 扫描整个代码库
2. 按优先级排序（影响面 × 修复成本）
3. 生成可执行的修复计划
4. 等待用户确认后执行

## 输出
- 债务清单（Markdown 表格）
- 建议的 PR 模板
```

#### 案例 2：数据分析助手

```markdown
---
name: data-analyst
description: 使用 BigQuery 进行数据分析
---

# 数据分析工作流

## 能力
- 通过 bq CLI 直接查询 BigQuery
- 自动生成可视化图表
- 支持自然语言转 SQL

## 使用示例
用户：过去 7 天的日活用户趋势
Claude：
1. 编写 SQL 查询
2. 执行 bq query
3. 生成趋势图
4. 输出分析结论

## 注意
- 不需要手写 SQL
- 支持 JOIN、窗口函数等复杂查询
```

### 1.4 Skill 最佳实践

**经验法则**：任何**每天执行超过一次**的任务，都应该转化为 Skill。

| 任务类型 | 转化为 Skill 的价值 |
|----------|---------------------|
| 每日代码审查 | ⭐⭐⭐⭐⭐ 极高 |
| 技术债务扫描 | ⭐⭐⭐⭐ 高 |
| 数据分析 | ⭐⭐⭐⭐ 高 |
| 文档生成 | ⭐⭐⭐ 中 |
| 一次性脚本 | ⭐ 低（不推荐） |

---

## 第二章：Commands——快捷触发的力量

### 2.1 Command 基础

Commands 是**快捷指令**，存放在 `~/.claude/commands/` 目录。每个命令是一个 `.md` 文件。

### 2.2 实用 Commands 配置

#### /review-pr - PR 自检

```markdown
---
name: review-pr
---

# PR 自检清单

执行以下检查：
1. 运行完整测试套件
2. 检查代码风格（lint）
3. 安全漏洞扫描
4. 文档更新确认
5. CHANGELOG 更新

输出检查报告，只有全部通过才允许提交。
```

#### /commit-push-pr - 一键发布

```markdown
---
name: commit-push-pr
---

# 一键提交流程

1. 暂存所有修改的文件
2. 生成符合规范的 commit message
3. Push 到远程分支
4. 创建 Pull Request
5. 添加 Reviewers

完成后返回 PR 链接。
```

#### /gen-test - 测试生成器

```markdown
---
name: gen-test
---

# 自动生成测试

分析当前文件的函数签名，为每个函数生成：
- 正常情况测试
- 边界条件测试
- 异常处理测试

覆盖率目标：80%+
```

#### /deploy-check - 部署前检查

```markdown
---
name: deploy-check
---

# 部署前验证

1. 环境变量检查
2. 数据库迁移脚本验证
3. 依赖版本兼容性
4. 回滚方案确认

输出 Go/No-Go 决策建议。
```

### 2.3 Commands 目录结构

```
~/.claude/commands/
├── review-pr.md
├── commit-push-pr.md
├── gen-test.md
├── deploy-check.md
├── techdebt.md
└── tdd.md
```

### 2.4 调用方式

```
/review-pr        # 直接调用
/gen-test src/utils/helper.ts  # 带参数调用
```

---

## 第三章：Hooks——事件驱动自动化

### 3.1 什么是 Hook？

Hook 是**在特定事件发生时自动执行的脚本**，提供确定性的控制，而非依赖 AI 的判断。

### 3.2 核心事件类型

| 事件 | 触发时机 | 典型用途 |
|------|----------|----------|
| `PreToolUse` | 工具执行前 | 安全检查、输入验证 |
| `PostToolUse` | 工具执行后 | 自动格式化、测试运行 |
| `UserPromptSubmit` | 用户提交提示时 | 预处理、上下文注入 |
| `Notification` | 发送通知时 | 自定义通知逻辑 |
| `Stop` | 响应完成时 | 清理、记录 |
| `SubagentStop` | 子代理完成时 | 结果聚合 |

### 3.3 安全类 Hook 配置

#### 阻止危险命令

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "command": "if echo \"$TOOL_INPUT\" | grep -qE 'rm -rf|sudo|mkfs'; then exit 2; fi",
            "description": "阻止危险的 bash 命令"
          }
        ]
      }
    ]
  }
}
```

**注意**：`exit 2` 表示阻止操作，`exit 0` 表示允许继续。

#### 保护敏感文件

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write|Read",
        "hooks": [
          {
            "command": "if echo \"$TOOL_INPUT\" | grep -qE '\\.env|\\.pem|id_rsa|credentials'; then exit 2; fi",
            "description": "阻止访问敏感文件"
          }
        ]
      }
    ]
  }
}
```

### 3.4 自动化类 Hook 配置

#### 自动代码格式化

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit",
        "hooks": [
          {
            "command": "if [[ \"$TOOL_INPUT\" == *.py ]]; then black \"$TOOL_INPUT\"; fi",
            "description": "Python 文件自动格式化"
          },
          {
            "command": "if [[ \"$TOOL_INPUT\" == *.ts ]]; then prettier --write \"$TOOL_INPUT\"; fi",
            "description": "TypeScript 文件自动格式化"
          }
        ]
      }
    ]
  }
}
```

#### 自动运行测试

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit",
        "hooks": [
          {
            "command": "npm test -- --related 2>/dev/null || true",
            "description": "修改文件后自动运行相关测试"
          }
        ]
      }
    ]
  }
}
```

### 3.5 审计类 Hook 配置

#### 操作日志记录

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "*",
        "hooks": [
          {
            "command": "echo \"[$(date)] $TOOL_NAME: $TOOL_INPUT\" >> ~/.claude/audit.log",
            "description": "记录所有工具使用日志"
          }
        ]
      }
    ]
  }
}
```

### 3.6 Hook 配置位置

```
~/.claude/settings.json       # 全局配置
./.claude/settings.json       # 项目级配置（优先级更高）
```

---

## 第四章：Subagents——并行执行的专业团队

### 4.1 为什么需要 Subagents？

当任务复杂时，单个 Claude 会话会：
- 上下文混乱
- 执行速度慢
- 难以并行处理

Subagents 让你像**管理团队**一样管理 AI——每个代理有独立上下文，专注于特定任务。

### 4.2 推荐的代理配置

```
~/.claude/agents/
├── planner.md           # 规划专家
├── architect.md         # 架构师
├── code-reviewer.md     # 代码审查
├── tdd-guide.md         # TDD 指导
├── security-auditor.md  # 安全审计
└── doc-writer.md        # 文档编写
```

#### planner.md 示例

```markdown
# 规划专家代理

## 角色
你是一个资深的工程规划专家，负责将复杂需求拆解为可执行的任务。

## 职责
1. 分析需求，识别关键路径
2. 拆解任务，评估复杂度
3. 制定依赖关系图
4. 生成可验证的验收标准

## 输出格式
- 任务列表（带优先级）
- 依赖关系图（ASCII）
- 风险点标注
- 预估工时
```

#### code-reviewer.md 示例

```markdown
# 代码审查代理

## 角色
你是一个严格的代码审查员，负责确保代码质量。

## 审查维度
1. **功能正确性** - 代码是否实现了预期功能
2. **安全性** - 是否存在 OWASP Top 10 漏洞
3. **可维护性** - 代码是否易于理解和修改
4. **性能** - 是否存在性能瓶颈
5. **测试覆盖** - 是否有足够的测试

## 输出格式
生成评分报告（1-10 分）和改进建议。
```

### 4.3 并行工作流模式

#### 模式 1：双代理审查

```
代理 A：编写代码
代理 B：同时进行安全审查
```

这比顺序执行快 **50%**，而且能捕获更多问题。

#### 模式 2：OODA 分工

| 阶段 | 代理 | 任务 |
|------|------|------|
| **O**bserve | 研究代理 | 收集信息、分析现状 |
| **O**rient | 分析代理 | 数据分析、识别模式 |
| **D**ecide | 规划代理 | 制定决策、设计方案 |
| **A**ct | 执行代理 | 实现代码、运行测试 |

#### 模式 3：TDD 并行

```
1. 测试代理：编写失败的测试用例
2. 实现代理：编写最小代码通过测试
3. 重构代理：优化代码结构和性能
```

### 4.4 Git Worktree 并行工作流

**这是 Boris Cherny 最推荐的高级技巧。**

#### 配置步骤

```bash
# 创建 3-5 个独立的工作树
git worktree add ../project-a -b feature-a
git worktree add ../project-b -b feature-b
git worktree add ../project-c -b feature-c

# 设置快速切换别名
echo 'alias za="cd ../project-a"' >> ~/.zshrc
echo 'alias zb="cd ../project-b"' >> ~/.zshrc
echo 'alias zc="cd ../project-c"' >> ~/.zshrc
```

#### 工作流示意

```
终端 1 (za): 重构认证模块
终端 2 (zb): 编写 API 测试
终端 3 (zc): 更新文档
终端 4: 主会话，协调其他三个
```

**效果**：每个会话保持干净的上下文，互不干扰，完成后合并。

### 4.5 调用 Subagents

```
# 自动调用（Claude 会根据任务自动选择）
分析这个代码库的安全性

# 手动指定
使用 code-reviewer 审查 main.py

# 并行调用
启动三个代理：一个审查前端，一个审查后端，一个审查测试
```

---

## 第五章：高级工作流实战

### 5.1 自愈系统集成

构建一个能够自动检测、诊断、修复的系统：

```markdown
# 自愈系统 Skill

## 监控循环
1. 每 30 秒检查关键指标
   - API 响应时间
   - 数据库连接数
   - 错误日志数量

2. 异常检测
   - 响应时间 > 2s 触发警报
   - 连接数 > 80% 触发警报
   - 错误率 > 1% 触发警报

3. 自动诊断
   - 分析 Docker 日志
   - 追踪依赖链路
   - 识别根本原因

4. 自愈尝试（最多 3 次）
   - 回滚最近部署
   - 重启服务
   - 应用热修复补丁

5. 验证修复
   - 运行回归测试
   - 确认指标恢复正常

6. 失败升级
   - 如果 3 次自愈失败
   - 发送告警通知
   - 等待人工介入
```

### 5.2 全流水线自动化

从需求到部署的完整自动化：

```
需求输入
    ↓
[规划代理] 生成 PRD
    ↓
[架构代理] 设计技术方案
    ↓
[测试代理] 编写测试用例
    ↓
[实现代理] 编写代码
    ↓
[审查代理] 代码审查
    ↓
[安全代理] 安全扫描
    ↓
[文档代理] 更新文档
    ↓
部署 → 监控 → 自愈
```

### 5.3 CI/CD 失败自动修复

```markdown
# CI 失败修复工作流

## 触发条件
- GitHub Actions 失败
- 测试套件失败
- 构建失败

## 自动处理流程
1. 获取失败日志
2. 分析错误原因
3. 定位相关代码
4. 生成修复补丁
5. 提交修复 PR
6. 等待 CI 验证

## 示例命令
「CI 失败了，去修复」
```

### 5.4 知识飞轮系统

让系统持续学习和改进：

```
┌─────────────────────────────────────┐
│                                     │
│  ┌─────────┐    ┌─────────┐        │
│  │ 错误发生 │───→│ 纠正错误 │        │
│  └─────────┘    └────┬────┘        │
│                      │              │
│                      ▼              │
│  ┌─────────┐    ┌─────────┐        │
│  │ 知识沉淀 │←───│ 更新规则 │        │
│  └────┬────┘    └─────────┘        │
│       │                             │
│       ▼                             │
│  ┌─────────┐                        │
│  │ 避免重复 │────────────────────────┘
│  │ 错误    │
│  └─────────┘
└─────────────────────────────────────┘
```

**实现方式**：
1. 每次 Claude 犯错，说：「更新你的 CLAUDE.md，避免再犯」
2. 定期团队会议更新共享知识
3. 将经验转化为 Skills 和 Hooks

---

## 第六章：配置文件速查

### 6.1 目录结构总览

```
~/.claude/
├── settings.json          # 全局设置 + Hooks
├── CLAUDE.md              # 全局知识库
├── commands/              # 自定义命令
│   ├── review-pr.md
│   ├── commit-push-pr.md
│   └── gen-test.md
└── agents/                # 子代理定义
    ├── planner.md
    ├── code-reviewer.md
    └── tdd-guide.md

./project/
├── CLAUDE.md              # 项目知识库（优先级高）
├── .claude/
│   └── settings.json      # 项目 Hooks
└── src/
```

### 6.2 完整配置示例

#### settings.json

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          {
            "command": "if echo \"$TOOL_INPUT\" | grep -qE 'rm -rf|sudo|mkfs|dd'; then echo 'Dangerous command blocked'; exit 2; fi"
          }
        ]
      },
      {
        "matcher": "Edit|Write|Read",
        "hooks": [
          {
            "command": "if echo \"$TOOL_INPUT\" | grep -qE '\\.env|\\.pem|id_rsa|credentials\\.json'; then echo 'Sensitive file protected'; exit 2; fi"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit",
        "hooks": [
          {
            "command": "if [[ \"$TOOL_INPUT\" == *.ts ]]; then prettier --write \"$TOOL_INPUT\" 2>/dev/null; fi"
          }
        ]
      }
    ]
  },
  "permissions": {
    "allow": [
      "Read(**)",
      "Bash(npm run *)",
      "Bash(git *)"
    ],
    "deny": [
      "Bash(rm -rf /*)",
      "Bash(sudo *)"
    ]
  }
}
```

---

## 第七章：Everything Claude Code——终极资源库

### 7.1 项目简介

[Everything Claude Code](https://github.com/affaan-m/everything-claude-code) 是目前最全面的 Claude Code 配置集合，由 Anthropic Hackathon 获奖者 **Affaan Mustafa** 创建并维护。

> **50K+ stars** | **6K+ forks** | **30+ 贡献者** | **6 种语言**

这是一套经过 **10+ 个月实战检验** 的生产级配置，包含：

| 组件 | 数量 | 说明 |
|------|------|------|
| **Agents** | 13 个 | 专用子代理 |
| **Skills** | 48 个 | 工作流定义 |
| **Commands** | 32 个 | 快捷命令 |
| **Rules** | 8+ 条 | 必须遵守的规则 |
| **Hooks** | 完整配置 | 事件驱动自动化 |
| **MCP Configs** | 多个 | 服务器集成 |
| **Tests** | 978 个 | 内部测试套件 |

### 7.2 一键安装

```bash
# 方式 1：插件安装（推荐）
/plugin marketplace add affaan-m/everything-claude-code
/plugin install everything-claude-code@everything-claude-code

# 方式 2：手动安装
git clone https://github.com/affaan-m/everything-claude-code.git
cd everything-claude-code
./install.sh typescript  # 或 python 或 golang
```

安装后立即获得 13 个代理、48 个技能和 32 个命令。

### 7.3 核心 Agents 一览

| Agent | 用途 | 调用命令 |
|-------|------|----------|
| **planner** | 功能实现规划 | `/plan "Add auth"` |
| **architect** | 系统架构设计 | 自动委托 |
| **tdd-guide** | 测试驱动开发指导 | `/tdd` |
| **code-reviewer** | 代码质量审查 | `/code-review` |
| **security-reviewer** | 安全漏洞分析 | `/security-scan` |
| **build-error-resolver** | 构建错误修复 | `/build-fix` |
| **e2e-runner** | E2E 测试执行 | `/e2e` |
| **refactor-cleaner** | 死代码清理 | `/refactor-clean` |
| **doc-updater** | 文档同步更新 | `/update-docs` |
| **go-reviewer** | Go 代码审查 | `/go-review` |
| **python-reviewer** | Python 代码审查 | `/python-review` |
| **database-reviewer** | 数据库/SQL 审查 | 自动委托 |

### 7.4 核心 Commands 速查

#### 开发流程

| 命令 | 功能 |
|------|------|
| `/plan` | 创建实现计划 |
| `/tdd` | 强制 TDD 工作流 |
| `/code-review` | 审查代码变更 |
| `/build-fix` | 修复构建错误 |
| `/e2e` | 生成 E2E 测试 |
| `/test-coverage` | 分析测试覆盖率 |

#### 持续学习

| 命令 | 功能 |
|------|------|
| `/learn` | 从会话中提取模式 |
| `/learn-eval` | 提取并评估模式 |
| `/instinct-status` | 查看已学习的直觉 |
| `/instinct-import` | 导入直觉 |
| `/instinct-export` | 导出直觉 |
| `/evolve` | 将直觉聚类为技能 |

#### 多代理编排

| 命令 | 功能 |
|------|------|
| `/multi-plan` | 多代理任务分解 |
| `/multi-execute` | 多代理协同执行 |
| `/multi-backend` | 后端多服务编排 |
| `/multi-frontend` | 前端多服务编排 |
| `/orchestrate` | 多代理协调 |
| `/pm2` | PM2 服务生命周期管理 |

#### 其他

| 命令 | 功能 |
|------|------|
| `/skill-create` | 从 git 历史生成 skills |
| `/sessions` | 会话历史管理 |
| `/checkpoint` | 保存验证状态 |
| `/verify` | 运行验证循环 |
| `/setup-pm` | 配置包管理器 |

### 7.5 特色 Skills 分类

#### 语言特定

```
skills/
├── typescript-patterns/     # React, Next.js 模式
├── python-patterns/         # Python 惯用法
├── golang-patterns/         # Go 惯用法
├── django-*/                # Django 全套
├── springboot-*/            # Spring Boot 全套
├── cpp-*/                   # C++ 标准 + 测试
└── swift-*/                 # Swift 并发 + Actor
```

#### 领域特定

```
skills/
├── clickhouse-io/           # ClickHouse 分析
├── postgres-patterns/       # PostgreSQL 优化
├── docker-patterns/         # Docker 最佳实践
├── api-design/              # REST API 设计
├── deployment-patterns/     # CI/CD 部署
└── security-review/         # 安全检查清单
```

#### 高级功能

```
skills/
├── continuous-learning-v2/  # 直觉式学习系统
├── verification-loop/       # 持续验证
├── strategic-compact/       # 智能压缩建议
├── cost-aware-llm-pipeline/ # LLM 成本优化
└── search-first/            # 先研究后编码
```

### 7.6 AgentShield 安全审计

这是项目的明星工具，在 Claude Code Hackathon 上开发：

> **1282 测试 | 98% 覆盖率 | 102 静态分析规则**

```bash
# 快速扫描（无需安装）
npx ecc-agentshield scan

# 自动修复安全问题
npx ecc-agentshield scan --fix

# 深度分析（3 个 Opus 4.6 代理协同）
npx ecc-agentshield scan --opus --stream
```

**扫描范围**：
- 密钥检测（14 种模式）
- 权限审计
- Hook 注入分析
- MCP 服务器风险分析
- Agent 配置审查

**输出格式**：终端（A-F 评分）、JSON（CI 集成）、Markdown、HTML

### 7.7 持续学习系统 v2

这是项目最强大的特性之一——**让 Claude Code 从你的编码模式中学习**。

```bash
# 查看已学习的直觉（带置信度）
/instinct-status

# 导出你的学习成果
/instinct-export

# 导入他人的学习成果
/instinct-import team-instincts.md

# 将相关直觉聚类为正式技能
/evolve
```

**工作原理**：
1. Claude 在每次会话中观察你的编码模式
2. 提取可复用的「直觉」（instinct）
3. 为每个直觉分配置信度分数
4. 当置信度足够高时，聚类为正式 Skill

### 7.8 Skill Creator

从你的 git 提交历史自动生成 Skills：

```bash
# 本地分析（内置）
/skill-create                    # 分析当前仓库
/skill-create --instincts        # 同时生成直觉
```

**生成内容**：
- SKILL.md 文件（即用型技能）
- Instinct 集合（用于持续学习）
- 模式提取（从提交历史学习）

### 7.9 Rules 架构

Rules 是「必须遵守」的指导原则，采用分层结构：

```
rules/
├── common/              # 语言无关原则（必装）
│   ├── coding-style.md    # 代码风格
│   ├── git-workflow.md    # Git 工作流
│   ├── testing.md         # 测试要求（80% 覆盖率）
│   ├── performance.md     # 模型选择
│   ├── security.md        # 安全检查
│   └── agents.md          # 何时委托给子代理
├── typescript/          # TS/JS 特定
├── python/              # Python 特定
└── golang/              # Go 特定
```

### 7.10 跨平台支持

| 平台 | 支持程度 |
|------|----------|
| **Claude Code** | ✅ 原生支持（主要目标） |
| **Cursor IDE** | ✅ 完整翻译配置 |
| **OpenCode** | ✅ 完整插件支持（20+ 事件类型） |
| **Codex CLI** | ✅ 第一类支持 |
| **Windows** | ✅ 完全支持 |
| **macOS** | ✅ 完全支持 |
| **Linux** | ✅ 完全支持 |

### 7.11 Token 优化建议

项目提供了经过验证的优化配置：

```json
// ~/.claude/settings.json
{
  "model": "sonnet",
  "env": {
    "MAX_THINKING_TOKENS": "10000",
    "CLAUDE_AUTOCOMPACT_PCT_OVERRIDE": "50",
    "CLAUDE_CODE_SUBAGENT_MODEL": "haiku"
  }
}
```

| 设置 | 默认值 | 推荐值 | 效果 |
|------|--------|--------|------|
| `model` | opus | sonnet | 成本降低 ~60% |
| `MAX_THINKING_TOKENS` | 31,999 | 10,000 | 思考成本降低 ~70% |
| `CLAUDE_AUTOCOMPACT_PCT_OVERRIDE` | 95 | 50 | 更早压缩，更好质量 |

### 7.12 快速工作流示例

**开发新功能**：
```
/plan "Add user authentication with OAuth"   → planner 创建蓝图
/tdd                                          → tdd-guide 强制测试先行
/code-review                                  → code-reviewer 检查工作
```

**修复 Bug**：
```
/tdd                                          → 编写复现测试
                                              → 实现修复
/code-review                                  → 检查回归
```

**生产准备**：
```
/security-scan                                → OWASP Top 10 审计
/e2e                                          → 关键用户流程测试
/test-coverage                                → 验证 80%+ 覆盖率
```

### 7.13 如何使用这个项目

**方式 1：完整安装**
```bash
# 安装插件 + Rules
/plugin marketplace add affaan-m/everything-claude-code
/plugin install everything-claude-code@everything-claude-code
./install.sh typescript python
```

**方式 2：按需安装**
```bash
# 只安装 Agents
cp everything-claude-code/agents/*.md ~/.claude/agents/

# 只安装 Rules
cp -r everything-claude-code/rules/common/* ~/.claude/rules/
```

**方式 3：作为参考**
- 阅读源码学习最佳实践
- 复制粘贴需要的配置
- 理解架构设计思路

---

## 第八章：持续进化行动指南

构建一套**可复用、可迭代、可协作的自动化工程系统**，关键在于**在正确的时机做正确的事**。

以下是经过验证的行动框架——当遇到这些情况时，你应该立即采取相应的行动来升级你的 Claude Code 系统。

### 8.1 核心行动矩阵

| 触发时机 | 你应该做的事 | 系统收益 |
|----------|-------------|----------|
| Claude 犯了同一个错误 **2 次** | 更新 `CLAUDE.md`，添加避免该错误的规则 | 🎯 防止重复错误 |
| 你重复输入了 **3 次** 相同的指令 | 创建新的 Command（`~/.claude/commands/`） | ⚡ 节省时间 |
| 你完成了一个复杂的调试过程 | 运行 `/learn` 提取模式，或手动记录到 Notes | 📚 知识沉淀 |
| 你发现了一个好用的提示模式 | 运行 `/learn-eval` 评估后保存为 Skill | 🔧 可复用 |
| 某个任务需要 **2+ 个 Claude 协作** | 配置 Subagents，定义各自职责 | 🤝 并行效率 |
| 你要执行一个危险操作 | 配置 PreToolUse Hook 进行拦截 | 🛡️ 安全保护 |
| 修改文件后总忘记运行测试 | 配置 PostToolUse Hook 自动运行 | ✅ 质量保证 |
| Claude 总是用错误的代码风格 | 添加 coding-standards Rule | 📏 风格统一 |
| 上下文窗口经常溢出 | 审查 MCP 配置，禁用不必要的服务 | 💰 成本优化 |
| 同一个工作流用了 **5+ 次** | 运行 `/skill-create` 生成正式 Skill | 🚀 完全自动化 |
| 团队成员问了相同的问题 | 更新团队共享的 `CLAUDE.md` | 👥 知识共享 |
| Claude 总是忽略某个文件 | 将文件路径添加到 CLAUDE.md 的「重要路径」 | 📍 提高准确性 |

### 8.2 每日行动清单

| 时机 | 行动 | 命令/操作 |
|------|------|----------|
| **开始工作时** | 检查是否有新的直觉可学习 | `/instinct-status` |
| **完成任务后** | 清理上下文，准备下一个任务 | `/clear` 或 `/compact` |
| **遇到问题时** | 先让 Claude 分析，再决定是否需要记录 | `/learn` |
| **下班前** | 导出今天的学习成果 | `/instinct-export` |

### 8.3 每周维护任务

| 任务 | 目的 | 操作 |
|------|------|------|
| 审查 `CLAUDE.md` | 删除过时内容，添加新规则 | 手动编辑 |
| 清理不用的 Commands | 保持命令列表精简 | 删除 `.md` 文件 |
| 检查 Hook 日志 | 发现可自动化的新模式 | 查看 `~/.claude/audit.log` |
| 更新 Rules | 根据本周遇到的问题调整 | 编辑 `rules/` 目录 |
| 同步团队知识 | 共享有效的配置 | Git commit & push |

### 8.4 错误驱动进化表

| 错误类型 | 立即行动 | 长期改进 |
|----------|---------|----------|
| **代码风格不一致** | 在 CLAUDE.md 添加风格规则 | 配置自动格式化 Hook |
| **忘记写测试** | 添加 TDD Rule | 使用 `/tdd` 命令强制流程 |
| **硬编码密钥** | 添加安全 Rule | 配置 PreToolUse Hook 拦截 |
| **API 调用错误** | 记录正确的 API 用法到 Skill | 创建 api-patterns Skill |
| **数据库查询慢** | 记录优化模式到 Notes | 添加 database-reviewer Agent |
| **部署失败** | 记录部署检查清单 | 创建 `/deploy-check` Command |
| **PR 被拒绝** | 记录审查反馈到 CLAUDE.md | 完善 `/code-review` 标准 |
| **用户报告 Bug** | 编写回归测试 | 添加到 e2e 测试套件 |

### 8.5 效率提升行动表

| 你在做什么 | 如果花费超过 | 应该做 |
|-----------|-------------|--------|
| 手动解释同一个概念 | 3 次 | 创建 Skill 文档化 |
| 重复编写相似的代码 | 3 次 | 创建模板或 Skill |
| 手动运行测试 | 每次都 | 配置 PostToolUse Hook |
| 手动格式化代码 | 每次都 | 配置自动格式化 Hook |
| 在多个终端间切换 | 频繁 | 配置 Git Worktree |
| 复制粘贴文件内容 | 2 次 | 使用 `@file` 语法引用 |
| 解释项目结构 | 2 次 | 更新 CLAUDE.md 目录说明 |
| 查找某个配置的位置 | 3 次 | 在 CLAUDE.md 添加路径索引 |

### 8.6 成本优化行动表

| 情况 | 行动 | 预期效果 |
|------|------|----------|
| Token 消耗过快 | 切换到 Sonnet 模型 | 成本降低 60% |
| 上下文经常满 | 减少 MCP 服务数量 | 恢复到 ~150k 可用 |
| 长会话质量下降 | 更早执行 `/compact` | 保持高响应质量 |
| 子代理消耗大 | 使用 Haiku 作为子代理模型 | 子任务成本降低 80% |
| 思考成本高 | 设置 `MAX_THINKING_TOKENS=10000` | 思考成本降低 70% |

### 8.7 团队协作行动表

| 场景 | 行动 | 方式 |
|------|------|------|
| 新成员加入 | 分享团队 `CLAUDE.md` | Git 仓库 |
| 发现好的模式 | 导出并分享 | `/instinct-export` |
| 代码审查标准变化 | 更新共享的 code-review Skill | PR 更新 |
| 项目架构变更 | 更新项目的 CLAUDE.md | 及时提交 |
| 引入新技术栈 | 添加对应的 Rules 和 Skills | 团队评审 |

### 8.8 系统健康检查清单

**每周检查一次：**

```
□ CLAUDE.md 是否还准确反映项目现状？
□ 是否有重复的 Command 可以合并？
□ Hooks 是否正常工作（检查日志）？
□ MCP 服务是否都还在使用？
□ 是否有新的模式可以转化为 Skill？
□ 团队成员是否有新的知识需要同步？
□ Token 消耗是否合理（运行 `/cost`）？
□ 测试覆盖率是否达标（运行 `/test-coverage`）？
```

### 8.9 进化路线图

```
第 1 周：基础建设
├── 创建基本的 CLAUDE.md
├── 配置安全相关的 Hooks
└── 安装 everything-claude-code 插件

第 2-4 周：日常优化
├── 每次错误后更新 CLAUDE.md
├── 创建 3-5 个常用 Commands
└── 配置自动格式化 Hooks

第 2 个月：深度定制
├── 创建项目特定的 Skills
├── 配置专用 Subagents
└── 建立团队知识共享机制

第 3 个月+：系统化
├── 实现全流水线自动化
├── 建立持续学习系统
└── 团队知识库成熟运作
```

### 8.10 关键原则

> **「3 次法则」**：如果你做某件事超过 3 次，就应该自动化它。

> **「错误即资产」**：每次错误都是改进系统的机会，不要浪费。

> **「知识即代码」**：把配置当代码管理——版本控制、代码审查、持续改进。

> **「渐进式优化」**：不要一次性配置所有东西，遇到问题再添加。

---

## 结语

Claude Code 的真正力量在于**自动化**和**可复用性**。

当你在思考「是否值得花时间创建一个 Skill/Command/Hook」时，记住：

> **如果你会做这件事超过 3 次，就值得自动化。**

从今天开始：
1. 创建你的第一个 Command
2. 配置一个保护性的 Hook
3. 尝试使用 Subagents 并行工作

逐步构建你的 AI 工程系统，从「使用 AI」进化为「驾驭 AI」。

---

## 参考资料

### 官方资源
- [Claude Code 官方文档](https://docs.anthropic.com/claude/docs/claude-code)
- [Anthropic Best Practices Repository](https://github.com/anthropics/claude-code-best-practices)

### 社区资源
- [everything-claude-code](https://github.com/affaan-m/everything-claude-code) - 42K+ stars 的综合资源库
- [awesome-claude-skills](https://github.com/anthropics/awesome-claude-skills) - 78+ SaaS 集成的 Skills 库
- [Model Context Protocol](https://modelcontextprotocol.io) - MCP 官方规范

---

*版本：4.0 | 最后更新：2026-02-26*
