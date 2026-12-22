# 星痕远征

手机竖屏优先的静态学习游戏。没有构建步骤，没有应用服务器，不需要注册或 API 密钥。所有角色、图标、场景和现有听说题音频均随仓库提供。

已开放 **江苏译林版五年级英语上册 Unit 2、6、7、8**。两名玩家首次进入都没有预设年级。语文人教版、数学苏教版、英语译林版均提供年级、科目、上/下册和单元筛选。尚无内容的位置只显示“即将开放”，占位编号不代表已核实的教材目录。

| 单元与家长核对单 | 地图与实操 | 进入条件 |
| --- | --- | --- |
| [Unit 2 · I feel good](docs/unit2.md) | 极光雪境 · 25 项词汇。在极光接力听音射门、把水滴拖到一只手、在另一只手写词、替换动词、接听队友来电。 | 直接进入 |
| [Unit 6 · Getting along with others](docs/unit6.md) | 同心浮城 · 24 项词汇。在六尺巷拼出提议、读给对方听，拖动两面墙，还要协商琴声和借笔问题。 | 直接进入 |
| [Unit 7 · Shopping smart](docs/unit7.md) | 星潮商港 · 22 项词汇。在星潮集市看清单、拖商品、开口问价、听金额、议价和找零。 | 本玩家通过 Unit 6 的 BOSS |
| [Unit 8 · We love festivals!](docs/unit8.md) | 节日地图 · 25 项词汇。节日工坊拼时间线、猜节日、练介词、写贺卡。 | 保留旧版独立入口 |

第 2、6、7 单元各有 12 页精读、30 张讲解卡、4 个常规关和 1 个综合 BOSS。每单元共 88 道题，包含两套轮换的 BOSS 题。首轮全对会遇到 68 道。支线随时可以练习，不发段位星。

[本轮部署交接](docs/Family部署.md) · [逐页精读与我的原书](docs/精读.md) · [玩法说明](docs/玩法改进.md) · [题库扩展指南](docs/content.md)

<img src="docs/u2-map.png" width="23%" alt="极光雪境"> <img src="docs/u2-kick.png" width="23%" alt="听音射门"> <img src="docs/u2-ink.png" width="23%" alt="听写 water"> <img src="docs/u2-call.png" width="23%" alt="队友来电">

<img src="docs/u6-map.png" width="23%" alt="第六单元同心浮城"> <img src="docs/u6-walls.png" width="23%" alt="六尺巷推墙"> <img src="docs/u7-map.png" width="23%" alt="第七单元星潮商港"> <img src="docs/u7-shop.png" width="23%" alt="星潮集市购物清单">

## 自由书写、宽松口语与家长确认

- **自由书写**　手写板没有横线和格子。可以写得大小不一、歪斜、连写，也可以把整个短语一次写完或分成几行。识别会拿笔迹和本题目标词比对，再和它的漏写、多写、换序、错字母逐一比较。笔迹更像目标词才给出，更像拼错的词就不给。
- **宽松口语**　容忍停顿、重复、常见儿童口音和漏读小词，说出主要关键词即可。金额错误、否定意思相反、换成别的词仍不通过。
- **家长确认通过**　先到大厅右上角「设置 → 家长管理」设置四位密码，两个玩家共用。口语和书写环节都有「家长确认通过」，每次输入密码只通过当前一题，照常计算奖励和进度。机器误判时，进入下一题之前仍可纠正，误扣的血量、连击和错题记录会恢复。听力、阅读和算账环节没有这个按钮。
- 每名玩家各自保留最近 200 次确认记录，可在「家长管理」查看。连续输错五次要等 30 秒。密码没有找回服务，只能防止孩子随手点过，不能防住会清除浏览器数据的人。忘记时清除 `startrail.guardian.v1` 这一项即可重设，不要清除全部网站数据，否则会丢失进度。

## 建议先试这三个任务

1. 在「课文精读」选第 2 单元 P25–27、第 6 单元 P75–77、第 7 单元 P87–89 或第 8 单元 P99–100。听完后关掉中文，遮词复述。内置文字为教学重述，音频为本地合成配音。「我的原书」可以导入本机书页照片，也能粘贴课文原文逐句点读。
2. 到「听写营」练三个词。先双向认词，开口读，再把整个单词写在同一行。已经会的词可以用「线索挑战」检验，只根据情境自己说、默写，最后才出现英文选项。同一个词认、读、写均通过才计入武器库，累计 1、3、6 项可用星火枪、逐月弓、破晓剑。武器用于战斗演出，不能提高答题正确率。
3. 在「节日工坊」拖动线索、排两条时间线、选介词、写贺卡并遮住英文讲给别人猜。「疾风试炼」则把听音点词、辨义、移动、口头表达和延迟听写放在一局里。训练场能看每项进度。默认累计练习 15 分钟后，在回合或活动之间休息 2 分钟，设置中可以切换时长。

## 本地试玩

直接打开 [index.html](index.html) 可体验静态游戏。完整语音和持久存档测试建议使用同一浏览器、同一 localhost 地址。不同浏览器对本地 file 地址的麦克风与存储处理不同。

在项目根目录用 Python 3 预览静态文件。

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

电脑访问 [http://127.0.0.1:8765/](http://127.0.0.1:8765/)。用 Ctrl+C 停止预览。这个地址仅供本机访问。手机建议使用下方 GitHub Pages 生成的 HTTPS 地址，能正常请求麦克风。运行游戏本身不需要 Python。

1. 点左上角头像切换玩家或改昵称。选择 **五年级 → 英语 → 上册 → Unit 2 → 开始远征**。初始大厅也有直达按钮。已选旧单元时，点「单元」切换。直达链接 [第 2 单元](http://127.0.0.1:8765/#play=yl-2026-5a-2)、[第 6 单元](http://127.0.0.1:8765/#play=yl-2026-5a-6) 和 [第 7 单元](http://127.0.0.1:8765/#play=yl-2026-5a-7) 保留解锁检查。
2. 点击亮起的地图节点。进入听力和跟读题会自动播放一遍，点「再听一次」可重播，不用听完就能作答。口语可跟读或根据情境直接表达。连词成句和排序用点选，点已选词块可撤回。拼写区分大小写。
3. 每次答对积攒一格星能，花两格可以发动一次强袭或格挡。连续三次命中必暴击。敌人有通关保护，战斗面板会说明被结界吸收的伤害。
4. 退出战斗用左上角返回按钮。已经提交的答案和战斗状态逐题保存，重进地图点“继续战斗”。尚未提交的文字、词块排列和临时录音不会保留。
5. 训练场可听读本单元词汇、查看课文手册和分项正确率。错题本可补练或主动复习。右侧宝箱和徽章领取任务与成就奖励。英雄页面装备、强化和换肤。排行榜可查看段位与赛季奖励。

## 地图与判定

下表以第 8 单元为例。四个单元的主线共用判定规则。

| 关卡 | 敌人和机制 | 训练内容 | 首次通关 |
| --- | --- | --- | --- |
| 霜晶之门 · 12 题 | 冰晶飞龙，破冰回血 | 听音选图、辨词、对话与辅音组合 | 逐星护符 |
| 回声港湾 · 12 题 | 魅影法师，吸血与两连破咒 | 单词、短语、句子跟读和情境表达 | 苍穹战甲 |
| 铭文遗迹 · 12 题 | 磐岩巨像，两层石甲 | 课文情节理解、比较家庭习俗、辨析线索 | 晨曦指环 |
| 焰羽高塔 · 12 题 | 炎羽狮鹫，灼烧与灭火 | 整词手写、连词成句、排序、时间词仿写 | 赤焰骑士皮肤 |
| 蚀月王庭 · 每套 20 题 | 蚀月魔龙，四项独立护盾，随破盾增强反击 | 两套交替，每套听说读写各 5 题 | 月华剑圣皮肤 |

- 小关至少 80% 且生命未归零才合格。BOSS 每一项独立要求 4/5。剩余题目全对也不能达标时，本轮提前判负，不能靠装备或暴击跳过。
- 所有错题按题目分别累计连续正确次数，连对两次才消灭，再错则该题归零。已达到正确率但有错题时，补完才发奖励。未达标或战败时，补完还须重打。复活战不重复升降星。已通关的关卡重玩失败不会撤销历史通关。
- 两个玩家按本机总星数排名，同星比较经验。每场正式胜利升一星、失败掉一星，最低零星。每五星晋升，依次为倔强青铜、秩序白银、荣耀黄金、尊贵铂金、永恒钻石、至尊星耀、最强王者。王者继续积星。
- 使用设备本地日期。每日任务零点更新。每自然月一个赛季，参加过正式结算的玩家月末保留一半星数，向下取整。下月可按赛季最高段位领取 100–400 金币。
- 浏览器用 localStorage 的 `startrail.v1` 保存两份本地档案，家长密码单独保存在 `startrail.guardian.v1`。不联网同步，不跨设备排名。更换浏览器、网址、端口、清除数据或退出隐私模式可能找不到原档案。请避免同时打开多个标签页操作同一存档。

## 教材、语音与判分边界

[南京市政府换版报道](https://www.nanjing.gov.cn/zzb/ywdt/msxx/202608/t20260824_5898135.html)说明换版时间。[2026 秋教材公开文本](https://www.yeyulingfeng.com/wendang/91754140.html)是出题依据，另用[同步词汇资料](https://zy.21cnjy.com/26031223)交叉核对。未取得出版社该册版权页和原声，具体印次仍需与学校用书核对。第 2 单元 P30 听力、第 6 单元 P80 台词对应关系、第 7 单元 P90 插图价签以及 P92、P95、P104 部分听力答案没有可靠原始材料。相应位置用已标明的改编练习或提示，详细说明见上方各单元核对单。

- 练习依照教材的词汇、句型和课文事实设计，页面标注书页。阅读有情节改写和线索卡，仿写有明确提示。写作按预设句式和可接受变体逐句判定，未覆盖任意自由作文。第 2 单元练习描述心情、解释原因、给建议和第三人称单数，第 6 单元练习 Why not 与 Why don’t we，第 7 单元练习问价、单复数和复合数词，第 8 单元练习节日故事顺序与介词 in、on、at。
- 英语示范是 Microsoft Zira 美式英语合成 MP3，非出版社录音。浏览器允许音频播放后才会响起音乐。右上角音量按钮只控制背景乐和战斗音效。语音朗读可单独慢放。
- 浏览器的语音识别可能联网处理语音。识别分表示转写文字的匹配程度，不能衡量音素发音。轻微音近、漏冠词和重复可容错。主线第一次识别没通过可再读一次。没有识别服务时用录音回放自评，录音不进存档。没有麦克风时可请家长听读后输入密码确认。武器训练要有语音识别或有效录音回放。自评依赖诚实判断。
- 手写模型随网页提供，笔迹在浏览器内识别，不上传。用手指或触控笔写整词，再核对候选。合成笔迹测试中，潦草、相连、分行和手写体字形约九成以上能通过，约 3% 的拼错会漏过，乱画全部拦住。这不是儿童真实笔迹的准确率。字母全部相连的成人花体草书大多认不出，这时请用键盘或家长确认。模型开发脚本在 `tools/`，游戏运行无需安装机器学习依赖。
- 分项正确率可用来发现近期弱项。实际学习效果还需要通过一段时间后的独立测验核对。

## 部署到 GitHub Pages

已有网站请遵循[本轮增量交接](docs/Family部署.md)，沿用原网址。以下步骤适用于首次发布。

本地项目已按仓库根目录发布准备，所有资源都使用相对路径。仅在准备公开发布时执行以下操作，发布前请核对教材和资源的使用范围。

1. 在 GitHub 建立一个空仓库，例如 `startrail`。使用 GitHub Free 时可选择公开仓库。保留仓库根目录的 `index.html`、`.nojekyll` 和所有资源目录。
2. 在项目根目录执行以下命令，将地址中的 `YOUR-NAME` 和仓库名换成自己的。若是自行拷贝的目录且没有 Git 元数据，先执行 `git init -b main`。已存在 origin 时无需重复添加。
   
   ```powershell
   git add .nojekyll index.html style.css engine.js app.js assets content
   git commit -m "Publish Startrail and Yilin 5A Units 2, 6, 7 and 8"
   git remote add origin https://github.com/YOUR-NAME/startrail.git
   git push -u origin main
   ```
3. 打开仓库 **Settings → Pages → Build and deployment → Source → Deploy from a branch**，分支选 **main**，目录选 **/(root)**，点 **Save**。[GitHub 官方发布源说明](https://docs.github.com/zh/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
4. 在 Actions 查看 Pages 部署结果。完成后从 Settings → Pages 打开站点，通常为 `https://YOUR-NAME.github.io/startrail/`。用手机系统浏览器访问该 HTTPS 链接，点击开始并按需允许麦克风。以后推送到 main 会自动重新发布。

## 目录与回归测试

| 路径 | 作用 |
| --- | --- |
| `index.html`、`style.css`、`app.js` | 静态入口、界面布局、交互与本地存档 |
| `engine.js` | 战斗、判分、复活、段位与奖励逻辑 |
| `content/` | 课程、题库、词汇、讲解卡、精读、线索挑战与工坊数据 |
| `assets/` | 本地场景、SVG 角色与图标、粒子、音乐和语音 |
| `docs/` | 教材核对单、扩展说明、美术记录 |
| `tests/` | 规则回归、完整触屏流程和浏览器重启测试 |

测试需要 Node.js 18+、Python 3、Playwright 和 Chromium。只在首次准备测试环境时安装后两项。

```powershell
python -m pip install playwright
python -m playwright install chromium
node --test tests/engine.cjs tests/voice.cjs tests/unit6.cjs tests/unit6-voice.cjs tests/unit7.cjs tests/unit2.cjs tests/voice-assets.cjs tests/softvoice.cjs
python tests/parent_main.py
python tests/parent_extras.py
python tests/freeink.py
python tests/ink_quality.py
python tests/unit2.py
python tests/relay.py
python tests/unit2_practice.py
python tests/rush.py --unit2
python tests/unit6.py
python tests/lane.py
python tests/unit6_practice.py
python tests/rush.py --unit6
python tests/unit7.py
python tests/market.py
python tests/unit7_practice.py
python tests/rush.py --unit7
python tests/play.py
python tests/reopen.py
python tests/ink.py
python tests/arsenal.py
python tests/rush.py
python tests/festival.py
python tests/reader.py
```

浏览器测试自己启动临时本机预览，使用独立档案。完整通关使用 Chromium 手机视口、真实音频播放、虚拟麦克风和模拟识别转写。重启测试另开持久化临时档案，关闭浏览器后重开，并用引擎推进到 BOSS 写作阶段验证拦截。测试不改动日常浏览器存档。

## 增量包复核

本地保留 Unit2-update.zip 历史压缩包时，可以使用以下命令重新打包和验证。普通部署无需运行。打包脚本以 Unit2-update.zip 为基线生成补丁，在临时目录试装并对比全部网站文件，不改动旧压缩包。浏览器测试先用旧版生成两名玩家的存档，在同一网址实际应用补丁，然后检查进度、装备、段位、错题本、原书数据和未完成的战斗，再设置家长密码并确认一题。

```powershell
python tools/package_family.py
python tests/upgrade_family.py
```
