/**
 * "Steady my heart": a short guided practice for bringing a strong emotion to
 * God. Five steps — name it, breathe a prayer, hear His word, see the truth,
 * take one small step — based on simple, widely used emotion-regulation skills
 * (naming feelings, slow breathing, reframing) woven together with Scripture.
 * It's support, not therapy; persistent or overwhelming feelings deserve a
 * conversation with a doctor or counsellor.
 *
 * Every step has several hand-written versions. Each day, each step moves on
 * to its next version (from a different starting point for each person), so
 * the practice is never the same as yesterday. The lists have different
 * lengths, so the whole combination takes months to come round again.
 */
import { pickDaily, type SteadyId } from './personal';
import type { ISODate } from './dates';
import type { PassageId } from './scripture/references';

export interface SteadyFeelingBank {
  id: SteadyId;
  label: string;
  validate: string[];
  /** breath prayers: [breathe in, breathe out] */
  breaths: [string, string][];
  passages: PassageId[];
  truths: string[];
  steps: string[];
  journals: string[];
}

/** One day's version of the practice. */
export interface SteadyFeeling {
  id: SteadyId;
  label: string;
  validate: string;
  breatheIn: string;
  breatheOut: string;
  passageId: PassageId;
  truth: string;
  step: string;
  journal: string;
}

export const STEADY_BANKS: SteadyFeelingBank[] = [
  {
    id: 'anxious', label: 'Anxious or worried',
    validate: [
      'Your mind is trying to protect you by scanning for danger. You can thank it, and then hand the worry to God.',
      'Worry often shows up when something matters to you. It makes sense that your heart feels unsettled.',
      'Anxiety can feel physical: a tight chest, a racing mind, a knot in your stomach. Your body is reacting, and it can settle again.',
      'You are not a weak Christian for feeling anxious. Even faithful people in Scripture cried out in fear.',
    ],
    breaths: [
      ['When I am afraid', 'I will trust in You'],
      ['Cast your cares', 'for He cares for you'],
      ['Be still', 'and know that I am God'],
      ['Peace I leave with you', 'my peace I give you'],
      ['You keep in perfect peace', 'the mind that trusts You'],
    ],
    passages: ['ps_56_3', 'phil_4_6_7', 'pet1_5_7', 'isa_26_3', 'matt_6_34'],
    truths: [
      'You don’t have to solve tomorrow today. God is already there.',
      'A worried thought is not a prophecy. It is only a thought, and you can hold it up to the light of God’s word.',
      'God is not anxious about your future. He holds it, and He holds you.',
      'Peace is not the absence of problems. It is the presence of Jesus in the middle of them.',
      'You can be honest about fear and still choose to trust. Both can be true at once.',
      'Nothing you are facing today has surprised God.',
    ],
    steps: [
      'Write down the worry, then one thing you can do about it today, and one thing you will leave with God.',
      'Name five things you can see around you right now. It brings your mind back to this moment.',
      'Put both feet flat on the floor, drop your shoulders and unclench your jaw. Then breathe out slowly.',
      'Set a timer for ten minutes of “worry time” later today. Until then, when the worry comes, tell it, “Not now.”',
      'Text one trusted person: “I’m feeling anxious today. Would you pray for me?”',
      'Step outside for five minutes and notice the sky. The God who holds it is holding you.',
      'Turn off the news or social media for the next hour and do one calm, ordinary thing.',
    ],
    journals: [
      'What am I most afraid of right now, and what do I know is true about God?',
      'If my worry came true, how has God carried me through hard things before?',
      'What is in my control today, and what do I need to hand over?',
      'What would I tell a friend who was carrying this same worry?',
      'Where have I seen God’s faithfulness this week, even in a small way?',
    ],
  },
  {
    id: 'angry', label: 'Angry or irritable',
    validate: [
      'Anger often points to something that matters to you: tiredness, hurt or an unmet need. Feeling it isn’t sin; you get to choose what you do with it.',
      'Irritability can rise with hormones, hunger or exhaustion. It doesn’t make you a bad person.',
      'It makes sense to feel frustrated when you’ve been stretched thin. God isn’t shocked by your feelings.',
      'Jesus felt anger at injustice. What matters is bringing your anger to God rather than letting it lead you.',
    ],
    breaths: [
      ['Lord, make me slow to anger', 'and steady in spirit'],
      ['Set a guard', 'over my mouth'],
      ['Quick to listen', 'slow to speak'],
      ['In my anger', 'help me not to sin'],
      ['Holy Spirit', 'fill me with gentleness'],
    ],
    passages: ['prov_16_32', 'jas_1_19', 'eph_4_26', 'ps_51_10', 'gal_5_22_23'],
    truths: [
      'You can pause before you respond. A pause is strength, not weakness.',
      'Your feelings are real, but they don’t have to be in charge of your words.',
      'God’s grace covers the moments you get it wrong, and gives you a way to make it right.',
      'Being tired or in pain makes everyone shorter-tempered. Caring for your body is part of caring for your heart.',
      'You can name what hurt you without trying to hurt back.',
      'Gentleness is not weakness. It is strength under God’s control.',
    ],
    steps: [
      'Step away for ten minutes. Drink water, move your body, and come back when you’re calmer.',
      'Eat something nourishing. Hunger turns small frustrations into big ones.',
      'Write the angry words on paper instead of saying them. Then tear the page up and pray.',
      'Ask yourself: is this about what just happened, or about something bigger?',
      'Go for a brisk five-minute walk. Moving helps your body burn off the surge.',
      'If you snapped at someone, apologise simply: “I’m sorry. I was tired, and that wasn’t fair.”',
      'Lower one demand on yourself today. Irritability often means you’re carrying too much.',
    ],
    journals: [
      'What is underneath my anger: hurt, fear, tiredness or an unmet need?',
      'What do I need to say, and how could I say it with love?',
      'When does my irritability usually show up, and what might help next time?',
      'Is there someone I need to forgive, or ask forgiveness from?',
      'What would it look like to give this frustration to God today?',
    ],
  },
  {
    id: 'sad', label: 'Sad or tearful',
    validate: [
      'Tears are not a lack of faith. Jesus wept. You can be honest with God about how heavy this feels.',
      'Sadness can come for a reason, or for no reason you can name. Either way, it is real.',
      'You don’t have to explain your tears to God. He collects every one.',
      'Feeling low before or during your period is common, and it still hurts. Be gentle with yourself today.',
    ],
    breaths: [
      ['You are near', 'to the brokenhearted'],
      ['Weeping may stay for the night', 'joy comes in the morning'],
      ['Why so downcast, my soul?', 'I will hope in God'],
      ['You heal the brokenhearted', 'and bind up my wounds'],
      ['Blessed are those who mourn', 'for they will be comforted'],
    ],
    passages: ['ps_34_18', 'ps_30_5', 'ps_42_11', 'ps_147_3', 'matt_5_4'],
    truths: [
      'Sadness is a season, not your identity. God holds you in it.',
      'You don’t have to feel happy to be faithful. Lament is a form of prayer.',
      'God doesn’t rush your grief. He sits with you in it.',
      'Your tears matter to God. Not one of them is wasted.',
      'Heavy days don’t cancel God’s promises. Morning will come.',
      'You are allowed to need comfort. Receiving it is not weakness.',
    ],
    steps: [
      'Do one gentle thing: step outside, have a warm drink, or send a message to someone who loves you.',
      'Let yourself cry if you need to. Then wash your face and drink some water.',
      'Put on a worship song that speaks of hope, and just listen.',
      'Wrap up in a blanket and rest for twenty minutes without your phone.',
      'Write down three small things that were good today, however small.',
      'Ask someone to sit with you, even over a voice note or video call.',
      'Take a slow walk and notice one beautiful thing God made.',
    ],
    journals: [
      'What am I grieving or missing right now?',
      'If my sadness could speak, what would it say it needs?',
      'Where have I felt God’s comfort before, and what did it look like?',
      'Who could I let into this sadness with me?',
      'What is one honest prayer I can pray about how I feel?',
    ],
  },
  {
    id: 'overwhelmed', label: 'Overwhelmed',
    validate: [
      'When everything feels like too much, your body goes into overload. It makes sense that you feel this way.',
      'You may be carrying more than one person was meant to carry. That isn’t failure.',
      'Overwhelm often comes when rest has been squeezed out. Your limits are not a flaw; God designed them.',
      'It’s okay to say, “I can’t do it all.” That is honest, and it is the beginning of help.',
    ],
    breaths: [
      ['Lead me to the rock', 'that is higher than I'],
      ['Come to me, all who are weary', 'and I will give you rest'],
      ['My grace is sufficient', 'for you'],
      ['The Lord will fight for you', 'you need only be still'],
      ['My help comes from the Lord', 'maker of heaven and earth'],
    ],
    passages: ['ps_61_2', 'matt_11_28', 'cor2_12_9', 'exod_14_14', 'ps_121_1_2'],
    truths: [
      'You only have to do the next right thing, not everything at once.',
      'God never asked you to hold the whole world together. He already does.',
      'Doing less today might be the most faithful thing you can do.',
      'Your worth is not measured by your to-do list.',
      'Rest is not something you earn by finishing. It is a gift you receive.',
      'You are allowed to ask for help. People who love you want to give it.',
    ],
    steps: [
      'Choose one task for the next hour. Let the rest wait, or ask someone to help.',
      'Write everything on your mind onto one page, then circle the one thing that matters most today.',
      'Cross one thing off your list that doesn’t truly need doing this week.',
      'Ask one person for one specific thing: a meal, a lift, or an hour to yourself.',
      'Sit down, close your eyes and take ten slow breaths before you do anything else.',
      'Drink a glass of water and eat something. Overwhelm feels bigger on an empty stomach.',
      'Say no to one new request this week, kindly and without a long explanation.',
    ],
    journals: [
      'What can I let go of, delegate or postpone this week?',
      'Which of the things I’m carrying did God actually ask me to carry?',
      'What does rest look like for me right now, realistically?',
      'Who could help me, and what is stopping me from asking?',
      'What would “enough” look like for today?',
    ],
  },
  {
    id: 'ashamed', label: 'Ashamed or not enough',
    validate: [
      'That voice telling you you’re not enough is loud, but it isn’t God’s voice.',
      'Shame says, “I am bad.” God says, “You are Mine.” You can tell the difference.',
      'Comparing yourself to others can leave you feeling small. You were never meant to be anyone else.',
      'Feeling insecure about your body, your choices or your faith is painful, and you’re not alone in it.',
    ],
    breaths: [
      ['No condemnation', 'I am in Christ'],
      ['Fearfully and wonderfully', 'made'],
      ['You look at the heart', 'not at appearances'],
      ['I am Your workmanship', 'created for good works'],
      ['You have called me by name', 'I am Yours'],
    ],
    passages: ['rom_8_1', 'ps_139_14', 'sam1_16_7', 'eph_2_10', 'isa_43_1_2'],
    truths: [
      'You are loved before you achieve anything. Your worth was settled at the cross.',
      'Your mistakes are real, and they are forgiven. They don’t get to name you.',
      'God isn’t disappointed in you. He delights in you.',
      'You are not behind. God’s timing for your life is not a race against anyone else’s.',
      'Your body, your story and your personality were made on purpose.',
      'Conviction leads you to God; shame drives you away from Him. Follow the voice that draws you close.',
    ],
    steps: [
      'Write down three true things God says about you, and read them out loud.',
      'Unfollow or mute one account that leaves you feeling less than.',
      'Look in the mirror and say one kind, true sentence about yourself.',
      'If you did something wrong, confess it to God simply, receive His forgiveness, and move on.',
      'Do one thing today that you’re good at, and thank God for it.',
      'Tell a trusted friend what the critical voice has been saying. Shame shrinks in the light.',
      'Replace “I should” with “I could” for the rest of today.',
    ],
    journals: [
      'What would I say to a friend who felt the way I do right now?',
      'Whose voice does my inner critic sound like, and is it God’s?',
      'What does God say about me in Scripture that I find hardest to believe?',
      'When did I last feel truly accepted, and what made it so?',
      'What is one thing I can celebrate about myself today?',
    ],
  },
  {
    id: 'lonely', label: 'Lonely',
    validate: [
      'Loneliness is painful, and it can happen even when you’re surrounded by people.',
      'Feeling unseen or far from God is a real ache. Many psalm writers felt it too.',
      'Seasons of change, a new baby, a move or a hard diagnosis can leave you feeling alone. It makes sense.',
      'Wanting connection is not neediness. God made you for relationship.',
    ],
    breaths: [
      ['You will never', 'leave me nor forsake me'],
      ['You are near', 'to all who call on You'],
      ['Draw near to God', 'and He will draw near to you'],
      ['Nothing can separate me', 'from Your love'],
      ['You rejoice over me', 'with singing'],
    ],
    passages: ['deut_31_8', 'ps_145_18', 'jas_4_8', 'rom_8_38_39', 'zeph_3_17'],
    truths: [
      'God sees you right now. You are not invisible to Him.',
      'Feeling far from God doesn’t mean He has moved. He is as close as your next breath.',
      'You were made for community, and it’s okay to reach for it.',
      'Jesus knew what it was to be lonely, and He understands yours.',
      'Your loneliness is not a sign that something is wrong with you.',
      'One small connection today counts. It doesn’t have to be a crowd.',
    ],
    steps: [
      'Reach out to one person today, even with a short message or a voice note.',
      'Go somewhere with people around: a café, a park or a church service, even for a short while.',
      'Call someone instead of texting. Hearing a voice helps.',
      'Talk to God out loud, as you would to a friend in the room.',
      'Offer to help someone else today. Serving often eases loneliness.',
      'Write a short note of thanks to someone who has been kind to you.',
      'Look for a small group, Bible study or support group you could join this month.',
    ],
    journals: [
      'Who could I reach out to this week, and what might I say?',
      'When do I feel loneliest, and what helps in those moments?',
      'What would I like to tell God about how alone I feel?',
      'Who are the people who have shown up for me before?',
      'What kind of friend do I long for, and how could I be that for someone?',
    ],
  },
  {
    id: 'numb', label: 'Numb or flat',
    validate: [
      'Feeling nothing can be a sign you’ve been carrying too much for too long. Be gentle with yourself.',
      'Sometimes the heart goes quiet to protect itself. It doesn’t mean you’ve lost your faith.',
      'Spiritual dryness happens to many believers. God is still working, even when you can’t feel it.',
      'Low energy and a flat mood can come with hormones, poor sleep or stress. It is real.',
    ],
    breaths: [
      ['You restore', 'my soul'],
      ['My flesh and heart may fail', 'but God is my strength'],
      ['As the deer pants for water', 'so my soul longs for You'],
      ['Create in me a clean heart', 'renew a right spirit'],
      ['Your mercies are new', 'every morning'],
    ],
    passages: ['ps_23_1_3', 'ps_73_26', 'ps_63_1', 'lam_3_22_23', 'isa_40_29'],
    truths: [
      'You don’t need to feel close to God for Him to be close to you.',
      'Faith is not a feeling. It is trust, even on the flat days.',
      'Small acts of faithfulness count, even when your heart feels empty.',
      'God can work in the quiet seasons. Seeds grow underground before anything shows.',
      'Rest and nourishment are spiritual, too. God fed Elijah before He spoke to him.',
      'This flatness is not forever. Hope can return slowly.',
    ],
    steps: [
      'Notice five things you can see, four you can hear and three you can touch. Then rest.',
      'Eat a proper meal and drink some water. Your body may need care before your heart can feel.',
      'Read one short psalm out loud, even if you don’t feel it.',
      'Get some daylight on your face for ten minutes.',
      'Go to bed early tonight, and keep tomorrow morning simple.',
      'Move your body gently: a stretch, a walk or a few slow minutes of exercise.',
      'If this flat feeling has lasted for two weeks or more, book a chat with your doctor.',
    ],
    journals: [
      'When did I last feel like myself, and what was different then?',
      'What has been draining me lately?',
      'What is one small thing that used to bring me joy?',
      'If I could ask God for one thing today, what would it be?',
      'What would rest look like for my soul right now?',
    ],
  },
];

/** The feelings, in their usual order (used for the full list). */
export const STEADY_FEELINGS = STEADY_BANKS.map((b) => ({ id: b.id, label: b.label }));

export function getSteadyBank(id: string): SteadyFeelingBank | undefined {
  return STEADY_BANKS.find((f) => f.id === id);
}

/** Today's version of the practice for this feeling and this person. */
export function steadyForToday(id: string, date: ISODate, seed: number): SteadyFeeling | undefined {
  const b = getSteadyBank(id);
  if (!b) return undefined;
  const [breatheIn, breatheOut] = pickDaily(b.breaths, date, seed, `${b.id}:breath`);
  return {
    id: b.id,
    label: b.label,
    validate: pickDaily(b.validate, date, seed, `${b.id}:validate`),
    breatheIn,
    breatheOut,
    passageId: pickDaily(b.passages, date, seed, `${b.id}:passage`),
    truth: pickDaily(b.truths, date, seed, `${b.id}:truth`),
    step: pickDaily(b.steps, date, seed, `${b.id}:step`),
    journal: pickDaily(b.journals, date, seed, `${b.id}:journal`),
  };
}

/** Seconds per breath for the guided breathing: in 4, out 6. */
export const BREATH_IN_SECONDS = 4;
export const BREATH_OUT_SECONDS = 6;
export const BREATH_ROUNDS = 6; // about one minute

export const STEADY_NOTE =
  'If strong feelings last for weeks, stop you doing everyday things, or you have thoughts of harming yourself, please talk to a doctor, counsellor or helpline. Asking for help is part of caring for yourself.';

/** Everything written here, for content review and tests. */
export const ALL_STEADY_TEXT: string[] = STEADY_BANKS.flatMap((b) => [
  ...b.validate, ...b.breaths.flat(), ...b.truths, ...b.steps, ...b.journals,
]);
