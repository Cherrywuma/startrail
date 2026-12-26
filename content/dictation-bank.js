// Multi-Grade Dictation Question Bank (Grade 2 & Grade 5)
// Types determine dynamic countdown durations automatically.
(() => {
  'use strict';

  window.StarTrailDictationBank = {
    // Dynamic countdown rules (seconds)
    timers: {
      2: {
        word2: 20,      // 二字词语
        idiom4: 30,     // 四字成语/叠词
        poem1: 38,      // 单句古诗 (5-7字)
        poem2: 60       // 整联古诗/重点句 (10-14字)
      },
      5: {
        cn_word: 20,    // 语文易错词/成语 (15-25s)
        cn_quote: 40,   // 古诗名句/文言短句 (35-45s)
        cn_full: 75,    // 整首古诗/重点语段 (60-90s)
        en_word: 15,    // 英语核心单词
        en_phrase: 30   // 英语短语/句型 (25-35s)
      }
    },

    units: {
      2: [
        {
          unitId: 'g2-cn-u1',
          subject: '语文',
          title: '二上 · 第一单元：大自然的秘密',
          items: [
            { id: 'g2u1-1', type: 'word2', prompt: 'chí táng（小蝌蚪生活的地方）', speak: '池塘，小蝌蚪生活的池塘', answer: '池塘' },
            { id: 'g2u1-2', type: 'word2', prompt: 'nǎo dai（大大的……）', speak: '脑袋，大大的脑袋', answer: '脑袋' },
            { id: 'g2u1-3', type: 'word2', prompt: 'bàng wǎn（太阳快落山的时候）', speak: '傍晚', answer: '傍晚' },
            { id: 'g2u1-4', type: 'idiom4', prompt: 'sì hǎi wéi jiā（植物种子到处安家）', speak: '四海为家', answer: '四海为家' },
            { id: 'g2u1-5', type: 'poem1', prompt: '《梅花》上句：墙角数枝梅，________。', speak: '墙角数枝梅，请默写下一句', answer: '凌寒独自开' },
            { id: 'g2u1-6', type: 'poem2', prompt: '《梅花》后两句（遥知……）', speak: '请默写《梅花》后两句，遥知不是雪，为有暗香来', answer: '遥知不是雪，为有暗香来' }
          ]
        },
        {
          unitId: 'g2-cn-u2',
          subject: '语文',
          title: '二上 · 第二单元：识字与古诗',
          items: [
            { id: 'g2u2-1', type: 'word2', prompt: 'cuì zhú（翠绿的竹子）', speak: '翠竹', answer: '翠竹' },
            { id: 'g2u2-2', type: 'word2', prompt: 'xīn kǔ（农民伯伯很……）', speak: '辛苦', answer: '辛苦' },
            { id: 'g2u2-3', type: 'idiom4', prompt: 'zì yóu zì zài（无拘无束的样子）', speak: '自由自在', answer: '自由自在' },
            { id: 'g2u2-4', type: 'poem2', prompt: '《登鹳雀楼》后两句（欲穷……）', speak: '请默写《登鹳雀楼》后两句', answer: '欲穷千里目，更上一层楼' }
          ]
        }
      ],
      5: [
        {
          unitId: 'g5-cn-u1',
          subject: '语文',
          title: '五上 · 语文期末核心默写',
          items: [
            { id: 'g5c1-1', type: 'cn_word', prompt: 'fēn fù（长辈交代事情）', speak: '吩咐', answer: '吩咐' },
            { id: 'g5c1-2', type: 'cn_word', prompt: 'jīn bì huī huáng（形容建筑物华丽）', speak: '金碧辉煌', answer: '金碧辉煌' },
            { id: 'g5c1-3', type: 'cn_quote', prompt: '《示儿》名句：王师北定中原日，________。', speak: '王师北定中原日，请默写下一句', answer: '家祭无忘告乃翁' },
            { id: 'g5c1-4', type: 'cn_full', prompt: '《蝉》后两句（居高……）', speak: '请默写《蝉》后两句，居高声自远，非是藉秋风', answer: '居高声自远，非是藉秋风' }
          ]
        },
        {
          unitId: 'g5-en-u1',
          subject: '英语',
          title: '五上 · 英语核心词句听写',
          items: [
            { id: 'g5e1-1', type: 'en_word', lang: 'en-US', prompt: '有礼貌的（形容词）', speak: 'polite', answer: 'polite' },
            { id: 'g5e1-2', type: 'en_word', lang: 'en-US', prompt: '勤奋的、努力的', speak: 'hard-working', answer: 'hard-working' },
            { id: 'g5e1-3', type: 'en_word', lang: 'en-US', prompt: '三明治', speak: 'sandwich', answer: 'sandwich' },
            { id: 'g5e1-4', type: 'en_phrase', lang: 'en-US', prompt: '你最喜欢的食物是什么？（英文句子）', speak: 'What is your favourite food?', answer: 'What is your favourite food?' }
          ]
        }
      ]
    }
  };
})();
