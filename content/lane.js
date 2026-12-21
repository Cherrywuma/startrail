// Original role-play inspired by the situations in Unit 6, P75–79.
window.LaneData = {
  'yl-2026-5a-6':{
    title:'六尺巷',subtitle:'从一封信开始',ruler:3,
    instructions:'The Zhang family move back three chi. The Wu family do the same.',
    rounds:[
      {
        title:'一封求助信',page:75,
        story:'两户人家为中间的空地起了争执。你和张家人一起商量，提议先写一封信。',
        tip:'用 Why don’t we 开头。“我们”一起行动，后面接动词原形。',
        chunks:["Why","don’t we","write","a letter?"],decoys:['writing','writes'],
        focus:['write','letter'],target:"Why don’t we write a letter?",
        reply:'Good idea! Let’s ask for advice.',cn:'好主意！我们去请教一下。',note:'先求助，给两家人留出思考的时间。'
      },
      {
        title:'让出一步',page:76,
        story:'收到回信后，张家决定主动退让。用更短的句式，提议把自家的围墙往后移。',
        tip:'Why not 后直接接动词原形。把“往后”放在“我们的墙”后面。',
        chunks:['Why','not','move','our wall','back?'],decoys:['to move','moves'],
        focus:['move','wall','back'],target:'Why not move our wall back?',
        reply:'That’s a good idea. We can be good neighbours.',cn:'好主意。我们可以做友好的邻居。',note:'把建议变成行动，试着把两边的墙都移开。'
      },
      {
        title:'邻家的琴声',page:79,
        story:'你每天晚上做作业，隔壁正好在弹琴。试着替双方考虑，建议邻居早一些弹琴。',
        tip:'向对方提议时用 Why don’t you。要说清做什么、什么时候做。',
        chunks:['Why','don’t you','play','the piano','earlier?'],decoys:['plays','later?'],
        focus:['play','piano','earlier'],target:'Why don’t you play the piano earlier?',
        reply:'Sure. I can play before dinner.',cn:'当然。我可以在晚饭前练琴。',note:'如果早点弹也不方便，还能一起商量什么时间？'
      },
      {
        title:'同桌的笔',page:79,
        story:'同桌需要用笔，你也想用自己最喜欢的那支。用简短句式提议和对方轮流用。',
        tip:'“轮流”用 take turns，轮流做某事可以接动词的 -ing 形式。这是拓展用法。',
        chunks:['Why','not','take turns','using','the pen?'],decoys:['taking turns','the piano?'],
        focus:['turns','pen'],target:'Why not take turns using the pen?',
        reply:'Thanks. You can use it first.',cn:'谢谢。你可以先用。',note:'拓展练习。换成一本书或一个篮球，请再说一遍你的建议。'
      }
    ]
  }
}
