# 增加新单元

已有题型只需在 [content/catalog.js](../content/catalog.js) 的 `window.COURSES` 数组里追加一个数据对象。可用当前单元作模板，保留已有课程和答题 ID。无需改 HTML、地图逻辑或打包配置。没有经过核实的单元不要创建空课程，选择器自动显示“即将开放”。

## 课程结构

| 字段 | 约定 |
| --- | --- |
| `id` | 全库唯一，建议用英文、数字、短横线。不同版本的教材使用不同 ID |
| `grade`、`term`、`subject`、`unit` | 年级整数 1–6，上册或下册，语文/数学/英语，单元正整数。四项合起来不得重复 |
| `edition`、`title`、`realm` | 教材版本、教材标题、地图名称 |
| `theme` | 可选。aurora 为极光雪境，sky 为同心浮城，harbor 为星潮商港。省略时使用原版地图 |
| `skills` | 本单元综合考核维度。英语为听、说、读、写。各项都须在 BOSS 关有题 |
| `requires` | 可选的前置单元 ID 数组。省略时自动要求同年级、同科目、同册已配置的较早单元通关。跨册时可手动指定。未录入的占位单元默认不挡路 |
| `guide` | 可选。由 [标题, 内容] 组成的数组，显示在训练场 |
| `vocab` | 可选。由 [拼写, 课内含义] 组成的数组，非核心词在末尾追加数字 1 |
| `rush` | 英语单元设为 true 开启疾风试炼和武器。准备至少 6 个不同词项、多个单词及情境配音 |
| `stages` | 顺序排列的小关和最后一个 BOSS。推荐四小关加一个 BOSS，与现有地图地标匹配 |

每关需填写 `id`、`name`、`kind`、`enemy`、`rule` 和非空 `questions`。使用 `drake` 冰封、`mage` 汲取、`golem` 石甲、`griffin` 灼烧、`boss` 分项护盾。规则说明应与机制一致。`loot` 可选，用 `blade`、`cloak`、`ring`、`scarlet`、`violet` 指定首通物品。重复获得不会重置强化等级。

### 关联学习材料

- 可选 `stage.lesson` 含 `goal` 与 `cards`。每张卡含 `title`、`example`、`tip`，有对应朗读则写 `audio`。BOSS 可加 `variants`，须与基础卷等长且四项分布一致，题号不能与基础卷重复。正式重打时换卷，复活战沿用错题原卷。
- `content/rush-lessons.js` 中 `RushLessons[unit.id]` 按词表原词映射分组、页码、记忆提示和可选口语情境，`RecallClues[unit.id]` 提供不露出答案的中文推理线索。建议每个词至少一条。
- `content/reader.js` 放 `ReaderData[unit.id]`，页码与正式题的 `page` 一致时可从错题返回精读。逐页配音见[精读维护说明](精读.md)。`content/festivals.js` 存放节日工坊数据，未配置的单元不会出现该入口。
- 新单元只添加数据及音频等对应资源。请保留旧单元的 ID、题目含义、页码及关联词条。有依赖课程时在 `requires` 写清前置关系。

现有第 2、6、7 单元分别用 content/unit2.js、 content/unit6.js、content/unit7.js 向同一个课程数组添加数据，精读、疾风和推理线索分别在同编号的 -study.js 中。极光接力、六尺巷和星潮集市的场景数据见 content/relay.js、 content/lane.js、content/market.js，均按单元 ID 索引。新单元可以复用既有题型与场景，在对应的数据文件追加条目。若另建文件，请在 index.html 中按依赖顺序加载并刷新缓存版本。请保留旧 ID 和既有课程的排列顺序。

## 题目格式

每题都有稳定的 `id`、`skill`、`type`、书页 `page`、题目 `prompt`、参考答案 `answer` 和讲解 `note`。ID 不要含斜线或冒号。题库来自本地受信任的课程文件。不得将不明来源的脚本直接粘入。

| type | 补充字段与判分 |
| --- | --- |
| choice | `choices` 必须包含正确答案，页面会洗牌。`passage` 可选阅读材料。`reading: true` 标记情节改写。加 `audio` 后必须听完才能作答。设置 `picture: true` 时各选项使用图片键 |
| echo | `audio` 与 `answer` 都是目标，`recall: true` 先给情境并隐藏答案。用 `Sound.evaluate` 的 `ok` 判定，允许轻微音近和小词遗漏。录音自评由听者判断 |
| input | 拼写、填空或短答案。去首尾空白，折叠连续空白，统一英文撇号。保留大小写，`also` 可给其他可接受答案 |
| order | `parts` 按正确顺序写，`answer` 为各部分用空格拼接。可设 `rows: true` 做句序题 |
| paragraph | `fields` 每行是 [带 ___ 的模板, 正解, 其他可接受答案…]。设 `sentences: true` 后第一项改为整句提示，忽略中英文逗号及末尾句号，每句都要匹配。仅适合有明确目标的仿写 |

`audio` 可给字符串，也可给对话字符串数组。现有本地合成示范在 `assets/voice/`，新内容未配置 MP3 时会调用浏览器英文朗读。可在同目录 `index.js` 增加文件映射。听图可用 `mooncake`、`red packet`、`stocking`、`moon`、`door`。全新插画或语音文件属于可选资源。

## 保存和验证

- 分别以课程 ID、关卡 ID、题目 ID 追踪进度。已经上线的题不要改变含义或复用 ID。涉及删题或重排关卡时，换新课程 ID 或先设计存档迁移。
- 新单元发布前复核页码、版本、语音、答案和讲解。BOSS 各项建议至少 5 题，门槛按题数乘以 80% 向上取整。
- 运行 `node tests/engine.cjs` 和 `python tests/play.py` 做回归，另检查新单元全部入口及解锁顺序。
- 语文、数学当前仅有筛选占位。既有选择、文本、排序等控件可以复用。将来确需全新交互时，扩展 `app.js` 的 `task`、`writing` 和 `engine.js` 的 `judge`。题面、参考答案和解析继续留在数据层。

