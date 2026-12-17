// 仅存放课程数据。每个单元都是独立的对象，格式见 docs/content.md。
window.COURSES = [
  {
    "id": "yl-2026-5a-8",
    "rush": true,
    "grade": 5,
    "term": "上册",
    "subject": "英语",
    "unit": 8,
    "title": "We love festivals!",
    "edition": "译林版 · 2026 秋",
    "realm": "星落浮境",
    "guide": [
      ["P94–95 · 节日", "围绕人们怎样庆祝节日，认识元旦、春节、中秋、重阳、圣诞和端午。"],
      ["P96–97 · 端午节", "May or June · dragon boat races · zongzi。故事里分享了粽子，鸭子也喜欢。"],
      ["P98 · 语音", "sk → sky，sp → spending，st → standing / stop。连读时不要在两个辅音间加元音。"],
      ["P99 · 春节", "一月或二月。节前扫屋、贴福。除夕在家聚餐吃饺子。孩子收到长辈的红包，初一看舞狮。"],
      ["P100–101 · 英国圣诞节", "十二月。节前买礼物、买树，平安夜在床上挂袜子，圣诞日早起拆礼物、吃火鸡。比较两家人的准备和活动。"],
      ["P102–103 · 介词", "in 加月份或地点，on 加具体某一天或前夜，at this festival 指节日期间。重阳通常在十月。中秋在九月或十月，吃月饼、赏月。"],
      ["P104–105 · 节日介绍", "写出喜欢的节日、月份、活动、食物和理由。用 Before、On、Then 串起节日活动是本游戏的仿写练习。"]
    ],
    "skills": [
      "听",
      "说",
      "读",
      "写"
    ],
    "vocab": [
      [
        "May",
        "五月"
      ],
      [
        "June",
        "六月"
      ],
      [
        "January",
        "一月"
      ],
      [
        "February",
        "二月"
      ],
      [
        "September",
        "九月"
      ],
      [
        "October",
        "十月"
      ],
      [
        "December",
        "十二月"
      ],
      [
        "about",
        "关于，对于"
      ],
      [
        "or",
        "或者"
      ],
      [
        "before",
        "在……以前"
      ],
      [
        "door",
        "门"
      ],
      [
        "lion dance",
        "舞狮"
      ],
      [
        "have a good time",
        "过得愉快"
      ],
      [
        "open",
        "打开，撕开"
      ],
      [
        "mooncake",
        "月饼"
      ],
      [
        "moon",
        "月亮"
      ],
      [
        "China",
        "中国"
      ],
      [
        "festival",
        "节日",
        1
      ],
      [
        "sky",
        "天空",
        1
      ],
      [
        "dragon boat race",
        "龙舟比赛",
        1
      ],
      [
        "red packet",
        "红包",
        1
      ],
      [
        "hang",
        "挂",
        1
      ],
      [
        "stocking",
        "圣诞袜",
        1
      ],
      [
        "turkey",
        "火鸡肉，火鸡",
        1
      ],
      [
        "activity",
        "活动",
        1
      ]
    ],
    "stages": [
      {
        "id": "ice",
        "name": "霜晶之门",
        "kind": "drake",
        "enemy": "冰晶飞龙",
        "rule": "冰霜反击 · 答错后陷入冰封，下次命中解冻并恢复 8 点生命。",
        "loot": "blade",
        "questions": [
          {
            "id": "ice1",
            "skill": "听",
            "type": "choice",
            "page": 113,
            "prompt": "听音选图 · 找到对应的物品",
            "answer": "mooncake",
            "note": "mooncake 是月饼。moon 是月亮，cake 是糕点。",
            "audio": "mooncake",
            "choices": [
              "mooncake",
              "red packet",
              "stocking"
            ],
            "picture": true
          },
          {
            "id": "ice2",
            "skill": "听",
            "type": "choice",
            "page": 113,
            "prompt": "听音选词 · 听到的是哪个月？",
            "answer": "June",
            "note": "June 是六月。端午节在五月或六月。",
            "audio": "June",
            "choices": [
              "June",
              "January",
              "May",
              "February"
            ],
            "picture": false
          },
          {
            "id": "ice3",
            "skill": "听",
            "type": "choice",
            "page": 96,
            "prompt": "听对话 · 端午节在哪两个月之一？",
            "answer": "May / June",
            "note": "听 or 两侧的月份，五月或六月。",
            "audio": [
              "What do you know about the Dragon Boat Festival?",
              "It's in May or June."
            ],
            "choices": [
              "May / June",
              "January / February",
              "September / October"
            ],
            "picture": false
          },
          {
            "id": "ice4",
            "skill": "听",
            "type": "choice",
            "page": 98,
            "prompt": "听词辨音 · 选出开头的辅音组合",
            "answer": "sk",
            "note": "sky 的开头是 sk，注意连读时中间不加元音。",
            "audio": "sky",
            "choices": [
              "sk",
              "sp",
              "st"
            ],
            "picture": false
          },
          {
            "id": "ice5",
            "skill": "听",
            "type": "choice",
            "page": 99,
            "prompt": "听音选图 · 选出故事里的物品",
            "answer": "red packet",
            "note": "春节时，孩子从父母、祖父母那里得到红包。",
            "audio": "red packet",
            "choices": [
              "red packet",
              "moon",
              "door"
            ],
            "picture": true
          },
          {
            "id": "ice6",
            "skill": "听",
            "type": "choice",
            "page": 98,
            "prompt": "听词辨音 · 选出开头的辅音组合",
            "answer": "sp",
            "note": "spending 和 spring 都以 sp 开头。",
            "audio": "spending",
            "choices": [
              "sp",
              "st",
              "sk"
            ],
            "picture": false
          },
          {
            "id": "ice7",
            "skill": "听",
            "type": "choice",
            "page": 113,
            "prompt": "听音选词 · 找到对应的词组",
            "answer": "dragon boat race",
            "note": "端午节的比赛是龙舟赛，舞狮是文中春节的活动。",
            "audio": "dragon boat race",
            "choices": [
              "dragon boat race",
              "lion dance",
              "red packet"
            ],
            "picture": false
          }
        ]
      },
      {
        "id": "mist",
        "name": "回声港湾",
        "kind": "mage",
        "enemy": "魅影法师",
        "rule": "汲取之咒 · 失误让法师吸收 16 点生命，连续两次命中可打出破咒暴击。",
        "loot": "cloak",
        "questions": [
          {
            "id": "mist1",
            "skill": "说",
            "type": "echo",
            "page": 98,
            "prompt": "听示范，再跟读",
            "answer": "stop",
            "note": "连读 st，注意词尾的 p。",
            "audio": "stop"
          },
          {
            "id": "mist2",
            "skill": "说",
            "type": "echo",
            "page": 98,
            "prompt": "听示范，再跟读",
            "answer": "sky",
            "note": "将 sk 连起来读，再带出后面的元音。",
            "audio": "sky"
          },
          {
            "id": "mist3",
            "skill": "说",
            "type": "echo",
            "page": 98,
            "prompt": "听示范，再跟读",
            "answer": "spending",
            "note": "开头的 sp 连读，注意结尾的 -ing。",
            "audio": "spending"
          },
          {
            "id": "mist4",
            "skill": "说",
            "type": "echo",
            "page": 99,
            "prompt": "听示范，再跟读",
            "answer": "lion dance",
            "note": "两个词一起说，意思是舞狮。",
            "audio": "lion dance"
          },
          {
            "id": "mist5",
            "skill": "说",
            "type": "echo",
            "page": 96,
            "prompt": "听示范，再跟读",
            "answer": "It's in May or June.",
            "note": "注意两个表示月份的词，别漏掉中间的 or。",
            "audio": "It's in May or June."
          },
          {
            "id": "mist6",
            "skill": "说",
            "type": "echo",
            "page": 95,
            "prompt": "听示范，再跟读",
            "answer": "How do you celebrate festivals?",
            "note": "用 How 提问，询问庆祝节日的方式。",
            "audio": "How do you celebrate festivals?"
          }
        ]
      },
      {
        "id": "stone",
        "name": "铭文遗迹",
        "kind": "golem",
        "enemy": "磐岩巨像",
        "rule": "岩石壁垒 · 巨像有两层石甲，每次命中摧毁一层。破甲后伤害提高一半。",
        "loot": "ring",
        "questions": [
          {
            "id": "stone1",
            "skill": "读",
            "type": "choice",
            "page": 97,
            "prompt": "读故事线索 · 谁也喜欢他们分享的食物？",
            "answer": "鸭子",
            "note": "故事结尾，鸭子也对粽子感兴趣。",
            "passage": "Bobby has zongzi to share. The ducks like the food too!",
            "reading": true,
            "choices": [
              "鸭子",
              "舞狮队",
              "家长"
            ]
          },
          {
            "id": "stone2",
            "skill": "读",
            "type": "choice",
            "page": 99,
            "prompt": "根据课文，哪一项在春节之前完成？",
            "answer": "贴福字",
            "note": "before 指在……之前。春节前扫屋、贴福，初一看舞狮。",
            "passage": "The family cleans the house and puts fu on the doors before the Spring Festival. They eat together on New Year’s Eve. They see a lion dance on New Year’s Day.",
            "reading": true,
            "choices": [
              "贴福字",
              "看舞狮",
              "吃年夜饭"
            ]
          },
          {
            "id": "stone3",
            "skill": "读",
            "type": "choice",
            "page": 99,
            "prompt": "判断 · 文中红包只来自父母。",
            "answer": "错误",
            "note": "and 连接两组家人，还有祖父母。",
            "passage": "red packets ← parents and grandparents",
            "choices": [
              "错误",
              "正确"
            ]
          },
          {
            "id": "stone4",
            "skill": "读",
            "type": "choice",
            "page": 100,
            "prompt": "故事里，孩子们把圣诞袜挂在哪里？",
            "answer": "床上",
            "note": "原文地点是 on our beds。",
            "passage": "The children hang their stockings on their beds on Christmas Eve. They open gifts and eat turkey the next day.",
            "reading": true,
            "choices": [
              "床上",
              "门上",
              "圣诞树上"
            ]
          },
          {
            "id": "stone5",
            "skill": "读",
            "type": "choice",
            "page": 102,
            "prompt": "选词填空 · ___ December",
            "answer": "in",
            "note": "在某个月份用 in。",
            "passage": "",
            "choices": [
              "in",
              "at",
              "on"
            ]
          },
          {
            "id": "stone6",
            "skill": "读",
            "type": "choice",
            "page": 102,
            "prompt": "选词填空 · ___ Chinese New Year’s Eve",
            "answer": "on",
            "note": "具体到除夕这一天用 on。",
            "passage": "",
            "choices": [
              "on",
              "at",
              "in"
            ]
          },
          {
            "id": "stone7",
            "skill": "读",
            "type": "choice",
            "page": 102,
            "prompt": "选词填空 · have a good time ___ this festival",
            "answer": "at",
            "note": "指在这个节日期间，用 at this festival。",
            "passage": "",
            "choices": [
              "at",
              "in",
              "on"
            ]
          },
          {
            "id": "stone8",
            "skill": "读",
            "type": "choice",
            "page": 103,
            "prompt": "阅读节日卡 · 这是哪个节日？",
            "answer": "中秋节",
            "note": "中秋节在九月或十月，吃月饼、赏月。",
            "passage": "September or October • mooncakes • look at the moon",
            "choices": [
              "中秋节",
              "端午节",
              "重阳节"
            ]
          },
          {
            "id": "stone9",
            "skill": "读",
            "type": "choice",
            "page": 102,
            "prompt": "重阳节通常在哪个月？",
            "answer": "October",
            "note": "第 102 页用 usually 表示通常在十月。",
            "passage": "",
            "choices": [
              "October",
              "September",
              "February"
            ]
          }
        ]
      },
      {
        "id": "fire",
        "name": "焰羽高塔",
        "kind": "griffin",
        "enemy": "炎羽狮鹫",
        "rule": "灼烧 · 失误后下一次失误伤害增加。连续两次命中可灭火并恢复 12 点生命。",
        "loot": "scarlet",
        "questions": [
          {
            "id": "fire1",
            "skill": "写",
            "type": "input",
            "page": 99,
            "prompt": "拼写 · 二月",
            "answer": "February",
            "note": "注意中间的 ru，月份首字母要大写。"
          },
          {
            "id": "fire2",
            "skill": "写",
            "type": "input",
            "page": 103,
            "prompt": "拼写 · 月饼（单数）",
            "answer": "mooncake",
            "note": "moon 和 cake 连写成一个单词。"
          },
          {
            "id": "fire3",
            "skill": "写",
            "type": "input",
            "page": 100,
            "prompt": "拼写 · 十二月",
            "answer": "December",
            "note": "月份首字母大写，结尾为 -ber。"
          },
          {
            "id": "fire4",
            "skill": "写",
            "type": "order",
            "page": 96,
            "prompt": "连词成句 · 端午节在五月或六月。",
            "answer": "It’s in May or June.",
            "note": "月份前用 in，用 or 表达两个可能的月份。",
            "parts": [
              "It’s",
              "in",
              "May",
              "or",
              "June."
            ],
            "rows": false
          },
          {
            "id": "fire5",
            "skill": "写",
            "type": "order",
            "page": 99,
            "prompt": "按春节故事的时间顺序排列活动",
            "answer": "Clean the house. Have a big dinner. Watch a lion dance.",
            "note": "先看节前，再看除夕，最后是大年初一。",
            "parts": [
              "Clean the house.",
              "Have a big dinner.",
              "Watch a lion dance."
            ],
            "rows": true
          },
          {
            "id": "fire6",
            "skill": "写",
            "type": "paragraph",
            "page": 100,
            "prompt": "用时间词写一段圣诞短文，按提示补全三句。",
            "answer": "Before On Then",
            "note": "Before 引出节前，On 指平安夜，Then 推进到圣诞节当天。",
            "fields": [
              [
                "___ Christmas, we buy gifts.",
                "Before"
              ],
              [
                "___ Christmas Eve, we hang stockings.",
                "On"
              ],
              [
                "___ it is Christmas Day!",
                "Then"
              ]
            ]
          }
        ]
      },
      {
        "id": "void",
        "name": "蚀月王庭",
        "kind": "boss",
        "enemy": "蚀月魔龙",
        "rule": "四重结界 · 听说读写各 5 题，每项至少答对 4 题。每破一盾，魔龙反击增强。",
        "loot": "violet",
        "questions": [
          {
            "id": "void1",
            "skill": "听",
            "type": "choice",
            "page": 113,
            "prompt": "听词选图 · 选出对应物品",
            "answer": "stocking",
            "note": "stocking 指圣诞袜。",
            "audio": "stocking",
            "choices": [
              "stocking",
              "door",
              "red packet"
            ],
            "picture": true
          },
          {
            "id": "void2",
            "skill": "听",
            "type": "choice",
            "page": 98,
            "prompt": "听音辨读 · 开头是哪组辅音？",
            "answer": "st",
            "note": "standing 和 stop 都以 st 开头。",
            "audio": "standing",
            "choices": [
              "st",
              "sk",
              "sp"
            ],
            "picture": false
          },
          {
            "id": "void3",
            "skill": "听",
            "type": "choice",
            "page": 104,
            "prompt": "听对话 · 猜中的是哪个节日？",
            "answer": "春节",
            "note": "the Spring Festival 指春节。",
            "audio": [
              "Which festival is it?",
              "It’s the Spring Festival."
            ],
            "choices": [
              "春节",
              "中秋节",
              "重阳节"
            ],
            "picture": false
          },
          {
            "id": "void4",
            "skill": "听",
            "type": "choice",
            "page": 103,
            "prompt": "听音选词 · 哪一个是听到的月份？",
            "answer": "September",
            "note": "九月是 September。",
            "audio": "September",
            "choices": [
              "September",
              "December",
              "October"
            ],
            "picture": false
          },
          {
            "id": "void5",
            "skill": "听",
            "type": "choice",
            "page": 103,
            "prompt": "听短语 · 这是什么活动？",
            "answer": "赏月",
            "note": "look at 表示看，moon 是月亮。",
            "audio": "look at the moon",
            "choices": [
              "赏月",
              "舞狮",
              "赛龙舟"
            ],
            "picture": false
          },
          {
            "id": "void6",
            "skill": "说",
            "type": "echo",
            "page": 113,
            "prompt": "听示范，再跟读",
            "answer": "dragon boat race",
            "note": "三个词连起来读，末尾的 race 指比赛。",
            "audio": "dragon boat race"
          },
          {
            "id": "void7",
            "skill": "说",
            "type": "echo",
            "page": 113,
            "prompt": "听示范，再跟读",
            "answer": "have a good time",
            "note": "注意 a 的弱读，意思是过得愉快。",
            "audio": "have a good time"
          },
          {
            "id": "void8",
            "skill": "说",
            "type": "echo",
            "page": 102,
            "prompt": "听示范，再跟读",
            "answer": "on Christmas Eve",
            "note": "注意介词 on，Eve 是前夜。",
            "audio": "on Christmas Eve"
          },
          {
            "id": "void9",
            "skill": "说",
            "type": "echo",
            "page": 98,
            "prompt": "听示范，再跟读",
            "answer": "Let’s stop for a rest!",
            "note": "注意 stop 开头的 st 和 rest 结尾的 st。",
            "audio": "Let’s stop for a rest!"
          },
          {
            "id": "void10",
            "skill": "说",
            "type": "echo",
            "page": 104,
            "prompt": "听示范，再跟读",
            "answer": "Which festival is it?",
            "note": "用 Which 询问哪一个节日。",
            "audio": "Which festival is it?"
          },
          {
            "id": "void11",
            "skill": "读",
            "type": "choice",
            "page": 99,
            "prompt": "阅读故事线索 · 这家人哪天看舞狮？",
            "answer": "大年初一",
            "note": "New Year’s Day 指新年第一天，Eve 指前夜。",
            "passage": "For this family, Chinese New Year’s Eve is a time for dinner at home. They eat jiaozi. They watch a lion dance the next day.",
            "reading": true,
            "choices": [
              "大年初一",
              "除夕",
              "春节前"
            ]
          },
          {
            "id": "void12",
            "skill": "读",
            "type": "choice",
            "page": 100,
            "prompt": "判断 · 文中拆礼物和吃火鸡发生在同一天。",
            "answer": "正确",
            "note": "两项都发生在 Christmas Day。",
            "passage": "The children put up their stockings on Christmas Eve. On Christmas Day they open their gifts early. They have turkey that day too.",
            "reading": true,
            "choices": [
              "正确",
              "错误"
            ]
          },
          {
            "id": "void13",
            "skill": "读",
            "type": "choice",
            "page": 102,
            "prompt": "选词填空 · ___ the UK",
            "answer": "in",
            "note": "表示在某个国家用 in。",
            "passage": "",
            "choices": [
              "in",
              "on",
              "at"
            ]
          },
          {
            "id": "void14",
            "skill": "读",
            "type": "choice",
            "page": 103,
            "prompt": "中秋节介绍卡漏了哪个介词？",
            "answer": "in",
            "note": "具体月份前用 in。",
            "passage": "Time → ___ September or October\nFood → mooncakes",
            "choices": [
              "in",
              "at",
              "on"
            ]
          },
          {
            "id": "void15",
            "skill": "读",
            "type": "choice",
            "page": 101,
            "prompt": "对照两段课文，两家人在节前都会做什么？",
            "answer": "为节日作准备",
            "note": "两家都提前准备，但具体做的事不同。",
            "passage": "Spring Festival → clean, put fu on doors\nChristmas → buy gifts, buy a tree",
            "choices": [
              "为节日作准备",
              "在床上挂袜子",
              "在门上贴福字"
            ]
          },
          {
            "id": "void16",
            "skill": "写",
            "type": "input",
            "page": 99,
            "prompt": "拼写 · 一月",
            "answer": "January",
            "note": "注意结尾 -uary，月份首字母大写。"
          },
          {
            "id": "void17",
            "skill": "写",
            "type": "input",
            "page": 103,
            "prompt": "拼写 · 中国",
            "answer": "China",
            "note": "国家名称首字母大写。"
          },
          {
            "id": "void18",
            "skill": "写",
            "type": "order",
            "page": 95,
            "prompt": "连词成句 · 你是怎样庆祝节日的？",
            "answer": "How do you celebrate festivals?",
            "note": "How 提问方式，do 放在主语 you 前面。",
            "parts": [
              "How",
              "do",
              "you",
              "celebrate",
              "festivals?"
            ],
            "rows": false
          },
          {
            "id": "void19",
            "skill": "写",
            "type": "order",
            "page": 100,
            "prompt": "按圣诞故事的先后顺序排列",
            "answer": "Buy a Christmas tree. Hang stockings. Open gifts.",
            "note": "依次是节前、平安夜和圣诞日。",
            "parts": [
              "Buy a Christmas tree.",
              "Hang stockings.",
              "Open gifts."
            ],
            "rows": true
          },
          {
            "id": "void20",
            "skill": "写",
            "type": "paragraph",
            "page": 99,
            "prompt": "按提示用 Before、On 写三句话，组成春节短文。",
            "answer": "Before the festival, we clean our house. On Chinese New Year’s Eve, we eat jiaozi. On Chinese New Year’s Day, we watch a lion dance.",
            "note": "先写节前，再写除夕，最后写初一。注意舞狮前的不定冠词 a。这里按课文句型仿写。",
            "sentences": true,
            "fields": [
              [
                "节前我们打扫房子 · the festival / we / clean our house",
                "Before the festival, we clean our house.",
                "Before the Spring Festival, we clean our house.",
                "Before the festival, we clean the house.",
                "Before the Spring Festival, we clean the house."
              ],
              [
                "除夕我们吃饺子 · Chinese New Year’s Eve / we / eat jiaozi",
                "On Chinese New Year’s Eve, we eat jiaozi.",
                "On New Year’s Eve, we eat jiaozi."
              ],
              [
                "初一我们看舞狮 · Chinese New Year’s Day / we / watch a lion dance",
                "On Chinese New Year’s Day, we watch a lion dance.",
                "On New Year’s Day, we watch a lion dance."
              ]
            ]
          }
        ]
      }
    ]
  }
];

