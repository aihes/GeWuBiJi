---
title: "让多个 AI 同时帮你干活：Git Worktree 并行开发"
date: "2026-05-16"
tags: ["Claude", "Claude Code", "AI 工具"]
summary: "用 Git Worktree 支撑多个 AI 并行开发，减少分支冲突和上下文干扰。"
series: "Claude"
seriesSlug: "claude"
seriesOrder: 19
seriesSection: "配置、安全与工作流"
---
> 同一台电脑上的"多人协作"，让 AI 并行工作

![Git Worktree 封面](https://aisdapp.aihe.space/typora/ea87ef0c-8eda-4bd9-bf56-78d5ea79788b.png)

---

## 目录

- [一、这能帮我解决什么问题？](#一这能帮我解决什么问题)
- [二、核心理解](#二核心理解)
- [三、快速上手（3 分钟）](#三快速上手3-分钟)
- [四、常用命令速查](#四常用命令速查)
- [五、完整工作流](#五完整工作流)
- [六、wt 辅助脚本](#六wt-辅助脚本)
- [七、Claude Code 集成](#七claude-code-集成)
- [八、常见问题](#八常见问题)

---

## 一、这能帮我解决什么问题？

### 1.1 你是否遇到过这些场景？

| 痛点 | 传统方式 | Worktree 方式 |
|------|---------|---------------|
| **开发中突然要修 Bug** | stash → 切分支 → 修 → 切回来 → stash pop（常冲突） | 开新目录直接修，原代码不受影响 |
| **同时开发多个功能** | 只能一个一个来 | 多个功能并行，互不干扰 |
| **想大胆重构** | 怕改坏了回不去 | 放心改，失败直接删目录 |
| **让 AI 帮忙** | 一次只能做一件事 | 多个 AI 同时干活 |

### 1.2 核心价值

```
传统方式：只能在一个分支工作
┌─────────────────────────────────────┐
│  ┌─────────────────────────────┐    │
│  │  my-project (main 分支)     │    │
│  │  同时只能做一件事            │    │
│  └─────────────────────────────┘    │
└─────────────────────────────────────┘

Worktree 方式：同时在不同分支工作
┌─────────────────────────────────────┐
│  ┌──────────┐ ┌──────────┐ ┌──────────┐
│  │ main     │ │ feature  │ │ hotfix   │
│  │ 开发中    │ │ AI在做   │ │ 修Bug中  │
│  └──────────┘ └──────────┘ └──────────┘
│       ↑            ↑            ↑      │
│       └────────────┴────────────┘      │
│              共享同一个 .git            │
└─────────────────────────────────────┘
```

### 1.3 效率提升

| 场景 | 传统方式 | Worktree | 提升 |
|------|---------|----------|------|
| 3 个独立任务 | 串行 A→B→C | 并行 A+B+C | **3x** |
| 开发中插 Bug | 10+ 分钟切换 | 30 秒开新目录 | **20x** |

---

## 二、核心理解

### 2.1 Worktree vs Branch 的本质区别

```
Branch（分支）= 代码的时间线（逻辑概念，"存什么"）
Worktree（工作树）= 分支的物理目录（物理概念，"放哪里"）

┌─────────────────────────────────────────────────────────┐
│                      Git 仓库                            │
│                    共享 .git/                            │
├─────────────────────────────────────────────────────────┤
│                                                         │
│   main ─────●───●───●───●───●                           │
│              \                                          │
│   feature ───●───●───●           ← Branch（逻辑）       │
│                                                         │
│   ┌─────────────┐    ┌─────────────┐                   │
│   │ ~/project   │    │ ~/project-wt│  ← Worktree       │
│   │  (main)     │    │  (feature)  │    （物理目录）   │
│   └─────────────┘    └─────────────┘                   │
│                                                         │
└─────────────────────────────────────────────────────────┘

关键点：
- Branch 决定"存什么代码"
- Worktree 决定"代码放在哪个文件夹"
- 一个 Branch 同时只能有一个 Worktree
```

### 2.2 核心：共享同一个 .git 仓库

**这是最重要的理解：**

```
所有 Worktree 共享同一个 .git 目录

┌─────────────────────────────────────────────────────────┐
│                      本地仓库                            │
│                    共享 .git/                            │
├─────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ ~/project    │  │ ~/project-wt │  │ ~/project-wt2│  │
│  │   (main)     │  │  (feature-A) │  │  (feature-B) │  │
│  │  你在这开发   │  │  AI在这开发   │  │  另一个AI    │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│         │                 │                 │          │
│         └─────────────────┴─────────────────┘          │
│                提交后，其他目录立即可见                  │
│                    不需要 pull！                        │
└─────────────────────────────────────────────────────────┘
```

**这就像两个人协作开发同一个项目：**
- 你在 `~/project` 修改 → AI 在 `~/project-wt` 能直接看到
- 不需要 push/pull，因为共享同一个本地仓库
- 各自独立工作，互不干扰

### 2.3 什么时候用 Worktree？

| 场景 | 推荐 | 原因 |
|------|------|------|
| 几分钟的小改动 | 只用 Branch | 切换成本低 |
| 只开发一个功能 | 只用 Branch | 没必要 |
| **开发中突然要修 Bug** | **Worktree** | 不打断当前工作 |
| **同时开发多个功能** | **Worktree** | 并行不冲突 |
| **让 AI 并行干活** | **Worktree** | 每个 AI 独立环境 |
| **大型重构/实验** | **Worktree** | 失败直接删目录 |

---

## 三、快速上手（3 分钟）

### 3.1 最简单的使用方式

**方式一：直接让 Claude Code 帮你创建**

```
帮我创建一个 worktree，分支名 feature/new-api
```

**方式二：复制命令**

```bash
# 创建
git worktree add ../my-app-feature -b feature/new-feature main

# 切换
cd ../my-app-feature

# 开发完成，合并回 main
git push -u origin feature/new-feature
gh pr create
```

### 3.2 最常用 4 个命令

```bash
# 创建新 worktree + 新分支
git worktree add ../项目名-分支名 -b 分支名 main

# 查看所有 worktree
git worktree list

# 删除 worktree
git worktree remove ../项目名-分支名

# 清理无效引用
git worktree prune
```

---

## 四、常用命令速查

### 4.1 创建

```bash
# 创建新分支 + worktree
git worktree add ../path -b new-branch main

# 基于现有分支创建 worktree
git worktree add ../path existing-branch

# 在特定 commit 创建（分离 HEAD）
git worktree add --detach ../path abc123
```

### 4.2 管理

```bash
# 列出所有 worktree
git worktree list

# 删除
git worktree remove ../path
git worktree remove --force ../path  # 强制删除（有未提交更改）

# 清理无效引用
git worktree prune

# 锁定/解锁
git worktree lock ../path
git worktree unlock ../path
```

---

## 五、完整工作流

### 5.1 创建 → 开发 → 合并 → 清理

```bash
# ═════════════════════════════════════════════════════════
# 1️⃣ 创建 Worktree
# ═════════════════════════════════════════════════════════
git worktree add ../my-app-feature -b feature/login main

# ═════════════════════════════════════════════════════════
# 2️⃣ 开发（在新目录）
# ═════════════════════════════════════════════════════════
cd ../my-app-feature

# 开发中...同步主干最新代码
git fetch origin
git merge origin/main   # 或 git rebase origin/main

# 提交
git add .
git commit -m "feat: 实现登录功能"

# ═════════════════════════════════════════════════════════
# 3️⃣ 合并（通过 PR）
# ═════════════════════════════════════════════════════════
git push -u origin feature/login
gh pr create --title "登录功能"

# PR 合并后...

# ═════════════════════════════════════════════════════════
# 4️⃣ 清理
# ═════════════════════════════════════════════════════════
cd ../my-app
git worktree remove ../my-app-feature
git branch -d feature/login
```

### 5.2 同步其他分支的更新

```bash
# 在 worktree 中同步主干

# 方式一：merge（保留完整历史）
git merge origin/main

# 方式二：rebase（更干净的历史）
git rebase origin/main

# 方式三：cherry-pick（只同步特定提交）
git cherry-pick abc123
```

### 5.3 什么时候清理？

| 时机 | 操作 |
|------|------|
| ✅ PR 已合并 | 立即删除 |
| ✅ 实验失败不想要 | 立即删除 |
| ❌ 还在开发中 | 不要清理 |
| ❌ PR 还在 review | 不要清理 |

---

## 六、wt 辅助脚本

### 6.1 什么是 wt？

`wt` 是一个简化 git worktree 操作的 shell 脚本，把复杂命令变短。

```bash
# 没有 wt：需要记住完整命令
git worktree add ../my-app-feature -b feature/login main

# 有 wt：更简单
wt new feature/login
```

**源码位置：** `~/.claude/skills/worktree-helper/wt` 或 `~/bin/wt`

<details>
<summary>📁 点击查看完整脚本代码</summary>

```bash
#!/bin/bash
# Git Worktree Helper for Claude Code
# 用法: wt <command> [args]

PROJECT_ROOT=$(git rev-parse --show-toplevel 2>/dev/null)

# 如果不在 git 仓库中，只显示帮助
if [ -z "$PROJECT_ROOT" ]; then
  echo "❌ 错误：当前目录不是 git 仓库"
  echo ""
  echo "请 cd 到一个 git 项目目录后再运行 wt 命令"
  exit 1
fi

PROJECT_NAME=$(basename "$PROJECT_ROOT")
WORKTREE_BASE="../${PROJECT_NAME}-wt"

usage() {
  echo "Git Worktree Helper"
  echo ""
  echo "用法:"
  echo "  wt new <branch>     创建新 worktree + 新分支"
  echo "  wt add <branch>     基于现有分支创建 worktree"
  echo "  wt list             列出所有 worktree"
  echo "  wt go <branch>      切换到指定 worktree 目录"
  echo "  wt rm <branch>      删除指定 worktree"
  echo "  wt clean            清理所有已合并的 worktree"
}

cmd_new() {
  local branch=$1
  local wt_path="${WORKTREE_BASE}/${branch//\//-}"

  echo "📦 创建新 worktree: $wt_path"
  echo "🌿 分支: $branch"

  git worktree add -b "$branch" "$wt_path" main 2>/dev/null || \
    git worktree add -b "$branch" "$wt_path" master 2>/dev/null || \
    git worktree add -b "$branch" "$wt_path" develop

  echo "✅ 创建成功!"
  echo "📁 路径: $wt_path"
}

cmd_list() {
  echo "📋 当前 Worktree 列表:"
  git worktree list
}

cmd_rm() {
  local branch=$1
  local wt_path=$(git worktree list | grep "${branch//\//-}" | awk '{print $1}')

  if [ -z "$wt_path" ]; then
    echo "❌ 找不到分支 $branch 的 worktree"
    exit 1
  fi

  echo "🗑️  删除 worktree: $wt_path"
  git worktree remove "$wt_path"
  echo "✅ 删除成功!"
}

cmd_clean() {
  echo "🧹 清理已合并的 worktree..."
  git worktree prune
  echo "✅ 清理完成!"
}

case "$1" in
  new|n)    cmd_new "$2" ;;
  list|l)   cmd_list ;;
  rm)       cmd_rm "$2" ;;
  clean)    cmd_clean ;;
  *)        usage ;;
esac
```

</details>

### 6.2 命令对比

| 原生命令 | wt 命令 | 说明 |
|---------|---------|------|
| `git worktree add ../project-feature -b feature/auth main` | `wt new feature/auth` | 创建 |
| `git worktree list` | `wt list` | 查看 |
| `git worktree remove ../project-feature` | `wt rm feature/auth` | 删除 |
| 手动 cd 到目录 | `wt go feature/auth` | 跳转 |

### 6.3 安装（可选）

不装也能用 worktree，装了只是更方便。

```bash
# 复制到 ~/bin
mkdir -p ~/bin
cp ~/.claude/skills/worktree-helper/wt ~/bin/
chmod +x ~/bin/wt

# 确保 ~/bin 在 PATH
echo 'export PATH="$HOME/bin:$PATH"' >> ~/.zshrc
source ~/.zshrc
```

### 6.4 使用方法

```bash
wt new feature/auth      # 创建新 worktree + 新分支
wt add develop           # 基于现有分支创建
wt list                  # 列出所有 worktree
wt go feature/auth       # 切换到指定 worktree
wt rm feature/auth       # 删除 worktree
wt clean                 # 清理无效引用
```

### 6.5 使用示例

```bash
$ wt new feature/login-api

📦 创建新 worktree: ../my-project-wt/feature-login-api
🌿 分支: feature/login-api
✅ 创建成功!
📁 路径: ../my-project-wt/feature-login-api
```

---

## 七、Claude Code 集成

### 7.1 让 Claude Code 自动使用 Worktree

直接在对话中说：

```
在隔离环境中帮我重构 auth 模块
```

或：

```
同时运行两个任务：
1. 在隔离环境中实现前端登录页面
2. 在另一个隔离环境中实现后端登录 API
```

### 7.2 Task Tool 参数

Claude Code 的 Task tool 支持 `isolation: "worktree"`：

```json
{
  "subagent_type": "general-purpose",
  "prompt": "实现用户认证功能",
  "isolation": "worktree"
}
```

### 7.3 实用提示词

| 场景 | 提示词 |
|------|--------|
| 创建隔离环境 | "在隔离环境中实现 XXX" |
| 并行任务 | "同时运行两个任务：XXX 和 YYY" |
| 指定目录 | "在 ../my-app-feature 目录中工作" |
| 安全实验 | "用 worktree 模式尝试重构 XXX" |

---

## 八、常见问题

### 8.1 Worktree 提交后，其他地方需要 pull 吗？

**不需要！** 所有 worktree 共享同一个 `.git`，提交后其他目录直接可见。

```bash
# 在 ~/project (main) 提交
git commit -m "修改"

# 在 ~/project-wt (feature) 直接就能看到
git log              # 已经有新提交
git merge main       # 直接合并，不需要 pull
```

### 8.2 同一分支能在多个 worktree 中使用吗？

**不能。** 一个分支同时只能有一个 worktree。

```bash
# ❌ 错误：main 已在主目录检出
git worktree add ../another main
# fatal: 'main' is already checked out at '/path/to/project'

# ✅ 正确：先创建新分支
git worktree add ../another -b new-branch main
```

### 8.3 如何解决依赖冲突？

每个 worktree 独立安装依赖：

```bash
cd ../my-app-feature
npm install   # 或 pnpm install
```

### 8.4 磁盘空间不够怎么办？

1. 删除不用的 worktree
2. 使用 `.worktreeinclude` 排除大文件

```
# .worktreeinclude
node_modules/
dist/
build/
*.log
```

### 8.5 忘记 worktree 路径怎么办？

```bash
git worktree list

# 输出示例：
# /Users/dev/my-app           abc123 [main]
# /Users/dev/my-app-feature   def456 [feature/login]
```

---

## 信息图总结

![Git Worktree 核心要点](https://aisdapp.aihe.space/typora/be8a8883-90cb-462f-bf2d-af1e7e0bb06b.png)

---

## 快速参考卡

```bash
# ═══════════════════════════════════════════════════
# 核心理解
# ═══════════════════════════════════════════════════
# - 所有 worktree 共享同一个 .git
# - 提交后其他目录立即可见，不需要 pull
# - 就像两个人协作开发同一个项目

# ═══════════════════════════════════════════════════
# 常用命令
# ═══════════════════════════════════════════════════
git worktree add ../path -b branch main   # 创建
git worktree list                          # 查看
git worktree remove ../path                # 删除
git worktree prune                         # 清理

# ═══════════════════════════════════════════════════
# 工作流
# ═══════════════════════════════════════════════════
创建 → 开发 → 同步主干 → 推送 → PR → 清理
```

---

*文档版本: 2.0*
*最后更新: 2026-02-21*
