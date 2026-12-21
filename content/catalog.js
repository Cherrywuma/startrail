// 仅存放课程数据。每个单元都是独立的对象，格式见 docs/content.md。
window.COURSES = [
  {
    "id": "yl-2026-5a-8",
    "requires": [],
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
            "note": "把 moon 和 cake 连起来读成 mooncake。下次听到 moon 先等一等，后面还有 cake 吗？",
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
            "note": "June 是六月，只有一个音节。January 也是 J 开头，读起来更长，它是一月。",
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
            "note": "先听 or 左边的 May，再听右边的 June。or 表示两种可能，端午节可能在五月，也可能在六月。",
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
            "note": "sky 的 s 后面紧接着 k。轻轻拉长 s 再接 k，两个辅音之间不加元音。",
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
            "note": "red packet 是红包。想想故事里是谁送的，能说出父母之外的另一组人吗？",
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
            "note": "spending 和 spring 都以 sp 开头。只听结尾的 ing 容易和 standing 混淆，试着专听前两个音。",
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
            "note": "race 指比赛。把末尾的 race 换成 Festival，意思就从“龙舟赛”变成“端午节”。",
            "audio": "dragon boat race",
            "choices": [
              "dragon boat race",
              "lion dance",
              "red packet"
            ],
            "picture": false
          },
          {
            "id": "ice8",
            "skill": "听",
            "type": "choice",
            "page": 103,
            "prompt": "再听一次 · 这个词指的是什么？",
            "answer": "moon",
            "note": "听到 moon 就结束了，选月亮。再加一个 cake 才是月饼。把月亮和月饼分别读给同伴听。",
            "audio": "moon",
            "choices": [
              "moon",
              "mooncake",
              "door"
            ],
            "picture": true
          },
          {
            "id": "ice9",
            "skill": "听",
            "type": "choice",
            "page": 100,
            "prompt": "圣诞日程 · 哪件事安排在你听到的时间？",
            "answer": "给亲友买礼物",
            "note": "before Christmas 把时间定在圣诞节之前。先买礼物，平安夜挂袜子，等到圣诞日才拆礼物。",
            "audio": "before Christmas",
            "choices": [
              "给亲友买礼物",
              "在床上挂袜子",
              "起床拆礼物"
            ]
          },
          {
            "id": "ice10",
            "skill": "听",
            "type": "choice",
            "page": 95,
            "prompt": "听采访 · 哪个回答最切题？",
            "answer": "We watch a lion dance.",
            "note": "How 在问怎样庆祝，要回答做什么。February 告诉人们何时过节，the Spring Festival 只说了节日名。",
            "audio": "How do you celebrate festivals?",
            "choices": [
              "We watch a lion dance.",
              "The Spring Festival.",
              "In February."
            ]
          },
          {
            "id": "ice11",
            "skill": "听",
            "type": "choice",
            "page": 99,
            "prompt": "听两个月份之间的小词 · 哪份时间记录准确？",
            "answer": "一月或二月",
            "note": "录音是 in January or February。or 表示两种可能，不能把它听成 and。",
            "audio": "in January or February",
            "choices": [
              "一月或二月",
              "一月和二月",
              "一月或六月"
            ]
          },
          {
            "id": "ice12",
            "skill": "听",
            "type": "choice",
            "page": 100,
            "prompt": "把录音里的动作当成今早的事。按圣诞故事往前推，昨晚做了什么？",
            "answer": "挂圣诞袜",
            "note": "open our gifts 是拆礼物。课文说孩子们在圣诞日早起拆礼物，往前推一晚就是挂袜子的平安夜。",
            "audio": "open our gifts",
            "choices": [
              "挂圣诞袜",
              "吃火鸡",
              "看舞狮"
            ]
          }
        ],
        "lesson": {
          "goal": "听清词头和词尾，抓住节日、月份和活动三条线索。",
          "cards": [
            {
              "title": "月亮还是月饼？",
              "example": "moon → mooncake",
              "tip": "先用手指画一轮圆月。再听录音，听到后面的 cake 就做一个吃月饼的动作。",
              "audio": "mooncake"
            },
            {
              "title": "听到 s，接着听什么？",
              "example": "sk · sky　sp · spring　st · stop",
              "tip": "三个词都以 s 开头。听第二个辅音，再用手在空中写出两个字母。",
              "audio": "stop"
            },
            {
              "title": "同样是 J 开头",
              "example": "January · 一月　June · 六月",
              "tip": "跟着录音拍手。June 只拍一下。换成 January，听听声音变长了多少。",
              "audio": "June"
            },
            {
              "title": "别漏掉两个词中间的 or",
              "example": "May or June",
              "tip": "在纸上画两格，先记左边的月份，再记右边的月份。or 表示有两种可能。",
              "audio": "It’s in May or June."
            },
            {
              "title": "一条龙舟，两种意思",
              "example": "dragon boat race / the Dragon Boat Festival",
              "tip": "听到 dragon boat 后再等一个词。race 指比赛，Festival 指节日。你听到的是哪一个？",
              "audio": "dragon boat race"
            },
            {
              "title": "先听问句的第一个词",
              "example": "How → 做什么　Which → 哪一个",
              "tip": "如果只回答“春节”，能答好录音里的问题吗？试着补上一件你会做的事。",
              "audio": "How do you celebrate festivals?"
            }
          ]
        }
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
            "note": "先把 s 和 t 连起来，读到词尾 p 时双唇合拢。留意开头和结尾都不要多读出一个元音。",
            "audio": "stop"
          },
          {
            "id": "mist2",
            "skill": "说",
            "type": "echo",
            "page": 98,
            "prompt": "听示范，再跟读",
            "answer": "sky",
            "note": "把 s 和 k 连起来，再接上后面的元音。试着和 stop 轮流读，留意 s 后面的音有什么变化。",
            "audio": "sky"
          },
          {
            "id": "mist3",
            "skill": "说",
            "type": "echo",
            "page": 98,
            "prompt": "听示范，再跟读",
            "answer": "spending",
            "note": "开头的 sp 连读，注意结尾的 ing。遮住屏幕再说一遍，和 standing 比较第二个辅音。",
            "audio": "spending"
          },
          {
            "id": "mist4",
            "skill": "说",
            "type": "echo",
            "page": 99,
            "prompt": "听示范，再跟读",
            "answer": "lion dance",
            "note": "lion 是狮子，dance 是舞蹈，放在一起是舞狮。试试在前面加 watch a，说“看舞狮”。",
            "audio": "lion dance"
          },
          {
            "id": "mist5",
            "skill": "说",
            "type": "echo",
            "page": 96,
            "prompt": "听示范，再跟读",
            "answer": "It's in May or June.",
            "note": "两个重音落在 May 和 June 上。别漏掉中间的 or，它告诉听者月份有两种可能。",
            "audio": "It's in May or June."
          },
          {
            "id": "mist6",
            "skill": "说",
            "type": "echo",
            "page": 95,
            "prompt": "听示范，再跟读",
            "answer": "How do you celebrate festivals?",
            "note": "How 问庆祝方式。说完问题，试着自己回答一个具体活动，如 watch a lion dance。",
            "audio": "How do you celebrate festivals?"
          },
          {
            "id": "mist7",
            "skill": "说",
            "type": "echo",
            "page": 98,
            "prompt": "听清开头的辅音，再读“春天”",
            "answer": "spring",
            "note": "试着先读 sp，再紧接着读 r。把 spring 和 spending 放在一起读，听听开头哪两个音相同。",
            "audio": "spring"
          },
          {
            "id": "mist8",
            "skill": "说",
            "type": "echo",
            "page": 96,
            "prompt": "看到龙舟和粽子，用 the 开头说出节日全名。",
            "answer": "the Dragon Boat Festival",
            "note": "Dragon Boat 表示龙舟，补上 Festival 才说出了节日。想一想，如果末尾换成 race，意思会变成什么？",
            "audio": "the Dragon Boat Festival",
            "recall": true
          },
          {
            "id": "mist9",
            "skill": "说",
            "type": "echo",
            "page": 99,
            "prompt": "除夕一家人做什么？用 have 开头的四个词说“吃一顿丰盛的晚餐”。",
            "answer": "have a big dinner",
            "note": "把 a big dinner 连起来说，再把 have 放在最前面。a 放在 big 之前。",
            "audio": "have a big dinner",
            "recall": true
          },
          {
            "id": "mist10",
            "skill": "说",
            "type": "echo",
            "page": 99,
            "prompt": "初一看什么？用 watch 开头的短语说“看舞狮”。",
            "answer": "watch a lion dance",
            "note": "lion dance 是表演的名字，watch a lion dance 说出了做什么。把 watch 和 a 连起来读。",
            "audio": "watch a lion dance",
            "recall": true
          },
          {
            "id": "mist11",
            "skill": "说",
            "type": "echo",
            "page": 104,
            "prompt": "请同伴猜节日，用 Which 开头问“这是哪个节日？”",
            "answer": "Which festival is it?",
            "note": "先说 Which festival，再说 is it。问“哪一个”用 Which，问“怎样庆祝”用 How。",
            "audio": "Which festival is it?",
            "recall": true
          },
          {
            "id": "mist12",
            "skill": "说",
            "type": "echo",
            "page": 104,
            "prompt": "谜底有饺子和红包。用 It’s 开头，回答“是春节”。要用 Festival。",
            "answer": "It’s the Spring Festival.",
            "note": "回答时把 It’s、the 和节日名称连成一句。春节还可以说 Chinese New Year。",
            "audio": "It’s the Spring Festival.",
            "recall": true
          }
        ],
        "lesson": {
          "goal": "把单词连成短语，再脱离示范用英语问节日、说活动。",
          "cards": [
            {
              "title": "一口气读出词头",
              "example": "sky → spring → stop",
              "tip": "先慢读，再加快。让 s 和后面的辅音连起来，中间不插入“呃”的声音。",
              "audio": "sky"
            },
            {
              "title": "听出相同和不同",
              "example": "standing / spending",
              "tip": "两个词都以 s 开头，又都以 ing 结尾。听录音，指出 s 后面紧跟的是 t 还是 p，再跟读。",
              "audio": "standing"
            },
            {
              "title": "给动作加上对象",
              "example": "watch → watch a lion dance",
              "tip": "一边做“看”的手势一边说 watch，再接上看什么。最后连读整组词，别漏掉 a。",
              "audio": "watch a lion dance"
            },
            {
              "title": "从一个词说到四个词",
              "example": "dinner → a big dinner → have a big dinner",
              "tip": "先说晚餐，再说一顿丰盛的晚餐，最后把表示“吃”的 have 放到最前面。",
              "audio": "have a big dinner"
            },
            {
              "title": "同伴猜谜怎么问？",
              "example": "Which festival is it?",
              "tip": "你先说一种食物和一个月份，再用录音中的问题请同伴猜。交换角色，再猜一个节日。",
              "audio": "Which festival is it?"
            },
            {
              "title": "春节有两个名字",
              "example": "the Spring Festival / Chinese New Year",
              "tip": "先用录音里的名字说一遍，再换另一个。想一想，哪个名字里用到了“春天”这个词？",
              "audio": "Chinese New Year"
            }
          ]
        }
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
            "note": "看见 too，往前找大家正在分享的东西。前面写了 zongzi，后面说鸭子也喜欢这份食物。",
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
            "note": "before 把打扫和贴福放在节前。再看 Eve 和 Day，就能把除夕聚餐和初一舞狮分开。",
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
            "note": "圈出 and 左右的 parents 和 grandparents。两组人都送了红包，所以题目中的“只”与原文不符。",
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
            "note": "on their beds 回答“挂在哪里”。on Christmas Eve 回答“什么时候挂”。两个 on 给出的线索不同。",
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
            "note": "December 是月份，前面用 in。换成具体的 Christmas Day，前面就要用 on。",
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
            "note": "Chinese New Year’s Eve 特指除夕这一晚，前面用 on。如果只说月份，如 January，才用 in。",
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
            "note": "说“在这个节日期间”用 at this festival。对比“在这一天”on this day，看看 this 后面的词怎么变。",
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
            "note": "九月或十月只是时间线索。再看到 mooncakes 和赏月活动，两条证据都指向中秋节。",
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
            "note": "第 102 页说重阳节通常在十月。留意 usually 表示“通常”，不能擅自改成“每次都在十月”。",
            "passage": "",
            "choices": [
              "October",
              "September",
              "February"
            ]
          },
          {
            "id": "stone10",
            "skill": "读",
            "type": "choice",
            "page": 99,
            "prompt": "两个 or 在这段话里分别起什么作用？",
            "answer": "前一个换个名称，后一个给两种可能",
            "note": "春节有两个英文名称，所以第一处可以读成“又叫”。后面两个月份说的是春节可能落在其中一个月。",
            "passage": "The Spring Festival, or Chinese New Year, is important in China. It comes in January or February.",
            "reading": true,
            "choices": [
              "前一个换个名称，后一个给两种可能",
              "两个 or 都在说同一事物的两个名称",
              "前一个指两个节日，后一个指同一个月"
            ]
          },
          {
            "id": "stone11",
            "skill": "读",
            "type": "choice",
            "page": 101,
            "prompt": "把两篇故事放在一起读。哪两个活动都在节日前夜？",
            "answer": "吃年夜饭和挂圣诞袜",
            "note": "分别找两处 Eve。除夕那家聚餐，平安夜那家挂袜子。带有 the next day 的两句说的都是第二天的活动。",
            "passage": "The family has dinner on Chinese New Year’s Eve. They watch a lion dance the next day.\nThe children hang stockings on Christmas Eve. They open gifts the next day.",
            "reading": true,
            "choices": [
              "吃年夜饭和挂圣诞袜",
              "看舞狮和拆礼物",
              "挂圣诞袜和看舞狮"
            ]
          },
          {
            "id": "stone12",
            "skill": "读",
            "type": "choice",
            "page": 103,
            "prompt": "只知道节日在十月。再看到哪条线索，才更能确定是中秋？",
            "answer": "Food · mooncakes",
            "note": "中秋可能在十月，重阳通常也在十月。还要找能区分两者的证据。月饼出现在课本的中秋介绍卡里。",
            "passage": "Mid-Autumn Festival · September or October\nDouble Ninth Festival · usually in October",
            "choices": [
              "Food · mooncakes",
              "Place · China",
              "Time · October"
            ]
          }
        ],
        "lesson": {
          "goal": "读懂时间先后，找出词语指向，判断一条结论有没有足够的证据。",
          "cards": [
            {
              "title": "先画出时间线",
              "example": "Before → Eve → Day",
              "tip": "拿“买礼物、挂袜子、拆礼物”当三张卡片。节前、前夜、当天，分别放哪一张？",
              "audio": "on Christmas Eve"
            },
            {
              "title": "两个 on，问法不同",
              "example": "on Christmas Eve / on the beds",
              "tip": "第一个回答“什么时候”，第二个回答“在哪里”。读到 on，先看看它后面接了什么。"
            },
            {
              "title": "一个 or，两种用法",
              "example": "the Spring Festival or Chinese New Year / May or June",
              "tip": "听节日名，试着说出它的另一个名字。第一组的 or 可以理解为“又叫”，第二组的 or 能这么理解吗？",
              "audio": "the Spring Festival"
            },
            {
              "title": "判断题要留意“只”",
              "example": "parents and grandparents",
              "tip": "用手指把 and 左右两组人分别圈出来。看到“只来自父母”时，哪几个词能推翻它？"
            },
            {
              "title": "看名词选介词",
              "example": "in China　in October　on this day　at this festival",
              "tip": "把国家、月份、具体一天、节日期间各举一个例子。把 day 换成 festival，前面的词还一样吗？",
              "audio": "at this festival"
            },
            {
              "title": "十月就能锁定节日吗？",
              "example": "Mid-Autumn · September or October / Double Ninth · usually in October",
              "tip": "两张卡都有 October。听录音，给这个节日再添一个能区分的线索，比如吃什么。usually 表示“通常”。",
              "audio": "the Mid-Autumn Festival"
            }
          ]
        }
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
            "note": "可以分成 Febr 和 uary 两段检查。特别注意 b 和 u 中间的 r，月份首字母 F 要大写。"
          },
          {
            "id": "fire2",
            "skill": "写",
            "type": "input",
            "page": 103,
            "prompt": "拼写 · 月饼（单数）",
            "answer": "mooncake",
            "note": "moon 和 cake 连写，中间没有空格。题目要求单数，所以词尾不加 s。"
          },
          {
            "id": "fire3",
            "skill": "写",
            "type": "input",
            "page": 100,
            "prompt": "拼写 · 十二月",
            "answer": "December",
            "note": "先写 Dec，再补 ember。检查月份开头的 D 是否大写，结尾的 ber 和 September 相同。"
          },
          {
            "id": "fire4",
            "skill": "写",
            "type": "order",
            "page": 96,
            "prompt": "连词成句 · 端午节在五月或六月。",
            "answer": "It’s in May or June.",
            "note": "先拼出 It’s in，再用 or 连接两个月份。换成春节，你能把 May 和 June 替换成哪两个词？",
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
            "note": "把每件事配到一个时间点。节前打扫，除夕聚餐，初一看舞狮。试着遮住提示，按顺序复述。",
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
            "note": "Before 指向节前准备，On 引出具体的平安夜，Then 把故事推到圣诞节当天。注意每句的第一个字母大写。",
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
          },
          {
            "id": "fire7",
            "skill": "写",
            "type": "input",
            "page": 102,
            "prompt": "补上重阳节的月份 · 十月",
            "answer": "October",
            "note": "先写 Oct，再接 ober。与 December 对照，两个词都以 ber 结尾。月份开头的 O 要大写。"
          },
          {
            "id": "fire8",
            "skill": "写",
            "type": "input",
            "page": 103,
            "prompt": "中秋节也可能在另一个月 · 拼写“九月”",
            "answer": "September",
            "note": "按 Sep、tem、ber 三段检查。特别看看 p 后有没有 t，末尾是 ber。"
          },
          {
            "id": "fire9",
            "skill": "写",
            "type": "input",
            "page": 99,
            "prompt": "贴福字的地方 · 写出“门”的英文单数",
            "answer": "door",
            "note": "door 中间有两个 o。故事里是一家人的门，原文用了复数 doors。试着把“在门上”也说出来。"
          },
          {
            "id": "fire10",
            "skill": "写",
            "type": "input",
            "page": 96,
            "prompt": "补一个词 · What do you know ___ the Dragon Boat Festival?",
            "answer": "about",
            "note": "know about 表示“了解有关……的情况”。用同一问法，把端午节换成中秋节再说一遍。"
          },
          {
            "id": "fire11",
            "skill": "写",
            "type": "order",
            "page": 103,
            "prompt": "把时间放在句首，拼出“在这个节日里，我们吃月饼。”",
            "answer": "At this festival, we eat mooncakes.",
            "note": "先组成 At this festival，再写出 we 做的事。这里说的是过节吃月饼的习惯，mooncakes 用复数。",
            "parts": [
              "At",
              "this",
              "festival,",
              "we",
              "eat",
              "mooncakes."
            ],
            "rows": false
          },
          {
            "id": "fire12",
            "skill": "写",
            "type": "paragraph",
            "page": 98,
            "prompt": "修复端午介绍卡 · 依次填入“五月、比赛、粽子”的英文。",
            "answer": "May races zongzi",
            "note": "用月份说时间，再写活动和食物。第二句用 are，前面的比赛要用复数 races。粽子在课文中写作 zongzi。",
            "fields": [
              [
                "It is in ___ or June.",
                "May"
              ],
              [
                "Dragon boat ___ are fun.",
                "races"
              ],
              [
                "We eat ___ at this festival.",
                "zongzi"
              ]
            ]
          }
        ],
        "lesson": {
          "goal": "能默写易错月份，按时间整理活动，再用完整句子介绍节日。",
          "cards": [
            {
              "title": "二月容易漏哪里？",
              "example": "Jan + uary / Febr + uary",
              "tip": "遮住单词，先写两个开头，再补相同的词尾。检查 February 里的 b 和 u 之间有没有 r。",
              "audio": "February"
            },
            {
              "title": "三个以 ber 结尾的月份",
              "example": "Sep·tem·ber　Oc·to·ber　De·cem·ber",
              "tip": "只看开头，先说月份。再把词遮住，从九月、十月写到十二月。首字母大写，书写时不加分隔点。",
              "audio": "September"
            },
            {
              "title": "两个 o，能变出几个词？",
              "example": "moon → mooncake　door → doors",
              "tip": "先写 moon，再连写 cake。门的单数也有两个 o，变复数时在尾部加 s。",
              "audio": "door"
            },
            {
              "title": "连词成句先找动作",
              "example": "What / do you know / about … ?",
              "tip": "先把“你了解什么”问出来，再用 about 引出节日。换一个节日，整句哪里需要改？",
              "audio": "What do you know about the Dragon Boat Festival?"
            },
            {
              "title": "用时间把三件事串起来",
              "example": "Before … → On … Eve → Then …",
              "tip": "节前买了什么？前夜挂了什么？接着哪一天到了？先按顺序讲清楚，再落笔。",
              "audio": "before Christmas"
            },
            {
              "title": "把三栏信息写成一段",
              "example": "Time · 何时　Activity · 做什么　Food · 吃什么",
              "tip": "听到的食物是粽子。把它放进合适的一栏，再给这个节日补齐时间和活动，试着扩写成三句话。",
              "audio": "zongzi"
            }
          ]
        }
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
            "note": "stocking 是圣诞袜。听清词尾 ing，再想一想，故事里哪天晚上要把它挂起来？",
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
            "note": "standing 和 stop 都以 st 开头。别被同样带 ing 的 spending 干扰，它开头的两个辅音是 sp。",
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
            "note": "答案里的 Spring 是关键线索。the Spring Festival 和 Chinese New Year 是同一个节日的两种说法。",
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
            "note": "先听词头 Sep，再听结尾 ber。September、October、December 的词尾相同，分别是九月、十月、十二月。",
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
            "note": "听清 look at 表示看，再听清看的是 moon。若换成 eat mooncakes，动作和对象就都变了。",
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
            "note": "先说 dragon boat 再接 race，说的是比赛。在最后换上 Festival，试着说出节日名。",
            "audio": "dragon boat race"
          },
          {
            "id": "void7",
            "skill": "说",
            "type": "echo",
            "page": 113,
            "prompt": "听示范，再跟读",
            "answer": "have a good time",
            "note": "have a good time 表示过得愉快。a 读得轻，仍要把它说出来。想想它在第几个词的位置。",
            "audio": "have a good time"
          },
          {
            "id": "void8",
            "skill": "说",
            "type": "echo",
            "page": 102,
            "prompt": "听示范，再跟读",
            "answer": "on Christmas Eve",
            "note": "平安夜是特定的一晚，所以搭配 on。before Christmas 指圣诞节之前，注意两者的时间范围。",
            "audio": "on Christmas Eve"
          },
          {
            "id": "void9",
            "skill": "说",
            "type": "echo",
            "page": 98,
            "prompt": "听示范，再跟读",
            "answer": "Let’s stop for a rest!",
            "note": "先说 Let’s stop，再接 for a rest。比较 stop 的开头和 rest 的结尾，两个地方都有 st。",
            "audio": "Let’s stop for a rest!"
          },
          {
            "id": "void10",
            "skill": "说",
            "type": "echo",
            "page": 104,
            "prompt": "听示范，再跟读",
            "answer": "Which festival is it?",
            "note": "Which 询问哪一个节日。先说 Which festival，再接 is it。试着把问题问给同伴，等他猜谜底。",
            "audio": "Which festival is it?"
          },
          {
            "id": "void11",
            "skill": "读",
            "type": "choice",
            "page": 99,
            "prompt": "阅读故事线索 · 这家人哪天看舞狮？",
            "answer": "大年初一",
            "note": "先定位 Chinese New Year’s Eve 是除夕，再把 the next day 往后推一天，就到了大年初一。",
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
            "note": "that day too 指回上一句的 Christmas Day，表示吃火鸡也在那天。再往前找一晚，才是挂袜子的时间。",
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
            "note": "the UK 是国家，前面用 in，注意保留 the。换成 China 时说 in China。",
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
            "note": "September 和 October 都是月份，前面共用一个 in。中间用 or，表示可能在其中一个月。",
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
            "note": "比较两家的动作和时间。虽然打扫房子与买礼物不同，两家都早在节日前就开始准备。",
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
            "note": "写完先看开头 J 是否大写，再检查尾部 uary。February 也有这个结尾，你能把两个词并排写出来吗？"
          },
          {
            "id": "void17",
            "skill": "写",
            "type": "input",
            "page": 103,
            "prompt": "拼写 · 中国",
            "answer": "China",
            "note": "China 是国家名，C 要大写。对比 Chinese New Year，表示“中国的”时会用到 Chinese。"
          },
          {
            "id": "void18",
            "skill": "写",
            "type": "order",
            "page": 95,
            "prompt": "连词成句 · 你是怎样庆祝节日的？",
            "answer": "How do you celebrate festivals?",
            "note": "How 问方式，do 在主语 you 之前，后面接动作 celebrate。再把句尾的 festivals 换成一个具体的节日练一遍。",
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
            "note": "买树是节前准备，挂袜子在平安夜，拆礼物在圣诞日早上。把顺序倒过来，试着从最后一件事说回第一件事。",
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
            "note": "先写节前，再写除夕和初一。具体的两天都用 On，Eve 和 Day 要分清。检查 watch a lion dance 里的 a。",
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
        ],
        "variants": [
          {
            "id": "voidB1",
            "skill": "听",
            "type": "choice",
            "page": 99,
            "prompt": "听音选图 · 把听到的物品找出来。",
            "answer": "door",
            "note": "door 是门。春节故事里，福字贴在门上。你还能说出圣诞故事里袜子挂在哪里吗？",
            "audio": "door",
            "choices": [
              "door",
              "stocking",
              "moon"
            ],
            "picture": true
          },
          {
            "id": "voidB2",
            "skill": "听",
            "type": "choice",
            "page": 98,
            "prompt": "听音找同伴 · 哪个词的前两个辅音和录音相同？",
            "answer": "spending",
            "note": "spring 开头是 spr，其中前两个辅音是 sp。spending 也以 sp 起头，standing 和 sky 分别以 st、sk 起头。",
            "audio": "spring",
            "choices": [
              "spending",
              "standing",
              "sky"
            ]
          },
          {
            "id": "voidB3",
            "skill": "听",
            "type": "choice",
            "page": 96,
            "prompt": "听对话 · 除了录音中说的时间，课文还介绍了这个节日的哪项活动？",
            "answer": "dragon boat races",
            "note": "先听出 Dragon Boat Festival，再回忆端午节的活动。舞狮在春节故事里，拆礼物在圣诞故事里。",
            "audio": [
              "What do you know about the Dragon Boat Festival?",
              "It's in May or June."
            ],
            "choices": [
              "dragon boat races",
              "a lion dance",
              "opening gifts"
            ]
          },
          {
            "id": "voidB4",
            "skill": "听",
            "type": "choice",
            "page": 102,
            "prompt": "听节日名称 · 按课文，通常是哪个月份？",
            "answer": "October",
            "note": "Double Ninth 是重阳。课文用 usually 提醒我们这里说的是通常情况，月份是 October。",
            "audio": "the Double Ninth Festival",
            "choices": [
              "October",
              "May",
              "December"
            ]
          },
          {
            "id": "voidB5",
            "skill": "听",
            "type": "choice",
            "page": 100,
            "prompt": "听动作辨词义 · 哪个词最能描述双手要做的事？",
            "answer": "拆开",
            "note": "open 在礼物前表示拆开。买礼物用 buy，挂袜子用 hang。用这三个动作能复述圣诞故事的先后顺序吗？",
            "audio": "open our gifts",
            "choices": [
              "拆开",
              "购买",
              "挂起"
            ]
          },
          {
            "id": "voidB6",
            "skill": "说",
            "type": "echo",
            "page": 100,
            "prompt": "想说买礼物的时间。用两个词说“在圣诞节之前”。",
            "answer": "before Christmas",
            "note": "before 放在节日名前表示更早。若想说具体的平安夜，换成 on Christmas Eve。",
            "audio": "before Christmas",
            "recall": true
          },
          {
            "id": "voidB7",
            "skill": "说",
            "type": "echo",
            "page": 102,
            "prompt": "用三个词说“在这个节日期间”，第二个词是 this。",
            "answer": "at this festival",
            "note": "指整个节日期间用 at。同样用 this，换成具体的这一天，搭配就变成 on this day。",
            "audio": "at this festival",
            "recall": true
          },
          {
            "id": "voidB8",
            "skill": "说",
            "type": "echo",
            "page": 103,
            "prompt": "夜晚抬头，用 look 开头的四个词说“赏月”。",
            "answer": "look at the moon",
            "note": "把 look at 连起来说，再接 the moon。这个 at 和 look 搭配，表示朝着什么看。",
            "audio": "look at the moon",
            "recall": true
          },
          {
            "id": "voidB9",
            "skill": "说",
            "type": "echo",
            "page": 99,
            "prompt": "不用 Festival，换一种说法。用三个英文单词说“春节”。",
            "answer": "Chinese New Year",
            "note": "Chinese New Year 和 the Spring Festival 说的是同一个节日。试着把它们轮流介绍给同伴。",
            "audio": "Chinese New Year",
            "recall": true
          },
          {
            "id": "voidB10",
            "skill": "说",
            "type": "echo",
            "page": 100,
            "prompt": "圣诞故事结尾用三个词感叹“圣诞节真有趣！”",
            "answer": "Christmas is fun!",
            "note": "主语是一个节日名，接 is，最后用 fun 表达感受。自己再想一个你觉得有趣的节日。",
            "audio": "Christmas is fun!",
            "recall": true
          },
          {
            "id": "voidB11",
            "skill": "读",
            "type": "choice",
            "page": 96,
            "prompt": "要给第二句里的 They 画一幅图，应该画什么？",
            "answer": "正在进行的龙舟比赛",
            "note": "把 They 换回 dragon boat races，意思就清楚了。races 是复数，festival 是单数。",
            "passage": "There are dragon boat races at the festival. They are fun!",
            "reading": true,
            "choices": [
              "正在进行的龙舟比赛",
              "一个节日的名称",
              "准备分享的粽子"
            ]
          },
          {
            "id": "voidB12",
            "skill": "读",
            "type": "choice",
            "page": 99,
            "prompt": "判断 · 两组人都给孩子们送了红包。",
            "answer": "正确",
            "note": "do too 承接前文的“给红包”。遇到省略的动作，把前面的动词短语补回去，再看谁做了这件事。",
            "passage": "The children get red packets. Their parents give them some, and their grandparents do too.",
            "reading": true,
            "choices": [
              "正确",
              "错误",
              "文中没有说明"
            ]
          },
          {
            "id": "voidB13",
            "skill": "读",
            "type": "choice",
            "page": 102,
            "prompt": "想表达“就在这一天”，括号里的 in 应该换成哪个词？",
            "answer": "on",
            "note": "this day 指具体这一天，所以用 on。before this day 会把活动提前，改变了课本原意。",
            "passage": "Children’s Day · We sing and dance (in) this day.",
            "choices": [
              "on",
              "at",
              "before"
            ]
          },
          {
            "id": "voidB14",
            "skill": "读",
            "type": "choice",
            "page": 102,
            "prompt": "两条线索分别需要什么介词？",
            "answer": "in / on",
            "note": "先看介词后面的词。the UK 是国家，用 in。Christmas Eve 是特定的一晚，用 on。",
            "passage": "Christmas is a big festival ___ the UK. The children hang stockings ___ Christmas Eve.",
            "reading": true,
            "choices": [
              "in / on",
              "on / in",
              "at / on"
            ]
          },
          {
            "id": "voidB15",
            "skill": "读",
            "type": "choice",
            "page": 101,
            "prompt": "哪条结论需要更多证据，单靠这两行还不能确定？",
            "answer": "两家都在家吃节日餐",
            "note": "第一行有 at home，第二行只说了吃什么、哪天吃。要断定“两家都在家吃”，还缺第二家用餐地点的证据。",
            "passage": "Spring Festival · jiaozi for dinner at home\nChristmas · turkey on Christmas Day",
            "choices": [
              "两家都在家吃节日餐",
              "春节那家吃饺子",
              "圣诞节那家吃火鸡"
            ]
          },
          {
            "id": "voidB16",
            "skill": "写",
            "type": "input",
            "page": 99,
            "prompt": "单词修正 · befor 少了一个字母。写出完整的“在……以前”。",
            "answer": "before",
            "note": "把最后一个 e 补上，写成 before。遮住答案，自己再写一遍“圣诞节之前”。"
          },
          {
            "id": "voidB17",
            "skill": "写",
            "type": "input",
            "page": 96,
            "prompt": "端午节可能在五月或六月。写出后一个月的英文。",
            "answer": "June",
            "note": "六月是 June，首字母大写，末尾有 e。January 也以 J 开头，但它表示一月。"
          },
          {
            "id": "voidB18",
            "skill": "写",
            "type": "order",
            "page": 96,
            "prompt": "按“你对端午节了解什么？”连词成句。",
            "answer": "What do you know about the Dragon Boat Festival?",
            "note": "先用 What do you know 提问，再用 about 引出想了解的节日。Festival 前面的 the 也要保留。",
            "parts": [
              "What",
              "do",
              "you",
              "know",
              "about",
              "the Dragon Boat Festival?"
            ],
            "rows": false
          },
          {
            "id": "voidB19",
            "skill": "写",
            "type": "order",
            "page": 103,
            "prompt": "把同一年里的四张节日卡按从早到晚排列。",
            "answer": "Spring Festival · January or February Dragon Boat Festival · May or June Mid-Autumn Festival · September or October Christmas · December",
            "note": "遇到两个可能的月份，先看最晚的那个。即使春节在二月，也早于五月的端午节。中秋最晚到十月，也早于圣诞节。",
            "parts": [
              "Spring Festival · January or February",
              "Dragon Boat Festival · May or June",
              "Mid-Autumn Festival · September or October",
              "Christmas · December"
            ],
            "rows": true
          },
          {
            "id": "voidB20",
            "skill": "写",
            "type": "paragraph",
            "page": 105,
            "prompt": "按提示写三句话，向朋友介绍你最喜欢的中秋节。",
            "answer": "My favourite festival is the Mid-Autumn Festival. It is in September or October. I like it because I love mooncakes.",
            "note": "先点明节日，再用 in 接月份。because 后写出完整的理由。这里是按提示仿写，写完可以把月饼换成你自己喜欢的活动。",
            "sentences": true,
            "fields": [
              [
                "最喜欢中秋节 · My favourite festival / is / the Mid-Autumn Festival",
                "My favourite festival is the Mid-Autumn Festival.",
                "My favorite festival is the Mid-Autumn Festival."
              ],
              [
                "写月份 · It / is / September or October",
                "It is in September or October.",
                "It’s in September or October."
              ],
              [
                "解释喜欢的原因 · I like it / because / I love mooncakes",
                "I like it because I love mooncakes.",
                "I like it best because I love mooncakes."
              ]
            ]
          }
        ],
        "lesson": {
          "goal": "听、说、读、写交叉运用，能用证据解释答案，也能独立介绍一个节日。",
          "cards": [
            {
              "title": "听完再推一步",
              "example": "动作 → 时间 → 前一晚",
              "tip": "听出动作后，回到圣诞故事里。这个动作发生在哪一天？请倒着说出上一晚的活动。",
              "audio": "open our gifts"
            },
            {
              "title": "让同伴用英语猜",
              "example": "Which festival … ? / How … ?",
              "tip": "把录音里的食物当第一条线索。再补一个月份，用 Which 让同伴猜节日。猜中后，用 How 问他怎么庆祝。",
              "audio": "We eat jiaozi."
            },
            {
              "title": "两个家庭有什么共同点？",
              "example": "clean the house / buy gifts",
              "tip": "把两个动作分别放到时间线上。动作不相同，但发生在节日之前还是之后？用两条证据来回答。"
            },
            {
              "title": "读出隐含的信息",
              "example": "too · 也　both · 两者都　usually · 通常",
              "tip": "看到 too，找前面谁也做过同一件事。看到 both，找两份证据。看到 usually，想想能否换成“每一次”。"
            },
            {
              "title": "按场景换介词",
              "example": "in December → on Christmas Eve → at this festival",
              "tip": "从月份缩小到某一天，再说整个节日期间。遮住例子，说说 October、Christmas Day 和 this festival 前分别用什么。",
              "audio": "on Christmas Eve"
            },
            {
              "title": "让读者知道你为什么喜欢",
              "example": "My favourite festival is … / I like it because …",
              "tip": "听录音里的活动，猜猜我喜欢哪个节日。把它放进第一句，再想想你会用哪种食物或活动解释自己的选择。",
              "audio": "eat mooncakes"
            }
          ]
        }
      }
    ]
  }
];
