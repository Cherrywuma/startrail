# 星痕远征

手机竖屏的学习闯关游戏，有语文、数学和英语。纯静态网页，没有构建步骤，不需要服务器、注册或密钥。网址：<https://cherrywuma.github.io/startrail/>

已开放江苏译林版五年级英语上册（2026 秋新版）全部 8 个单元，共 96 页、104 关。第 7 单元在通过第 6 单元后开放，其余单元可直接进入。

五年级下册（**旧版课本，预习用**）三科也已开放，大厅点「去五下」切换：

- 英语 译林版：8 个单元 80 页，88 关。公开的旧版样书只到第 46 页，第一到第四单元按样书的故事和语法改写；**第五到第八单元按旧版目录编写，没有逐页核对**。
- 数学 苏教版：6 个单元，34 道母题，40 关。「因数与倍数」在新版里已移到五上，所以不重复；「整理与复习」就是综合复习。
- 语文 统编版：8 个单元，31 课，39 关。《金字塔》在新版里已移到五上，所以不重复。公开的样书只到第 44 页左右，后面的单元按目录编写。
- 三科各有一个综合复习。编号带 `old-5b`，和五上的存档互不影响。

截至 2026-12-23，国家中小学智慧教育平台上的五下仍是旧版。新版公开后要重新对齐。

苏教版五年级数学上册（2026 秋新版）8 个单元和综合复习也已开放，共 48 道母题、57 关，全部可以直接进入。大厅的「去数学」「去英语」可以切换。

统编版五年级语文上册（2026 秋新版）8 个单元和综合复习也已开放，共 37 课、46 关。

## 综合复习

语文、数学、英语各有一个综合复习，大厅单元按钮下面的金色按钮直接进入，不用先通关别的单元。

- 语文 4 关、数学 6 关，加一场 12 题以上的全册大考。每道题都标着来自哪个单元、哪一课。
- 英语 4 关，两个单元一关，加一场八个单元都考到的全册大考。
- 三科都会先考孩子错过的题。复习时做对了，原单元错题本里的同类题会记为已掌握。
- 英语复习在 `content/review.js`，不含新句子，全部取自八个单元，所以沿用已有语音。

## 听写默写大会

网址：<https://cherrywuma.github.io/startrail/dictation/>，大厅也有按钮。在 `dictation/` 文件夹，独立运行。

- 语文五上第五单元：词语听写、说明方法和中心思想、全册古诗文上句接下句、古诗手法和感情。英语 Unit 8：单词、短语、Story time、Cartoon time、in / on / at。
- 可以在屏幕上写，也可以在纸上写。**机器不判字**，最后对照标准答案，由人点对错。全对有大爆发，错题下次可以单独重写。写到一半退出会自动保存。
- Story time 是按课文改写的句子，不是逐字原文。要默写原文，用「把课本原文加进来默写」粘贴，只存在本机。
- 词语按课文内容选，没有和新版课本的词语表核对。内容在 `dictation/data.js`，一行一题。
- 存档是 `dictation.v1` 和 `dictation.now`，和闯关存档分开。中文和少量英文配音由 Kokoro 合成，其余英文沿用 `assets/voice`。标准字笔画来自 hanzi-writer-data。

## 怎么玩：语文

一关学一课，不限时。

1. 看图学方法：课文脉络图、这一课的阅读方法、易错字的田字格。
2. 方法试练，再做字词、读懂课文、换一段新文字三种题。
3. 验收：没有提示，方法、课文或字词、新文字各一题，连续答对 3 道才通关。

- 题型有选择、给情节排顺序、点字默写古诗。
- 每道题都有三步讲解：想方法、找线索（黄色的词）、讲道理。做错会打开讲解，同类题要连续答对 2 道。
- 选项长短调过，专挑最长的蒙不过去。

## 怎么玩：数学

一关练一道母题，不限时。

1. 看图学母题：一步一步的图和文字。
2. 自己做母题，再做三道变式：换个样子、反过来问、放进生活里。不会可以先看讲解，看完换一道新题。
3. 验收：没有提示，新题连续答对 3 道才通关。错一道就从头数。

- 做错会说明可能错在哪里，再打开这道题的图解。同类题要连续答对 2 道才能往下走。
- 每道题的数字都是随机生成的，图和讲解跟着数字变，背答案没有用。
- 做错的原题存进错题本，可以再看讲解、再练。训练场里能随时看全部母题图解。
- BOSS 关把本单元母题全部考一遍。

## 怎么玩：英语

每个单元 13 关：课本一页一关，最后一关是 BOSS。点一次「开始战斗」并允许麦克风，之后不用按任何说话按钮。

| 环节 | 孩子要做的事 |
| --- | --- |
| 单词热身 | 听、大声读、听音选中文 |
| 举一反三 | 词组 → 课文式例句 → 换个词说 → 换个情境说 |
| 限时对话 | 对方说上一句，自动开始听，孩子及时说下一句 |
| 英译中 | 听英文选中文，按顺序拼出中文句子 |
| 必杀一击 | 看中文和提示，说出本页其余句子 |

- 单词 5 秒内开口，句子 8 秒内开口。没及时说掉一颗心，并重听示范再试一次。三颗心掉完就失败，可以马上重来。
- 首次打一关会显示完整英文，重打时只露出第一个词。每关打两遍，两边的台词都会轮到孩子。
- 按住人物可以拖动。每隔几句有一次躲避，躲开红圈，捡能量和金币。能量满五格，下一击自动变成必杀。
- 离开页面、来电或麦克风断开会暂停，不算失败。
- 选错和没及时说的内容进入错题本，可以直接重练。

支线有单词营、疾风试炼、节日工坊、六尺巷、星潮集市和极光接力，都不需要书写或密码。

## 出声就算过关

网页只在手机本地判断有没有人在说话：比环境声响、有人声的音高、持续足够时间。静音、敲桌子和风扇声不算。**不录音、不保存、不上传，也不判断发音准不准或说的是不是这句话。** 旁边电视或别人的说话声也可能被算作出声，请在安静的地方玩。麦克风不能用时可改成点「我说好了」。

## 语文内容

单元、课题和页码按[国家中小学智慧教育平台](https://basic.smartedu.cn/)上的新版教材。平台公开的样书只到第 44 页，第一、二单元和第三单元的课文对照过样书；**第三单元后面的口语交际、习作、语文园地，以及第四到第八单元没有逐页核对**，请和学校用书对照。第四、六、七、八单元的「日积月累」对照过新闻报道里的书页照片。

题目全部原创。现代课文只转述，不摘录；古诗文是公有领域作品。题目在 `content/chinese-1.js` 到 `chinese-6.js`（4 到 6 是五下），一行一道题，格式写在 `content/chinese-kit.js` 开头。语文和数学共用 `assets/math.js` 的战斗。

## 数学内容

单元和课时按[国家中小学智慧教育平台](https://basic.smartedu.cn/)上新版教材的目录编排。平台公开的样书只到第 41 页，所以第一、二单元和第三单元前半对照过书上的例题类型，**第三单元后半到第八单元是按目录标题和课程标准编写的，没有逐页核对**，请和学校用书对照。「小数点搬家」是为小数乘除准备的基础关。题目全部原创，没有搬用课本原题和插图。

题目在 `content/math-1.js` 到 `math-5.js`（4 和 5 是五下），画图工具在 `content/math-kit.js`，战斗在 `assets/math.js`。一道母题就是一个函数，返回题目、答案、常见错因和分步图解。

## 英语内容与语音

[南京市政府换版报道](https://www.nanjing.gov.cn/zzb/ywdt/msxx/202608/t20260824_5898135.html)说明换版时间。[2026 秋教材公开文本](https://www.yeyulingfeng.com/wendang/91754140.html)是出题依据，另用[同步词汇资料](https://zy.21cnjy.com/26031223)交叉核对。未取得出版社该册版权页和原声，具体印次仍需与学校用书核对。第 2 单元 P30 听力、第 6 单元 P80 台词对应关系、第 7 单元 P90 插图价签以及 P92、P95、P104 部分听力答案没有可靠原始材料。相应位置用已标明的改编练习或提示，详细说明见上方各单元核对单。

- 课文内容是按教材词汇、句型和情节的改写，不是课本原文。每页的句子、中文和切块在 `content/quest.js` 与 `content/*-study.js`、`content/reader.js`。第 1、3、4、5 单元各用一个文件 `content/unit1.js` 等，格式说明在 `content/build.js` 开头，新增单元照此编写，再加进 `index.html` 并运行 `tools/build_voice.py`。
- 英文示范是合成的美式语音，主声 Jenny，对话的另一方 Andrew，由 `tools/build_voice.py` 生成。多音词按课文意思指定读音，例如 bow 读作蝴蝶结。

## 存档

进度保存在浏览器的 `startrail.v1`，新关卡进度在每名玩家的 `quest` 里。旧版的金币、装备、段位、错题和通关记录全部保留。以前的家长密码 `startrail.guardian.v1` 和原书照片 `startrail.textbook` 不再使用，但不会被删除。换浏览器或清除网站数据会找不到存档。

## 本地试玩

在项目根目录用 Python 3 预览静态文件。

```powershell
python -m http.server 8765 --bind 127.0.0.1
```

电脑访问 [http://127.0.0.1:8765/](http://127.0.0.1:8765/)。用 Ctrl+C 停止预览。这个地址仅供本机访问。手机建议使用下方 GitHub Pages 生成的 HTTPS 地址，能正常请求麦克风。运行游戏本身不需要 Python。

## 部署到 GitHub Pages

以下步骤适用于首次发布。改动脚本或样式后，把 `index.html` 里的 `?v=` 换成新值，手机上的旧页面会自动换新。

本地项目已按仓库根目录发布准备，所有资源都使用相对路径。仅在准备公开发布时执行以下操作，发布前请核对教材和资源的使用范围。

1. 在 GitHub 建立一个空仓库，例如 `startrail`。使用 GitHub Free 时可选择公开仓库。保留仓库根目录的 `index.html`、`.nojekyll` 和所有资源目录。
2. 在项目根目录执行以下命令，将地址中的 `YOUR-NAME` 和仓库名换成自己的。若是自行拷贝的目录且没有 Git 元数据，先执行 `git init -b main`。已存在 origin 时无需重复添加。
   
   ```powershell
   git add .nojekyll index.html style.css engine.js app.js assets content
   git commit -m "Publish Startrail and Yilin 5A"
   git remote add origin https://github.com/YOUR-NAME/startrail.git
   git push -u origin main
   ```
3. 打开仓库 **Settings → Pages → Build and deployment → Source → Deploy from a branch**，分支选 **main**，目录选 **/(root)**，点 **Save**。[GitHub 官方发布源说明](https://docs.github.com/zh/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
4. 在 Actions 查看 Pages 部署结果。完成后从 Settings → Pages 打开站点，通常为 `https://YOUR-NAME.github.io/startrail/`。用手机系统浏览器访问该 HTTPS 链接，点击开始并按需允许麦克风。以后推送到 main 会自动重新发布。

## 目录与测试

| 路径 | 作用 |
| --- | --- |
| `app.js`、`engine.js` | 大厅、地图、存档、奖励规则 |
| `assets/quest.js` | 限时对话战斗 |
| `assets/math.js`、`content/math-*.js` | 数学战斗、母题和图解 |
| `assets/sound.js` | 音乐、语音播放、出声检测 |
| `content/` | 课程、词汇、台词和翻译 |
| `tools/build_voice.py` | 生成语音，需要 `edge-tts` 和 FFmpeg |

测试需要 Node.js 18+、Python 3、Playwright 和 Chromium。

```powershell
node --test tests/review.cjs tests/chinese.cjs tests/math.cjs tests/new-units.cjs tests/engine.cjs tests/quest-content.cjs tests/unit2.cjs tests/unit6.cjs tests/unit7.cjs
python tests/voice_files.py
python tests/quest.py 8 0 12   # 五下写 x8 0 10
python tests/rules.py
python tests/maths.py wrong 1 2 3 x1
python tests/maths.py cwrong c1 c2 c3 xc1
python tests/review.py 0 4
python tests/review.py home
python tests/modes.py
```

`tests/quest.py` 后面的数字是单元、起始关和结束关。`tests/voice_detect.py` 用真实声音文件检查出声检测，`tests/old_save.py` 用上一版网站检查旧存档。
