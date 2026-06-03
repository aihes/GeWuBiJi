---
title: "给 Claude Code 装个仪表盘：Status Line 完全指南"
date: "2026-05-20"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "给 Claude Code 增加可扫读的状态栏，让模型、目录和运行状态更透明。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 15
seriesSection: "MCP、Skills 与 Agent 能力"
---
![](https://aisdapp.aihe.space/typora/18543fa7-fc70-497f-91c1-242f582f5f3d.png)

> **一眼看穿你的 AI 编程会话**——上下文用了多少？成本花了多少？代码改了多少？Status Line 让这些关键信息触手可及。

> 💡 **快速开始**：如果没有特别的定制需求，直接使用内置命令 `/statusline` 让 Claude 自动配置即可。本文适合想要深度定制的用户。

---

## 引言：从 Shell Prompt 到 AI Status Line

如果你曾花时间调教过自己的 shell 提示符（PS1）或者配置过 Starship，你一定懂那种感觉——**把关键信息放在视线所及之处，是一种生产力魔法**。

现在，AI 编程助手成为开发者的日常工具，我们面临新的信息需求：
- 上下文窗口还剩多少？
- 这次会话花了多少钱？
- 当前在哪个分支、改了多少代码？

**Claude Code 的 Status Line 就是这个问题的答案**——一个完全可定制的状态栏，让你对 AI 会话了如指掌。

---

## 一、Status Line 是什么？

**Status Line 是 Claude Code 提供的可定制状态栏**，位于聊天输入框下方。它的工作原理很简单：

```
Claude Code → 发送 JSON 数据 → 你的脚本 → 输出显示
```

你可以让它显示**任何你想要的信息**：
- 📊 上下文使用百分比 + 可视化进度条
- 💰 会话成本 + 今日累计消费
- 🌿 Git 分支 + 暂存/修改文件数
- 🤖 当前使用的模型名称
- ⏱️ 会话持续时间
- 🔗 可点击的 GitHub 仓库链接

![image-20260301104856826](https://aisdapp.aihe.space/typora/284c739e-3528-4a2b-a463-057c5be217f9.png)

![image-20260301102907254](https://aisdapp.aihe.space/typora/8f720836-9df1-4cf4-ae4c-c152a551a999.png)


### 核心价值

| 痛点 | Status Line 的解决方案 |
|------|----------------------|
| **上下文突然被压缩** | 实时显示使用百分比，提前预判 |
| **不知道花了多少钱** | 实时成本追踪，心里有数 |
| **多个会话切换混乱** | 显示项目名、分支名，快速定位 |
| **代码改动失控** | 显示 +Added/-Removed 行数，保持克制 |

---


## 二、它能解决什么问题？

### 2.1 上下文管理：告别"突然压缩"的惊吓

上下文窗口是 AI 会话的"工作记忆"。一旦接近上限，Claude 会自动压缩早期对话——**这往往发生在你最不期待的时候**。

**有了 Status Line：**

```
[Opus 4.5] [████████░░] 78% context
```

当你看到进度条变黄（70%+）或变红（90%+），就可以：
- 主动发起 `/compact` 压缩对话
- 总结当前进展，开启新会话
- 有意识地收尾当前任务

**这是一种从"被动应对"到"主动管理"的思维转变。**

### 2.2 成本控制：每一美元都看得见

使用 Opus 4.5 进行深度编程时，成本会快速累积。Status Line 让你实时看到：

```
💰 $2.47 session | $8.35 today | 🔥 $0.15/hr
```

- **Session cost**：当前会话花费
- **Today total**：今日累计
- **Burn rate**：每小时消耗速度

这不是为了省钱而省钱，而是**让你对不同复杂度的任务有成本感知**——简单问题快速解决，复杂问题值得深入探索。

### 2.3 Git 集成：代码改动的实时提醒

```
📁 my-project | 🌿 feature/auth | +127 -34
```

看到 `+127 -34` 时，你会意识到：
> "有人要 review 这些代码，我应该保持改动小而专注。"

当数字变大，这是一个**自然的信号**：该 commit 了。这种即时反馈帮助你在 code review 之前就保持代码质量。

### 2.4 多会话管理：知道"我在哪"

如果你同时开着 3 个 Claude Code 实例处理不同项目，Status Line 能帮你快速识别：

```
⌸ frontend-app · Opus 4.5 · feature/ui
⌸ backend-api · Sonnet 4 · fix/auth
⌸ cli-tool · Haiku · main
```

每个项目可以有独特的图标（⌸），一眼区分。


---

## 三、社区创意玩法

Claude Code 社区已经创造出许多令人眼前一亮的 Status Line 配置。

### 3.1 多行显示：信息分层

**Matt McKenna** (Android GDE) 分享了他的移动开发配置：

```
⌸ my-app · Opus 4.5 · [████░░░░▒▒] 45% · +127 -34 · $2.15 · feature/auth* · mcp:1
⬢ emulator-5560 · ⬡ emulator-5562
```

**第二行显示连接的模拟器**：
- `⬢` = 当前目标的 Android 设备
- `⬡` = 非目标的 Android 设备
- `` = iOS 模拟器

这对于移动开发者尤其有价值——**不用切换窗口就能确认设备状态**。

### 3.2 可点击链接：直达 GitHub 仓库

使用 OSC 8 转义序列，可以在**支持的终端**中创建可点击链接：

> ⚠️ **注意**：OSC 8 链接只在支持的终端（iTerm2、Kitty、WezTerm）中生效。Terminal.app 和 SSH/tmux 会话可能不支持。

```bash
# Cmd+Click (macOS) 或 Ctrl+Click (Linux/Windows) 打开仓库
[Opus] 🔗 my-awesome-project  ← 在终端中可点击
```

配置示例：

```bash
#!/bin/bash
input=$(cat)
MODEL=$(echo "$input" | jq -r '.model.display_name')
REMOTE=$(git remote get-url origin 2>/dev/null | sed 's/git@github.com:/https:\/\/github.com\//' | sed 's/\.git$//')

if [ -n "$REMOTE" ]; then
    REPO_NAME=$(basename "$REMOTE")
    printf '%b' "[$MODEL] 🔗 \e]8;;${REMOTE}\a${REPO_NAME}\e]8;;\a\n"
else
    echo "[$MODEL]"
fi
```

### 3.3 颜色编码：视觉直觉

**Freek Van der Herten** 的配置使用颜色编码上下文使用率：

- 🟢 **< 40%**：绿色，安心
- 🟡 **40-60%**：黄色，注意
- 🔴 **> 60%**：红色，警告

```bash
if [ "$ctx_pct" -ge 60 ]; then
    ctx_color='\033[01;31m' # red
elif [ "$ctx_pct" -ge 40 ]; then
    ctx_color='\033[01;33m' # yellow
else
    ctx_color='\033[01;32m' # green
fi
```

### 3.4 性能缓存：避免卡顿

`git status` 在大型仓库中可能很慢。**社区推荐使用缓存**：

```bash
CACHE_FILE="/tmp/statusline-git-cache"
CACHE_MAX_AGE=5  # 秒

cache_is_stale() {
    [ ! -f "$CACHE_FILE" ] || \
    [ $(($(date +%s) - $(stat -f %m "$CACHE_FILE" 2>/dev/null || echo 0))) -gt $CACHE_MAX_AGE ]
}

if cache_is_stale; then
    # 执行 git 命令并缓存
    BRANCH=$(git branch --show-current 2>/dev/null)
    echo "$BRANCH" > "$CACHE_FILE"
fi
```

---

## 四、快速上手：5 分钟配置

### 方法一：使用 `/statusline` 命令（推荐）

在 Claude Code 中直接输入：

```
/statusline show model name and context percentage with a progress bar
```

Claude 会自动生成脚本并更新配置。

### 方法二：手动配置

**步骤 1：创建脚本**

```bash
mkdir -p ~/.claude
cat > ~/.claude/statusline.sh << 'EOF'
#!/bin/bash
input=$(cat)

MODEL=$(echo "$input" | jq -r '.model.display_name')
DIR=$(echo "$input" | jq -r '.workspace.current_dir')
PCT=$(echo "$input" | jq -r '.context_window.used_percentage // 0' | cut -d. -f1)

# 构建进度条
BAR_WIDTH=10
FILLED=$((PCT * BAR_WIDTH / 100))
EMPTY=$((BAR_WIDTH - FILLED))
BAR=$(printf "%${FILLED}s" | tr ' ' '▓')$(printf "%${EMPTY}s" | tr ' ' '░')

echo "[$MODEL] 📁 ${DIR##*/} | $BAR $PCT%"
EOF

chmod +x ~/.claude/statusline.sh
```

**步骤 2：更新 settings.json**

```bash
cat > ~/.claude/settings.json << 'EOF'
{
  "statusLine": {
    "type": "command",
    "command": "~/.claude/statusline.sh"
  }
}
EOF
```

**步骤 3：重启 Claude Code**

你的 Status Line 就会出现！

---

## 五、高级配置示例

### 5.1 完整功能版

```bash
#!/bin/bash
input=$(cat)

# 提取所有字段
MODEL=$(echo "$input" | jq -r '.model.display_name')
DIR=$(echo "$input" | jq -r '.workspace.current_dir')
COST=$(echo "$input" | jq -r '.cost.total_cost_usd // 0')
PCT=$(echo "$input" | jq -r '.context_window.used_percentage // 0' | cut -d. -f1)
DURATION_MS=$(echo "$input" | jq -r '.cost.total_duration_ms // 0')
ADDED=$(echo "$input" | jq -r '.cost.total_lines_added // 0')
REMOVED=$(echo "$input" | jq -r '.cost.total_lines_removed // 0')

# 颜色定义
CYAN='\033[36m'; GREEN='\033[32m'; YELLOW='\033[33m'; RED='\033[31m'; RESET='\033[0m'

# 上下文颜色
if [ "$PCT" -ge 90 ]; then BAR_COLOR="$RED"
elif [ "$PCT" -ge 70 ]; then BAR_COLOR="$YELLOW"
else BAR_COLOR="$GREEN"; fi

# 进度条
FILLED=$((PCT / 10)); EMPTY=$((10 - FILLED))
BAR=$(printf "%${FILLED}s" | tr ' ' '█')$(printf "%${EMPTY}s" | tr ' ' '░')

# 时间计算
MINS=$((DURATION_MS / 60000)); SECS=$(((DURATION_MS % 60000) / 1000))

# Git 分支
BRANCH=""
git rev-parse --git-dir > /dev/null 2>&1 && BRANCH=" | 🌿 $(git branch --show-current 2>/dev/null)"

# 输出两行
echo -e "${CYAN}[$MODEL]${RESET} 📁 ${DIR##*/}$BRANCH"
COST_FMT=$(printf '$%.2f' "$COST")
echo -e "${BAR_COLOR}${BAR}${RESET} ${PCT}% | 💰 ${YELLOW}${COST_FMT}${RESET} | +${ADDED} -${REMOVED} | ⏱️ ${MINS}m ${SECS}s"
```

### 5.2 使用 ccusage 的专业版

**ccusage** 是社区开发的成本追踪工具，提供更详细的统计：

```json
{
  "statusLine": {
    "type": "command",
    "command": "bun x ccusage statusline",
    "padding": 0
  }
}
```

输出效果：

```
🤖 Opus | 💰 $0.23 session / $1.23 today / $0.45 block (2h 45m left) | 🔥 $0.12/hr | 🧠 25,000 (12%)
```

**ccusage 特色功能：**
- **5 小时计费块追踪**：显示当前块剩余时间
- **燃尽率**：每小时成本消耗
- **离线模式**：缓存定价数据，无需网络

---

## 六、社区工具推荐

### 6.1 ccusage

**GitHub**: [ryoppippi/ccusage](https://github.com/ryoppippi/ccusage)

最流行的 Claude Code 使用分析工具：

```bash
# 安装
npm install -g ccusage

# 查看日报
ccusage daily

# 查看会话统计
ccusage session

# 启用 statusline
# 在 settings.json 中配置
```

### 6.2 ccstatusline

**GitHub**: [sirmalloc/ccstatusline](https://github.com/sirmalloc/ccstatusline)

![img](https://aisdapp.aihe.space/typora/627a184d-92b6-4285-b9e8-097bbd9ee39b.png)

提供交互式 TUI 配置界面：

```bash
# 安装
npm install -g ccstatusline

# 打开配置界面
ccstatusline config
```

支持：
- 添加/删除 widgets
- 更改颜色主题
- 拖拽排序

### 6.3 starship-claude

**GitHub**: [martinemde/starship-claude](https://github.com/martinemde/starship-claude)

如果你已经是 Starship 用户，这个工具可以复用你的 Starship 配置：

```json
{
  "statusLine": {
    "type": "command",
    "command": "starship-claude"
  }
}
```

### 6.4 claude-mobiledev-statusline

**GitHub**: [himattm/claude-mobiledev-statusline](https://github.com/himattm/claude-mobiledev-statusline)

专为移动开发者设计，支持：
- Android 模拟器状态
- iOS 模拟器状态
- 设备版本信息

---

## 可执行工具包

### 配置速查表

| 配置项 | 说明 | 示例 |
|--------|------|------|
| `type` | 固定为 `"command"` | `"command"` |
| `command` | 脚本路径或内联命令 | `"~/.claude/statusline.sh"` |
| `padding` | 水平间距（字符数） | `0` / `2` |

### 可用数据字段

| 字段 | 说明 |
|------|------|
| `model.display_name` | 模型名称 (Opus/Sonnet/Haiku) |
| `workspace.current_dir` | 当前目录 |
| `context_window.used_percentage` | 上下文使用百分比 |
| `cost.total_cost_usd` | 会话总成本 |
| `cost.total_duration_ms` | 会话时长（毫秒） |
| `cost.total_lines_added` | 添加的代码行数 |
| `cost.total_lines_removed` | 删除的代码行数 |
| `vim.mode` | Vim 模式（如启用） |

### 测试脚本

```bash
# 使用模拟数据测试
echo '{"model":{"display_name":"Opus"},"context_window":{"used_percentage":45},"cost":{"total_cost_usd":1.23,"total_duration_ms":300000},"workspace":{"current_dir":"/Users/test/project"}}' | ~/.claude/statusline.sh
```

### 一键配置命令

```bash
# 最小配置
/statusline show model and context percentage

# 带进度条
/statusline show model with a progress bar for context usage

# 带成本
/statusline show model, context bar, and session cost

# 删除配置
/statusline delete
```

---

## 结语

Status Line 看起来是一个小功能，但它代表了 AI 编程工具的一个重要趋势：**让开发者对 AI 会话有更多的可见性和控制力**。

就像精心调教的 shell 提示符能提升终端效率一样，一个好的 Status Line 配置能让你：
- **对上下文心中有数**
- **对成本保持觉察**
- **对代码改动保持克制**

花 5 分钟配置一个适合自己的 Status Line，会在日积月累中带来可观的效率提升。

---

## 相关资源

- [官方文档：Customize your status line](https://code.claude.com/docs/en/statusline)
- [ccusage - Claude Code Usage Analysis](https://ccusage.com/)
- [社区讨论：Reddit r/ClaudeCode](https://www.reddit.com/r/ClaudeCode/)
- [Matt McKenna: Claude Status Lines Are the New Terminal Prompt](https://blog.mmckenna.me/claude-status-lines-are-the-new-terminal-prompt)

---

#ClaudeCode #AI编程 #效率工具 #终端配置 #StatusLine
