// Battle script for every textbook page. The English lines stay in ReaderData.
// Each Chinese line is cut with "/" so it can be rebuilt as a translation puzzle.
// Each word grows: phrase = model sentence = swap one idea = another situation.
(() => {
'use strict'
const raw={
'yl-2026-5a-2':{lines:`
P20
你/今天/感觉怎么样？
我很高兴/见到/我的朋友们。
我们的比赛/快开始了。/我/很兴奋。
我的朋友/为比赛/感到担心。
我输了比赛/就会/难过。
朋友们/帮我/重新开心起来。
P21
你能/猜到/我的心情吗？
你今天/看起来/很开心。
你/为什么/这么开心？
因为/我可以/和朋友们/一起玩。
什么事/让你/开心？
一个好故事/能让我/心情愉快。
P22
下课后，/朋友们/在操场上/见面。
他们/试着/跳高。
博比/非常努力地/尝试。
哎哟！/跳高/对他来说/不容易。
博比/为这件事/感到难过。
萨姆告诉他，/他擅长/别的运动，/比如足球。
P23
博比/足球/踢得好吗？
他的朋友们/想/一起玩。
有人/喊比利/去拦住/博比。
博比/在比赛中/表现很好。
朋友们/为他欢呼。/干得好！
对呀！/现在/博比/开心了。
P24
我们/下课了。
看/那朵/白云。
我姐姐/喜欢/攀爬。
在她看来，/那朵云/很近。
她/感到/自豪。
你能/听见/钟声吗？
P25
海伦·凯勒/看不见，/也/听不见。
起初，/她/不能/和人交谈。
有时/她感到/又生气/又难过。
她的父母/很/担心她。
后来，/安妮·沙利文/来/教她。
她的老师/把单词/写在/她的手上。
海伦/还是不明白。/她/很生气。
P26
沙利文老师/不断尝试。/她/没有放弃。
海伦/一只手/感觉到了/水。
老师/在她的另一只手上/拼出了/这个单词。
海伦很兴奋。/她知道/这个单词的/意思了！
她学习努力，/而且/学得很快。
她/也很高兴/能学习/说话。
P27
对海伦来说，/和别人交谈/很难。
她/听不懂时/会感到/生气。
水/帮助她/理解了/一个单词。
这个发现/让她/感到兴奋。
学会说话/让她/很开心。
你/心情不好时/可以/做什么？
P28
迈克/懂的中文/不多。
他很担心，/但是/他没有放弃。
他/努力/用中文/说和写。
刘涛/有时/教/迈克。
迈克/学习/很努力。
他现在/认识很多/中文词语。/他很开心。
P29
苏海，/你/什么时候/会不开心？
我/在学校/表现不好时，/会难过。
什么/能让你/感觉好一些？
我会/和苏洋聊聊，/并且/努力学习。
苏海/在学校/表现不好时，/会难过。
她会/和苏洋聊聊，/并且/努力学习。
P30
学校演出前，/本/看起来/很担心。
本，/你/怎么了？
我/还不会/这首歌的/全部歌词。
你/可以先/和我/一起唱。
好主意！/我们/现在/就试试吧。
P31
有一天，/莉莉/感到/难过。
她/想/画/一朵云。
她/不喜欢/自己的/第一幅画。
她/可以/先/看看天空。
朋友/也可以/和她/一起画。
什么事/让你/心情愉快？
`,words:`
feel good=feel good today|今天心情好=I feel good today.|我今天心情很好。=They feel good today.|他们今天心情很好。=I feel good when I play football.|我踢足球时心情很好。
worried=a worried boy|一个担心的男孩=He is worried about the match.|他担心比赛。=She is worried about her cat.|她担心她的猫。=Don't be worried. I can help you.|别担心，我可以帮你。
excited=an excited girl|一个兴奋的女孩=I am excited about the game.|这场比赛让我很兴奋。=I am excited about the party.|这个聚会让我很兴奋。=We are excited to go to the park.|要去公园了，我们很兴奋。
the high jump=try the high jump|试试跳高=Bobby tries the high jump.|博比试着跳高。=Sam likes the high jump.|萨姆喜欢跳高。=The high jump is not easy.|跳高不容易。
hard=try hard|努力尝试=Bobby tries very hard.|博比非常努力地尝试。=My sister works very hard.|我姐姐工作很努力。=I study hard every day.|我每天努力学习。
ouch=Ouch! My hand!|哎哟！我的手！=Ouch! My foot hurts.|哎哟！我的脚疼。=Ouch! My hand hurts.|哎哟！我的手疼。=Ouch! The water is hot.|哎哟！水好烫。
like=sports like football|像足球这样的运动=I play sports like football.|我做足球之类的运动。=I play sports like tennis.|我做网球之类的运动。=I eat fruit like apples.|我吃苹果之类的水果。
well done=Well done, Tom!|汤姆，干得好！=Well done! You can swim.|干得好！你会游泳了。=Well done! You can skate.|干得好！你会滑冰了。=Well done! You won the game.|干得好！你赢了比赛。
yeah=Yeah, I can!|对，我会！=Yeah! I can play football.|对呀！我会踢足球。=Yeah! I can play basketball.|对呀！我会打篮球。=Yeah! Let's go now.|好呀！我们现在就走。
or=can't see or hear|看不见也听不见=She cannot see or hear.|她看不见，也听不见。=He cannot sing or dance.|他不会唱歌，也不会跳舞。=I don't like tea or coffee.|我不喜欢茶，也不喜欢咖啡。
hear=hear a bird|听见一只鸟=I can hear a bird.|我能听见一只鸟叫。=I can hear a dog.|我能听见一只狗叫。=Can you hear the music?|你能听见音乐吗？
sometimes=sometimes sad|有时难过=Sometimes she feels sad.|有时她感到难过。=Sometimes she feels angry.|有时她感到生气。=Sometimes I read in bed.|有时我在床上看书。
then=and then go home|然后回家=Then a teacher comes.|后来，一位老师来了。=Then a friend comes.|后来，一位朋友来了。=I eat lunch, and then I play.|我吃午饭，然后去玩。
teach=teach English|教英语=She teaches English.|她教英语。=He teaches music.|他教音乐。=Can you teach me to swim?|你能教我游泳吗？
write=write a word|写一个单词=I write a word on my hand.|我在手上写一个单词。=I write a word on the paper.|我在纸上写一个单词。=She writes to her friend.|她给朋友写信。
word=a new word|一个新单词=I know this word.|我认识这个单词。=I know these words.|我认识这些单词。=What does this word mean?|这个单词是什么意思？
hand=on one hand|在一只手上=She has water on one hand.|她一只手上有水。=She has a pen in one hand.|她一只手里有支笔。=Wash your hands, please.|请洗手。
understand=understand the word|理解这个单词=I understand the word.|我理解这个单词。=I understand the story.|我理解这个故事。=I don't understand. Can you help me?|我不明白。你能帮我吗？
give up=don't give up|不要放弃=She does not give up.|她不放弃。=My brother does not give up.|我弟弟不放弃。=It is hard, but don't give up!|这很难，但是别放弃！
other=the other hand|另一只手=The water is on the other hand.|水在另一只手上。=The ball is in the other hand.|球在另一只手里。=I can't find my other shoe.|我找不到我的另一只鞋。
fast=run fast|跑得快=She learns fast.|她学得快。=He runs fast.|他跑得快。=Don't eat too fast.|别吃得太快。
speak=speak English|说英语=I can speak English.|我会说英语。=I can speak Chinese.|我会说中文。=Can you speak to the teacher?|你能和老师说说吗？
study=study at home|在家学习=I study after school.|我放学后学习。=We study after dinner.|我们晚饭后学习。=Mike studies Chinese with Liu Tao.|迈克和刘涛一起学中文。
know=know the answer|知道答案=I know many words.|我认识很多单词。=I know many songs.|我知道很多歌。=Do you know my name?|你知道我的名字吗？
when=when I am sad|我难过的时候=I read when I am sad.|我难过时就看书。=I sing when I am happy.|我开心时就唱歌。=When it rains, I stay at home.|下雨时，我待在家里。
`},
'yl-2026-5a-6':{lines:`
P70
看/这/两座房子。
它们中间/有/一堵墙。
这两家人/是/邻居。
我/生气时，/有时会/大喊大叫。
后来，/我又/为这件事/感到难过。
妈妈说，/我可以/先/说对不起。
P71
孩子们/正在看/一出戏。
邻居们/在/谈论什么？
我/怎样才能/和朋友们/和睦相处？
我可以/先/听他们说。
我可以/每天/友善地/对待他们。
P72
比利/和萨姆、博比/一起/去野餐。
比利/提着包，/很累。
他觉得/这个包/非常重。
萨姆/主动/帮比利/提包。
萨姆/觉得/这个包/不太重。
朋友们/停下来/野餐、/喝点东西。
P73
比利/找不到/他的食物。
博比和萨姆/有食物/可以/分享。
他们/分给比利/一些/食物。
比利/感谢/他的朋友们。
三个朋友/在回去的路上/找到了/食物。
现在/比利/也能/分享他的食物了。
P74
两个孩子/肩并肩/站着。
你能/给他们/画一幅画吗？
这个女孩/画了/一条连衣裙。
这个男孩/有/一杯饮料。
萨姆/是一个/乐于助人的/朋友吗？
他/帮比利/拿包。
P75
吴家和张家/住得/紧挨着。
两家的房子/中间/有/一些空地。
吴家/想要/使用它。
张家/觉得/两座房子/靠得太近了。
他们/为这件事/很生气。
他们/写信给张英，/请他/出主意。
P76
张英/寄来了/回信。
他/给家人/一些/建议。
友好相处/比一堵墙/更重要。
张家/把墙/往后移了/三尺。
吴家/也/这样做了。
两家/让出了/一条六尺宽的/巷子。
最后，/他们/成了/好邻居。
P77
这个故事/的结局/怎么样？
邻居们/现在/是朋友了。
两家人/都/做了什么？
每家/都/后退/三尺。
谁/给张家/出了主意？
张家/为什么/请人帮忙？
P78
我们/一起去/图书馆/好吗？
好的，/我喜欢/在那里/看书。
我们/为什么不/四点/见面呢？
对不起，/我/四点/不能见面。
为什么不/四点半/见面呢？
好主意！/到时候/见。
P79
我/做作业的时候，/我的邻居/在弹钢琴。
我们/为什么不/商量一个/更合适的时间呢？
我的同学/找不到/我最喜欢的/钢笔。
为什么不/一起/找一找呢？
我/今天/没有时间/打篮球。
我们/为什么不/明天/再玩呢？
P80
小蚂蚁/觉得/口渴。
你/为什么不/喝点/水呢？
请问，/你能/帮帮我吗？
我/也能/帮助/这只小鸟。
谢谢你/这么/好心。
P81
两只蚂蚁/走过/一片/森林。
一只蚂蚁/在一棵树下/停住了。
我/需要/一些水。
为什么不/去花的附近/找一找呢？
好主意！/请/跟我来。
看！/我们可以/分享/这滴水。
`,words:`
get along with=get along with my friends|和朋友们和睦相处=I get along with my friends.|我和朋友们相处得很好。=I get along with my sister.|我和妹妹相处得很好。=How do you get along with him?|你和他相处得怎么样？
between=between the houses|在两座房子之间=The wall is between the houses.|墙在两座房子之间。=The tree is between the houses.|树在两座房子之间。=I sit between Tom and Mike.|我坐在汤姆和迈克中间。
wall=a high wall|一堵高墙=There is a wall here.|这里有一堵墙。=There is a door here.|这里有一扇门。=Put the picture on the wall.|把画挂在墙上。
neighbour=a good neighbour|一位好邻居=My neighbour is kind.|我的邻居很善良。=My neighbour is funny.|我的邻居很有趣。=I help my neighbour with her bags.|我帮邻居拿包。
heavy=a heavy bag|一个沉重的包=The bag is heavy.|这个包很重。=The box is heavy.|这个箱子很重。=It is too heavy for me.|它对我来说太重了。
drink=drink some water|喝一些水=I drink some water.|我喝一些水。=I drink some milk.|我喝一些牛奶。=What do you want to drink?|你想喝什么？
some=some food|一些食物=I have some food.|我有一些食物。=I have some books.|我有一些书。=Would you like some rice?|你想来点米饭吗？
on their way back=on their way back home|在他们回家的路上=They see a dog on their way back.|他们在回去的路上看见一只狗。=They see a cat on their way back.|他们在回去的路上看见一只猫。=We sing on our way back.|我们在回去的路上唱歌。
next to=next to the shop|紧挨着商店=My home is next to the park.|我家紧挨着公园。=My home is next to the school.|我家紧挨着学校。=Can I sit next to you?|我能坐在你旁边吗？
space=some space|一些空地=There is some space here.|这里有一些空地。=There is some space in the box.|箱子里有一些空间。=We need more space to play.|我们需要更多的空地来玩。
their=their house|他们的房子=This is their house.|这是他们的房子。=This is their garden.|这是他们的花园。=Their dog is very cute.|他们的狗很可爱。
too=too close|太近=The houses are too close.|这些房子太近了。=The shoes are too small.|这双鞋太小了。=It is too late to go out.|太晚了，不能出去了。
close to=close to my home|靠近我家=The park is close to my home.|公园离我家很近。=The library is close to my home.|图书馆离我家很近。=Don't stand too close to the fire.|别站得离火太近。
use=use a pen|使用钢笔=Can I use your pen?|我可以用你的钢笔吗？=Can I use your ruler?|我可以用你的尺子吗？=We use water every day.|我们每天都用水。
letter=write a letter|写一封信=I write a letter to my friend.|我给朋友写一封信。=I write a letter to my grandpa.|我给爷爷写一封信。=There is a letter for you.|有一封你的信。
advice=good advice|好建议=He gives me some advice.|他给我一些建议。=She gives me some advice.|她给我一些建议。=Thank you for your advice.|谢谢你的建议。
important=an important letter|一封重要的信=This letter is important.|这封信很重要。=This book is important.|这本书很重要。=It is important to be kind.|待人友善很重要。
friendly=a friendly girl|一个友好的女孩=The girl is friendly.|这个女孩很友好。=The dog is friendly.|这只狗很友好。=We are friendly to new classmates.|我们对新同学很友好。
then=see you then|到时候见=Good idea! See you then.|好主意！到时候见。=All right! See you then.|好的！到时候见。=I am free then.|那时候我有空。
time=have no time|没有时间=I have no time today.|我今天没有时间。=I have some time today.|我今天有一些时间。=It is time to go home.|该回家了。
favourite=my favourite book|我最喜欢的书=This is my favourite book.|这是我最喜欢的书。=This is my favourite toy.|这是我最喜欢的玩具。=What is your favourite food?|你最喜欢的食物是什么？
problem=a big problem|一个大问题=I have a problem.|我有一个问题。=He has a problem.|他有一个问题。=No problem. I can help you.|没问题，我可以帮你。
do your homework=do your homework first|先做你的作业=Do your homework first.|先做你的作业。=Do your homework after dinner.|晚饭后做你的作业。=Why don't you do your homework now?|你为什么不现在做作业呢？
classmate=my new classmate|我的新同学=He is my classmate.|他是我的同班同学。=She is my classmate.|她是我的同班同学。=My classmates often help me.|我的同学们经常帮助我。
`},
'yl-2026-5a-7':{lines:`
P82
我/在商店里/看见/一双鞋。
这双鞋/要/八十五元。
我/喜欢它们，/但是/我需要它们吗？
还有/一件/毛衣。
这件毛衣的/价格/是六十八元。
我想要它。/我还应该/问自己/什么？
P83
这里/有/一只短袜。
我/需要两只短袜/才能/配成一双。
购物前，/我会/看看/我需要什么。
然后/我会/问/价格。
花钱之前，/我可以/先做/一个计划。
P84
一天早晨，/蒂娜/和博比/去购物。
蒂娜/看见/一些漂亮的/蝴蝶结。
她/想要/全部/蝴蝶结。
博比问她/是不是/真的/全都需要。
蒂娜/向熊女士/询问/价格。
她/听到的/第一个价格/是二十八元。
P85
蒂娜/提出/二十元的/价格。
熊女士/同意了/新价格。
蒂娜/想让朋友们/看看/蝴蝶结。
博比/问起了/她的尾巴。
一开始，/蒂娜说/它/不重。
后来，/她承认/它/很重。
P86
这是/一个/晴朗的/早晨。
我/喜欢/在公园里/跑步。
后来，/我的朋友们/去/游泳。
我们/晚上/去/商店。
我的/购物清单上/有什么？
我/想要/一些/布丁。
P87
杨玲/和她的父母/去/一家商店。
她有/一张清单/和一些/零花钱。
她想要/一件毛衣，/但不要/黄色的。
店员/给她看/一件/粉色的。
杨玲/想要/试穿/它。
妈妈/同意/花六十八元/买下它。
杨玲/没有要/那些/短裙。
P88
接着，/杨玲/看了看/一些短袜。
一双/要/十二元。
店员/提出/四双/卖四十元。
杨玲/只/需要/两双。
她/买短袜/付了/二十四元。
这些短袜/是送给/爸爸妈妈的/礼物。
P89
袋子里/有/一件/粉色毛衣。
它/要/六十八元。
袋子里/还有/两双/短袜。
它们/一共/要/二十四元。
那些短裙/留在了/商店里。
杨玲/总共/花了/九十二元。
P90
这支/钢笔/多少钱？
它/是/六元。
这/两支钢笔/多少钱？
它们/是/十二元。
这/双鞋/多少钱？
这些/鞋/多少钱？
P91
欢迎！/你今天/需要/什么？
我/需要/一个书包，/谢谢。
绿色的/那个/多少钱？
这个/是/五十元。
四十五元/怎么样？
好吧。/你可以/花四十五元/买下它。
P92
王兵/需要/一些/学习用品。
他的/购物清单上/有什么？
现在/我可以/制订/我自己的计划了。
我需要/一本笔记本/和/两支铅笔。
我/有/三十元。
我/打算/花/二十元。
P93
两支/铅笔/多少钱？
它们/一共/六元。
那么/那本笔记本/多少钱？
它/是/十二元。
这样/总共/是十八元。
我可以/买下它们，/而且/不超出计划。
`,words:`
shop=shop with Mum|和妈妈一起购物=I shop with my mum.|我和妈妈一起购物。=I shop with my dad.|我和爸爸一起购物。=We shop on Sundays.|我们星期天购物。
smart=shop smart|聪明地购物=I want to shop smart.|我想聪明地购物。=We want to shop smart.|我们想聪明地购物。=Make a list and shop smart.|列个清单，聪明购物。
shoe=a pair of shoes|一双鞋=I need a new pair of shoes.|我需要一双新鞋。=He needs a new pair of shoes.|他需要一双新鞋。=Where is my other shoe?|我的另一只鞋在哪里？
sweater=a pink sweater|一件粉色毛衣=I like the pink sweater.|我喜欢这件粉色毛衣。=I like the blue sweater.|我喜欢这件蓝色毛衣。=It is cold. Put on your sweater.|天冷，穿上你的毛衣。
sock=two socks|两只短袜=I can see one sock.|我能看见一只短袜。=I can see two socks.|我能看见两只短袜。=My socks are under the bed.|我的短袜在床底下。
bow=a red bow|一个红色蝴蝶结=I like the red bow.|我喜欢这个红色蝴蝶结。=I like the yellow bow.|我喜欢这个黄色蝴蝶结。=She has a bow in her hair.|她头发上有一个蝴蝶结。
need=need a pen|需要一支钢笔=I need a new pen.|我需要一支新钢笔。=I need a new schoolbag.|我需要一个新书包。=Do you really need it?|你真的需要它吗？
Ms=Ms Bear|熊女士=Good morning, Ms Bear.|早上好，熊女士。=Good morning, Ms Li.|早上好，李女士。=Ms Li is our English teacher.|李女士是我们的英语老师。
twenty-eight=twenty-eight yuan|二十八元=It is twenty-eight yuan.|它是二十八元。=It is thirty-eight yuan.|它是三十八元。=There are twenty-eight students here.|这里有二十八名学生。
yuan=ten yuan|十元=The pen is ten yuan.|这支钢笔十元。=The ruler is five yuan.|这把尺子五元。=I have fifty yuan.|我有五十元。
How about=How about twenty yuan?|二十元怎么样？=How about this one?|这个怎么样？=How about the blue one?|蓝色的那个怎么样？=How about playing football?|踢足球怎么样？
show=show me the bag|给我看看这个包=Can you show me the bag?|你能给我看看这个包吗？=Can you show me the shoes?|你能给我看看这双鞋吗？=I want to show my friends.|我想给我的朋友们看看。
tail=a long tail|一条长尾巴=The cat has a long tail.|这只猫有一条长尾巴。=The rabbit has a short tail.|这只兔子有一条短尾巴。=Look at the monkey's tail!|看这只猴子的尾巴！
list=a shopping list|一张购物清单=I have a shopping list.|我有一张购物清单。=She has a shopping list.|她有一张购物清单。=What is on your list?|你的清单上有什么？
pocket money=some pocket money|一些零花钱=I have some pocket money.|我有一些零花钱。=He has some pocket money.|他有一些零花钱。=I save my pocket money.|我把零花钱存起来。
one=a pink one|一个粉色的=I want the pink one.|我想要粉色的那个。=I want the green one.|我想要绿色的那个。=Which one do you like?|你喜欢哪一个？
try on=try it on|试穿它=Can I try it on?|我可以试穿它吗？=Can I try them on?|我可以试穿它们吗？=Try on this coat, please.|请试穿这件外套。
sixty-eight=sixty-eight yuan|六十八元=The sweater is sixty-eight yuan.|这件毛衣六十八元。=The skirt is sixty-eight yuan.|这条短裙六十八元。=My grandpa is sixty-eight.|我爷爷六十八岁。
take=take this one|买下这个=I will take this one.|我要买这个。=I will take two pairs.|我要买两双。=It is nice. I will take it.|它真好看，我买了。
pair=a pair of socks|一双短袜=I want a pair of socks.|我想要一双短袜。=I want a pair of shoes.|我想要一双鞋。=Two pairs are enough.|两双就够了。
forty=forty yuan|四十元=Four pairs are forty yuan.|四双四十元。=Five pens are forty yuan.|五支钢笔四十元。=There are forty books here.|这里有四十本书。
twenty-four=twenty-four yuan|二十四元=Two pairs are twenty-four yuan.|两双二十四元。=Two toys are twenty-four yuan.|两个玩具二十四元。=A day has twenty-four hours.|一天有二十四小时。
`},
'yl-2026-5a-8':{lines:`
P94
你能/在图中/找到/元旦吗？
现在/找一找/春节。
哪幅图/画的是/中秋节？
你能/用中文/说出/重阳节吗？
找到/一棵树，/就能找到/圣诞节。
翻到/下一页，/看看/端午节。
P95
你/最喜欢/哪个节日？
你们/做些什么/来/庆祝它？
各地的人们/都用/同样的方式/庆祝新年吗？
听出/每个国家/和/一项活动。
P96
太阳/在晴朗的蓝天上/照耀着。
福克斯老师/让全班/停下来/休息一下。
他们/谈论/端午节。
中国人/在五月或六月/庆祝/这个节日。
龙舟比赛/看起来/真让人激动！
你/在很多地方/都能看到/比赛。
P97
轮到/博比/说点什么了。
他/给大家/看/一些粽子。
博比/想要/分享/这些食物。
他的朋友们/向他/道谢。
比利觉得/食物很美味，/也喜欢/这个节日。
看！/连鸭子/也/想吃一些！
P98
看/天空。
我/喜欢/和朋友们/共度时光。
我们/正站在/船的/附近。
我们/停下来/看一场/比赛吧。
你能/不停顿地/说出/spring 吗？
P99
“中国新年”/是春节的/另一个名字。
这个重要的/中国节日/在一月/或二月。
节日开始前，/这家人/打扫/房子。
他们/把“福”字/贴在/门上。
除夕，/大家/在家/吃大餐。
晚餐/有/饺子。
苏洋和另一个孩子/从父母/和祖父母那里/收到红包。
大年初一，/一家人/观看/舞狮。
他们/一起/过得/很愉快。
P100
在英国，/圣诞节/是一个/重要的节日。
它/在/十二月。
圣诞节前，/这家人/给亲友/买礼物。
他们/还/买了/一棵圣诞树。
平安夜，/海伦和另一个孩子/把袜子/挂在床上。
圣诞节那天，/孩子们/早早地/起床。
他们/拆开礼物，/还/吃火鸡。
多么/有趣的/节日啊！
P101
两家人/都庆祝/一个/重要的节日。
一个节日/在一月或二月，/而另一个/在十二月。
一家/贴“福”字，/另一家/买圣诞树。
孩子们/得到/红包/或者礼物。
一家/吃饺子，/另一家/吃火鸡。
P102
重阳节/通常/在/十月。
英国人/庆祝/元旦。
儿童节那天，/全班/唱歌/跳舞。
平安夜/你/做什么？
这个节日/你会/看望/祖父母吗？
P103
中秋节/在中国/很重要。
我们/在九月或十月/庆祝/它。
我们/喜欢/吃/月饼。
夜晚，/我们/抬头看/明亮的月亮。
P104
他们/会做糕点/还是/买糕点？
他们/会种花/还是/去看花？
听一听/是爬山/还是/购物。
他们/在计划一顿大餐/还是/一个聚会？
现在/猜个谜语。/我们在五月或六月/吃粽子。
你能/告诉我/这个节日的/名字吗？
P105
一年中/我最喜欢的/时候/是中秋节。
它/在九月/或者/十月。
我的家人/通常/一起/赏月。
我们/分享/一些/月饼。
我喜欢这个节日，/因为/我能/和家人在一起。
`,words:`
May=in May|在五月=Labour Day is in May.|劳动节在五月。=Mother's Day is in May.|母亲节在五月。=My birthday is in May.|我的生日在五月。
June=in June|在六月=Children's Day is in June.|儿童节在六月。=Father's Day is in June.|父亲节在六月。=It is hot in June.|六月天气很热。
January=in January|在一月=New Year's Day is in January.|元旦在一月。=My birthday is in January.|我的生日在一月。=It is very cold in January.|一月天气很冷。
February=in February|在二月=The Spring Festival is in February.|春节在二月。=Her birthday is in February.|她的生日在二月。=We are at home in February.|二月我们在家。
September=in September|在九月=School starts in September.|学校九月开学。=Teachers' Day is in September.|教师节在九月。=It is cool in September.|九月天气凉爽。
October=in October|在十月=National Day is in October.|国庆节在十月。=The Double Ninth Festival is in October.|重阳节在十月。=We climb mountains in October.|我们十月去爬山。
December=in December|在十二月=Christmas is in December.|圣诞节在十二月。=His birthday is in December.|他的生日在十二月。=It snows in December.|十二月会下雪。
about=talk about festivals|谈论节日=We talk about the festival.|我们谈论这个节日。=We talk about the story.|我们谈论这个故事。=Tell me about your family.|给我讲讲你的家人。
or=May or June|五月或六月=It comes in May or June.|它在五月或六月。=It comes in January or February.|它在一月或二月。=Do you like tea or milk?|你喜欢茶还是牛奶？
before=before dinner|晚饭前=I wash my hands before dinner.|我晚饭前洗手。=I do my homework before dinner.|我晚饭前做作业。=We clean the house before the festival.|过节前我们打扫房子。
door=on the door|在门上=The picture is on the door.|图画在门上。=The card is on the door.|卡片在门上。=Please open the door.|请开门。
lion dance=watch a lion dance|看舞狮=We watch a lion dance.|我们看舞狮。=They watch a lion dance.|他们看舞狮。=The lion dance is great fun.|舞狮非常有趣。
have a good time=have a good time together|一起玩得开心=We have a good time together.|我们一起过得很愉快。=They have a good time together.|他们一起过得很愉快。=Have a good time at the party!|祝你在聚会上玩得开心！
open=open the present|拆开礼物=I open my present.|我拆开我的礼物。=I open my red packet.|我打开我的红包。=Can you open the window?|你能打开窗户吗？
mooncake=eat a mooncake|吃一个月饼=I like eating mooncakes.|我喜欢吃月饼。=I like eating zongzi.|我喜欢吃粽子。=Would you like a mooncake?|你想吃一个月饼吗？
moon=the bright moon|明亮的月亮=We look at the moon.|我们看月亮。=We look at the stars.|我们看星星。=The moon is big and round.|月亮又大又圆。
China=in China|在中国=I live in China.|我住在中国。=My friend lives in China.|我的朋友住在中国。=The Great Wall is in China.|长城在中国。
festival=my favourite festival|我最喜欢的节日=I love this festival.|我喜爱这个节日。=I love the Spring Festival.|我喜爱春节。=Which festival do you like?|你喜欢哪个节日？
sky=in the sky|在天空中=I see a bird in the sky.|我看见天上有一只鸟。=I see a kite in the sky.|我看见天上有一只风筝。=The sky is blue today.|今天天空很蓝。
dragon boat race=a dragon boat race|一场龙舟比赛=I watch the dragon boat race.|我看龙舟比赛。=We watch the dragon boat race.|我们看龙舟比赛。=The dragon boat race is exciting.|龙舟比赛很激动人心。
red packet=a red packet|一个红包=I get a red packet from Grandma.|我收到奶奶的红包。=I get a red packet from Dad.|我收到爸爸的红包。=Thank you for the red packet.|谢谢你的红包。
hang=hang the picture|挂图画=I hang the picture on the wall.|我把图画挂在墙上。=I hang the stocking on my bed.|我把圣诞袜挂在床上。=Can you help me hang it?|你能帮我挂它吗？
stocking=a Christmas stocking|一只圣诞袜=The stocking is on the bed.|圣诞袜在床上。=The stocking is on the wall.|圣诞袜在墙上。=What is in your stocking?|你的圣诞袜里有什么？
turkey=eat turkey|吃火鸡=They eat turkey at Christmas.|他们圣诞节吃火鸡。=We eat jiaozi at the Spring Festival.|我们春节吃饺子。=The turkey is delicious.|火鸡很美味。
activity=a fun activity|一项有趣的活动=This activity is fun.|这项活动很有趣。=This game is fun.|这个游戏很有趣。=What activity do you like?|你喜欢什么活动？
`}}
const split=s=>{const at=s.indexOf('|');return {en:s.slice(0,at),zh:s.slice(at+1)}}
window.QuestData={}
window.addQuest=(id,{lines,words,at})=>{
  const pages={};let page
  for(const row of lines.trim().split('\n'))/^P\d+$/.test(row)?pages[page=row.slice(1)]=[]:pages[page].push(row.split('/'))
  const bank={}
  for(const row of words.trim().split('\n')){
    const [word,...rest]=row.split('=')
    const [phrase,model,swap,more]=rest.map(split)
    bank[word]={phrase,model,swap,more}
  }
  const unit=window.COURSES?.find(u=>u.id===id),reader=window.ReaderData?.[id]?.pages
  if(!unit||!reader)return
  const plain=s=>s.replace(/[[\]]/g,'').replace(/[‘’]/g,"'").replace(/[“”]/g,'"')
  const stages=reader.map(p=>({page:p.page,title:p.title,tip:p.tip||'',words:[],
    lines:p.lines.map(([en],i)=>({en:plain(en),key:en.match(/\[(.*?)\]/)?.[1]||'',chunks:pages[p.page][i],zh:pages[p.page][i].join('')}))}))
  // Give every word a page where it is really used, two or three to a page.
  const cap=Math.ceil(unit.vocab.length/stages.length),has=(s,w)=>s.lines.some(l=>(' '+l.en.toLowerCase().replace(/[^a-z'-]+/g,' ')+' ').includes(' '+w.toLowerCase().split(' ')[0]))
  const rest=[]
  for(const v of unit.vocab){
    // Newer units know the book page of each word. Prefer a page that says it, then the closest one.
    const far=s=>(s.lines.some(l=>(' '+l.en.toLowerCase()).includes(' '+v[0].toLowerCase()))?0:100)+Math.abs(s.page-at[v[0]])
    const s=at?stages.filter(s=>s.words.length<cap).sort((a,b)=>far(a)-far(b))[0]
      :stages.filter(s=>s.words.length<cap&&has(s,v[0])).sort((a,b)=>a.words.length-b.words.length)[0]
    if(s)s.words.push(v[0]);else rest.push(v[0])
  }
  for(const w of rest)stages.reduce((a,b)=>b.words.length<a.words.length?b:a).words.push(w)
  // No page stays without a word.
  for(const s of stages.filter(s=>!s.words.length)){const full=stages.reduce((a,b)=>b.words.length>a.words.length||b.words.length===a.words.length&&Math.abs(b.page-s.page)<Math.abs(a.page-s.page)?b:a);if(full.words.length>1)s.words.push(full.words.pop())}
  window.QuestData[id]={stages,bank,meaning:Object.fromEntries(unit.vocab.map(v=>[v[0],v[1]]))}
}
for(const [id,script] of Object.entries(raw))window.addQuest(id,script)
})()
