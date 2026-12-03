import type { CycleDay } from './types';

/**
 * F1–F11: from the end of her period to her fertile window. This stretch is
 * the part of a cycle that varies most, so these days are spread over however
 * long it lasts for her.
 */
export const FOLLICULAR_DAYS: CycleDay[] = [
  {
    slot: 'F1',
    title: 'A fresh start',
    hormones: { oestrogen: 'rising', progesterone: 'low', note: 'This stretch is called the follicular phase, after the follicles growing in your ovaries.' },
    body: 'Your period has finished and you’re in the follicular phase. It’s the part of the cycle that varies most from woman to woman and month to month, which is why a whole cycle might be 25 days one month and 31 the next. Oestrogen is rising steadily, rebuilding the lining of your uterus so that later in the cycle it could welcome a pregnancy if one begins.',
    symptoms: [
      { text: 'More energy', why: 'Oestrogen supports energy, motivation and a sense of wellbeing for many women.' },
      { text: 'Very few physical symptoms', why: 'With progesterone low and oestrogen not yet high, this is often the quietest stretch of the month for the body.' },
      { text: 'Feeling more like yourself', why: 'If the days before and during your period were hard, the contrast can be striking. If you don’t feel better, that’s worth noticing too; stress, sleep and health matter as much as hormones.' },
    ],
    encouragement: 'A fresh start doesn’t erase what came before; it builds on it. Carry what you learned during your period into this new stretch: what helped, what didn’t, what you need more of. You’re growing in wisdom about your own body.',
    verse: { passageId: 'isa_43_19', reflection: 'God delights in doing new things, even in places that feel like wilderness. A new cycle is a small, physical picture of a bigger promise: He makes a way where there seemed to be none.' },
    practices: [
      { text: 'Start something you’ve been putting off', why: 'Rising oestrogen is linked with motivation for many women, which can make it a natural time to begin a habit or project.' },
      { text: 'Build your movement up', why: 'Many women find exercise feels easier now and recover well between sessions.' },
      { text: 'Put rest in your diary first', why: 'With a clearer head, it’s a good moment to plan the month, and rest planned in advance is rest that actually happens.' },
    ],
  },
  {
    slot: 'F2',
    title: 'Hidden growth',
    hormones: { oestrogen: 'rising', progesterone: 'low', note: 'FSH guides a small group of follicles as they grow.' },
    body: 'You were born with all the eggs you will ever have, around one to two million, and only about 400 will ever be released in your lifetime. Each month a small group of follicles grows, and each follicle holds one immature egg surrounded by cells that make oestrogen. The egg that is released this cycle has actually been developing for months before this cycle began.',
    symptoms: [
      { text: 'Clearer skin', why: 'For some women, higher oestrogen and low progesterone mean less oil and fewer breakouts at this point in the cycle.' },
      { text: 'Better sleep', why: 'Many women sleep more deeply before ovulation than in the week before their period.' },
      { text: 'Nothing in particular', why: 'That’s normal too. Many women notice very little in this phase.' },
    ],
    encouragement: 'Long before you noticed anything, your body was preparing. God often works the same way in our lives, preparing things long before we see them. You are not behind. Some of what He is growing in you simply isn’t visible yet.',
    verse: { passageId: 'ps_139_13', reflection: 'God formed your inmost being: your ovaries, your hormones, cells you will never see. Nothing about how you were made is hidden from Him or outside His care.' },
    practices: [
      { text: 'Eat enough protein', why: 'Protein gives your body the building blocks for repair and steady energy, especially if you’re more active this week.' },
      { text: 'Include healthy fats', why: 'Your body makes hormones from cholesterol and needs fat to absorb some vitamins. Olive oil, nuts, seeds, avocado and fish are good sources.' },
      { text: 'Start noticing your discharge', why: 'Over the next week or so it will change, and learning your own pattern helps you understand where you are in your cycle.' },
    ],
  },
  {
    slot: 'F3',
    title: 'One steps forward',
    hormones: { oestrogen: 'rising', progesterone: 'low', note: 'FSH begins to ease as oestrogen rises.' },
    body: 'Around now, one follicle usually becomes dominant. It grows faster and makes more oestrogen than the others. That rising oestrogen tells your brain to lower FSH, and the other follicles, which need more FSH to keep going, gradually stop growing. Occasionally two become dominant, which is how non-identical twins can happen. The chosen follicle will keep growing until it’s roughly 2 cm across.',
    symptoms: [
      { text: 'A steadier mood', why: 'Oestrogen supports serotonin and dopamine, brain chemicals linked with mood and motivation.' },
      { text: 'More social energy', why: 'Many women find conversation and connection easier as oestrogen climbs.' },
      { text: 'Feeling low or anxious anyway', why: 'Your cycle isn’t the only thing that shapes how you feel. Stress, sleep, grief and health often matter far more than hormones.' },
    ],
    encouragement: 'Not everything has to grow at once. Your body focuses its energy on one follicle; you’re allowed to focus on one thing too. What is the one thing God is asking you to give your attention to this week?',
    verse: { passageId: 'ps_139_16', reflection: 'Before your days began, God knew them. That doesn’t make you a puppet; it means you are known. Your cycle, your plans and your unknowns are held by Someone who sees the whole story.' },
    practices: [
      { text: 'Do your most focused work', why: 'Many women find concentration and planning a little easier in this phase, though everyone is different.' },
      { text: 'Try some strength training', why: 'Some research suggests muscles respond well to training in this phase. Either way, it’s a good week to build strength gradually.' },
      { text: 'Write down a prayer', why: 'Coming back to it later lets you see how God has answered.' },
    ],
  },
  {
    slot: 'F4',
    title: 'Oestrogen and your mind',
    hormones: { oestrogen: 'rising', progesterone: 'low', note: 'Oestrogen acts far beyond the reproductive system.' },
    body: 'Oestrogen doesn’t only act on your reproductive organs. Your brain has receptors for it, and it influences serotonin, dopamine and how brain cells use energy. That’s part of why many women feel sharper and more positive as oestrogen rises. Oestrogen also helps protect your bones and heart and keeps the tissues of the vagina healthy and moist.',
    symptoms: [
      { text: 'Quicker thinking and finding words easily', why: 'Some studies link higher oestrogen with verbal fluency and memory, though the effect is modest and varies from woman to woman.' },
      { text: 'Feeling more hopeful', why: 'Oestrogen supports the brain chemicals linked with mood.' },
      { text: 'No change at all', why: 'Many women notice nothing different, which is completely normal.' },
    ],
    encouragement: 'Your mind is a gift. Use today’s clarity for what matters most to you, not just for clearing the inbox. And if your mind feels foggy for other reasons, that’s okay too. Your worth is never measured by your productivity.',
    verse: { passageId: 'rom_15_13', reflection: 'The joy and peace in this verse don’t come from hormones or circumstances. They come “as you believe” and “by the power of the Holy Spirit”. A good mood is a gift, but hope rests on something firmer.' },
    practices: [
      { text: 'Learn or memorise something', why: 'Read, take a short course or memorise a verse while new things may stick a little more easily.' },
      { text: 'Have the conversation you’ve been putting off', why: 'Many women feel more articulate and resilient in this phase, which can make honest conversations easier.' },
      { text: 'Get outdoors', why: 'Daylight and fresh air support mood and sleep at every point in the cycle.' },
    ],
  },
  {
    slot: 'F5',
    title: 'A season of strength',
    hormones: { oestrogen: 'rising', progesterone: 'low', note: 'Your body temperature is at its lower, pre-ovulation level.' },
    body: 'Before ovulation, your resting body temperature is slightly lower than it will be afterwards, and many women find hard exercise feels a little easier. Oestrogen helps your muscles use energy and recover. Meanwhile, the lining of your uterus keeps thickening, and by ovulation it is typically around 8 to 12 mm thick.',
    symptoms: [
      { text: 'Feeling stronger', why: 'A cooler body and rising oestrogen can make effort feel a bit easier.' },
      { text: 'More hunger after exercise', why: 'If you’re moving more, your body asks for more fuel. That’s healthy.' },
      { text: 'Restlessness', why: 'Extra energy with nowhere to go can make it harder to sit still.' },
    ],
    encouragement: 'Strength is a gift to steward, not a standard to live up to every day. Enjoy what your body can do this week, and remember it on the days it can do less. Both are you, and both are loved.',
    verse: { passageId: 'isa_40_31', reflection: 'Those who wait on the Lord renew their strength. Even on your strongest days, lasting strength is renewed by waiting on Him, not by willpower alone. It’s a strength that outlasts a good week.' },
    practices: [
      { text: 'Challenge yourself a little in exercise', why: 'If you enjoy training, this can be a good time to add a little more weight or distance, building gradually.' },
      { text: 'Fuel your movement', why: 'Carbohydrates and protein around exercise support energy and recovery.' },
      { text: 'Use your energy to serve someone', why: 'A meal for a friend, an hour of help or a phone call: energy is a gift to share.' },
    ],
  },
  {
    slot: 'F6',
    title: 'At home in your skin',
    hormones: { oestrogen: 'rising', progesterone: 'low', note: 'Women make small amounts of testosterone too, and the balance affects the skin.' },
    body: 'Oestrogen supports collagen and skin moisture and tends to reduce oil production, while androgens (hormones such as testosterone, which women make in small amounts) tend to increase it. In this part of the cycle the balance often favours calmer skin. Breakouts are more common later in the cycle, when progesterone is high and then falls.',
    symptoms: [
      { text: 'Calmer, brighter skin', why: 'Oestrogen is high relative to androgens and progesterone.' },
      { text: 'Breakouts anyway', why: 'Skin is shaped by much more than hormones: genetics, products, stress, sleep and diet all play a part.' },
      { text: 'Feeling more confident', why: 'Many women feel more at home in their bodies now, but your confidence doesn’t have to depend on your skin.' },
    ],
    encouragement: 'You are not more loved on a clear-skin day. God doesn’t look at you the way a mirror does. Enjoy feeling good in your skin, and hold on to the deeper truth on the days you don’t.',
    verse: { passageId: 'ps_139_14', reflection: '“Fearfully and wonderfully made” isn’t about looking flawless. It means being made with care and intention by a God who calls His work marvellous. That includes the parts of you that you’d change.' },
    practices: [
      { text: 'Keep skincare simple', why: 'A gentle cleanser, a moisturiser and daily sunscreen protect your skin all month.' },
      { text: 'Drink water through the day', why: 'Hydration supports your skin and your energy.' },
      { text: 'Thank God for one thing your body did today', why: 'The words you use about your body shape how you feel in it.' },
    ],
  },
  {
    slot: 'F7',
    title: 'Learning your body’s signals',
    hormones: { oestrogen: 'rising', progesterone: 'low', note: 'Rising oestrogen tells your cervix to make more mucus.' },
    body: 'As oestrogen rises, the glands in your cervix make more mucus. After the dry days following your period, discharge often becomes sticky or creamy and white or cloudy. This changing discharge is one of the clearest signs of where you are in your cycle, not a sign of infection. Its job is to protect your uterus and, nearer ovulation, to help sperm travel.',
    symptoms: [
      { text: 'Sticky or creamy discharge', why: 'Rising oestrogen increases cervical mucus.' },
      { text: 'A feeling of moisture', why: 'This is normal as mucus increases.' },
      { text: 'Discharge that seems different', why: 'Discharge that itches, burns, smells strongly, or is green, grey or like cottage cheese isn’t part of the normal cycle and is worth getting checked.' },
    ],
    encouragement: 'Your body speaks a quiet language. Learning it isn’t about control; it’s about care. Understanding your signals is one way of honouring the body God gave you.',
    verse: { passageId: 'ps_119_105', reflection: 'God’s word lights the next step, not the whole road. Your body works in a similar way, giving small daily signals rather than a full map. Pay attention to the next step, and trust Him with the rest.' },
    practices: [
      { text: 'Notice your discharge for a few days', why: 'Paying attention to its colour and texture helps you recognise your own pattern.' },
      { text: 'Wear breathable cotton underwear', why: 'Cotton keeps the area dry and comfortable, which lowers the risk of irritation.' },
      { text: 'Skip douches and scented washes', why: 'The vagina cleans itself. Douching and perfumed products upset its natural balance and can lead to infections.' },
    ],
  },
  {
    slot: 'F8',
    title: 'Made for connection',
    hormones: { oestrogen: 'high', progesterone: 'low', note: 'Testosterone also rises a little as the fertile days approach.' },
    body: 'Rising oestrogen has been linked with a greater desire for connection in some women, and as the fertile days approach, testosterone rises slightly too, which can lift confidence and desire. These shifts are gentle nudges, not commands. Your relationships, values and choices shape your life far more than your hormones do.',
    symptoms: [
      { text: 'Wanting company', why: 'Some women feel more outgoing as oestrogen rises.' },
      { text: 'Increased desire', why: 'Small rises in oestrogen and testosterone before ovulation can raise libido for some women.' },
      { text: 'Preferring quiet', why: 'If you’re an introvert, you’re still an introvert. Hormones nudge; they don’t change who you are.' },
    ],
    encouragement: 'God made you for relationship, with Him and with others. If connection comes easily this week, enjoy it. If it doesn’t, you’re not failing. Even Jesus often withdrew to quiet places.',
    verse: { passageId: 'rom_12_10', reflection: '“Outdo yourselves in honouring one another” is a beautiful kind of competition. Look for a way to honour someone this week, not because you feel social, but because love looks outward.' },
    practices: [
      { text: 'Reach out to someone', why: 'Connection supports both mental and physical health. Send the message you’ve been meaning to send.' },
      { text: 'Share a meal or an outing', why: 'Shared meals and laughter are good for the soul, and you may have more energy for them now.' },
      { text: 'Keep space for rest', why: 'More openness can mean saying yes to too much. Protect some quiet time.' },
    ],
  },
  {
    slot: 'F9',
    title: 'Food as fuel and gift',
    hormones: { oestrogen: 'high', progesterone: 'low', note: 'Your energy needs are at their lower point of the month.' },
    body: 'Your metabolism shifts gently across the cycle. Before ovulation, many women feel a little less hungry than in the week before their period, and some research suggests the body handles carbohydrates slightly more efficiently while oestrogen is rising. Needs vary from day to day and woman to woman, so there is no rule to follow, only a body to listen to.',
    symptoms: [
      { text: 'A smaller appetite', why: 'Oestrogen has a mild appetite-dampening effect for some women.' },
      { text: 'Fewer cravings', why: 'Cravings tend to be more common after ovulation.' },
      { text: 'Normal hunger', why: 'Everyone is different. Hunger is a signal, not a problem.' },
    ],
    encouragement: 'Food is fuel, and it’s also a gift to enjoy. You don’t have to earn a meal or apologise for being hungry. Eating well is one way of caring for the body God has entrusted to you.',
    verse: { passageId: 'neh_8_10', reflection: 'Nehemiah told a weeping people to eat, drink, share with others and celebrate, because the joy of the Lord was their strength. God isn’t against enjoyment; He is its source. Share a good meal with someone today.' },
    practices: [
      { text: 'Build balanced plates', why: 'Protein, fibre-rich carbohydrates, healthy fats and vegetables together give steady energy.' },
      { text: 'Eat regularly', why: 'Long gaps between meals can bring energy dips and stronger cravings later.' },
      { text: 'Eat with someone', why: 'Meals shared with others are good for connection, and Scripture is full of tables.' },
    ],
  },
  {
    slot: 'F10',
    title: 'Your fertile window',
    hormones: { oestrogen: 'high', progesterone: 'low', note: 'Your fertile window is opening.' },
    body: 'Your fertile window is the handful of days each cycle when sex could lead to pregnancy. It is usually about six days: the five days before ovulation and the day of ovulation itself. That’s because sperm can survive in fertile cervical mucus for up to five days, while an egg lives only about 12 to 24 hours after release. Abide estimates your window from your own cycles, but an estimate can’t confirm ovulation, so it isn’t reliable as contraception.',
    symptoms: [
      { text: 'Wetter discharge', why: 'As oestrogen rises further, mucus becomes thinner and more slippery to help sperm travel.' },
      { text: 'A rise in desire', why: 'For some women, libido increases around the fertile window.' },
      { text: 'Feeling bright and outgoing', why: 'Oestrogen is nearing its peak.' },
    ],
    encouragement: 'Whatever this window means for you right now, whether you’re hoping, waiting, avoiding or simply learning, your body’s design is good, and God cares about every desire and fear connected to it. You can bring all of it to Him.',
    verse: { passageId: 'ecc_3_1', reflection: 'There is a season for everything. Your cycle has its seasons, and so does your life. Whether you’re in a season of waiting or of plenty, God has not lost track of the time.' },
    practices: [
      { text: 'If you’re hoping to conceive', why: 'Sex every one to two days through the fertile window gives the best chance. If it hasn’t happened after a year of trying (or six months if you’re over 35), see a doctor.' },
      { text: 'If you’re avoiding pregnancy', why: 'App predictions aren’t contraception. Talk with a doctor or clinic about reliable methods that fit your convictions.' },
      { text: 'Watch your signs, not just the calendar', why: 'Changes in discharge tell you more about your fertile days than dates alone.' },
    ],
  },
  {
    slot: 'F11',
    title: 'Almost there',
    hormones: { oestrogen: 'high', progesterone: 'low', note: 'Your dominant follicle is nearly full size.' },
    body: 'In the days just before ovulation, your dominant follicle is nearly full size and producing a lot of oestrogen. Cervical mucus often becomes clear, wet and stretchy, like raw egg white. This is the most fertile kind of mucus. The cervix itself softens, sits a little higher and opens slightly.',
    symptoms: [
      { text: 'Clear, stretchy discharge', why: 'High oestrogen makes mucus thin and slippery.' },
      { text: 'A feeling of fullness on one side', why: 'Some women can feel the growing follicle in the lower abdomen.' },
      { text: 'Feeling confident', why: 'Some studies suggest women feel more confident near ovulation, but this varies widely.' },
    ],
    encouragement: 'You’re allowed to feel good. If you’re full of energy and confidence today, receive it with gratitude. Joy isn’t something to be suspicious of; it’s one of God’s good gifts.',
    verse: { passageId: 'ps_16_11', reflection: 'In God’s presence is fullness of joy. Our best days are a small taste of something deeper. Thank Him today for whatever good you’re experiencing, big or small.' },
    practices: [
      { text: 'Do something you love', why: 'Spend some of this energy on what fills you up, not only on your to-do list.' },
      { text: 'Stay well hydrated', why: 'Cervical mucus is mostly water, and good hydration supports your energy too.' },
      { text: 'Learn what your fertile signs look like', why: 'Recognising egg-white mucus helps you understand your own cycle, whether you’re hoping for pregnancy or simply learning.' },
    ],
  },
];
