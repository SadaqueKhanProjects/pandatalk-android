// Each scene has three turns. Slashes align Mandarin chunks with their pinyin for sentence building.
// A prompt, its meaning, a communicative goal, one model reply and a short usage tip.
const dialogueData = `
#0|1|At the café|Order a drink
你想喝什么？|Nǐ xiǎng hē shénme?|What would you like to drink?|Ask for a cup of coffee.|我/想/喝/一杯/咖啡。|Wǒ/xiǎng/hē/yì bēi/kāfēi.|I'd like a cup of coffee.|Put the quantity and the cup before the drink.
要热的还是冰的？|Yào rè de háishi bīng de?|Would you like it hot or iced?|Go for the iced one.|我/要/冰的。|Wǒ/yào/bīng de.|I'll have the iced one.|The final de lets you leave out the name of the drink.
还要别的吗？|Hái yào bié de ma?|Anything else?|Say that's all and thank her.|不用了，/谢谢/你。|Bú yòng le,/xièxie/nǐ.|No more, thank you.|A soft le makes this sound like a polite way to finish the order.
#4|1|Nice to meet you|Introduce yourself
我来介绍一下我的朋友。|Wǒ lái jièshào yíxià wǒ de péngyou.|Let me introduce my friend.|Greet the friend and say you're pleased to meet them.|你好，/很/高兴/认识/你。|Nǐ hǎo,/hěn/gāoxìng/rènshi/nǐ.|Hello, nice to meet you.|Use hěn gāoxìng rènshi nǐ when meeting someone for the first time.
你是哪国人？|Nǐ shì nǎ guó rén?|Where are you from?|Say you're British.|我/是/英国人。|Wǒ/shì/Yīngguó rén.|I'm British.|Put rén after a country to describe nationality.
你住在哪儿？|Nǐ zhù zài nǎr?|Where do you live?|Say you live in London.|我/住在/伦敦。|Wǒ/zhù zài/Lúndūn.|I live in London.|Use zhù zài followed by the place where you live.
#3|1|Noodles for two|Get a table
几位？|Jǐ wèi?|How many people?|Ask for a table for two.|我们/有/两个人。|Wǒmen/yǒu/liǎng ge rén.|There are two of us.|Wèi is a polite way to count guests. Use liǎng before a measure word.
你们想吃什么？|Nǐmen xiǎng chī shénme?|What would you like to eat?|Order two bowls of noodles.|我们/要/两碗/面。|Wǒmen/yào/liǎng wǎn/miàn.|We'd like two bowls of noodles.|Swap the counter bēi for wǎn when ordering bowls.
喝水吗？|Hē shuǐ ma?|Would you like water?|Ask for two glasses of water.|请/给/我们/两杯/水。|Qǐng/gěi/wǒmen/liǎng bēi/shuǐ.|Please give us two glasses of water.|Place the person receiving something directly after gěi.
#2|1|Buying a ticket|Pick a destination
你要去哪儿？|Nǐ yào qù nǎr?|Where are you going?|Say you want to go to Beijing.|我/想/去/北京。|Wǒ/xiǎng/qù/Běijīng.|I want to go to Beijing.|Xiǎng plus a verb describes something you'd like to do.
什么时候走？|Shénme shíhou zǒu?|When do you want to leave?|Say tomorrow morning.|我/明天/上午/走。|Wǒ/míngtiān/shàngwǔ/zǒu.|I'm leaving tomorrow morning.|Put larger time units before smaller ones and both before the verb.
要几张票？|Yào jǐ zhāng piào?|How many tickets?|Ask for one ticket.|我/要/一张/票。|Wǒ/yào/yì zhāng/piào.|I'd like one ticket.|Zhāng counts flat things such as tickets and sheets of paper.
#6|1|Fruit market|Ask the price
你喜欢吃什么水果？|Nǐ xǐhuan chī shénme shuǐguǒ?|What fruit do you like?|Say you like apples.|我/喜欢/吃/苹果。|Wǒ/xǐhuan/chī/píngguǒ.|I like eating apples.|Xǐhuan can come before an activity as well as a thing.
要几个？|Yào jǐ ge?|How many do you want?|Ask for three.|我/要/三个。|Wǒ/yào/sān ge.|I'll take three.|Once the fruit is clear, the number and counter are enough.
还要买什么？|Hái yào mǎi shénme?|What else would you like to buy?|Ask how much the watermelon costs.|这个/西瓜/多少钱？|Zhè ge/xīguā/duōshao qián?|How much is this watermelon?|Put the item first and ask its price with duōshao qián.
#1|1|An evening walk|Find a friend
你在哪儿？|Nǐ zài nǎr?|Where are you?|Say you're at the restaurant.|我/在/饭店。|Wǒ/zài/fàndiàn.|I'm at the restaurant.|Zài by itself can mean to be at a place.
你和谁在一起？|Nǐ hé shéi zài yìqǐ?|Who are you with?|Say you're with a friend.|我/和/朋友/在一起。|Wǒ/hé/péngyou/zài yìqǐ.|I'm with a friend.|Hé introduces the person you're with.
我现在可以来吗？|Wǒ xiànzài kěyǐ lái ma?|Can I come now?|Say yes and tell him you're waiting.|可以，/我们/等/你。|Kěyǐ,/wǒmen/děng/nǐ.|Sure, we'll wait for you.|Answer a question about permission by repeating kěyǐ.
#5|1|At reception|Ask for a room
你好，需要什么帮助？|Nǐ hǎo, xūyào shénme bāngzhù?|Hello, how can I help?|Say you want a room.|我/想/要/一个/房间。|Wǒ/xiǎng/yào/yí ge/fángjiān.|I'd like a room.|Xiǎng yào is a gentle way to ask for a thing.
住几天？|Zhù jǐ tiān?|How many days are you staying?|Say three days.|我/住/三天。|Wǒ/zhù/sān tiān.|I'm staying for three days.|Put a duration after the verb. Days need no extra counter.
这是你的房卡。|Zhè shì nǐ de fángkǎ.|Here's your room card.|Thank him and ask where the room is.|谢谢，/房间/在/哪儿？|Xièxie,/fángjiān/zài/nǎr?|Thanks, where's the room?|Ask where something is by putting nǎr after zài.
#7|1|Weekend weather|Make outdoor plans
今天天气怎么样？|Jīntiān tiānqì zěnmeyàng?|What's the weather like today?|Say it's very nice today.|今天/天气/很/好。|Jīntiān/tiānqì/hěn/hǎo.|The weather is lovely today.|Hěn often links a subject to a description.
今天冷吗？|Jīntiān lěng ma?|Is it cold today?|Say it isn't cold.|今天/不/冷。|Jīntiān/bù/lěng.|It isn't cold today.|Use bù directly before an adjective to make it negative.
我们去公园吧？|Wǒmen qù gōngyuán ba?|Shall we go to the park?|Agree and suggest going now.|好啊，/我们/现在/去/吧。|Hǎo a,/wǒmen/xiànzài/qù/ba.|Sure, let's go now.|Try ending a suggestion with ba to make it friendly.
#4|1|Talking about work|Get to know a friend
你是学生吗？|Nǐ shì xuésheng ma?|Are you a student?|Say you're no longer a student.|我/不是/学生/了。|Wǒ/bú shì/xuésheng/le.|I'm no longer a student.|Le at the end signals that something has changed.
你在哪儿工作？|Nǐ zài nǎr gōngzuò?|Where do you work?|Say you work in London.|我/在/伦敦/工作。|Wǒ/zài/Lúndūn/gōngzuò.|I work in London.|Say where an action happens before saying the action.
你喜欢你的工作吗？|Nǐ xǐhuan nǐ de gōngzuò ma?|Do you like your job?|Say you like it a lot.|我/很/喜欢/我的/工作。|Wǒ/hěn/xǐhuan/wǒ de/gōngzuò.|I really like my job.|Place hěn before xǐhuan to show how much you like something.
#0|1|At the tea counter|Order for a friend
你喝茶吗？|Nǐ hē chá ma?|Do you drink tea?|Say you love drinking tea.|我/很/喜欢/喝茶。|Wǒ/hěn/xǐhuan/hē chá.|I really like drinking tea.|Use xǐhuan followed by a verb and its object.
你朋友也喝茶吗？|Nǐ péngyou yě hē chá ma?|Does your friend drink tea too?|Say she drinks water.|她/喝/水。|Tā/hē/shuǐ.|She drinks water.|Tā sounds the same for he and she.
要热水吗？|Yào rè shuǐ ma?|Would you like hot water?|Ask for a cup of hot water.|请/给/她/一杯/热水。|Qǐng/gěi/tā/yì bēi/rè shuǐ.|Please give her a cup of hot water.|Put the description rè before the noun shuǐ.
#7|1|Family photos|Talk about family
这是谁？|Zhè shì shéi?|Who's this?|Say it's your older sister.|这/是/我的/姐姐。|Zhè/shì/wǒ de/jiějie.|This is my older sister.|Jiějie means an older sister. Age matters in family terms.
你有弟弟吗？|Nǐ yǒu dìdi ma?|Do you have a younger brother?|Say you don't.|我/没有/弟弟。|Wǒ/méiyǒu/dìdi.|I don't have a younger brother.|Use méiyǒu to say you don't have something.
你家有几口人？|Nǐ jiā yǒu jǐ kǒu rén?|How many people are in your family?|Say six people.|我家/有/六口/人。|Wǒ jiā/yǒu/liù kǒu/rén.|There are six people in my family.|Kǒu is a traditional counter for members of a household.
#1|1|Learning Chinese|Ask for help
你会说中文吗？|Nǐ huì shuō Zhōngwén ma?|Can you speak Chinese?|Say you can speak a little.|我/会/说/一点儿/中文。|Wǒ/huì/shuō/yìdiǎnr/Zhōngwén.|I can speak a little Chinese.|Huì describes a skill you have learned.
你听得懂吗？|Nǐ tīng de dǒng ma?|Can you understand what you hear?|Ask him to speak more slowly.|请/说/慢/一点儿。|Qǐng/shuō/màn/yìdiǎnr.|Please speak a little more slowly.|After an adjective, yìdiǎnr softens the request.
现在明白了吗？|Xiànzài míngbai le ma?|Do you understand now?|Say you understand now.|我/现在/明白/了。|Wǒ/xiànzài/míngbai/le.|I understand now.|Add le to indicate a new understanding.
#2|2|Train to Harbin|Change a ticket
你想买哪天的票？|Nǐ xiǎng mǎi nǎ tiān de piào?|Which day's ticket would you like to buy?|Ask for a ticket to Harbin for tomorrow.|我/想买/明天/去哈尔滨的/票。|Wǒ/xiǎng mǎi/míngtiān/qù Hā'ěrbīn de/piào.|I'd like a ticket to Harbin for tomorrow.|The travel details go before de and describe the ticket.
上午的票卖完了。|Shàngwǔ de piào mài wán le.|The morning tickets are sold out.|Ask if there are still afternoon tickets.|下午/还有/票/吗？|Xiàwǔ/hái yǒu/piào/ma?|Are there still afternoon tickets?|Hái before yǒu asks if something remains available.
有，三点出发。|Yǒu, sān diǎn chūfā.|Yes, it leaves at three.|Ask what time you'll arrive.|几点/能/到/哈尔滨？|Jǐ diǎn/néng/dào/Hā'ěrbīn?|What time can we get to Harbin?|Put jǐ diǎn in the time slot before the verb.
#3|2|At the night market|Choose your food
你想试试这个吗？|Nǐ xiǎng shìshi zhè ge ma?|Would you like to try this?|Ask what's in it.|这里面/有/什么？|Zhè lǐmiàn/yǒu/shénme?|What's in this?|Lǐmiàn means inside. Name the location first.
有牛肉和鸡肉。|Yǒu niúròu hé jīròu.|There's beef and chicken.|Ask if it contains pork.|里面/有/猪肉/吗？|Lǐmiàn/yǒu/zhūròu/ma?|Is there pork in it?|Use yǒu and ma to check for a particular ingredient.
没有。你能吃辣吗？|Méiyǒu. Nǐ néng chī là ma?|No. Can you eat spicy food?|Ask for only a little chilli.|请/少放/一点儿/辣椒。|Qǐng/shǎo fàng/yìdiǎnr/làjiāo.|Please put in just a little chilli.|Place shǎo before the verb to request less of something.
#4|2|A film tonight|Invite a friend out
你晚上有空吗？|Nǐ wǎnshang yǒu kòng ma?|Are you free this evening?|Say you're free after seven.|我/七点以后/有空。|Wǒ/qī diǎn yǐhòu/yǒu kòng.|I'm free after seven.|Say the time first, then yǐhòu for after.
你想做什么？|Nǐ xiǎng zuò shénme?|What would you like to do?|Suggest seeing a film together.|我们/一起/去/看电影/吧。|Wǒmen/yìqǐ/qù/kàn diànyǐng/ba.|Let's go and see a film together.|Yìqǐ goes before the activity you do together.
在哪儿见面？|Zài nǎr jiànmiàn?|Where shall we meet?|Suggest the cinema entrance.|在/电影院/门口/见/吧。|Zài/diànyǐngyuàn/ménkǒu/jiàn/ba.|Let's meet at the cinema entrance.|Place ménkǒu after the name of a building.
#1|2|Lost in Beijing|Get directions
你要找什么地方？|Nǐ yào zhǎo shénme dìfang?|What place are you looking for?|Say you're looking for the underground station.|我/在/找/地铁站。|Wǒ/zài/zhǎo/dìtiězhàn.|I'm looking for the underground station.|Zài before an action makes it ongoing.
一直往前走。|Yìzhí wǎng qián zǒu.|Walk straight ahead.|Ask if it's far from here.|地铁站/离/这儿/远/吗？|Dìtiězhàn/lí/zhèr/yuǎn/ma?|Is the station far from here?|Put lí between the two places when asking about distance.
不远，走路就行。|Bù yuǎn, zǒulù jiù xíng.|It's close enough to walk.|Ask how long it takes on foot.|走路/要/多长时间？|Zǒulù/yào/duō cháng shíjiān?|How long does it take to walk?|Duō cháng shíjiān asks about a duration.
#6|2|Shopping for gifts|Negotiate a price
这个杯子怎么样？|Zhè ge bēizi zěnmeyàng?|What do you think of this cup?|Say it's nice but too expensive.|很好看，/但是/太贵/了。|Hěn hǎokàn,/dànshì/tài guì/le.|It's beautiful, but it's too expensive.|Wrap an adjective in tài and le to say it's too much.
你想买几个？|Nǐ xiǎng mǎi jǐ ge?|How many would you like to buy?|Ask if two would be cheaper.|买两个/能/便宜/一点儿/吗？|Mǎi liǎng ge/néng/piányi/yìdiǎnr/ma?|Could it be a little cheaper if I buy two?|State your condition first, then ask the question.
两个五十块。|Liǎng ge wǔshí kuài.|Two for fifty yuan.|Agree to take both.|好，/这两个/我/都/要。|Hǎo,/zhè liǎng ge/wǒ/dōu/yào.|OK, I'll take them both.|Put the items first as the topic. Dōu covers both of them.
#5|2|Checking in|Confirm a booking
你订房间了吗？|Nǐ dìng fángjiān le ma?|Have you booked a room?|Say you booked online yesterday.|我/昨天/在网上/订了/房间。|Wǒ/zuótiān/zài wǎngshang/dìng le/fángjiān.|I booked a room online yesterday.|Time usually goes before the place, then the action.
可以看一下你的护照吗？|Kěyǐ kàn yíxià nǐ de hùzhào ma?|May I see your passport?|Hand it over and ask about breakfast.|给您，/早餐/几点/开始？|Gěi nín,/zǎocān/jǐ diǎn/kāishǐ?|Here you are. When does breakfast start?|Nín is a polite form of you.
七点，在二楼。|Qī diǎn, zài èr lóu.|At seven, on floor two.|Ask where the lift is.|请问，/电梯/在/哪边？|Qǐngwèn,/diàntī/zài/nǎ biān?|Excuse me, which way is the lift?|Start with qǐngwèn when asking a stranger a question.
#0|2|Coffee to go|Customise an order
今天想喝点儿什么？|Jīntiān xiǎng hē diǎnr shénme?|What would you like to drink today?|Order a coffee without sugar.|我/想要/一杯/不加糖的/咖啡。|Wǒ/xiǎng yào/yì bēi/bù jiā táng de/kāfēi.|I'd like a coffee without sugar.|Describe the drink before de and put the drink last.
要加牛奶吗？|Yào jiā niúnǎi ma?|Would you like milk?|Ask for just a little milk.|加/一点儿/牛奶/就好。|Jiā/yìdiǎnr/niúnǎi/jiù hǎo.|Just a little milk is fine.|End with jiù hǎo to say that's enough.
在这儿喝还是带走？|Zài zhèr hē háishi dài zǒu?|For here or to go?|Say you'll take it away.|我/要/带走，/谢谢。|Wǒ/yào/dài zǒu,/xièxie.|To go, please.|In a choice question with háishi, echo the option you want.
#7|2|A morning run|Talk about exercise
你平时喜欢什么运动？|Nǐ píngshí xǐhuan shénme yùndòng?|What kind of exercise do you usually like?|Say you like running most.|我/最/喜欢/跑步。|Wǒ/zuì/xǐhuan/pǎobù.|I like running best.|Put zuì before a preference to say it's your favourite.
你每天都跑吗？|Nǐ měitiān dōu pǎo ma?|Do you run every day?|Say you run three times a week.|我/每个星期/跑/三次。|Wǒ/měi ge xīngqī/pǎo/sān cì.|I run three times a week.|Put the frequency count with cì after the verb.
明天早上一起跑吧？|Míngtiān zǎoshang yìqǐ pǎo ba?|Shall we go running together tomorrow morning?|Say you have to work tomorrow.|对不起，/我/明天/得/上班。|Duìbuqǐ,/wǒ/míngtiān/děi/shàngbān.|Sorry, I have to work tomorrow.|Here děi means have to. Practise the third tone.
#3|2|After dinner|Settle the bill
吃得怎么样？|Chī de zěnmeyàng?|How was the food?|Say the noodles were delicious.|今天的/面/非常/好吃。|Jīntiān de/miàn/fēicháng/hǎochī.|Today's noodles were delicious.|Use hǎochī for food and hǎohē for drinks.
还要再来一碗吗？|Hái yào zài lái yì wǎn ma?|Would you like another bowl?|Decline because you're full.|不用了，/我/已经/吃饱/了。|Bú yòng le,/wǒ/yǐjīng/chī bǎo/le.|No thanks, I'm already full.|Bǎo tells you the result of eating.
一共八十块。|Yígòng bāshí kuài.|That's eighty yuan in total.|Ask if you can pay by phone.|可以/用手机/付钱/吗？|Kěyǐ/yòng shǒujī/fù qián/ma?|Can I pay by phone?|Use yòng plus the tool before the main action.
#2|2|On the platform|Catch the right train
你的车几点开？|Nǐ de chē jǐ diǎn kāi?|When does your train leave?|Say your train leaves at half past eight.|我的车/八点半/开。|Wǒ de chē/bā diǎn bàn/kāi.|My train leaves at half past eight.|Add bàn after the hour to say half past.
现在八点十分。|Xiànzài bā diǎn shí fēn.|It's ten past eight now.|Say there's still twenty minutes.|还/有/二十分钟。|Hái/yǒu/èrshí fēnzhōng.|There are still twenty minutes.|Fēnzhōng counts minutes of elapsed or remaining time.
你知道在哪儿上车吗？|Nǐ zhīdào zài nǎr shàng chē ma?|Do you know where to board?|Say you don't know and ask for help.|我/不知道，/你/能帮我/吗？|Wǒ/bù zhīdào,/nǐ/néng bāng wǒ/ma?|I don't know. Can you help me?|Néng plus a verb and ma makes a request for help.
#6|2|Choosing fruit|Compare two things
你觉得这个苹果怎么样？|Nǐ juéde zhè ge píngguǒ zěnmeyàng?|What do you think of this apple?|Say this one is bigger than that one.|这个/比/那个/大。|Zhè ge/bǐ/nà ge/dà.|This one is bigger than that one.|Put bǐ between the things you're comparing, then add the adjective.
你想买大的吗？|Nǐ xiǎng mǎi dà de ma?|Do you want the big ones?|Say you prefer the smaller ones.|我/更/喜欢/小的。|Wǒ/gèng/xǐhuan/xiǎo de.|I prefer the small ones.|Gèng before xǐhuan expresses a stronger preference.
这些够吗？|Zhèxiē gòu ma?|Are these enough?|Ask for two more.|请/再/给我/两个。|Qǐng/zài/gěi wǒ/liǎng ge.|Please give me two more.|Use zài before the verb when asking for more.
#5|2|Leaving the hotel|Store a bag
你现在要退房吗？|Nǐ xiànzài yào tuì fáng ma?|Are you checking out now?|Say yes and ask to leave your bag here.|是的，/我能/把包/放在这儿/吗？|Shì de,/wǒ néng/bǎ bāo/fàng zài zhèr/ma?|Yes, can I leave my bag here?|Bǎ puts the bag before the action you want to take with it.
你什么时候回来拿？|Nǐ shénme shíhou huílai ná?|When will you come back to collect it?|Say you'll return before five.|我/五点以前/回来/拿。|Wǒ/wǔ diǎn yǐqián/huílai/ná.|I'll come back for it before five.|Put yǐqián after a time to say before.
要帮你叫车吗？|Yào bāng nǐ jiào chē ma?|Would you like me to call you a car?|Decline and say you'll take the underground.|不用了，/我/坐地铁/去。|Bú yòng le,/wǒ/zuò dìtiě/qù.|No thanks, I'll take the underground.|Use zuò plus a vehicle before qù to say how you'll travel.
#7|2|A trip to China|Share an experience
你以前来过中国吗？|Nǐ yǐqián lái guo Zhōngguó ma?|Have you been to China before?|Say you've been twice.|我/来过/两次。|Wǒ/lái guo/liǎng cì.|I've been here twice.|Put guo after the verb to talk about a past experience.
你最喜欢哪个城市？|Nǐ zuì xǐhuan nǎ ge chéngshì?|Which city do you like most?|Say you like Shanghai best.|我/最/喜欢/上海。|Wǒ/zuì/xǐhuan/Shànghǎi.|I like Shanghai best.|Nǎ ge asks which one. Respond with the name in the same position.
为什么喜欢上海？|Wèishénme xǐhuan Shànghǎi?|Why do you like Shanghai?|Say it's because you have friends there.|因为/我/在那儿/有/朋友。|Yīnwèi/wǒ/zài nàr/yǒu/péngyou.|Because I've got friends there.|Start a reason with yīnwèi and follow it with a full sentence.
`;

// Contextual word glosses, followed by an alternative that changes the requested meaning.
// Keep alternatives close to the target so that learners must understand the whole reply.
const coachingData = `
I/would like/drink/one cup of/coffee|我想喝一杯茶。|Wǒ xiǎng hē yì bēi chá.|I'd like a cup of tea.
I/want/the iced one|我要热的。|Wǒ yào rè de.|I'd like the hot one.
no more/thank/you|我还要一杯。|Wǒ hái yào yì bēi.|I'd like another cup.
hello/very/happy/to meet/you|你好，你叫什么名字？|Nǐ hǎo, nǐ jiào shénme míngzi?|Hello, what's your name?
I/am/British|我是美国人。|Wǒ shì Měiguó rén.|I'm American.
I/live in/London|我住在上海。|Wǒ zhù zài Shànghǎi.|I live in Shanghai.
we/have/two people|我们有三个人。|Wǒmen yǒu sān ge rén.|There are three of us.
we/would like/two bowls of/noodles|我们要两碗米饭。|Wǒmen yào liǎng wǎn mǐfàn.|We'd like two bowls of rice.
please/give/us/two glasses of/water|请给我们两杯茶。|Qǐng gěi wǒmen liǎng bēi chá.|Please give us two cups of tea.
I/want to/go to/Beijing|我想去上海。|Wǒ xiǎng qù Shànghǎi.|I'd like to go to Shanghai.
I/tomorrow/morning/leave|我明天下午走。|Wǒ míngtiān xiàwǔ zǒu.|I'm leaving tomorrow afternoon.
I/want/one flat item/ticket|我要两张票。|Wǒ yào liǎng zhāng piào.|I'd like two tickets.
I/like/eating/apples|我喜欢吃西瓜。|Wǒ xǐhuan chī xīguā.|I like eating watermelon.
I/want/three of them|我要四个。|Wǒ yào sì ge.|I'll take four.
this/watermelon/how much money|这个苹果多少钱？|Zhè ge píngguǒ duōshao qián?|How much is this apple?
I/am at/restaurant|我在商店。|Wǒ zài shāngdiàn.|I'm at the shop.
I/with/a friend/together|我和妈妈在一起。|Wǒ hé māma zài yìqǐ.|I'm with my mum.
sure/we/wait for/you|你等我一下。|Nǐ děng wǒ yíxià.|Wait a moment for me.
I/would like/to have/a/room|我想要一杯水。|Wǒ xiǎng yào yì bēi shuǐ.|I'd like a glass of water.
I/stay/three days|我住两天。|Wǒ zhù liǎng tiān.|I'm staying for two days.
thank you/room/is at/where|谢谢，厕所在哪儿？|Xièxie, cèsuǒ zài nǎr?|Thanks, where's the toilet?
today/weather/very/good|今天天气不好。|Jīntiān tiānqì bù hǎo.|The weather's bad today.
today/not/cold|今天很冷。|Jīntiān hěn lěng.|It's cold today.
sure/we/now/go/let's|我们明天去吧。|Wǒmen míngtiān qù ba.|Let's go tomorrow.
I/am not/student/change of state|我还是学生。|Wǒ háishi xuésheng.|I'm still a student.
I/in/London/work|我在北京工作。|Wǒ zài Běijīng gōngzuò.|I work in Beijing.
I/really/like/my/work|我不太喜欢我的工作。|Wǒ bú tài xǐhuan wǒ de gōngzuò.|I don't really like my job.
I/really/like/drinking tea|我不喜欢喝茶。|Wǒ bù xǐhuan hē chá.|I don't like drinking tea.
she/drinks/water|她喝咖啡。|Tā hē kāfēi.|She drinks coffee.
please/give/her/one cup of/hot water|请给她一杯冰水。|Qǐng gěi tā yì bēi bīng shuǐ.|Please give her a glass of iced water.
this/is/my/older sister|这是我的妹妹。|Zhè shì wǒ de mèimei.|This is my younger sister.
I/do not have/younger brother|我有一个弟弟。|Wǒ yǒu yí ge dìdi.|I have a younger brother.
my family/has/six household members/people|我家有五口人。|Wǒ jiā yǒu wǔ kǒu rén.|There are five people in my family.
I/can/speak/a little/Chinese|我不会说中文。|Wǒ bú huì shuō Zhōngwén.|I can't speak Chinese.
please/speak/slowly/a little|请说快一点儿。|Qǐng shuō kuài yìdiǎnr.|Please speak a little faster.
I/now/understand/change of state|我还不明白。|Wǒ hái bù míngbai.|I still don't understand.
I/want to buy/tomorrow/going to Harbin/ticket|我想买今天去哈尔滨的票。|Wǒ xiǎng mǎi jīntiān qù Hā'ěrbīn de piào.|I'd like a ticket to Harbin for today.
afternoon/still have/tickets/question marker|晚上还有票吗？|Wǎnshang hái yǒu piào ma?|Are there still tickets for the evening?
what time/can/arrive in/Harbin|几点从哈尔滨出发？|Jǐ diǎn cóng Hā'ěrbīn chūfā?|What time does it leave Harbin?
inside this/there is/what|这个多少钱？|Zhè ge duōshao qián?|How much is this?
inside/there is/pork/question marker|里面有鱼吗？|Lǐmiàn yǒu yú ma?|Does it contain fish?
please/put in less/a little/chilli|请多放一点儿辣椒。|Qǐng duō fàng yìdiǎnr làjiāo.|Please add a little more chilli.
I/after seven/am free|我七点以前有空。|Wǒ qī diǎn yǐqián yǒu kòng.|I'm free before seven.
we/together/go/watch a film/let's|我们一起去吃饭吧。|Wǒmen yìqǐ qù chī fàn ba.|Let's go and eat together.
at/cinema/entrance/meet/let's|在地铁站见吧。|Zài dìtiězhàn jiàn ba.|Let's meet at the underground station.
I/am currently/looking for/underground station|我在找火车站。|Wǒ zài zhǎo huǒchēzhàn.|I'm looking for the railway station.
underground station/from/here/far/question marker|地铁站在哪儿？|Dìtiězhàn zài nǎr?|Where is the underground station?
walking/takes/how long|坐车要多长时间？|Zuò chē yào duō cháng shíjiān?|How long does it take by car?
looks lovely/but/too expensive/emphasis|很好看，也很便宜。|Hěn hǎokàn, yě hěn piányi.|It's beautiful and cheap, too.
buy two/can/cheaper/a bit/question marker|买三个能便宜一点儿吗？|Mǎi sān ge néng piányi yìdiǎnr ma?|Could it be cheaper if I buy three?
OK/these two/I/both/want|我只要一个。|Wǒ zhǐ yào yí ge.|I only want one.
I/yesterday/online/booked/room|我还没订房间。|Wǒ hái méi dìng fángjiān.|I haven't booked a room yet.
here you are/breakfast/what time/starts|给您，晚饭几点开始？|Gěi nín, wǎnfàn jǐ diǎn kāishǐ?|Here you are. When does dinner start?
excuse me/lift/is/which way|请问，餐厅在哪边？|Qǐngwèn, cāntīng zài nǎ biān?|Excuse me, which way is the restaurant?
I/would like/a cup of/without added sugar/coffee|我想要一杯加糖的咖啡。|Wǒ xiǎng yào yì bēi jiā táng de kāfēi.|I'd like a coffee with sugar.
add/a little/milk/that's enough|请不要加牛奶。|Qǐng bú yào jiā niúnǎi.|Please don't add milk.
I/want/take away/thanks|我在这儿喝。|Wǒ zài zhèr hē.|I'll have it here.
I/most/like/running|我最喜欢游泳。|Wǒ zuì xǐhuan yóuyǒng.|I like swimming best.
I/every week/run/three times|我每天跑三次。|Wǒ měitiān pǎo sān cì.|I run three times a day.
sorry/I/tomorrow/have to/go to work|好啊，我明天有空。|Hǎo a, wǒ míngtiān yǒu kòng.|Sure, I'm free tomorrow.
today's/noodles/very/tasty|今天的面太辣了。|Jīntiān de miàn tài là le.|Today's noodles were too spicy.
no thanks/I/already/ate my fill/new state|好的，再来一碗。|Hǎo de, zài lái yì wǎn.|OK, another bowl please.
can/using a phone/pay/question marker|可以用现金付钱吗？|Kěyǐ yòng xiànjīn fù qián ma?|Can I pay in cash?
my train/half past eight/departs|我的车八点开。|Wǒ de chē bā diǎn kāi.|My train leaves at eight.
still/there are/twenty minutes|还有十二分钟。|Hái yǒu shí'èr fēnzhōng.|There are twelve minutes left.
I/don't know/you/can help me/question marker|我知道在哪儿上车。|Wǒ zhīdào zài nǎr shàng chē.|I know where to board.
this one/compared with/that one/big|这个比那个小。|Zhè ge bǐ nà ge xiǎo.|This one is smaller than that one.
I/more/like/the small ones|我更喜欢大的。|Wǒ gèng xǐhuan dà de.|I prefer the big ones.
please/again/give me/two|请再给我一个。|Qǐng zài gěi wǒ yí ge.|Please give me one more.
yes/can I/the bag as object/put here/question marker|我明天才退房。|Wǒ míngtiān cái tuì fáng.|I'm only checking out tomorrow.
I/before five/come back/collect|我五点以后回来拿。|Wǒ wǔ diǎn yǐhòu huílai ná.|I'll come back for it after five.
no thanks/I/take the underground/go|好的，请帮我叫车。|Hǎo de, qǐng bāng wǒ jiào chē.|Yes, please call me a car.
I/have been here/twice|我只来过一次。|Wǒ zhǐ lái guo yí cì.|I've only been here once.
I/most/like/Shanghai|我最喜欢北京。|Wǒ zuì xǐhuan Běijīng.|I like Beijing best.
because/I/there/have/friends|因为那儿的菜很好吃。|Yīnwèi nàr de cài hěn hǎochī.|Because the food there is delicious.
`;
