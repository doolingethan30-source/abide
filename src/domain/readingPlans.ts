/**
 * Short Bible reading plans. Each day has a passage (in any of the bundled
 * translations), a short reflection, a question and a prayer, all written
 * for Abide. The first plan is free; the rest are part of Premium.
 */
import type { LifeStage } from './lifeStage';
import type { PassageId } from './scripture/references';

export interface PlanDay {
  title: string;
  passageId: PassageId;
  reflection: string;
  question: string;
  prayer: string;
}

export interface ReadingPlan {
  id: string;
  title: string;
  summary: string;
  /** who it's especially for */
  forWhom: string;
  free: boolean;
  days: PlanDay[];
}

export const READING_PLANS: ReadingPlan[] = [
  {
    id: 'rest',
    title: 'Rest for your body',
    summary: 'Five days on the rest God gives, for your period or any weary week.',
    forWhom: 'For your period, or any time you’re tired',
    free: true,
    days: [
      {
        title: 'God rested',
        passageId: 'gen_2_1_3',
        reflection: 'God wasn’t tired when He rested on the seventh day. He rested to bless a rhythm: work, then stop. Rest was part of creation before anything went wrong, so it isn’t a reward for finishing everything. It’s a gift.',
        question: 'What would it look like to stop for a little while today, without guilt?',
        prayer: 'Creator God, thank You for making rest holy. Help me receive it as a gift today.',
      },
      {
        title: 'Come away',
        passageId: 'mark_6_30_32',
        reflection: 'The disciples came back from doing good work, full of stories and probably exhausted. Jesus didn’t send them straight back out. He invited them to a quiet place to rest and eat. He notices when you are worn out too.',
        question: 'Where is your “quiet place”, and when could you go there this week?',
        prayer: 'Jesus, You see when I’m running on empty. Lead me away to rest with You.',
      },
      {
        title: 'He makes me lie down',
        passageId: 'ps_23_1_6',
        reflection: 'A good shepherd knows when his sheep need to lie down, even when they don’t. The psalm is full of things God does: He leads, restores, prepares, follows you with goodness. Today you can let Him do the work.',
        question: 'Which line of this psalm do you most need to believe today?',
        prayer: 'Lord, my Shepherd, lead me beside still waters and restore my soul.',
      },
      {
        title: 'Sleep and eat',
        passageId: 'kgs1_19_4_8',
        reflection: 'Elijah was so drained he wanted to give up. God’s first answer wasn’t a lecture or a new task. It was sleep, food and a gentle touch, twice. Caring for your body is often the most spiritual thing you can do on a hard day.',
        question: 'What simple care does your body need from you today?',
        prayer: 'Father, thank You for caring about my body. Help me rest, eat and be gentle with myself.',
      },
      {
        title: 'An easy yoke',
        passageId: 'matt_11_28_30',
        reflection: 'Jesus doesn’t say “try harder”. He says “come”. His yoke is easy because He carries the weight with you. Whatever you’ve been carrying alone, you’re invited to share it with Him.',
        question: 'What burden could you hand over to Jesus today?',
        prayer: 'Jesus, I come to You, weary as I am. Teach me Your gentle way and give me rest.',
      },
    ],
  },
  {
    id: 'peace',
    title: 'From worry to peace',
    summary: 'Seven days of bringing anxious thoughts to God.',
    forWhom: 'When worry or anxiety feels loud',
    free: false,
    days: [
      {
        title: 'Don’t worry about tomorrow',
        passageId: 'matt_6_25_34',
        reflection: 'Jesus points to birds and flowers: small things God faithfully cares for. You matter far more. Worry borrows trouble from tomorrow; God gives grace for today.',
        question: 'What are you carrying from tomorrow that you could leave with God?',
        prayer: 'Father, You feed the birds and clothe the flowers. Help me trust You with tomorrow.',
      },
      {
        title: 'Pray instead of worrying',
        passageId: 'phil_4_4_9',
        reflection: 'Paul wrote this from prison. He didn’t deny his problems; he turned each one into a prayer, with thanks. God’s peace isn’t the absence of trouble. It guards your heart in the middle of it.',
        question: 'Can you turn one worry into a prayer, and add one thing you’re thankful for?',
        prayer: 'Lord, here are my worries. I give them to You with thanks. Guard my heart and mind.',
      },
      {
        title: 'Be still',
        passageId: 'ps_46_1_11',
        reflection: 'Mountains shake and nations roar in this psalm, and still God says, “Be still, and know that I am God.” Stillness isn’t pretending everything is fine. It’s remembering who is in control.',
        question: 'What would it mean to be still for five minutes today?',
        prayer: 'God, You are my refuge and strength. Quiet my heart to know that You are God.',
      },
      {
        title: 'Cast your cares',
        passageId: 'pet1_5_6_11',
        reflection: 'To “cast” is to throw something off completely. Peter says to do it because God cares for you, not because He’s tired of hearing about it. And He promises to restore and strengthen you after the hard season.',
        question: 'What care do you keep picking back up after giving it to God?',
        prayer: 'Lord, I throw this worry onto You, because You care for me. Restore and strengthen me.',
      },
      {
        title: 'Perfect peace',
        passageId: 'isa_26_3_4',
        reflection: 'Peace grows where your mind keeps returning to God. Not a perfect mind, just one that keeps turning back. He is the “Rock eternal”, steady when your thoughts are not.',
        question: 'What helps you turn your thoughts back to God when they spiral?',
        prayer: 'Lord, keep my mind steady on You. You are my everlasting Rock.',
      },
      {
        title: 'My peace I give you',
        passageId: 'john_14_25_27',
        reflection: 'Jesus spoke these words the night before the cross, knowing what was coming. His peace doesn’t depend on circumstances. He gives it as a gift, and He gives the Holy Spirit to help you hold on to it.',
        question: 'Where do you need Jesus’ peace more than the world’s kind of peace?',
        prayer: 'Jesus, I receive Your peace. Holy Spirit, remind me of it when I’m afraid.',
      },
      {
        title: 'Lie down in peace',
        passageId: 'ps_4_1_8',
        reflection: 'David ends this psalm by lying down to sleep in peace, because God makes him safe. If worry follows you to bed, you can pray this psalm as you close your eyes.',
        question: 'What could you pray tonight before you sleep?',
        prayer: 'Lord, in peace I will lie down and sleep, for You alone make me dwell in safety.',
      },
    ],
  },
  {
    id: 'made',
    title: 'Fearfully and wonderfully made',
    summary: 'Five days on how God sees you, for days you struggle with your body.',
    forWhom: 'When you’re hard on yourself or your body',
    free: false,
    days: [
      {
        title: 'Knit together',
        passageId: 'ps_139_13_18',
        reflection: 'Before anyone saw you, God was forming you with care. Your body, your story and every one of your days were known to Him. You are not an accident or a mistake.',
        question: 'Which part of you is hardest to see as “wonderfully made”?',
        prayer: 'Lord, You formed me with care. Help me see myself the way You see me.',
      },
      {
        title: 'Very good',
        passageId: 'gen_1_26_31',
        reflection: 'Women and men are made in God’s image, and when He looked at all He had made, He called it very good. Your body is part of that good creation, even when it aches or changes.',
        question: 'What is one thing your body did for you this week that you can thank God for?',
        prayer: 'Creator God, thank You for making me in Your image. Help me treat my body with honour.',
      },
      {
        title: 'God looks at the heart',
        passageId: 'sam1_16_6_7',
        reflection: 'Samuel judged by appearance, as we all do. God gently corrected him: He looks at the heart. The mirror doesn’t get the final word on your worth.',
        question: 'Whose opinion of your appearance do you give too much weight to?',
        prayer: 'Father, You see my heart. Free me from judging myself by appearance.',
      },
      {
        title: 'His workmanship',
        passageId: 'eph_2_4_10',
        reflection: 'You are saved by grace, not by getting everything right, and you are God’s workmanship: His masterpiece, created for good works He prepared. You don’t have to earn your place.',
        question: 'How might you live differently if you believed you are God’s masterpiece?',
        prayer: 'Thank You, God, that I am saved by grace and made for good things. Help me rest in that.',
      },
      {
        title: 'Renewed day by day',
        passageId: 'cor2_4_16_18',
        reflection: 'Our bodies change with age, illness, pregnancy and time. Paul doesn’t pretend otherwise. But inwardly, God is renewing you every day, and what He is doing in you will last.',
        question: 'What is God renewing in you right now, on the inside?',
        prayer: 'Lord, when my body is changing, renew my heart day by day.',
      },
    ],
  },
  {
    id: 'strength',
    title: 'Strength in the hard days',
    summary: 'Seven days for living with pain, illness or a long, hard season.',
    forWhom: 'For pain, endometriosis, PCOS or chronic illness',
    free: false,
    days: [
      {
        title: 'How long, Lord?',
        passageId: 'ps_13_1_6',
        reflection: 'David asks “How long?” four times. God put this honest complaint in the Bible. You are allowed to tell Him you are tired of hurting. Notice how the psalm ends: still trusting, still singing.',
        question: 'What would your own “How long, Lord?” prayer say?',
        prayer: 'How long, Lord? You know how tired I am. I will still trust in Your unfailing love.',
      },
      {
        title: 'Grace that is enough',
        passageId: 'cor2_12_7_10',
        reflection: 'Paul asked three times for his “thorn” to be taken away. God didn’t remove it; He promised grace that is enough, and strength that shows up in weakness. That isn’t the answer we want, but it is a real answer.',
        question: 'Where have you seen God’s strength in your weakness?',
        prayer: 'Lord, Your grace is enough for today. Show Your strength in my weakness.',
      },
      {
        title: 'Strength for the weary',
        passageId: 'isa_40_28_31',
        reflection: 'God never grows tired, and He gives power to those who have none left. Sometimes that looks like soaring; sometimes it’s simply walking and not fainting. Both are His strength.',
        question: 'What would “walking and not fainting” look like for you this week?',
        prayer: 'Everlasting God, I have no strength of my own today. Renew me as I wait on You.',
      },
      {
        title: 'She touched His cloak',
        passageId: 'mark_5_25_34',
        reflection: 'This woman had been bleeding for twelve years, had spent everything on doctors and was considered unclean. Jesus stopped the crowd to see her, called her “daughter” and sent her away in peace. He sees women whose bodies have been a source of pain and shame.',
        question: 'What would you like to bring to Jesus about your body?',
        prayer: 'Jesus, You stopped for her. Stop for me too. Thank You for calling me daughter.',
      },
      {
        title: 'Groaning and hope',
        passageId: 'rom_8_18_28',
        reflection: 'Paul admits that creation groans and so do we. When you don’t know what to pray, the Spirit prays for you with groans too deep for words. Your suffering is real, and so is the glory to come.',
        question: 'Can you let the Holy Spirit pray for you today, even without words?',
        prayer: 'Holy Spirit, pray for me when I don’t have the words. Hold me in hope.',
      },
      {
        title: 'My flesh and heart may fail',
        passageId: 'ps_73_23_26',
        reflection: '“My flesh and my heart may fail.” The psalmist says it plainly. But God holds his right hand, guides him, and is his strength and portion forever. Even when your body fails you, God doesn’t.',
        question: 'What does it mean to you that God is your “portion”?',
        prayer: 'Lord, when my body fails, You are the strength of my heart. Hold my hand.',
      },
      {
        title: 'No more pain',
        passageId: 'rev_21_1_5',
        reflection: 'One day God Himself will wipe every tear from your eyes, and there will be no more pain. Hold on to this promise. It doesn’t make today’s pain smaller, but it tells you how the story ends.',
        question: 'How does knowing the end of the story help you today?',
        prayer: 'Lord, I long for the day when there is no more pain. Until then, make Your home with me.',
      },
    ],
  },
  {
    id: 'waiting',
    title: 'When you’re waiting',
    summary: 'Five days for waiting seasons: for a baby, a spouse, healing or answers.',
    forWhom: 'For any season of waiting and longing',
    free: false,
    days: [
      {
        title: 'Hannah’s prayer',
        passageId: 'sam1_1_9_18',
        reflection: 'Hannah longed for a child and poured out her soul so deeply that the priest thought she was drunk. God wasn’t offended by her tears. After she prayed, her face was no longer sad, even before anything changed.',
        question: 'What are you longing for that you need to pour out to God?',
        prayer: 'Lord, You see my longing. I pour out my heart to You. Give me Your peace while I wait.',
      },
      {
        title: 'Wait for the Lord',
        passageId: 'ps_27_7_14',
        reflection: 'David says “wait for the Lord” twice, as if he needs to hear it again. Waiting isn’t passive. It takes courage to keep hoping when nothing seems to be moving.',
        question: 'Where do you need courage to keep waiting?',
        prayer: 'Lord, give me strength and courage as I wait for You.',
      },
      {
        title: 'Good to those who wait',
        passageId: 'lam_3_22_26',
        reflection: 'These words come from a book of grief, written in ruins. Even there, the writer remembered that God’s mercies are new every morning and that He is good to those who wait for Him.',
        question: 'What new mercy can you notice this morning?',
        prayer: 'Faithful God, Your mercies are new today. Help me wait quietly and hopefully for You.',
      },
      {
        title: 'More than watchmen',
        passageId: 'ps_130_1_8',
        reflection: 'A watchman waits through the long night, knowing morning will come. The psalmist waits for God even more eagerly, and puts his hope in God’s word.',
        question: 'Which promise of God are you holding on to through the night?',
        prayer: 'Lord, I wait for You more than watchmen wait for the morning. My hope is in Your word.',
      },
      {
        title: 'Even if',
        passageId: 'hab_3_17_19',
        reflection: 'Habakkuk lists everything that might fail: crops, fruit, flocks. Even if, he says, I will rejoice in God. This is faith that doesn’t depend on getting what we want, and God becomes our strength there.',
        question: 'Can you say an honest “even if” to God today?',
        prayer: 'Lord, even if what I hope for doesn’t come as I want it, I will rejoice in You. Be my strength.',
      },
    ],
  },
  {
    id: 'newmum',
    title: 'New mum, held by God',
    summary: 'Seven days for the early weeks and months with a baby.',
    forWhom: 'For the weeks and months after birth',
    free: false,
    days: [
      {
        title: 'He gently leads',
        passageId: 'isa_40_10_11',
        reflection: 'The mighty God is pictured as a shepherd who gathers lambs in His arms and gently leads those who have young. That’s you right now. He isn’t pushing you; He’s carrying you.',
        question: 'Where do you need God to lead you gently this week?',
        prayer: 'Shepherd of my soul, carry me and my little one close to Your heart.',
      },
      {
        title: 'A quiet soul',
        passageId: 'ps_131_1_3',
        reflection: 'This short psalm pictures a calm child resting against its mother. You spend your days holding a little one; today, let God hold you. You don’t need to have everything figured out.',
        question: 'What could you stop trying to figure out today?',
        prayer: 'Lord, quiet my soul like a child resting with its mother. I rest in You.',
      },
      {
        title: 'I will not forget you',
        passageId: 'isa_49_13_16',
        reflection: 'You know now how impossible it is to forget your baby. God says His love is even more certain than that. Your name is engraved on His hands.',
        question: 'What does it mean to you to be “engraved on God’s hands”?',
        prayer: 'Father, thank You that You will never forget me. Hold me in Your love today.',
      },
      {
        title: 'Treasuring',
        passageId: 'luke_2_15_19',
        reflection: 'Mary had just given birth in a stable. Shepherds arrived with astonishing news, and she treasured it all in her heart. In the noise and tiredness, there are moments worth treasuring too.',
        question: 'What moment with your baby do you want to treasure from this week?',
        prayer: 'Lord, help me notice and treasure the small, holy moments in these days.',
      },
      {
        title: 'He who watches over you',
        passageId: 'ps_121_1_8',
        reflection: 'Night feeds and broken sleep can make you feel like the only one awake. God never slumbers or sleeps. He watches over you and your baby day and night.',
        question: 'Can you hand the night watch over to God tonight, even for a moment?',
        prayer: 'Lord, You never sleep. Watch over my baby and me through the night.',
      },
      {
        title: 'As a mother comforts',
        passageId: 'isa_66_12_13',
        reflection: 'God compares Himself to a mother comforting her child. On days when you are giving comfort all day long, He wants to comfort you.',
        question: 'Where do you need God’s comfort today?',
        prayer: 'God of comfort, comfort me as a mother comforts her child.',
      },
      {
        title: 'New every morning',
        passageId: 'lam_3_22_24',
        reflection: 'Some mornings start before you’re ready. God’s mercies are already there, new and enough for whatever this day holds, including the hard parts of motherhood.',
        question: 'What mercy do you need for today?',
        prayer: 'Faithful God, Your mercies are new this morning. Give me what I need for today.',
      },
    ],
  },
  {
    id: 'seasons',
    title: 'A new season',
    summary: 'Five days for times of change, including perimenopause and menopause.',
    forWhom: 'For perimenopause, menopause or any big change',
    free: false,
    days: [
      {
        title: 'A time for everything',
        passageId: 'ecc_3_1_8',
        reflection: 'Life moves through seasons, and so do our bodies. Ecclesiastes doesn’t call some seasons good and others bad. Each has its time under God, including this one.',
        question: 'What season do you feel you are in, and what might God be doing in it?',
        prayer: 'Lord of every season, help me embrace this one with grace.',
      },
      {
        title: 'Even to your old age',
        passageId: 'isa_46_3_4',
        reflection: 'God carried you from birth, and He promises to carry you through grey hair and old age. Getting older doesn’t make you less held. He made you, and He will carry you.',
        question: 'How has God carried you through past seasons?',
        prayer: 'Father, You have carried me all my life. Carry me through this change too.',
      },
      {
        title: 'Still bearing fruit',
        passageId: 'ps_92_12_15',
        reflection: 'Those planted in God’s house still bear fruit in old age and stay fresh and green. Your best and most fruitful years with God may still be ahead.',
        question: 'What fruit would you like God to grow in you in this next season?',
        prayer: 'Lord, keep me fresh and fruitful in every season of my life.',
      },
      {
        title: 'Renewed inwardly',
        passageId: 'cor2_4_16_18',
        reflection: 'Hot flushes, sleepless nights and a changing body can make you feel like you’re fading. Paul says the opposite is true on the inside: God is renewing you day by day.',
        question: 'Where do you see God renewing you, even as your body changes?',
        prayer: 'Lord, when I feel I’m wasting away, renew my inner self day by day.',
      },
      {
        title: 'Something new',
        passageId: 'isa_43_18_19',
        reflection: 'God says, “See, I am doing a new thing!” Change can feel like loss, but God is also making a way in the wilderness. Look for the new thing He is doing in you.',
        question: 'What new thing might God be starting in this season of your life?',
        prayer: 'Lord, open my eyes to the new thing You are doing in me.',
      },
    ],
  },
];

export function getPlan(id: string): ReadingPlan | undefined {
  return READING_PLANS.find((p) => p.id === id);
}

export interface PlanProgress {
  planId: string;
  /** zero-based day indexes she has finished */
  completed: number[];
}

/** The day to show next: the first one she hasn't finished, or the last if all are done. */
export function nextDayIndex(plan: ReadingPlan, completed: readonly number[]): number {
  const i = plan.days.findIndex((_, n) => !completed.includes(n));
  return i === -1 ? plan.days.length - 1 : i;
}

export function isPlanFinished(plan: ReadingPlan, completed: readonly number[]): boolean {
  return plan.days.every((_, n) => completed.includes(n));
}

/** A plan that fits her season or what she logged recently; null if none stands out. */
export function suggestPlan(
  stage: LifeStage,
  recent: { symptoms: readonly string[]; moods: readonly string[] } | null,
  conditions: readonly string[] = [],
): ReadingPlan {
  const pick = (id: string) => getPlan(id)!;
  if (stage === 'postpartum') return pick('newmum');
  if (stage === 'menopause') return pick('seasons');
  const moods = recent?.moods ?? [];
  const symptoms = recent?.symptoms ?? [];
  if (moods.some((m) => ['anxious', 'overwhelmed'].includes(m))) return pick('peace');
  if (moods.some((m) => ['self_critical', 'insecure'].includes(m))) return pick('made');
  if (conditions.length || symptoms.some((s) => ['cramps', 'pelvic_pain', 'backache', 'pain_intimacy', 'bowel_pain', 'bladder_pain', 'joint_aches'].includes(s))) {
    return pick('strength');
  }
  return pick('rest');
}
