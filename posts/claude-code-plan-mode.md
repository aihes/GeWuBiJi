---
title: "Claude Code Plan Mode 实现原理"
date: "2026-05-21"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "拆解 Plan Mode 的交互模型、工具权限和适合提前设计的任务类型。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 14
seriesSection: "MCP、Skills 与 Agent 能力"
---
> Plan Mode 是 Claude Code 的核心安全机制——通过只读分析+用户批准两阶段流程，确保 AI 不会意外修改代码。

## 核心架构

```
系统提示词层 (~13,700 tokens)
    ├── 基础系统提示词 (~2,800 tokens)
    ├── 工具描述 (~9,400 tokens)
    └── Plan 模式特殊指令 (~500 tokens)
           │
           ▼
权限控制层 (permissionMode: "plan")
    ├── 禁用写入工具 (Edit, Write, Bash)
    ├── 只允许只读工具 (Read, Grep, Glob)
    └── EnterPlanMode/ExitPlanMode 始终可用
           │
           ▼
工具调度层
    ├── EnterPlanMode - 进入计划模式
    ├── ExitPlanMode - 退出并请求批准
    └── 只读工具集 (Read, Grep, Glob)
           │
           ▼
状态管理层
    ├── .claude/plans/plan-*.md (计划文件)
    └── isPlanMode = true/false
```

## EnterPlanMode 工具定义

```json
{
  "name": "enter_plan_mode",
  "description": "进入计划模式，用于研究和分析代码库而不进行任何修改。",
  "input_schema": {
    "type": "object",
    "properties": {
      "reasoning": {
        "type": "string",
        "description": "解释为什么需要进入计划模式"
      }
    }
  }
}
```

## ExitPlanMode 工具定义

```json
{
  "name": "exit_plan_mode",
  "description": "退出计划模式并请求用户批准实施计划",
  "input_schema": {
    "type": "object",
    "properties": {
      "plan": {
        "type": "string",
        "description": "详细的实施计划 (Markdown 格式)"
      },
      "autoApprove": {
        "type": "boolean",
        "description": "是否自动批准",
        "default": false
      }
    },
    "required": ["plan"]
  }
}
```

## Plan 模式系统提示词

```
你当前处于 PLAN MODE（计划模式）

## 约束条件

1. **只读操作**: 只能使用只读工具探索代码库
   - 允许: Read, Grep, Glob, AskUserQuestion
   - 禁止: Edit, Write, Bash, RunCommand

2. **目标**: 研究和分析代码，制定详细实施计划

3. **输出**: 生成 Markdown 格式的计划文件

4. **退出**: 完成研究后使用 exit_plan_mode 工具
   - 提供详细实施计划
   - 请求用户批准
```

## ⚠️ 关键发现

### 限制是"软"的，不是"硬"的

> GitHub Issue #19874: "Plan mode has no tool-level enforcement"

Plan 模式的只读限制**仅通过系统提示词实现**，没有工具级别的技术强制。

### 模型理论上可以绕过

> GitHub Issue #13638: "Plan mode restrictions can be bypassed by LLM"

模型可能不使用 ExitPlanMode，直接调用 Bash 或 Edit 工具绕过限制。

### Task 工具可以绕过

> GitHub Issue #5406: "Task Tool Agents Bypass Plan Mode"

通过 Task 工具启动的子代理可以绕过 Plan 模式的写入限制。

## 实际工作流程

```python
# 伪代码：Plan 模式内部实现

class ClaudeCodeSession:
    def enter_plan_mode(self):
        self.is_plan_mode = True
        self.permission_mode = "plan"
        # 限制可用工具
        self.available_tools = [
            "read_file", "search_code",
            "list_files", "ask_user_question",
            "exit_plan_mode"
        ]

    def exit_plan_mode(self, plan, auto_approve=False):
        # 保存计划到文件
        plan_file = f".claude/plans/plan-{timestamp}.md"
        self.write_file(plan_file, plan)

        # 请求用户批准
        if not auto_approve:
            approval = self.ask_user_approval(plan)

        # 恢复正常模式
        self.is_plan_mode = False
        self.available_tools = self.get_all_tools()
```

## 在自己的 Agent 中实现 Plan 模式

### 方案一：权限模式控制

```python
class PlanModeAgent:
    READ_ONLY_TOOLS = ["read_file", "search_code", "list_files"]
    WRITE_TOOLS = ["write_file", "edit_file", "run_command"]

    def set_plan_mode(self, enabled: bool):
        self.is_plan_mode = enabled

        if enabled:
            self.system_prompt = """
            You are in PLAN MODE (read-only).
            Allowed: {read_only}
            Forbidden: {write}
            """.format(
                read_only=", ".join(self.READ_ONLY_TOOLS),
                write=", ".join(self.WRITE_TOOLS)
            )

    def call_tool(self, tool_name: str, tool_input: dict):
        if self.is_plan_mode and tool_name in self.WRITE_TOOLS:
            raise PermissionError(
                f"Tool '{tool_name}' is forbidden in PLAN MODE"
            )
        return self.execute_tool(tool_name, tool_input)
```

### 方案二：系统提示词控制

```python
def create_plan_mode_prompt(task: str) -> str:
    return f"""
    You are in PLAN MODE.

    CONSTRAINTS:
    1. ONLY use read-only tools (Read, Grep, Glob)
    2. CANNOT use write tools (Edit, Write, Bash)

    TASK: {task}

    OUTPUT FORMAT:
    ## Analysis
    ## Files to Modify
    ## Implementation Steps
    ## Risks

    Wait for approval before implementation.
    """
```

## Token 使用分析

| 组件 | Token 数量 |
|------|-----------|
| 基础系统提示词 | ~2,800 tokens |
| 工具描述 | ~9,400 tokens |
| CLAUDE.md | ~1,000-2,000 tokens |
| Plan 模式指令 | ~500 tokens |
| **总计** | **~13,700+ tokens** |

## 相关

- Claude Code — Claude Code 整体架构
- Agent SDK — Agent 开发工具包
- 系统提示词工程 — 提示词设计方法论

---

#技术 #ClaudeCode #AI #PlanMode #实现原理
