// Beginner vocabulary grouped by approximate difficulty. These are study bands, not an official exam list.
// A line starts a group of related distractors. Underscores stand for spaces in English glosses.
const vocabularyData = `
1 people 我/wǒ/I 你/nǐ/you 他/tā/he 她/tā/she 我们/wǒmen/we 朋友/péngyou/friend 人/rén/person 谁/shéi/who
1 people 爸爸/bàba/dad 妈妈/māma/mum 儿子/érzi/son 女儿/nǚ'ér/daughter 老师/lǎoshī/teacher 学生/xuésheng/student 同学/tóngxué/classmate 医生/yīshēng/doctor 先生/xiānsheng/Mr 小姐/xiǎojie/Miss
1 numbers 一/yī/one 二/èr/two 三/sān/three 四/sì/four 五/wǔ/five 六/liù/six 七/qī/seven 八/bā/eight 九/jiǔ/nine 十/shí/ten 几/jǐ/how_many
1 time 今天/jīntiān/today 明天/míngtiān/tomorrow 昨天/zuótiān/yesterday 现在/xiànzài/now 时候/shíhou/time_or_moment 上午/shàngwǔ/morning 中午/zhōngwǔ/noon 下午/xiàwǔ/afternoon 星期/xīngqī/week 年/nián/year 月/yuè/month 号/hào/date_or_number 点/diǎn/o'clock 分钟/fēnzhōng/minute 岁/suì/years_old
1 places 中国/Zhōngguó/China 北京/Běijīng/Beijing 家/jiā/home 学校/xuéxiào/school 医院/yīyuàn/hospital 商店/shāngdiàn/shop 饭店/fàndiàn/restaurant 出租车/chūzūchē/taxi 飞机/fēijī/plane
1 places 上/shàng/above 下/xià/below 里/lǐ/inside 前面/qiánmiàn/in_front 后面/hòumiàn/behind 哪儿/nǎr/where 这/zhè/this 那/nà/that 哪/nǎ/which
1 things 桌子/zhuōzi/table 椅子/yǐzi/chair 电脑/diànnǎo/computer 电视/diànshì/television 电影/diànyǐng/film 书/shū/book 字/zì/written_character 衣服/yīfu/clothes 东西/dōngxi/thing 钱/qián/money 块/kuài/yuan_(informal) 猫/māo/cat 狗/gǒu/dog
1 food 水/shuǐ/water 茶/chá/tea 米饭/mǐfàn/cooked_rice 菜/cài/dish_or_vegetable 苹果/píngguǒ/apple 水果/shuǐguǒ/fruit 杯子/bēizi/cup
1 action 吃/chī/eat 喝/hē/drink 说/shuō/speak 听/tīng/listen 读/dú/read 写/xiě/write 看/kàn/look_or_watch 看见/kànjiàn/see 学习/xuéxí/study 工作/gōngzuò/work 睡觉/shuìjiào/sleep 打电话/dǎdiànhuà/make_a_phone_call
1 action 去/qù/go 来/lái/come 回/huí/return 住/zhù/live_or_stay 坐/zuò/sit_or_ride 叫/jiào/be_called 买/mǎi/buy 开/kāi/open 做/zuò/do_or_make 想/xiǎng/want_or_think 认识/rènshi/know_a_person 爱/ài/love 喜欢/xǐhuan/like 有/yǒu/have 是/shì/be_(identity) 在/zài/be_at 能/néng/be_able_to 会/huì/know_how_to
1 quality 大/dà/big 小/xiǎo/small 多/duō/many 少/shǎo/few 好/hǎo/good 漂亮/piàoliang/pretty 高兴/gāoxìng/happy 冷/lěng/cold 热/rè/hot 天气/tiānqì/weather 下雨/xiàyǔ/to_rain
1 function 不/bù/negative 没有/méiyǒu/not_have 都/dōu/all 很/hěn/very 太/tài/too_(excessively) 和/hé/and 的/de/possessive_marker 了/le/change_or_completion 吗/ma/yes–no_question_marker 呢/ne/follow-up_question_marker 个/ge/general_counter 本/běn/counter_for_books 些/xiē/some 一点儿/yìdiǎnr/a_little
1 function 什么/shénme/what 怎么/zěnme/how 怎么样/zěnmeyàng/how_is_it 多少/duōshao/how_many_or_much 名字/míngzi/name 汉语/Hànyǔ/Chinese_language 请/qǐng/please 谢谢/xièxie/thank_you 不客气/bú_kèqi/you're_welcome 对不起/duìbuqǐ/sorry 没关系/méi_guānxi/no_problem 再见/zàijiàn/goodbye
2 people 哥哥/gēge/older_brother 姐姐/jiějie/older_sister 弟弟/dìdi/younger_brother 妹妹/mèimei/younger_sister 妻子/qīzi/wife 丈夫/zhàngfu/husband 孩子/háizi/child 服务员/fúwùyuán/waiter_or_attendant 您/nín/you_(polite) 大家/dàjiā/everyone 它/tā/it 男/nán/male 女/nǚ/female
2 time 早上/zǎoshang/early_morning 晚上/wǎnshang/evening 时间/shíjiān/time_or_duration 小时/xiǎoshí/hour 去年/qùnián/last_year 生日/shēngrì/birthday 每/měi/every 次/cì/occurrence 第一/dìyī/first 已经/yǐjīng/already 正在/zhèngzài/in_progress 还/hái/still 就/jiù/then_or_just 再/zài/again_(future)
2 numbers 零/líng/zero 两/liǎng/two_before_a_counter 百/bǎi/hundred 千/qiān/thousand 元/yuán/yuan 公斤/gōngjīn/kilogram 件/jiàn/counter_for_clothes 张/zhāng/counter_for_flat_things
2 places 机场/jīchǎng/airport 火车站/huǒchēzhàn/train_station 公共汽车/gōnggòng_qìchē/bus 路/lù/road 公司/gōngsī/company 房间/fángjiān/room 门/mén/door 外/wài/outside 左边/zuǒbian/left_side 右边/yòubian/right_side 旁边/pángbiān/beside 远/yuǎn/far 近/jìn/near
2 food 牛奶/niúnǎi/milk 咖啡/kāfēi/coffee 羊肉/yángròu/lamb 鱼/yú/fish 鸡蛋/jīdàn/egg 面条/miàntiáo/noodles 西瓜/xīguā/watermelon 好吃/hǎochī/delicious
2 things 手机/shǒujī/mobile_phone 手表/shǒubiǎo/wristwatch 报纸/bàozhǐ/newspaper 铅笔/qiānbǐ/pencil 票/piào/ticket 药/yào/medicine 身体/shēntǐ/body 眼睛/yǎnjing/eyes 问题/wèntí/question_or_problem 事情/shìqing/matter_or_affair 颜色/yánsè/colour 红/hóng/red 白/bái/white 黑/hēi/black 雪/xuě/snow 晴/qíng/sunny 阴/yīn/overcast
2 action 游泳/yóuyǒng/swim 跑步/pǎobù/run 踢足球/tī_zúqiú/play_football 打篮球/dǎ_lánqiú/play_basketball 运动/yùndòng/exercise 跳舞/tiàowǔ/dance 唱歌/chànggē/sing 旅游/lǚyóu/travel 玩/wán/play 笑/xiào/laugh_or_smile 休息/xiūxi/rest 起床/qǐchuáng/get_up 生病/shēngbìng/fall_ill 洗/xǐ/wash 穿/chuān/wear
2 action 到/dào/arrive 走/zǒu/walk_or_leave 进/jìn/enter 出/chū/go_out 等/děng/wait 找/zhǎo/look_for 卖/mài/sell 送/sòng/give_or_deliver 让/ràng/let_or_allow 给/gěi/give 帮助/bāngzhù/help 介绍/jièshào/introduce 上班/shàngbān/go_to_work 准备/zhǔnbèi/prepare 开始/kāishǐ/start 完/wán/finish
2 action 问/wèn/ask 回答/huídá/answer 告诉/gàosu/tell 懂/dǒng/understand 知道/zhīdào/know_a_fact 觉得/juéde/feel_or_think 希望/xīwàng/hope 姓/xìng/have_the_surname 考试/kǎoshì/exam 课/kè/lesson 教室/jiàoshì/classroom 题/tí/test_question 学习/xuéxí/study
2 quality 便宜/piányi/inexpensive 贵/guì/expensive 长/cháng/long 高/gāo/tall 快/kuài/fast 慢/màn/slow 新/xīn/new 忙/máng/busy 累/lèi/tired 快乐/kuàilè/happy 错/cuò/wrong 对/duì/correct 真/zhēn/really 非常/fēicháng/extremely 最/zuì/most
2 function 为什么/wèishénme/why 因为/yīnwèi/because 所以/suǒyǐ/therefore 虽然/suīrán/although 但是/dànshì/but 比/bǐ/compared_with 从/cóng/from 离/lí/distance_from 往/wǎng/towards 也/yě/also 一起/yìqǐ/together 可能/kěnéng/maybe 可以/kěyǐ/may_or_can 要/yào/want_or_need 别/bié/don't 吧/ba/suggestion_marker 得/de/complement_marker 过/guo/experience_marker 着/zhe/ongoing_state_marker 一下/yíxià/briefly
`;

// The first English choice is the key. Presentation randomises all options.
const readingData = `
1|她今天下午去学校。|Tā jīntiān xiàwǔ qù xuéxiào.|She's going to school this afternoon.|When is she going?|This afternoon|Tomorrow morning|This morning
1|我妈妈是医生。|Wǒ māma shì yīshēng.|My mum is a doctor.|What does the speaker's mother do?|She's a doctor|She's a teacher|She's a student
1|桌子上有三本书。|Zhuōzi shang yǒu sān běn shū.|There are three books on the table.|What's on the table?|Three books|Two books|Three cups
1|我不喝茶，我喝水。|Wǒ bù hē chá, wǒ hē shuǐ.|I don't drink tea. I drink water.|Which drink does the speaker have?|Water|Tea|Coffee
1|我家有四口人。|Wǒ jiā yǒu sì kǒu rén.|There are four people in my family.|How many family members are there?|Four|Ten|Three
1|他上午八点去工作。|Tā shàngwǔ bā diǎn qù gōngzuò.|He goes to work at eight in the morning.|What time does he go to work?|8 am|8 pm|6 am
1|他不是老师，是学生。|Tā bú shì lǎoshī, shì xuésheng.|He's a student, not a teacher.|Who is he?|A student|A teacher|A doctor
1|我想买六个苹果。|Wǒ xiǎng mǎi liù ge píngguǒ.|I'd like to buy six apples.|What does the speaker want?|Six apples|Seven apples|Six cups
1|今天很冷，明天很热。|Jīntiān hěn lěng, míngtiān hěn rè.|It's cold today and hot tomorrow.|What will tomorrow be like?|Hot|Cold|Rainy
1|她在家看电视。|Tā zài jiā kàn diànshì.|She's watching TV at home.|Where is she?|At home|At school|At a shop
1|我认识他，他叫小王。|Wǒ rènshi tā, tā jiào Xiǎo Wáng.|I know him. His name is Xiao Wang.|What's his name?|Xiao Wang|Xiao Zhang|Xiao Li
1|我女儿今年五岁。|Wǒ nǚ'ér jīnnián wǔ suì.|My daughter is five this year.|How old is the daughter?|Five|Fifteen|Nine
1|我昨天没去商店。|Wǒ zuótiān méi qù shāngdiàn.|I didn't go to the shop yesterday.|Which statement is true?|They didn't go to the shop yesterday|They went shopping yesterday|They're at the shop now
1|你的杯子在椅子下面。|Nǐ de bēizi zài yǐzi xiàmian.|Your cup is under the chair.|Where is the cup?|Under the chair|On the table|Behind the chair
1|我想坐飞机去中国。|Wǒ xiǎng zuò fēijī qù Zhōngguó.|I want to fly to China.|How would they like to travel?|By plane|By taxi|By train
1|这个杯子十二块钱。|Zhè ge bēizi shí'èr kuài qián.|This cup costs twelve yuan.|How much is the cup?|12 yuan|20 yuan|2 yuan
1|我会说汉语，不会写汉字。|Wǒ huì shuō Hànyǔ, bú huì xiě Hànzì.|I can speak Chinese but can't write Chinese characters.|What can the speaker do?|Speak Chinese|Write Chinese characters|Both speak and write Chinese
1|爸爸在医院工作。|Bàba zài yīyuàn gōngzuò.|Dad works at a hospital.|Where does Dad work?|A hospital|A school|A restaurant
1|星期天我们去看电影。|Xīngqītiān wǒmen qù kàn diànyǐng.|We're going to see a film on Sunday.|What's the plan for Sunday?|Watch a film|Read a book|Watch TV at home
1|小猫在我的房间里。|Xiǎomāo zài wǒ de fángjiān lǐ.|The kitten is in my room.|What's in the room?|A kitten|A puppy|A chair
1|她想吃米饭和菜。|Tā xiǎng chī mǐfàn hé cài.|She'd like rice and a dish.|What would she like?|Rice and a dish|Tea and fruit|Rice and coffee
1|今天是五月三号。|Jīntiān shì wǔ yuè sān hào.|Today is 3 May.|Which date is it?|3 May|5 March|13 May
1|我儿子在学校学习汉语。|Wǒ érzi zài xuéxiào xuéxí Hànyǔ.|My son studies Chinese at school.|Who studies Chinese?|The speaker's son|The speaker's daughter|The speaker's mum
1|她今天不来，明天来。|Tā jīntiān bù lái, míngtiān lái.|She's coming tomorrow instead of today.|When will she come?|Tomorrow|Today|Yesterday
2|因为下雨，所以我没去跑步。|Yīnwèi xià yǔ, suǒyǐ wǒ méi qù pǎobù.|I didn't go running because it rained.|Why did the speaker miss the run?|It was raining|They were ill|They were working
2|我哥哥比我大三岁。|Wǒ gēge bǐ wǒ dà sān suì.|My older brother is three years older than me.|What's the age difference?|Three years|Two years|Thirteen years
2|他每天坐公共汽车去上班。|Tā měitiān zuò gōnggòng qìchē qù shàngbān.|He goes to work by bus every day.|How does he get to work?|By bus|By train|On foot
2|红的比白的贵十块。|Hóng de bǐ bái de guì shí kuài.|The red one costs ten yuan more than the white one.|Which is cheaper?|The white one|The red one|They cost the same
2|我已经吃过饭了，不想再吃了。|Wǒ yǐjīng chī guo fàn le, bù xiǎng zài chī le.|I've eaten and don't want any more.|Why does the speaker decline more food?|They've already eaten|They dislike the food|They don't have time
2|他正在给妈妈打电话。|Tā zhèngzài gěi māma dǎ diànhuà.|He's on the phone to his mum.|What is he doing now?|Calling his mum|Buying a phone|Talking to his sister
2|从我家到学校要走十分钟。|Cóng wǒ jiā dào xuéxiào yào zǒu shí fēnzhōng.|It takes ten minutes to walk from my home to school.|How long is the walk?|Ten minutes|One hour|Twenty minutes
2|虽然很累，但是她很高兴。|Suīrán hěn lèi, dànshì tā hěn gāoxìng.|Although she's tired, she's happy.|How does she feel?|Tired and happy|Tired and ill|Busy and unhappy
2|我去年去过两次北京。|Wǒ qùnián qù guo liǎng cì Běijīng.|I went to Beijing twice last year.|How many trips were there last year?|Two|One|Three
2|明天的考试九点开始，十点结束。|Míngtiān de kǎoshì jiǔ diǎn kāishǐ, shí diǎn jiéshù.|Tomorrow's exam starts at nine and ends at ten.|How long is the exam?|One hour|Two hours|Ten minutes
2|我妹妹正在教室里写字。|Wǒ mèimei zhèngzài jiàoshì li xiě zì.|My younger sister is writing in the classroom.|Who is writing?|A younger sister|An older sister|A younger brother
2|我的手机在报纸旁边。|Wǒ de shǒujī zài bàozhǐ pángbiān.|My phone is beside the newspaper.|Where is the phone?|Beside the newspaper|On the newspaper|Under the newspaper
2|这个星期我每天都很忙。|Zhè ge xīngqī wǒ měitiān dōu hěn máng.|I'm busy every day this week.|When is the speaker busy?|Every day this week|Only today|Next week
2|你先坐一下，我去给你买水。|Nǐ xiān zuò yíxià, wǒ qù gěi nǐ mǎi shuǐ.|Have a seat, I'll go and buy you some water.|What is the listener asked to do?|Sit down|Buy water|Stand up
2|医生说要多喝水，多休息。|Yīshēng shuō yào duō hē shuǐ, duō xiūxi.|The doctor said to drink more water and rest more.|What did the doctor suggest?|Water and rest|Running and swimming|Milk and exercise
2|他八点起床，八点半出门。|Tā bā diǎn qǐchuáng, bā diǎn bàn chū mén.|He gets up at eight and leaves at half past eight.|How long after getting up does he leave?|Half an hour|Eight minutes|An hour
2|我要买两公斤苹果和一个西瓜。|Wǒ yào mǎi liǎng gōngjīn píngguǒ hé yí ge xīguā.|I want two kilos of apples and one watermelon.|How many watermelons does the speaker want?|One|Two|Three
2|今天比昨天冷，但是没下雪。|Jīntiān bǐ zuótiān lěng, dànshì méi xià xuě.|It's colder than yesterday, but it hasn't snowed.|What is true of today?|Colder, without snow|Warmer, without snow|Colder, with snow
2|我想买那件黑色的衣服。|Wǒ xiǎng mǎi nà jiàn hēisè de yīfu.|I'd like to buy that black item of clothing.|Which colour does the speaker want?|Black|White|Red
2|火车站在医院的左边。|Huǒchēzhàn zài yīyuàn de zuǒbian.|The train station is to the left of the hospital.|Where's the station relative to the hospital?|To the left|To the right|Behind it
2|今天是姐姐的生日，我送她一本书。|Jīntiān shì jiějie de shēngrì, wǒ sòng tā yì běn shū.|It's my older sister's birthday. I'm giving her a book.|What is the present?|A book|A watch|A pencil
2|他比我跑得快，我比他游得快。|Tā bǐ wǒ pǎo de kuài, wǒ bǐ tā yóu de kuài.|He runs faster than me. I swim faster than him.|Who swims faster?|The speaker|The other person|They swim equally fast
2|她觉得这道题太难了。|Tā juéde zhè dào tí tài nán le.|She thinks this question is too difficult.|What is her opinion of the question?|Too difficult|Very easy|Too long
2|我还没看完这本书，明天再给你。|Wǒ hái méi kàn wán zhè běn shū, míngtiān zài gěi nǐ.|I haven't finished this book. I'll give it to you tomorrow.|Why must the listener wait?|The speaker is still reading|The book is lost|The shop is closed
`;
