// Original practice extensions. Each audio clue is shipped with the static site.
window.RelayData = {
  'yl-2026-5a-2':{
    title:'极光接力',
    stages:[
      {name:'雪原射门',page:24,kind:'kick',icon:'football',
       goal:'听清开头的两个音，把球滑向听到的词。', rounds:[
         {audio:'class',answer:'class',options:['class','glass','grass'],tip:'class 从 /kl/ 开始，glass 从 /ɡl/ 开始。先轻轻发 /k/，舌尖紧接着发 /l/。'},
         {audio:'cloud',answer:'cloud',options:['cloud','loud','cold'],tip:'cloud 是云。去掉开头的 /k/，听起来就像 loud。'},
         {audio:'climb',answer:'climb',options:['climb','time','cry'],tip:'climb 开头是 cl，末尾的 b 不发音。换成 climbing 读一遍。'},
         {audio:'clock',answer:'clock',options:['clock','lock','rock'],tip:'clock 是钟，lock 是锁。比较词首是否有 /k/。'}
       ],after:'试着连读 class、cloud、climb、clock。它们开头都能听到 /kl/。'},
      {name:'掌心的水',page:26,kind:'hands',icon:'water',
       goal:'听老师的两步指令。把水滴放在一只手里，再点另一只手，大声说出物品的名字。',
       audio:'Put the water on one hand. Write its name on the other hand.',
       word:'water',hint:'水',after:'刚才你把水的触感和单词联系起来了。换成一支笔，试着说 The pen is on the other hand.'},
      {name:'动词接棒',page:28,kind:'form',icon:'book',
       goal:'听第一句话。换一个主语或加上否定词，点出合适的动词，再把整句话说出来。',rounds:[
         {audio:'I try hard.',line:'He ___ hard.',word:'tries',options:['tries','try'],hint:'他很努力。',tip:'辅音字母加 y 结尾，主语换成 he，去 y 加 ies。'},
         {audio:'We teach English.',line:'She ___ English.',word:'teaches',options:['teaches','teach'],hint:'她教英语。',tip:'teach 以 ch 结尾，第三人称单数要加 es。'},
         {audio:'They study after school.',line:'Mike ___ after school.',word:'studies',options:['studies','study'],hint:'迈克放学后学习。',tip:'Mike 是一个人，study 要变成 studies。'},
         {audio:'He studies at night.',line:'He doesn’t ___ at night.',word:'study',options:['study','studies'],hint:'他晚上不学习。',tip:'doesn’t 已经体现了人称，后面用动词原形 study。'}
       ],after:'换一个动词试试。把 She tries hard. 改成否定句，你会把 tries 变回什么？'},
      {name:'队友来电',page:29,kind:'radio',icon:'worried',
       goal:'先听队友的烦恼，辨认心情，再亲口说出建议。',rounds:[
         {audio:'I tried to jump high, but I fell. I feel sad.',answer:'sad',options:['sad','angry','happy'],
          hint:'提醒他很擅长踢足球。',target:'You are good at football.',focus:['good','football'],
          tip:'sad 是难过。先肯定他的长处，再邀请他一起玩。'},
         {audio:'I have to speak English in class tomorrow. I feel worried.',answer:'worried',options:['excited','worried','angry'],
          hint:'告诉她可以和你一起练习。',target:'You can practise with me.',focus:['practise'],
          tip:'worried 是担心。提一个今天就能做的小建议。'},
         {audio:'My team won the game. I am so excited!',answer:'excited',options:['sad','angry','excited'],
          hint:'用两个词夸夸队友。',target:'Well done!',focus:['done'],
          tip:'excited 是兴奋。队友做到了，别忘了真诚地祝贺他。'}
       ],after:'放下手机，问家人今天感觉怎么样，听完原因，再用英语给一句建议。'}
    ]
  }
}
