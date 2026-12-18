// Known story details are separate from the children's original writing prompts.
window.FestivalData = {
  ...window.FestivalData,
  'yl-2026-5a-8': {
    rounds: [
      {title:'找回日历', name:'月份', verb:'把月份送到对应的节日', clue:'两个可能的月份用 or 连接。说月份时，别忘了前面的 in。'},
      {title:'送上节日餐', name:'食物', verb:'按课文把食物送到四张餐桌', clue:'jiaozi 和 zongzi 都保留了汉语的读音。听一听，开头哪里不同？'},
      {title:'点亮庆典', name:'活动', verb:'按课文把活动送到对应的节日', clue:'watch 强调观看活动，look at 指把目光投向眼前的事物。'}
    ],
    festivals: [
      {
        id:'spring', art:'lantern', name:'春节', english:'the Spring Festival', page:'99', accent:'#ffa18a',
        facts:[
          {text:'January or February',audio:'in January or February',hint:'春节和端午都可能落在两个月份之一。春节在年初。'},
          {text:'jiaozi',audio:'We eat jiaozi.',hint:'除夕一家人在家吃年夜饭，有饺子。'},
          {text:'watch a lion dance',audio:'watch a lion dance',hint:'这一家在大年初一看舞狮。watch 后面接观看的活动。'}
        ],
        reason:['I love jiaozi','I can watch a lion dance','I have a good time with my family'],
        think:'如果不能直接说出春节的名字，你能用食物和活动这两条线索让别人猜出来吗？'
      },
      {
        id:'dragon', art:'boat', name:'端午节', english:'the Dragon Boat Festival', page:'96–98', accent:'#77f1cf',
        facts:[
          {text:'May or June',audio:"It's in May or June.",hint:'故事中介绍了端午节的两个可能月份，分别是五月和六月。'},
          {text:'zongzi',audio:'zongzi',hint:'Bobby 分享了粽子，鸭子也喜欢。想想他们谈论的是哪项比赛。'},
          {text:'watch dragon boat races',audio:'dragon boat race',hint:'故事里很多地方有龙舟赛。这里用 watch 表示看比赛，races 是复数。'}
        ],
        reason:['I like sharing zongzi','dragon boat races are fun','I enjoy watching the races'],
        think:'假如你在河边看到龙舟赛，怎么用英语邀请同伴分享粽子？试着从 Let’s 开始。'
      },
      {
        id:'autumn', art:'moon', name:'中秋节', english:'the Mid-Autumn Festival', page:'103', accent:'#ffe196',
        facts:[
          {text:'September or October',audio:'September',hint:'九月或十月。这个节日的英文名里有表示秋天的 Autumn。'},
          {text:'mooncakes',audio:'mooncake',hint:'moon 和 cake 合起来就是 mooncake。这里说的是多个月饼，词尾加 s。'},
          {text:'look at the moon',audio:'look at the moon',hint:'月亮是目光所指的对象，所以用 look at the moon。'}
        ],
        reason:['I love mooncakes','the moon is beautiful','I enjoy looking at the moon'],
        think:'假如今晚看不到月亮，你会怎样用月份和食物向朋友介绍这个节日？'
      },
      {
        id:'christmas', art:'fir', name:'圣诞节', english:'Christmas', page:'100', accent:'#93ccff',
        facts:[
          {text:'December',audio:'December',hint:'英国圣诞节在十二月。课文里还有两个具体的日子，Eve 和 Day。'},
          {text:'turkey',audio:'turkey',hint:'课文中这家人在圣诞日吃火鸡肉。表示肉类时，turkey 不加 s。'},
          {text:'open our gifts',audio:'open our gifts',hint:'平安夜挂袜子，圣诞日早起拆礼物。open our gifts 是拆开礼物。'}
        ],
        reason:['I like opening gifts','I like turkey','I love Christmas trees'],
        think:'如果你收到一封只写着 stockings 和 beds 的信，能猜出故事发生在什么时候吗？请说出理由。'
      }
    ],
    stories:{
      page:'99–101',
      festivals:['spring','christmas'],
      periods:[
        {title:'节前',note:'Before 放在节日前，表示那一天还没到。',items:[
          {when:'Before the Spring Festival',text:'clean the house',hint:'打扫房子和贴福字都是节前的准备。',audio:'before'},
          {when:'Before Christmas',text:'buy a Christmas tree',hint:'先买树和礼物，平安夜才会挂袜子。',audio:'before Christmas'}
        ]},
        {title:'前夜',note:'Eve 指前夜。具体到某一天或某一晚，用 on。',items:[
          {when:'On Chinese New Year’s Eve',text:'have a big dinner',hint:'和家人在家吃年夜饭，时间是除夕。',audio:'have a big dinner'},
          {when:'On Christmas Eve',text:'hang stockings',hint:'孩子们在平安夜把袜子挂在床上。',audio:'on Christmas Eve'}
        ]},
        {title:'当天',note:'Day 指节日当天，注意把 Day 和 Eve 分开。',items:[
          {when:'On Chinese New Year’s Day',text:'watch a lion dance',hint:'这家人看舞狮时已经是大年初一。',audio:'watch a lion dance'},
          {when:'On Christmas Day',text:'open gifts',hint:'拆礼物的这天早晨，孩子们早早起床。',audio:'open our gifts'}
        ]}
      ],
      compare:'两家人都会提前做准备。只说 Eve，还能分清是哪一家吗？试着用 stockings 或 dinner 给出另一条线索。'
    },
    bridge:[
      {before:'It is',after:'December.',answer:'in',tip:'December 只说月份。月份前用 in。'},
      {before:'We hang stockings',after:'Christmas Eve.',answer:'on',tip:'Christmas Eve 已经指定某一晚。具体的一天或前夜用 on。'},
      {before:'We have a good time',after:'this festival.',answer:'at',tip:'指整个节日期间，用 at this festival。'}
    ],
    riddle:{
      page:'104',
      clues:['It is in {month}.','We eat {food}.','We usually {activity}.'],
      question:'Which festival is it?',
      reveal:'It’s {festival}!'
    },
    writing:{
      page:'103–105',
      intro:'My favourite festival is {festival}.',
      time:'It is in {month}.',
      event:'At this festival, we usually {activity}.',
      food:'We eat {food}.',
      why:'I like this festival best because {reason}.'
    }
  }
};
