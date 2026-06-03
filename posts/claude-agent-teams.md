---
title: "Claude Agent Teams 多 Agent 协作"
date: "2026-05-12"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "拆解 Claude Agent Teams 的多代理协作模式，以及它对工程任务编排的启发。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 23
seriesSection: "Anthropic 与 Agent 研究"
---
![](https://aisdapp.aihe.space/typora/7bf3dcf9-5023-4e42-85de-1e10760d8168.png)

> Claude Code 的实验性功能，让多个 AI 队友并行工作，像真正的团队一样协作。
>
> **发布时间**：2026 年 2 月 5 日，随 Claude Opus 4.6 一起发布（距今 3 天）
>
> **文档版本**：v2.0（基于 4 位专业审查员建议改进）

## 快速开始

### 检查版本

```bash
claude --version
# 应显示 Claude Code 2.1.37 或更高版本
```

如果版本低于 2.1.37，请先更新 Claude Code。

### 启用功能

```bash
# 安装 tmux（split panes 模式需要，可选）
brew install tmux

# 启用实验性功能
# 在 ~/.claude/settings.json 中添加：
{
  "env": {
    "CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS": "1"
  }
}

# 验证配置是否生效
cat ~/.claude/settings.json | grep AGENT_TEAMS

# 重启 Claude Code
```

### 第一个团队

```text
用户: Create a team to review this PR

Claude: I'll create a team with three reviewers...
[自动创建 team 并部署 3 个审查员]
```

或者用中文示例：

```text
用户: 创建Agent Team团队，一个是极度批判，专门挑我的毛病，另外一个是极度夸赞；我现在提出一个观点是Spec是有必要的，Spec就是保存的计划和实际的输入输出。请两个Agent说出自己的观点；
```

![](https://aisdapp.aihe.space/typora/8c83166b-7a1b-4ad6-a4a2-704342bb8de8.png)
![](https://aisdapp.aihe.space/typora/dda3f2f1-f2e4-418c-8706-8d92705bb973.png)

### 2分钟快速验证

```text
用户: Create a team to say hello in different languages

Claude: I'll create a team with team members greeting you...
[团队成员会用不同语言打招呼]
```

这是最简单的验证方式，确认功能正常工作后再进行复杂任务。
![](https://aisdapp.aihe.space/typora/a53be47f-7b2d-4204-b1a2-200b61984c54.png)
## 核心概念

### 是什么

Agent Teams 是 Claude Code 的实验性功能，核心思路：

**一个人 + 一个 AI** → **一个人 + 一支 AI 团队**

不再是串行地让一个 AI 做所有事，而是让多个专业化的 AI 队友同时工作：
- 代码审查员
- 测试编写员
- 文档编写员
- 研究员

他们通过共享任务列表和消息协调工作。

### 为什么有用

串行 vs 并行：

```
串行（传统）：
研究 → 设计 → 实现 → 测试 → 文档
总计：5 小时

并行（Teams）：
研究 ─┐
设计 ─┼→→ 实现
      │      ↓
      └────── 测试 + 文档
总计：1.5 小时
```

社区实测：3-5 倍效率提升（前提是任务能分解）

### vs Subagents：何时用哪个

| 场景 | 使用 | 原因 |
|------|------|------|
| 需要并行处理多个独立任务 | Agent Teams | 多 agent 同时工作，效率更高 |
| 简单的一次性任务 | Subagents | 单次调用，开销更小 |
| 需要 agent 间通信协调 | Agent Teams | 支持消息传递和任务依赖 |
| 只读研究或搜索 | Subagents | Explore/Plan agent 更轻量 |
| 长期复杂项目 | Agent Teams | 任务列表管理，状态追踪 |
| 快速原型验证 | Subagents | 无需团队管理开销 |

**决策原则**：如果任务需要分解成 3+ 个独立子任务，考虑 Teams；否则用 Subagents。

### Opus 4.6 新特性

Agent Teams 随 Claude Opus 4.6 一起发布，带来以下重要增强：

#### Adaptive Thinking Mode

**什么是 Adaptive Thinking**：
- Claude 自动判断每个任务需要的思考深度
- 替代了之前的手动 `budget_tokens` 配置
- 更智能地平衡响应速度和思考质量

**如何使用**：
```json
// 在 settings.json 中配置（默认启用）
{
  "thinking": {
    "type": "adaptive"
  }
}
```

**适用场景**：
- ✅ 复杂架构设计（自动深入思考）
- ✅ 简单问答（快速响应）
- ✅ 不确定任务复杂度时（让 AI 自己判断）

#### Effort Parameter

**四个级别**：

| Level | 智能 | 速度 | 成本 | 适用场景 |
|-------|------|------|------|----------|
| `low` | 基础 | 最快 | 最低 | 简单重复任务 |
| `medium` | 标准 | 快 | 低 | 日常开发任务 |
| `high` | 增强 | 中等 | 中等 | 复杂问题解决 |
| `max` | 最强 | 较慢 | 最高 | 关键架构决策 |

**配置示例**：
```json
{
  "effort": "high"  // 用于复杂任务
}
```

**实战建议**：
- Team Lead 用 `max` 或 `high`（需要协调全局）
- 实现者用 `medium`（平衡速度和质量）
- 审查员用 `high`（需要深度分析）

#### 1M Token Context（Beta）

**能力升级**：
- 上下文窗口：200K → **1M tokens**（beta）
- 输出限制：64K → **128K tokens**
- 支持更长对话和更大代码库

**对 Agent Teams 的影响**：
- ✅ 可处理超大型项目的完整上下文
- ✅ 队友间可共享更多信息
- ✅ 支持更长时间运行的任务

**如何启用**：
```json
{
  "features": {
    "largeContext": true
  }
}
```

### 核心概念

#### 1. TeammateTool
创建和管理队友：
- `TeamCreate`: 创建团队和任务列表
- `Task`: 部署队友（指定 subagent_type）
- `SendMessage`: 队友间通信
- `requestShutdown`: 关闭队友

#### 2. Task System
任务管理：
- `TaskCreate`: 创建任务（含依赖 addBlockedBy）
- `TaskUpdate`: 更新状态、分配所有者（owner）
- `TaskList`: 查看所有任务
- `TaskGet`: 获取任务详情

#### 3. 消息总线
自动消息传递、广播、关闭协议

## 实战配置

### Display Mode：控制队友显示方式

**两种模式**：

1. **in-process（默认）**：队友在后台运行，不显示界面
   - 优点：干净、不干扰
   - 缺点：看不到队友工作过程

2. **split panes**：每个队友一个独立 tmux 窗格
   - 优点：实时看到队友工作
   - 缺点：需要 tmux，界面复杂

**切换方式**：
```bash
# 使用 tmux 启动 Claude Code
tmux new-session -d -s claude 'claude'

# 在 settings.json 中配置
{
  "teams": {
    "displayMode": "split-panes"  // 或 "in-process"
  }
}
```

**实用建议**：
- 新手用 in-process，专注结果
- 调试或演示用 split-panes，观察过程

### Plan Approval：要求队友先规划

**作用**：强制某些队友在实现前先规划，避免盲目动手

**配置方式**：
```
用户: Create an architect agent that must plan before implementing

Claude: I'll create an architect with plan approval enabled...
[设置 mode: "plan"]
```

![](https://aisdapp.aihe.space/typora/1e7035fe-1864-45c8-b5b6-df64f07eed88.png)
![](https://aisdapp.aihe.space/typora/9069df18-5483-404d-b09f-e636b5894af6.png)
![](https://aisdapp.aihe.space/typora/e2a67412-9782-49d0-a945-6c4e800e00b1.png)

**工作流程**：
1. 队友收到任务
2. 自动进入 plan mode
3. 生成实施计划
4. **等待你批准**（ExitPlanMode）
5. 批准后才开始实现

**适用场景**：
- 架构设计
- 大型重构
- 新功能实现
- 不信任的队友（先看思路）

### Delegate Mode：Lead 只协调

**作用**：Team Lead 只负责分配任务和协调，不动代码

**启用方式**：
```text
用户: Create a team, but you only coordinate, don't write code
```

**快捷键切换**：按 `Shift+Tab` 可快速切换 Delegate Mode

![](https://aisdapp.aihe.space/typora/5cae7ef9-8ba0-47f7-835b-ee6d32b354b2.png)
![](https://aisdapp.aihe.space/typora/eb804c88-3d2a-48b3-aebf-8ad9775edec0.png)
![](https://aisdapp.aihe.space/typora/ba182d3f-4b6a-4ab3-bc7b-eb632ff4ee30.png)
![](https://aisdapp.aihe.space/typora/76fcba3d-29db-4552-be3c-27cf05f40160.png)

**验证方式**：
- 检查 Lead 的消息：只有 "Task assigned to X"，没有 "I'm editing..."
- 所有代码修改都有明确的 owner

**适用场景**：
- 你想保留控制权
- 需要严格审查每个变更
- 学习团队协作模式

### Hooks：质量门禁

**作用**：在关键节点自动触发检查

**可用 Hooks**：

| Hook | 触发时机 | 用途 |
|------|---------|------|
| `teammate-idle` | 队友完成工作进入空闲 | 检查输出质量，决定是否重做 |
| `task-completed` | 任务标记为完成 | 运行测试，验证成果 |
| `task-created` | 新任务创建 | 检查任务描述是否清晰 |

**配置示例**：
```json
// ~/.claude/hooks.json
{
  "teammate-idle": {
    "command": "npm test",
    "run_on": ["implementer", "tester"]
  },
  "task-completed": {
    "command": "git diff HEAD",
    "run_on": ["*"]
  }
}
```

**实战建议**：
- 开始时不用 hooks，保持简单
- 稳定后添加 `teammate-idle` 自动测试
- 高级阶段用 `task-completed` 做质量门

## 使用模式

### 并行专家（Parallel Specialists）

多个领域专家同时审查/分析：

**官方示例 Prompt**：
```
Create an agent team to review PR #142. Spawn three reviewers:
- One focused on security implications
- One checking performance impact
- One validating test coverage
```

**适用**：代码审查、多维分析、竞品调研

### 流水线（Pipeline）

按顺序处理，每个阶段的输出是下个阶段的输入：

**官方示例 Prompt**：
```
Create a team for implementing OAuth:
1. Research OAuth 2.0 best practices
2. Design the auth flow architecture
3. Implement the core authentication
4. Write comprehensive tests
```

每个阶段自动创建依赖关系（addBlockedBy），确保顺序执行。

**适用**：有明确先后依赖的任务

### 蜂群（Swarm）

大型任务池，队友自动领取：

**官方示例 Prompt**：
```
Users report the app exits after one message.
Spawn 5 agent teammates to investigate different hypotheses:
- Check for unhandled exceptions
- Verify memory limits
- Analyze message queue depth
- Review connection timeouts
- Test with various message sizes

Have them talk to each other to try to disprove each other's theories.
```

**适用**：大型重构、批量实现、根因分析

### 研发分离（Research + Implementation）

研究员探索，实现者编码：

**官方示例 Prompt**：
```
Create a team to explore WebRTC implementation:
- Spawn a researcher agent (Explore type) to analyze approaches
- Spawn implementers (general-purpose) to build based on findings
- Researcher cannot modify files, only read and analyze
```

**适用**：新技术探索、架构设计

## 最佳实践

### 官方建议

1. **给足上下文**：Spawn prompt 要详细，包含背景、目标、约束
   ```
   Spawn a documentation specialist. Context: We're building a real-time
   collaboration tool using WebRTC. Task: Document the signaling server API.
   Include authentication examples and error handling.
   ```

2. **任务大小适中**：
   - 太小：协调开销 > 收益
   - 太大：队友可能卡住或做偏
   - **最佳**：每个任务 30-90 分钟

3. **等队友完成**：别让 Lead 抢活
   - 队友在 idle 期间别急着接手
   - 给足时间思考和执行
   - 用 `nudge` 而不是接手任务

4. **从研究审查开始**：新手先别写代码
   - 第一个团队：代码审查
   - 第二个团队：文档研究
   - 熟悉后再部署实现者

5. **避免文件冲突**：每人负责不同文件
   - 明确文件所有权
   - 用 TaskUpdate 的 metadata 记录
   - 相同文件只让一个队友改

6. **监控和引导**：别完全放任
   - 定期检查 TaskList
   - 主动 SendMessage 调整方向
   - 发现错误及时纠正

### 模型选择策略

| 角色 | 推荐模型 | 原因 |
|------|---------|------|
| Team Lead | Opus | 复杂决策，需要理解全貌 |
| 研究员 | Sonnet | 阅读密集型，性价比高 |
| 实现者 | Haiku | 代码生成快，成本低 |
| 审查员 | Sonnet | 速度质量平衡 |
| 架构师 | Opus | 需要深度思考 |

### 社区经验

- **2-4 个队友最佳**：过多反而混乱
- **避免循环依赖**：A→B→C→A 会死锁
- **任务描述要明确**：验收标准写清楚
- **用 shutdown_request 优雅关闭**：不要强制终止

## 避坑指南（Troubleshooting）

### 常见新手错误

在开始使用 Agent Teams 之前，了解这些常见错误可以节省大量时间：

| 错误类型 | 症状 | 如何避免 |
|---------|------|---------|
| **JSON 格式错误** | 配置不生效，无错误提示 | 使用 JSON 验证工具检查逗号、引号 |
| **路径不存在** | 找不到配置文件 | 确认 `~/.claude/` 目录存在 |
| **版本不匹配** | 功能无法启用 | 检查 `claude --version` >= 2.1.37 |
| **忘记重启** | 配置后无效果 | 修改 settings.json 后必须重启 |
| **任务描述模糊** | 队友做偏或卡住 | 提供清晰的背景、目标、验收标准 |
| **过早创建团队** | 小任务反而更慢 | 确认任务时长 > 2 小时再使用 |
| **忽视成本** | 账单激增 | 开始前设置预算，用 Haiku 降低成本 |

| 问题 | 症状 | 解决方案 |
|------|------|---------|
| 队友不显示 | 只看到 Lead，看不到队友 | 按 `Shift+Down` 切换视图；检查 tmux 是否安装；确认 settings.json 中启用了实验性功能 |
| 权限提示太多 | 频繁弹出 "Allow agent to..."？ | 预先批准常见操作；在 settings.json 中配置 `defaultPermissionMode` |
| 队友卡在错误 | 重复同样的错误操作 | 用 SendMessage 发送具体指令；或者 TaskStop 终止后重新部署 |
| 任务状态滞后 | TaskList 显示未完成，实际已完成 | 手动用 TaskUpdate 更新状态；或发送消息提醒队友更新 |
| 消息没送达 | 队友没回应 | 检查队友名字是否正确；确认队友还在运行（没 idle）；用 broadcast 确保所有人收到 |
| 任务依赖死锁 | 多个任务互相等待 | 检查 addBlockedBy 是否有循环；用 TaskUpdate 移除不必要的依赖 |
| 成本过高 | 账单激增 | 减少队友数量；用 Haiku 替代 Opus；设置最大轮次限制 |

### 调试命令

```bash
# 查看队友状态
claude --team my-project --list-teammates

# 查看任务依赖
claude --team my-project --list-tasks

# 查看团队配置
cat ~/.claude/teams/my-project/config.json

# 查看任务列表
ls ~/.claude/tasks/my-project/

# 查看所有团队
ls ~/.claude/teams/
```

![](https://aisdapp.aihe.space/typora/f9f0e303-6767-4f3e-9715-4608436b8d5e.png)

## 局限与权衡

### 已知技术限制（当前版本）

| 限制 | 说明 | 影响 |
|------|------|------|
| **无会话恢复** | in-process teammates 在会话结束后不会保留状态 | 重启后需要重新创建团队 |
| **一个团队 per 会话** | 每个会话只能有一个活跃团队 | 无法同时运行多个团队 |
| **无嵌套团队** | 不能在团队内创建子团队 | 大型项目需要扁平化组织 |
| **Lead 角色固定** | Team Lead 由 Claude 承担，无法自定义 | 协调风格无法定制 |
| **权限配置统一** | 所有队友共享权限设置 | 无法为不同队友设置不同权限 |
| **Split Panes 限制** | 仅支持 tmux 和 iTerm2 | 其他终端需要用 in-process 模式 |
| **消息需手动阅读** | 队友消息不会自动显示给 Lead | 需要主动检查或等待通知 |
| **成本线性增长** | 每个队友独立计费 | 大型团队成本显著增加 |
| **任务依赖无可视化** | 无法图形化查看任务依赖关系 | 复杂依赖难以理解 |

### 技术局限

- 需要手动协调（队友消息不会自动阅读）
- 成本会增加（多个 AI 同时运行）
- 需要时间设计任务分解方案
- 小任务不值得拆分（反而更慢）

### 适用场景权衡

**收益递减规律**：
```
任务大小 vs 效率提升

小型任务（< 30分钟）：负收益（协调开销）
中型任务（1-4 小时）：3-5 倍提升
大型任务（> 1 天）：5-10 倍提升
```

**何时值得用 Teams**：
- ✅ 任务可分解成独立子任务
- ✅ 总时长 > 2 小时
- ✅ 有明确的验收标准
- ✅ 团队成员角色清晰

**何时用 Subagents 更好**：
- ✅ 简单的一次性任务
- ✅ 快速原型验证
- ✅ 只读研究
- ✅ 不需要 agent 间协作

## 相关链接

### 官方资源

- [Claude Code 官方文档 - Agent Teams](https://docs.anthropic.com/claude-code/agent-teams)
- [Agent Teams 发布公告](https://blog.anthropic.com/claude-opus-4-6)
- [GitHub Issue 追踪](https://github.com/anthropics/claude-code/issues)

### 社区资源

- [Agent Teams 实战教程](https://example.com/agent-teams-tutorial)
- [多 Agent 协作模式研究](https://example.com/multi-agent-patterns)

### 内部笔记

- [Claude Code 最佳实践](/blog/claude-code-best-practices) — 单 Agent 使用技巧
- 主动性 Agent 设计方案 — 自动化检查和提醒
- LangChain Agent工程化现状报告 2025 — Agent 框架对比

### 对话记录

- 2026-02-07 Agent Teams 研究与测试 — 功能探索和测试记录

---

#AI #Agent #ClaudeCode #协作 #团队
