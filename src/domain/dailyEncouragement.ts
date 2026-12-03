/**
 * Daily encouragement for what she logged, fresh every day.
 *
 * Each day's message is put together from four hand-written parts:
 *   1. an acknowledgement of the specific symptom or feeling,
 *   2. a biblical truth for the theme it belongs to (pain, weariness, worry…),
 *   3. a verse from that theme's pool,
 *   4. one practical tip (from the symptom guide).
 * Premium adds a prayer and a journaling prompt from the same theme.
 *
 * Every part moves on by one each day, so nothing is ever the same as
 * yesterday, and because the lists have different lengths the full
 * combination for one symptom doesn't repeat for over two months.
 * Everything is written and reviewed by people; nothing is AI-generated.
 */
import { addDays, toDayNumber, type ISODate } from './dates';
import type { DayLog } from './logOptions';
import { getSymptomGuide } from './symptomGuide';
import { DAILY_ROTATION, type PassageId } from './scripture/references';

export type Theme = 'pain' | 'weary' | 'anxious' | 'sad' | 'frustrated' | 'worth' | 'discomfort' | 'joy' | 'general';

interface ThemeBank {
  truths: string[];
  verses: PassageId[];
  tips: string[];
  prayers: string[];
  prompts: string[];
}

export const THEMES: Record<Theme, ThemeBank> = {
  pain: {
    truths: [
      'Pain is not a sign that God is far away. He is close to the hurting, and He is close to you.',
      'Jesus knew pain in His own body. He doesn’t ask you to pretend; He sits with you in it.',
      'You don’t have to be strong today. His strength shows up best in the places where yours runs out.',
      'Bringing your pain to God honestly is prayer. The psalmists did it, and He welcomed them.',
      'Resting while you hurt isn’t laziness. It is caring for the body God gave you.',
      'This pain is real, and it is not the end of your story. One day every tear will be wiped away.',
      'God is not measuring how well you cope. He simply loves you, on the hard days as much as the good ones.',
      'Even when your body feels like it’s working against you, you are held by Someone who never lets go.',
    ],
    verses: ['ps_34_18', 'cor2_12_9', 'ps_73_26', 'isa_41_10', 'rev_21_4', 'ps_147_3', 'isa_43_1_2', 'pet1_5_10', 'ps_18_2'],
    tips: ['Use warmth on the sore area, such as a hot-water bottle wrapped in a towel.', 'Gentle stretching or a slow walk can ease some pain.', 'Rest when you can, and let one task wait until tomorrow.'],
    prayers: [
      'Lord, You see this pain. Be near me in it, ease it if it is Your will, and give me strength for what I must do today.',
      'Jesus, You suffered in Your body. Thank You that I am not alone in mine. Comfort me today.',
      'Father, my body hurts. Help me rest without guilt and ask for help without shame.',
      'God, I give You this pain. Give wisdom to the people who care for me, and patience to me.',
      'Holy Spirit, when I can’t find words, pray for me. Hold me close until this passes.',
      'Lord, You are my rock when I feel weak. Carry me through today.',
      'Father, thank You that pain doesn’t have the last word. Fill me with hope.',
    ],
    prompts: [
      'Where did you sense God’s care today, even in a small way?',
      'What would you like to tell God about how your body feels right now?',
      'Who could you let help you this week, and what would you ask them for?',
      'Write a short lament: what hurts, what you need, and what you still trust about God.',
      'What is one kind thing you can do for your body tonight?',
      'How has God met you in a painful season before?',
      'What do you need to let go of today because your body needs rest?',
    ],
  },
  weary: {
    truths: [
      'Jesus invites the weary to come to Him. Not the rested, not the productive: the weary. That includes you today.',
      'Your worth was never in how much you get done. You are loved before you lift a finger.',
      'God gives strength to the weak and power to those who feel they have none.',
      'Rest is a gift God built into creation. Taking it is trust, not failure.',
      'Even Elijah needed sleep and food before anything else. God met him there first.',
      'You are allowed to do less today. God’s plans for you are not hurried.',
      'When you are too tired to pray much, just being still before Him is enough.',
      'His mercies are new every morning, including the tired mornings.',
    ],
    verses: ['matt_11_28', 'isa_40_29', 'isa_40_31', 'ps_4_8', 'matt_11_29_30', 'ps_23_1_3', 'ps_62_1_2', 'isa_30_15', 'ps_68_19'],
    tips: ['Choose the one thing that matters most today and let the rest wait.', 'Drink a glass of water and eat something nourishing.', 'Get outside for a few minutes of daylight.', 'Go to bed a little earlier tonight.'],
    prayers: [
      'Jesus, I am tired. I come to You for rest. Teach me to slow down and receive it.',
      'Father, give me enough strength for today, and the humility to rest when I need to.',
      'Lord, renew my strength. Lift me up when I feel I can’t keep going.',
      'God, help me let go of what isn’t mine to carry today.',
      'Shepherd of my soul, lead me beside still waters and restore me.',
      'Lord, I don’t have much to give today. Thank You that You still delight in me.',
      'Father, bless my sleep tonight, and let me wake to Your new mercies.',
    ],
    prompts: [
      'What is draining you most right now, and what could you hand over to God?',
      'What would real rest look like for you this week?',
      'Is there a “should” you can let go of today?',
      'When did you last feel truly refreshed? What was different then?',
      'What small thing gives you energy rather than taking it?',
      'Write a prayer asking God for exactly what you need tomorrow.',
      'Who in your life helps you rest, and how could you spend time with them?',
    ],
  },
  anxious: {
    truths: [
      'You can bring every worry to God, big or small. He cares about what weighs on you.',
      'Peace isn’t the absence of problems. It is Jesus with you in the middle of them.',
      'God has not given you a spirit of fear, but of power, love and a sound mind.',
      'You don’t have to solve tomorrow today. God is already there.',
      'When anxious thoughts multiply, His comfort is bigger still.',
      'Feeling anxious doesn’t mean your faith is weak. It means you are human and need Him, like all of us.',
      'Breathe slowly. You are held by a God who is not anxious about you.',
      'Fear says “what if”. God says “I am with you”.',
    ],
    verses: ['phil_4_6_7', 'pet1_5_7', 'john_14_27', 'isa_26_3', 'ps_94_19', 'ps_56_3', 'matt_6_34', 'tim2_1_7', 'thess2_3_16'],
    tips: ['Try slow breathing: in for four counts, out for six, for one minute.', 'Write down what is worrying you, then pray over the list.', 'Take a short walk, or step outside for fresh air.', 'Limit news and social media for the rest of today.'],
    prayers: [
      'Lord, I give You these worries. Guard my heart and mind with Your peace.',
      'Jesus, You said, “Don’t let your heart be troubled.” Help me believe You today.',
      'Father, when my thoughts race, slow me down and remind me that You are near.',
      'God, I don’t know how this will turn out, but I know You. I trust You with it.',
      'Holy Spirit, fill me with power, love and a calm mind.',
      'Lord, help me take only today’s steps today, and leave tomorrow with You.',
      'Prince of Peace, quiet my body and settle my soul.',
    ],
    prompts: [
      'What exactly are you afraid might happen? What is true about God in that situation?',
      'List three things you are worried about, and next to each, write one thing you can trust God for.',
      'What is within your control today, and what can you release?',
      'When has God been faithful to you in a worrying time before?',
      'What would you say to a friend who felt the way you do right now?',
      'Which verse helps you most when you are anxious, and why?',
      'Where in your body do you feel anxiety? Breathe there and write a short prayer.',
    ],
  },
  sad: {
    truths: [
      'Tears are not a lack of faith. Jesus wept too, and He sees every one of yours.',
      'God is near to the brokenhearted. Your sadness is not hidden from Him.',
      'Weeping may last for the night, but joy comes in the morning. This season will not last forever.',
      'You can be honest with God about how low you feel. Many of the psalms begin in sorrow.',
      'Blessed are those who mourn, for they will be comforted. Comfort is coming.',
      'His love for you hasn’t changed because your mood has.',
      'You don’t need to fix this feeling before you come to God. Come as you are.',
      'He rejoices over you with singing, even on the days you can’t sing.',
    ],
    verses: ['ps_34_18', 'ps_42_11', 'ps_30_5', 'matt_5_4', 'ps_13_5_6', 'lam_3_22_23', 'ps_147_3', 'isa_54_10', 'zeph_3_17'],
    tips: ['Tell one person you trust how you are really feeling.', 'Spend a little time outside in daylight.', 'Do one small, kind thing for yourself today.', 'Let yourself cry if you need to; it can be a release.'],
    prayers: [
      'Lord, my heart feels heavy. Draw near to me and hold me in this sadness.',
      'Father, You see every tear. Comfort me today, and bring someone alongside me.',
      'Jesus, You wept too. Thank You for understanding. Lift my head.',
      'God, I don’t feel much hope right now. Hold on to me when I can’t hold on to You.',
      'Lord, heal my broken heart and bind up my wounds.',
      'Father, help me remember Your faithfulness when I can’t feel it.',
      'Holy Spirit, be my Comforter today.',
    ],
    prompts: [
      'What is making your heart heavy today? Tell God in your own words.',
      'What do you miss, or what are you grieving, right now?',
      'Write down one small thing that brought you comfort this week.',
      'Who could you reach out to today, even with a short message?',
      'What would you like God to say to you right now? Is there a verse that says it?',
      'Write Psalm 42:11 in your own words.',
      'What is one gentle thing you can look forward to tomorrow?',
    ],
  },
  frustrated: {
    truths: [
      'Feeling irritable doesn’t make you a bad person. Bring it to God before it spills over.',
      'Be quick to listen, slow to speak and slow to anger. Grace for yourself makes that easier.',
      'God is patient with you. Let Him teach you patience with yourself and others.',
      'You can be angry without sinning. Name it, pray it, then let it go before the sun sets.',
      'When everything feels too much, be still. God is God, and you don’t have to be.',
      'The Lord will fight for you; you only need to be still.',
      'The fruit of the Spirit grows over time. Today’s short fuse doesn’t define you.',
      'In quietness and trust is your strength. Take a moment before you respond.',
    ],
    verses: ['jas_1_19', 'prov_16_32', 'ps_51_10', 'gal_5_22_23', 'col_3_12', 'isa_30_15', 'ps_46_10', 'exod_14_14', 'ps_131_2'],
    tips: ['Step away for five minutes before a hard conversation.', 'Move your body: a brisk walk can release tension.', 'Write down what is frustrating you, without editing.', 'Lower the bar for today: what can wait?'],
    prayers: [
      'Lord, I feel on edge. Calm my heart and guard my words.',
      'Father, give me patience with the people around me, and with myself.',
      'Jesus, You know what this feels like. Help me respond with grace.',
      'God, create in me a clean heart and renew a right spirit within me.',
      'Holy Spirit, grow Your gentleness and self-control in me today.',
      'Lord, take what’s overwhelming me and show me the next small step.',
      'Father, quiet my soul like a weaned child with its mother.',
    ],
    prompts: [
      'What set you off today, and what was underneath it?',
      'Is there someone you need to forgive, or ask forgiveness from?',
      'What is one thing you can say no to this week?',
      'What would it look like to be gentle with yourself today?',
      'Write about a time God gave you patience you didn’t have on your own.',
      'What do you need right now that you haven’t asked for?',
      'Which fruit of the Spirit would you most like God to grow in you this month?',
    ],
  },
  worth: {
    truths: [
      'You are fearfully and wonderfully made. That was true before this symptom and it’s true today.',
      'People look at the outward appearance, but God looks at the heart.',
      'You are God’s workmanship, created with purpose. Your body is not a project to fix.',
      'Your outward self may be changing, but your inner self is being renewed day by day.',
      'There is no condemnation for those who are in Christ Jesus, including in how you speak to yourself.',
      'God loves you with an everlasting love. Nothing about your skin, shape or hair changes that.',
      'Even the hairs on your head are numbered. You are known and valued in every detail.',
      'Strength and dignity can be your clothing, whatever you see in the mirror today.',
    ],
    verses: ['ps_139_14', 'sam1_16_7', 'eph_2_10', 'cor2_4_16', 'ps_139_13', 'rom_8_1', 'jer_31_3', 'luke_12_7', 'prov_31_25'],
    tips: ['Speak to yourself the way you would speak to a friend.', 'Take a break from mirrors or photos that make you feel low.', 'Write down one thing your body did for you today.', 'Unfollow accounts that make you compare.'],
    prayers: [
      'Lord, help me see myself the way You see me.',
      'Father, thank You that I am wonderfully made. Quiet the critical voice in my head.',
      'Jesus, my worth is in You, not in how I look or feel today.',
      'God, renew my mind, and help me treat my body with kindness.',
      'Lord, free me from comparison. Let me rest in Your love.',
      'Father, clothe me with strength and dignity, and help me laugh at the days to come.',
      'Holy Spirit, replace every lie I believe about myself with Your truth.',
    ],
    prompts: [
      'What is one critical thought you have about yourself? What does God say instead?',
      'Write three things you are grateful your body can do.',
      'Where did you learn to see yourself this way? Bring it to God.',
      'What would change if you believed you are fully loved today?',
      'Who makes you feel valued just as you are? What do they see?',
      'Write Psalm 139:14 as a personal prayer.',
      'What do you want to be known for that has nothing to do with your appearance?',
    ],
  },
  discomfort: {
    truths: [
      'Little discomforts wear you down. God cares about the small things as much as the big ones.',
      'Your help comes from the Lord, who made heaven and earth. Nothing about your body is beyond His care.',
      'God is a very present help in trouble, including the ordinary, uncomfortable kind.',
      'You don’t need to push through everything. It is good to pause and look after yourself.',
      'The Lord will guide you continually and strengthen your frame.',
      'He will never leave you or forsake you, on comfortable days and uncomfortable ones.',
      'The joy of the Lord can be your strength, even when your body feels out of sorts.',
      'Cast your burden on the Lord, and He will sustain you.',
    ],
    verses: ['ps_121_1_2', 'ps_46_1', 'cor2_4_16', 'isa_58_11', 'isa_46_4', 'ps_28_7', 'deut_31_8', 'neh_8_10', 'ps_55_22'],
    tips: ['Wear something comfortable today.', 'Drink water regularly through the day.', 'Ask your pharmacist what may ease this safely.', 'Rest for a few minutes with your feet up.'],
    prayers: [
      'Lord, I feel uncomfortable today. Give me patience and ease where You can.',
      'Father, thank You that You care about every detail of my body.',
      'God, be my strength today, and help me be kind to myself.',
      'Jesus, help me notice Your goodness even on an uncomfortable day.',
      'Lord, guide me in caring for my body wisely.',
      'Father, sustain me today. I cast this on You.',
      'Holy Spirit, fill me with joy that doesn’t depend on how I feel.',
    ],
    prompts: [
      'What has your body been telling you this week?',
      'What helps you most when you feel uncomfortable?',
      'Write down one thing you are thankful for, even today.',
      'How can you care for yourself well this evening?',
      'Where did you see God’s kindness today?',
      'What would you like to ask your doctor or nurse next time you see them?',
      'Write a short thank-you prayer for one part of your body that is working well.',
    ],
  },
  joy: {
    truths: [
      'This is the day the Lord has made. Enjoy it, and thank Him for it.',
      'In His presence is fullness of joy. Good days are a gift from Him.',
      'Give thanks in all circumstances, and especially savour the good ones.',
      'Your joy honours God. You don’t need to feel guilty for a good day.',
      'Delight in the Lord today, and notice how He delights in you.',
      'Every good and perfect gift comes from above. Name a few today.',
      'Let this good day become a stone of remembrance for harder days.',
      'Share your joy. Someone near you may need it today.',
    ],
    verses: ['ps_118_24', 'ps_16_11', 'thess1_5_16_18', 'ps_100_4', 'ps_28_7', 'neh_8_10', 'ps_37_4', 'rom_15_13', 'ps_16_6'],
    tips: ['Use some of today’s energy for something that matters to you.', 'Encourage someone else with a message or call.', 'Write down what made today good so you can remember it.'],
    prayers: [
      'Thank You, Lord, for this good day. Help me enjoy it fully.',
      'Father, I praise You for the gifts of today.',
      'Jesus, let my joy overflow to the people around me.',
      'God, help me remember this day when things are harder.',
      'Lord, use my energy today for Your purposes.',
      'Father, fill me with joy and peace as I trust in You.',
      'Holy Spirit, make me grateful in every season.',
    ],
    prompts: [
      'What are three good things about today?',
      'How did you see God at work this week?',
      'Who could you encourage today, and how?',
      'What are you looking forward to?',
      'Write a short psalm of thanks in your own words.',
      'What helped you feel this way today, and how can you protect it?',
      'What is God teaching you in this season?',
    ],
  },
  general: {
    truths: [
      'God’s love for you is steady, whatever today brings.',
      'Remain in Him today. You don’t have to produce fruit on your own.',
      'He will instruct you and teach you in the way you should go.',
      'God has plans for your good. You can trust Him with today.',
      'He who began a good work in you will carry it to completion.',
      'God is doing something new. Look for it today.',
      'He works all things together for good for those who love Him.',
      'You can come boldly to His throne of grace, for mercy and help when you need it.',
    ],
    verses: ['lam_3_22_23', 'john_15_4_5', 'ps_32_8', 'jer_29_11', 'phil_1_6', 'isa_43_19', 'rom_8_28', 'heb_4_16', 'ps_145_18'],
    tips: ['Start the day with a few quiet minutes with God.', 'Drink water and step outside for a little daylight.', 'Text someone to say you are thinking of them.'],
    prayers: [
      'Lord, I give You this day. Lead me in it.',
      'Father, help me remain close to You in everything I do.',
      'Jesus, teach me Your ways today.',
      'God, I trust You with what I can’t see.',
      'Lord, finish the good work You started in me.',
      'Father, open my eyes to the new things You are doing.',
      'Holy Spirit, guide my words and choices today.',
    ],
    prompts: [
      'What are you hoping God will do in you this month?',
      'Where do you need His wisdom right now?',
      'What is one thing you sense God inviting you to today?',
      'What does remaining in Jesus look like in your ordinary day?',
      'Write about a promise of God you are holding on to.',
      'What are you grateful for this morning?',
      'Who are you praying for this week, and what are you asking?',
    ],
  },
};

interface Entry {
  label: string;
  theme: Theme;
  acks: string[];
}

/** One entry per loggable symptom and mood. Acknowledgements name the feeling honestly. */
export const ENTRIES: Record<string, Entry> = {
  // Cycle body
  cramps: { label: 'cramps', theme: 'pain', acks: ['Cramps can stop you in your tracks. It’s okay to slow down today.', 'Period pain is real pain, not something to push through quietly.', 'If your cramps are bad today, you are not being dramatic. Your body is working hard.'] },
  headache: { label: 'headache', theme: 'pain', acks: ['A headache makes everything harder. Be gentle with yourself today.', 'Headaches around your period are common, and still miserable.', 'Your head hurts, so today can be a quieter day.'] },
  fatigue: { label: 'tiredness', theme: 'weary', acks: ['Feeling tired isn’t laziness. Your body is asking for rest.', 'Tiredness can make everything feel heavier than it is.', 'When you are worn out, small tasks feel big. That’s okay.'] },
  bloating: { label: 'bloating', theme: 'worth', acks: ['Bloating is uncomfortable and can make you feel unlike yourself.', 'Your body changes through your cycle. Feeling puffy today is temporary.', 'If your clothes feel tight today, it’s your hormones, not a failure.'] },
  acne: { label: 'breakouts', theme: 'worth', acks: ['Breakouts can knock your confidence. They don’t change who you are.', 'Hormonal skin is frustrating, and very common.', 'Your skin is having a hard week. You are still beautiful.'] },
  tender_breasts: { label: 'tender breasts', theme: 'discomfort', acks: ['Tender breasts are uncomfortable and easy to overlook. Your discomfort matters.', 'That ache is your hormones shifting. Be gentle with yourself.', 'Comfort first today: soft clothes and a good support bra.'] },
  cravings: { label: 'cravings', theme: 'worth', acks: ['Cravings are your body’s signals, not a moral failing.', 'Wanting comfort food at this time of the month is very normal.', 'No shame in cravings. Enjoy food with gratitude and care.'] },
  backache: { label: 'backache', theme: 'pain', acks: ['A sore back makes sitting, standing and sleeping harder.', 'Backache around your period is common, and draining.', 'Your back is hurting. Move gently and rest when you can.'] },
  insomnia: { label: 'poor sleep', theme: 'weary', acks: ['A restless night makes the day long. Go easy on yourself.', 'Hormones can disturb sleep. It isn’t your fault.', 'Lying awake is lonely. God was with you through every hour of the night.'] },
  nausea: { label: 'nausea', theme: 'discomfort', acks: ['Feeling sick takes the joy out of the day. Small sips and rest can help.', 'Nausea is horrible. Look after yourself gently today.', 'When your stomach is unsettled, simple is best.'] },
  dizziness: { label: 'dizziness', theme: 'anxious', acks: ['Feeling dizzy can be unsettling. Sit down, breathe slowly and drink water.', 'Dizziness can make you feel unsteady inside and out.', 'Take your time today and don’t rush getting up.'] },
  pelvic_pain: { label: 'pelvic pain', theme: 'pain', acks: ['Pelvic pain can be exhausting, especially when it keeps coming back.', 'Your pain deserves to be taken seriously, by you and by your doctor.', 'Ongoing pelvic pain is hard to carry. You are not alone in it.'] },

  migraine: { label: 'migraine', theme: 'pain', acks: ['A migraine can take over the whole day. Resting is not giving up.', 'Dark, quiet and water can help. Let the day be small today.', 'Your head is hurting, and God is near you in the stillness.'] },
  constipation: { label: 'constipation', theme: 'discomfort', acks: ['Feeling blocked and heavy is uncomfortable, and very common.', 'Water, fibre and a gentle walk can help your body along.', 'Your hormones slow digestion at this time of the month. It will pass.'] },
  diarrhoea: { label: 'an upset tummy', theme: 'discomfort', acks: ['An upset tummy is draining. Sip water and take it easy today.', 'Looser stools around your period are common, and usually pass.', 'Be gentle with yourself. Rest is a good plan today.'] },
  oily_skin: { label: 'oily skin', theme: 'worth', acks: ['Skin changes with your hormones. It is not a flaw.', 'Oily days come and go through the month. You are still lovely.', 'Gentle washing is enough today. Your worth is not in your skin.'] },
  dry_skin: { label: 'dry skin', theme: 'worth', acks: ['Dry skin is uncomfortable. A little extra care and water can help.', 'Your skin shifts through the cycle, and that is normal.', 'Be kind to your skin today. A little care goes a long way.'] },
  glowing_skin: { label: 'glowing skin', theme: 'joy', acks: ['Glowing skin is a happy sign. Enjoy it.', 'Your skin is having a good day, and so are you.', 'A small thing to enjoy today.'] },
  oily_hair: { label: 'oily hair', theme: 'worth', acks: ['Hair gets oilier at some points in the cycle. It is normal.', 'A hat or a tidy braid is a perfectly good plan today.', 'You are more than your hair day.'] },
  dry_hair: { label: 'dry hair', theme: 'worth', acks: ['Dry hair happens, and a little extra care helps.', 'Hair changes with hormones and seasons. It is normal.', 'You are lovely, whatever your hair is doing.'] },
  hair_shedding: { label: 'hair falling', theme: 'worth', acks: ['Seeing more hair fall can be upsetting. It often settles.', 'Hair shedding has many causes, and is often temporary.', 'Your beauty is not in your hair. You are deeply loved.'] },
  sensitive_skin: { label: 'sensitive skin', theme: 'worth', acks: ['Skin can turn more sensitive at some points in the cycle. It is common.', 'Keep it simple today: gentle cleanser, plain moisturiser.', 'Be kind to your skin. It is doing its best.'] },
  itchy_skin: { label: 'itchy skin', theme: 'worth', acks: ['Itchy skin is annoying. A cool compress or plain moisturiser can help.', 'Dry skin and hormone shifts can both play a part.', 'If it keeps up or comes with a rash, it is worth having checked.'] },
  dull_skin: { label: 'dull skin', theme: 'worth', acks: ['Skin can look duller when energy and hormones dip. It passes.', 'Water, sleep and a gentle exfoliate can help it feel fresher.', 'A dull day does not say anything about you.'] },
  puffy_face: { label: 'a puffy face', theme: 'worth', acks: ['Puffiness before a period is common, and it settles.', 'Water and a gentle walk can help you feel less puffy.', 'You still look like you. It will pass.'] },
  brittle_nails: { label: 'brittle nails', theme: 'worth', acks: ['Nails can get weaker when things are dry or you are run down.', 'Hand cream and a little patience go a long way.', 'If it lasts, mention it at your next check-up.'] },
  itchy_scalp: { label: 'an itchy scalp', theme: 'worth', acks: ['An itchy scalp can come with hormone shifts, dryness or product build-up.', 'A gentle shampoo and a lighter touch can help.', 'If it will not settle, a pharmacist can advise.'] },
  good_hair_day: { label: 'a good hair day', theme: 'joy', acks: ['A good hair day is worth enjoying.', 'Small joys count. Enjoy this one.', 'Go and be lovely.'] },

  // Moods
  anxious: { label: 'anxiety', theme: 'anxious', acks: ['You feel anxious today. That’s hard, and you’re not alone.', 'Worry can feel loud. Let’s bring it to God together.', 'Anxiety tightens everything. Breathe slowly and unclench your shoulders.'] },
  sad: { label: 'sadness', theme: 'sad', acks: ['You feel sad today. That matters to God.', 'A heavy heart is hard to carry. You don’t have to carry it alone.', 'Sadness can come without a clear reason. It’s still real.'] },
  tearful: { label: 'tears', theme: 'sad', acks: ['Feeling tearful today? Your tears are safe with God.', 'Crying isn’t weakness. Sometimes it’s the most honest prayer.', 'Hormones can bring tears close to the surface. Be kind to yourself.'] },
  irritable: { label: 'irritability', theme: 'frustrated', acks: ['Feeling irritable? Everyone has days like this.', 'A short fuse is often a sign of a tired body and a full heart.', 'If little things are getting to you, give yourself some space today.'] },
  overwhelmed: { label: 'overwhelm', theme: 'frustrated', acks: ['Everything feels like too much right now. Let’s take one step at a time.', 'Being overwhelmed is a signal, not a failure.', 'When the list is too long, God isn’t asking you to finish it today.'] },
  low_energy: { label: 'low energy', theme: 'weary', acks: ['Low energy days are allowed. Do what you can, and rest.', 'If you are running on empty, it’s time to refill, not push harder.', 'Your energy is low. Choose the most important thing and let the rest wait.'] },
  self_critical: { label: 'self-criticism', theme: 'worth', acks: ['That critical voice is loud today. It isn’t God’s voice.', 'You’re being hard on yourself. Try speaking to yourself with grace.', 'You don’t have to earn love today. You already have it.'] },
  insecure: { label: 'insecurity', theme: 'worth', acks: ['Feeling insecure is painful. Your value isn’t up for debate with God.', 'Comparison steals joy. You are not behind in God’s eyes.', 'You are wanted, chosen and loved, even when you don’t feel it.'] },
  calm: { label: 'calm', theme: 'joy', acks: ['A calm day is a gift. Breathe it in.', 'You feel calm today. Enjoy the stillness.', 'Peace like this is worth noticing and thanking God for.'] },
  happy: { label: 'happiness', theme: 'joy', acks: ['You feel happy today. That’s wonderful.', 'Joy is a gift from God. Enjoy it fully.', 'Good days deserve celebrating.'] },
  energetic: { label: 'energy', theme: 'joy', acks: ['You have energy today. Use it for what matters to you.', 'Feeling energetic is a gift. Enjoy it.', 'Make the most of this bright day, and still leave room to rest.'] },
  grateful: { label: 'gratitude', theme: 'joy', acks: ['A grateful heart is a beautiful thing.', 'Gratitude grows when we notice it. Keep noticing.', 'Thankfulness opens our eyes to God’s goodness.'] },

  grounded: { label: 'feeling grounded', theme: 'joy', acks: ['Feeling grounded is a gift. Stay with it a moment.', 'Steady and settled is a lovely place to be.', 'Enjoy a steady day.'] },
  focused: { label: 'focus', theme: 'joy', acks: ['A clear, focused mind is a gift. Use it well.', 'Good focus today. Spend it on what matters most.', 'Enjoy this clear day, and still make room for rest.'] },
  social: { label: 'feeling social', theme: 'joy', acks: ['Feeling sociable is lovely. Enjoy the company.', 'Time with people you love can be a joy today.', 'Share the good day with someone you love.'] },
  withdrawn: { label: 'wanting time alone', theme: 'weary', acks: ['Wanting time alone is allowed. Rest is not selfish.', 'Your body may be asking for quiet. Listen kindly.', 'Time alone with God can be sweet when you are tired.'] },
  overthinking: { label: 'an overthinking mind', theme: 'anxious', acks: ['A busy mind is tiring. You don’t have to solve it all today.', 'Write your worries down, then hand them to God.', 'Your thoughts are loud, but they are not in charge.'] },
  guilty: { label: 'guilt', theme: 'worth', acks: ['Guilt can feel heavy. Bring it to God, who forgives fully.', 'Not every guilty feeling is true. Be gentle with yourself.', 'You are loved, even on the days you feel you have failed.'] },
  mood_swings: { label: 'mood swings', theme: 'frustrated', acks: ['Mood swings are exhausting. Hormones are shifting, not you failing.', 'Feelings can change quickly at this time. Be patient with yourself.', 'You are allowed to feel it all, and God holds it all.'] },

  // Pregnancy
  preg_nausea: { label: 'morning sickness', theme: 'discomfort', acks: ['Morning sickness is exhausting. You’re doing something amazing while feeling awful.', 'Feeling sick every day is hard. Small, plain snacks and rest can help.', 'You are not weak for struggling with this. It’s hard.'] },
  preg_heartburn: { label: 'heartburn', theme: 'discomfort', acks: ['Heartburn can make meals and sleep miserable. Small meals may help.', 'That burning feeling is common in pregnancy, and still unpleasant.', 'Your body is making room for your baby. Be gentle with yourself.'] },
  preg_swelling: { label: 'swelling', theme: 'discomfort', acks: ['Swollen feet are tiring. Put them up when you can.', 'Your body is carrying extra fluid for your baby. Rest is wise.', 'Swelling is common, but tell your clinic if it comes on suddenly.'] },
  preg_backache: { label: 'back and pelvic pain', theme: 'pain', acks: ['Your back and pelvis are carrying a lot. Rest and support help.', 'Pregnancy aches are real. You don’t have to grit your teeth through them.', 'Your body is stretching to make room for new life.'] },
  preg_leg_cramps: { label: 'leg cramps', theme: 'pain', acks: ['Leg cramps at night are startling and sore. Gentle stretching can help.', 'Waking with cramp is hard on tired nights.', 'Leg cramps are common in pregnancy. You’re not alone.'] },
  preg_braxton: { label: 'tightenings', theme: 'anxious', acks: ['Tightenings can feel worrying. Your clinic is there to answer questions.', 'Your body is practising for the birth. Breathe slowly.', 'If tightenings become regular or painful, call your clinic.'] },
  preg_constipation: { label: 'constipation', theme: 'discomfort', acks: ['Constipation is uncomfortable and common in pregnancy.', 'Water, fibre and gentle movement can help.', 'It’s okay to talk to your clinic about this; they hear it often.'] },
  preg_breathless: { label: 'breathlessness', theme: 'anxious', acks: ['Feeling short of breath is common as your baby grows, but it can feel scary.', 'Slow down and take your time today.', 'Sit upright and breathe slowly. Tell your clinic if it’s sudden or severe.'] },

  // After birth
  pp_wound_pain: { label: 'wound or stitch pain', theme: 'pain', acks: ['Your body did something huge. Healing takes time.', 'Stitches and wounds hurt. Rest is part of recovery.', 'You don’t have to bounce back. You are healing.'] },
  pp_breast_pain: { label: 'breast pain', theme: 'pain', acks: ['Breast pain makes feeding even harder. Ask for help early.', 'Sore breasts are common, and support is available.', 'However you feed your baby, your comfort matters too.'] },
  pp_night_sweats: { label: 'night sweats', theme: 'discomfort', acks: ['Night sweats after birth are common as hormones settle.', 'Waking up drenched on top of night feeds is exhausting.', 'Your body is adjusting. Keep water by your bed.'] },
  pp_leaking: { label: 'leaking urine', theme: 'worth', acks: ['Leaking after birth is common and nothing to be ashamed of.', 'Your pelvic floor worked hard. It can get stronger with time and exercises.', 'You can talk to your clinic about this; help is available.'] },
  pp_hair_loss: { label: 'hair loss', theme: 'worth', acks: ['Hair shedding after birth can be upsetting. It usually settles.', 'Losing hair is common a few months after birth.', 'Your beauty isn’t in your hair. You are deeply loved.'] },

  // Menopause
  hot_flushes: { label: 'hot flushes', theme: 'discomfort', acks: ['Hot flushes come out of nowhere. Layers and cool water can help.', 'A flush can be embarrassing, but it’s your body adjusting, not a failing.', 'Many women share this. You are not alone.'] },
  night_sweats: { label: 'night sweats', theme: 'weary', acks: ['Night sweats steal sleep. Be gentle with yourself today.', 'Waking hot and damp is exhausting.', 'A cooler bedroom and light bedding may help tonight.'] },
  brain_fog: { label: 'brain fog', theme: 'weary', acks: ['Brain fog is frustrating, and it isn’t your fault.', 'Forgetfulness during this change is common. Lists and rest help.', 'You are still capable. Your hormones are shifting.'] },
  joint_aches: { label: 'joint aches', theme: 'pain', acks: ['Aching joints make moving harder. Gentle movement can help.', 'Joint pain is common in menopause, and still worth mentioning to your doctor.', 'Your body is changing. Treat it kindly.'] },
  vaginal_dryness: { label: 'dryness', theme: 'discomfort', acks: ['Dryness is common in menopause, and very treatable. You don’t need to put up with it.', 'This is a normal change, and talking to your doctor can help.', 'Your comfort matters. There are good options.'] },
  palpitations: { label: 'palpitations', theme: 'anxious', acks: ['A racing heart can be frightening. Sit down and breathe slowly.', 'Palpitations can happen with hormone changes, but check them with your doctor.', 'If palpitations come with chest pain or fainting, get help straight away.'] },

  // Endometriosis and PCOS
  pain_intimacy: { label: 'pain with intimacy', theme: 'pain', acks: ['Pain during intimacy is common with endometriosis, and it deserves care, not silence.', 'You don’t need to push through pain. Gentleness and honest conversation matter.', 'This is a real symptom to share with your doctor. You’re not alone.'] },
  bowel_pain: { label: 'bowel pain', theme: 'pain', acks: ['Painful bowel movements can come with endometriosis. It’s worth telling your doctor.', 'This kind of pain is hard to talk about, but it matters.', 'Be gentle with your body today.'] },
  bladder_pain: { label: 'pain passing urine', theme: 'pain', acks: ['Pain passing urine can be a sign of endometriosis or an infection. Get it checked.', 'This is uncomfortable and worth talking about with your doctor.', 'Drink water and rest, and seek help if you have a fever.'] },
  hair_growth: { label: 'unwanted hair', theme: 'worth', acks: ['Unwanted hair can hurt your confidence. It doesn’t define you.', 'Extra hair growth is common with PCOS, and treatment can help.', 'You are not less feminine or less loved. You are fearfully and wonderfully made.'] },
  hair_thinning: { label: 'hair thinning', theme: 'worth', acks: ['Thinning hair can be upsetting. Your worth is not in your hair.', 'Hair changes are common with PCOS. A doctor can talk you through options.', 'God sees you fully, and He calls you beautiful.'] },
};

export interface DailyEncouragement {
  /** the symptom or feeling it speaks to, or null for a general word */
  focusId: string | null;
  title: string;
  theme: Theme;
  acknowledgement: string | null;
  truth: string;
  passageId: PassageId;
  tip: string;
  /** Premium */
  prayer: string;
  /** Premium */
  prompt: string;
}

const at = <T,>(list: readonly T[], i: number): T => list[((i % list.length) + list.length) % list.length];

/** A stable number for a user, so friends using Abide don't all see the same words. */
export function seedFrom(id: string | null | undefined): number {
  if (!id) return 0;
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return h % 9973;
}

/** Order she logged things in, mood first if it's a hard one. Only known ids count. */
function focusCandidates(symptoms: readonly string[], moods: readonly string[]): string[] {
  const hardMoods = moods.filter((m) => ENTRIES[m] && ENTRIES[m].theme !== 'joy');
  const body = symptoms.filter((s) => ENTRIES[s]);
  const goodMoods = moods.filter((m) => ENTRIES[m] && ENTRIES[m].theme === 'joy');
  return [...hardMoods, ...body, ...goodMoods];
}

/**
 * Today's encouragement for what she logged. When she logs several things,
 * the focus moves between them day by day.
 */
export function dailyEncouragement(
  logged: { symptoms: readonly string[]; moods: readonly string[] } | null,
  date: ISODate,
  seed = 0,
): DailyEncouragement {
  const n = toDayNumber(date) + seed;
  const candidates = logged ? focusCandidates(logged.symptoms, logged.moods) : [];
  const focusId = candidates.length ? at(candidates, n) : null;
  const entry = focusId ? ENTRIES[focusId] : null;
  const theme: Theme = entry?.theme ?? 'general';
  const bank = THEMES[theme];

  // Don't repeat the verse of the day on the same screen. Shifting by two
  // keeps "never the same as yesterday" true.
  const vod = at(DAILY_ROTATION, toDayNumber(date));
  let passageId = at(bank.verses, n);
  if (passageId === vod) passageId = at(bank.verses, n + 2);

  const guideTips = focusId ? getSymptomGuide(focusId)?.selfCare ?? [] : [];
  const tips = guideTips.length >= 2 ? guideTips : bank.tips;

  return {
    focusId,
    title: entry ? `For your ${entry.label} today` : 'Encouragement for today',
    theme,
    acknowledgement: entry ? at(entry.acks, n) : null,
    truth: at(bank.truths, n),
    passageId,
    tip: at(tips, n),
    prayer: at(bank.prayers, n),
    prompt: at(bank.prompts, n),
  };
}

/** Everything written here, for content tests and review. */
export const ALL_ENCOURAGEMENT_TEXT: string[] = [
  ...Object.values(THEMES).flatMap((t) => [...t.truths, ...t.tips, ...t.prayers, ...t.prompts]),
  ...Object.values(ENTRIES).flatMap((e) => e.acks),
];

/** What she logged today, or yesterday if today is still empty, so the encouragement stays relevant. */
export function recentLogged(
  logs: readonly Pick<DayLog, 'date' | 'symptoms' | 'moods'>[],
  todayLog: Pick<DayLog, 'date' | 'symptoms' | 'moods'> | null | undefined,
  today: ISODate,
): Pick<DayLog, 'symptoms' | 'moods'> | null {
  const has = (l: Pick<DayLog, 'symptoms' | 'moods'> | null | undefined): l is Pick<DayLog, 'symptoms' | 'moods'> =>
    !!l && (l.symptoms.length > 0 || l.moods.length > 0);
  if (has(todayLog)) return todayLog;
  const y = logs.find((l) => l.date === addDays(today, -1));
  return has(y) ? y : null;
}
