// Independent classroom simulations. The school-supplies prices and cash amounts are game data.
window.MarketData = {
  'yl-2026-5a-7':{
    title:'星潮集市',
    items:{
      pink:{art:'sweater',colour:'red',label:'Pink sweater'},
      yellow:{art:'sweater',colour:'gold',label:'Yellow sweater'},
      skirt:{art:'skirt',label:'Skirt'},
      shoes:{art:'shoes',label:'Shoes'},
      socks:{art:'socks',label:'One pair'},
      two:{art:'socks',label:'Two pairs',quantity:2},
      four:{art:'socks',label:'Four pairs',quantity:4},
      bows:{art:'bow',label:'Bows'},
      bag:{art:'bag',label:'Schoolbag'},
      pencil:{art:'pencil',label:'Pencil'},
      pens:{art:'pens',label:'Two pens',quantity:2},
      book:{art:'book',label:'Notebook'}
    },
    rounds:[
      {
        name:'试衣间',page:87,role:'顾客',
        order:'I need a sweater. I don’t like yellow.',
        hint:'清单上只有一件毛衣，而且不要黄色。想试穿时可以说 Can I try it on?',
        stock:['yellow','pink','skirt','shoes'],buy:['pink'],
        target:'How much is it?',wrong:'How much are they?',hintForm:'只买一件毛衣，用 it 指代，问价用 is。',
        quote:'It’s sixty-eight yuan.',price:68,cash:80,
        why:'一件毛衣用 it。听到 sixty 还要听个位 eight，别把 68 听成 60。'
      },
      {
        name:'两双就够',page:88,role:'顾客',
        order:'I need a pair of socks for Dad and a pair for Mum.',
        hint:'给爸爸和妈妈各一双。店员推荐四双 40 元，每双便宜一些，但要多花钱。',
        stock:['socks','four','shoes','two'],buy:['two'],
        target:'How much are they?',wrong:'How much is it?',hintForm:'指着这些袜子询问总价，要用 they 和 are。',
        quote:'They’re twenty-four yuan.',price:24,cash:40,
        why:'一双 12 元，两双 24 元。四双 40 元的单价更低，可多买两双要多花 16 元。'
      },
      {
        name:'改一改报价',page:84,role:'顾客',
        order:'I need some bows. I can spend only twenty yuan.',
        hint:'只买蝴蝶结。先听报价，别把店员的报价和你能花的钱混在一起。',
        stock:['pink','bows','skirt','socks'],buy:['bows'],
        target:'How much are they?',wrong:'How much is it?',hintForm:'这里说的是复数 bows，用 are they 问价。',
        quote:'They’re twenty-eight yuan.',price:28,cash:30,
        negotiate:'How about twenty yuan?',deal:20,offer:'All right. Twenty yuan.',
        why:'报价是 28 元，商量后成交价为 20 元。用 How about 加新价格提出建议。'
      },
      {
        name:'文具小店',page:91,role:'店员',
        order:'I’d like a notebook and two pens, please.',
        hint:'把顾客要的一本笔记本和两支笔都放进购物篮。这是独立的游戏价目，书包和铅笔都不要。',
        stock:['pencil','book','bag','pens'],buy:['book','pens'],
        prices:{book:16,pens:12},target:'They’re twenty-eight yuan.',wrong:'It’s twenty-eight yuan.',
        hintForm:'顾客买了好几件东西。用 They’re 报出合计价格，两支笔标的是合计价。',
        quote:'Here’s fifty yuan.',price:28,cash:50,listenForCash:true,
        why:'一本笔记本 16 元，两支笔一共 12 元，合计 28 元。顾客递来 50 元，应找回 22 元。'
      }
    ]
  }
}
