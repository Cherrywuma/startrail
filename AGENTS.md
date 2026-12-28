# 星痕远征 · 接手指南

Codex、Antigravity 和人工开发者共用本流程。游戏正式版在 main。下次接手先读 [进度](PROGRESS.md)，再到 **dev/3d-arena** 读取最新版进度和提交记录。主分支只记录发布时的状态。聊天、额度和未推送文件不会同步。

## 开始或恢复工作

1. 检查 git status -sb、git remote -v，确认仓库是 Cherrywuma/startrail。保护本地改动，不重置、不强推。
2. git fetch origin 后执行 git show origin/dev/3d-arena:PROGRESS.md 和 git log -5 --oneline origin/dev/3d-arena。检查 main 的新提交和在途分支。若开发分支已合并并删除，从 main 的进度继续。
3. 工作区干净时切到开发分支，git pull --ff-only origin dev/3d-arena。若已有其他人开发，从远端最新节点另建任务分支并通过 PR 汇合。遇到分歧先核对差异。
4. 阅读 [玩法](GAME_DESIGN.md)、[美术](ART_DIRECTION.md)、[对战](BATTLE_SYSTEM.md)、[学习](LEARNING_SYSTEM.md)。按用户最新指示选一个可验收目标。在开发分支先提交并推送 PROGRESS.md 的目标、涉及文件和验收条件。
5. 每完成一个小功能或需要停下时，把代码、测试、进度一并提交并推送。大任务分成可恢复的小步骤。用 git ls-remote origin refs/heads/dev/3d-arena 核对远端与本地 HEAD。无法推送时明确告知，不声称已交接。
6. 若上次标为进行中，先检查实际 diff、最近提交并重跑测试。状态过时以远端代码与复现结果为准。没有自动唤醒或自动接管。

## 发布

在仓库根目录执行 node --test tests/*.cjs。用本地静态服务器打开首页，分别验证二上和五上。联网改动需两台设备实测，听力需真机听到。将模拟、浏览器和真机结果分开记录。更新变更模块的缓存版本。通过相关验收后再合并到 main，核对 Pages 部署与正式网址。必要时用 git revert 撤回相应改动。

保留现有存档、错题和休息提醒。只提交相关文件，不上传孩子个人信息、密钥或未经授权的素材。
