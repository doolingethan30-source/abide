/**
 * Cycle-phase devotionals — original short readings written for Abide.
 * Seven per phase; the reading for a day is chosen by phase and cycle day so
 * it changes daily and repeats only after a week in the same phase.
 */
import type { Phase } from './cycle';
import type { PassageId } from './scripture/references';

export interface Devotional {
  id: string;
  phase: Phase;
  title: string;
  passageId: PassageId;
  body: string;
  prayer: string;
  reflect: string;
}

export const PHASE_THEME: Record<Phase, string> = {
  menstrual: 'Rest, stillness and God’s care',
  follicular: 'New beginnings and renewed strength',
  ovulation: 'Energy, purpose and serving others',
  luteal: 'Grace, patience and gentleness with yourself',
};

export const DEVOTIONALS: Devotional[] = [
  // Period — rest, stillness and God's care
  {
    id: 'm1', phase: 'menstrual', title: 'Permission to rest', passageId: 'matt_11_28',
    body: 'Jesus didn’t say, “Come to me once you’ve finished everything.” He said come, and He would give rest. Your body is asking for a slower pace this week. That isn’t laziness or weakness; it is how you were made. Rest is something you receive, not something you earn.',
    prayer: 'Jesus, I come to You tired. Teach me to receive rest without guilt.',
    reflect: 'What is one thing you can let go of today so you can rest?',
  },
  {
    id: 'm2', phase: 'menstrual', title: 'Be still', passageId: 'ps_46_10',
    body: 'Stillness can feel unproductive, but it is where we remember who God is. You don’t have to fill every quiet moment. Lie down, breathe slowly, and let the stillness become a place of meeting rather than a list of things you aren’t doing.',
    prayer: 'Father, quiet my mind. Help me to know that You are God, and I am not.',
    reflect: 'Where could you find five quiet minutes with Him today?',
  },
  {
    id: 'm3', phase: 'menstrual', title: 'He restores', passageId: 'ps_23_1_3',
    body: 'The shepherd makes the sheep lie down. Sometimes God’s care looks like a body that insists on slowing down. Green pastures and still waters are not a detour from your calling; they are part of how He restores your soul.',
    prayer: 'Good Shepherd, lead me to still waters today. Restore what feels worn out.',
    reflect: 'What does “green pastures” look like for you this week?',
  },
  {
    id: 'm4', phase: 'menstrual', title: 'Grace in weakness', passageId: 'cor2_12_9',
    body: 'Cramps, heaviness and low energy can make you feel less capable. Paul learned that God’s power shows up most clearly where we feel weakest. You don’t have to perform strength today. His grace is enough for exactly this day.',
    prayer: 'Lord, Your grace is enough for me today. Be strong where I am weak.',
    reflect: 'Where do you need His strength instead of your own today?',
  },
  {
    id: 'm5', phase: 'menstrual', title: 'Cast it on Him', passageId: 'pet1_5_7',
    body: 'Some weeks the worries feel louder because your body is tired. Peter invites you to cast all of it on God, not because your cares are small, but because He cares for you. Name them one by one and hand them over.',
    prayer: 'Father, I give You these worries. Thank You that You care for me.',
    reflect: 'Which worry do you need to hand to Him first?',
  },
  {
    id: 'm6', phase: 'menstrual', title: 'Peace for sleep', passageId: 'ps_4_8',
    body: 'Rest is not only for your body but for your heart. David could lie down in peace because his safety rested with God. Tonight, make sleep a quiet act of trust: you can stop holding everything together and let Him keep watch.',
    prayer: 'Lord, You alone make me dwell in safety. I trust You with tonight.',
    reflect: 'What would help you go to bed earlier and more peacefully tonight?',
  },
  {
    id: 'm7', phase: 'menstrual', title: 'Remain in Him', passageId: 'john_15_4_5',
    body: 'A branch doesn’t strain to produce fruit; it stays connected to the vine. On slow days, abiding might simply mean staying near Him: a whispered prayer, a verse on your lock screen, a worship song while you rest. Connection matters more than output.',
    prayer: 'Jesus, I want to remain in You today, even when I have little to give.',
    reflect: 'What small rhythm helps you stay connected to Him on slow days?',
  },

  // Follicular — new beginnings and renewed strength
  {
    id: 'f1', phase: 'follicular', title: 'New every morning', passageId: 'lam_3_22_23',
    body: 'As your energy returns, it can feel like a fresh start. That is a small picture of God’s mercy, which is new every morning. Whatever last week held, you begin today held by His faithfulness, not by how well you did.',
    prayer: 'Thank You, Lord, for mercies that are new this morning.',
    reflect: 'What would you like to begin again this week?',
  },
  {
    id: 'f2', phase: 'follicular', title: 'A new thing', passageId: 'isa_43_19',
    body: 'God is not only the God of what was; He is doing something new. Your rising energy is a good time to ask Him what He is planting in this season, and to notice the small green shoots you might otherwise miss.',
    prayer: 'Lord, open my eyes to the new thing You are doing.',
    reflect: 'Where might God be starting something new in your life?',
  },
  {
    id: 'f3', phase: 'follicular', title: 'Strength renewed', passageId: 'isa_40_31',
    body: 'Renewed strength is a gift, not a guarantee you must keep up. Those who wait on the Lord rise like eagles, run without growing weary, and walk without fainting. Enjoy this lift in energy, and let it start with waiting on Him.',
    prayer: 'Lord, as You renew my strength, help me spend it with You.',
    reflect: 'How can you begin your day by waiting on Him first?',
  },
  {
    id: 'f4', phase: 'follicular', title: 'He finishes what He starts', passageId: 'phil_1_6',
    body: 'Fresh starts can bring pressure to get everything right this time. But the good work in you was started by God, and He is the one who will complete it. You get to participate without carrying the whole weight of the outcome.',
    prayer: 'Father, thank You that You will complete the good work You started in me.',
    reflect: 'What are you trying to finish in your own strength?',
  },
  {
    id: 'f5', phase: 'follicular', title: 'Trust the path', passageId: 'prov_3_5_6',
    body: 'With more energy comes the temptation to plan everything at once. Trust Him with all your heart, and acknowledge Him in your plans. He makes the path straight, one faithful step at a time.',
    prayer: 'Lord, I acknowledge You in my plans today. Make my path straight.',
    reflect: 'Which plan do you want to bring to Him before you begin?',
  },
  {
    id: 'f6', phase: 'follicular', title: 'A new creation', passageId: 'cor2_5_17',
    body: 'In Christ you are a new creation. That is true on your best day and your worst. Let this season of renewed energy remind you of a deeper renewal: the old has gone, the new has come, and it isn’t up to you to maintain it.',
    prayer: 'Jesus, thank You that I am new in You.',
    reflect: 'What old label do you need to let go of?',
  },
  {
    id: 'f7', phase: 'follicular', title: 'Wisdom for the week', passageId: 'jas_1_5',
    body: 'Fresh energy is a good time for clear thinking and good decisions. James promises that God gives wisdom generously to anyone who asks, without finding fault. You don’t need to figure everything out alone.',
    prayer: 'God, I ask for wisdom for the decisions in front of me this week.',
    reflect: 'Which decision do you need His wisdom for?',
  },

  // Ovulation — energy, purpose and serving others
  {
    id: 'o1', phase: 'ovulation', title: 'Prepared good works', passageId: 'eph_2_10',
    body: 'You are God’s workmanship, created for good works He prepared beforehand. Many women feel more energetic and social around this time. It is a beautiful window to serve, connect and encourage. Ask Him who He has placed in your path today.',
    prayer: 'Father, show me the good works You prepared for me today.',
    reflect: 'Who could you encourage or serve today?',
  },
  {
    id: 'o2', phase: 'ovulation', title: 'Work with your whole heart', passageId: 'col_3_23',
    body: 'Whatever you do, do it from the heart as for the Lord. Your energy is a gift, and the ordinary tasks of today can become worship when you offer them to Him.',
    prayer: 'Lord, I offer You the work of my hands today.',
    reflect: 'Which ordinary task can you do as worship today?',
  },
  {
    id: 'o3', phase: 'ovulation', title: 'More than you imagine', passageId: 'eph_3_20',
    body: 'God is able to do far more than you ask or imagine. On days when you feel strong and capable, remember that His power at work in you is bigger than your own drive. Dream a little bigger with Him.',
    prayer: 'God, do more than I can ask or imagine, through Your power in me.',
    reflect: 'What would you attempt if you trusted His power more than your own?',
  },
  {
    id: 'o4', phase: 'ovulation', title: 'Strength and dignity', passageId: 'prov_31_25',
    body: 'The woman of Proverbs 31 is clothed with strength and dignity, and she can laugh at the days to come. Her confidence isn’t in having everything under control but in the God she fears. Wear that strength today.',
    prayer: 'Lord, clothe me with strength and dignity, and let me face the future with joy.',
    reflect: 'What future worry can you laugh at today because He holds it?',
  },
  {
    id: 'o5', phase: 'ovulation', title: 'Don’t grow tired of doing good', passageId: 'gal_6_9',
    body: 'Energy peaks, then dips. Paul encourages us not to grow weary in doing good, because there is a harvest in due season. Serve generously now, and trust Him with the timing of the fruit.',
    prayer: 'Father, keep me faithful in doing good, and I will trust You with the harvest.',
    reflect: 'Where are you waiting to see fruit?',
  },
  {
    id: 'o6', phase: 'ovulation', title: 'The joy of the Lord', passageId: 'neh_8_10',
    body: 'The joy of the Lord is your strength. Not your productivity, your planner or your mood. Let today’s energy overflow into gratitude, celebration and generosity toward the people around you.',
    prayer: 'Lord, let Your joy be my strength today.',
    reflect: 'How can you share joy with someone today?',
  },
  {
    id: 'o7', phase: 'ovulation', title: 'Love in action', passageId: 'cor1_13_4_7',
    body: 'Love is patient and kind, and it shows up in practical ways. Energetic days are a good time to put love into action: a message, a meal, a prayer for a friend. Small acts of love are never small to God.',
    prayer: 'Jesus, help me love the people around me in practical ways today.',
    reflect: 'What is one practical act of love you can do today?',
  },

  // Luteal — grace, patience and gentleness with yourself
  {
    id: 'l1', phase: 'luteal', title: 'Clothed in kindness', passageId: 'col_3_12',
    body: 'Paul tells us to clothe ourselves with compassion, kindness, humility, gentleness and patience. In the days before your period, that includes how you speak to yourself. You can be honest about how you feel without being harsh.',
    prayer: 'Lord, help me be as gentle with myself as You are with me.',
    reflect: 'How would you speak to a friend who felt the way you do today?',
  },
  {
    id: 'l2', phase: 'luteal', title: 'Perfect peace', passageId: 'isa_26_3',
    body: 'When emotions feel closer to the surface, it is easy for thoughts to spiral. God promises perfect peace to the one whose mind is stayed on Him. Gently bring your thoughts back to Him, as many times as you need to.',
    prayer: 'God, keep my mind fixed on You and fill me with Your peace.',
    reflect: 'Which thought do you need to bring back to Him today?',
  },
  {
    id: 'l3', phase: 'luteal', title: 'Fruit takes time', passageId: 'gal_5_22_23',
    body: 'The fruit of the Spirit grows; it isn’t manufactured. If patience feels thin this week, that isn’t proof you are failing. Ask the Spirit to grow in you what you can’t produce on your own.',
    prayer: 'Holy Spirit, grow Your fruit in me, especially patience and gentleness.',
    reflect: 'Which fruit of the Spirit do you most need today?',
  },
  {
    id: 'l4', phase: 'luteal', title: 'Mercy at the throne', passageId: 'heb_4_16',
    body: 'You can come boldly to the throne of grace to receive mercy and find grace to help in time of need. A short temper or a teary afternoon doesn’t disqualify you from His presence; it is exactly when He invites you closer.',
    prayer: 'Father, I come boldly for mercy and help today.',
    reflect: 'Where do you need His mercy today?',
  },
  {
    id: 'l5', phase: 'luteal', title: 'Your heart’s strength', passageId: 'ps_73_26',
    body: 'My flesh and my heart may fail, but God is the strength of my heart. The psalmist was honest about weakness and still found God to be enough. You can be honest too.',
    prayer: 'God, be the strength of my heart when I feel weak.',
    reflect: 'What would it look like to be honest with God about how you feel?',
  },
  {
    id: 'l6', phase: 'luteal', title: 'Joy comes in the morning', passageId: 'ps_30_5',
    body: 'Weeping may stay for the night, but joy comes in the morning. Hard days are real, and they are not the end of the story. This season will pass, and His favour lasts through all of it.',
    prayer: 'Lord, hold me through this season, and bring joy in the morning.',
    reflect: 'What hope can you hold onto for tomorrow?',
  },
  {
    id: 'l7', phase: 'luteal', title: 'Nothing can separate', passageId: 'rom_8_38_39',
    body: 'Your feelings may change from day to day, and your hormones may colour how faith feels. But nothing, not even how you feel this week, can separate you from the love of God in Christ Jesus.',
    prayer: 'Thank You, Father, that nothing can separate me from Your love.',
    reflect: 'Which feeling do you need to measure against His unchanging love?',
  },
];

/** Today's devotional for a phase; rotates daily within the phase. */
export function devotionalFor(phase: Phase, cycleDay: number): Devotional {
  const list = DEVOTIONALS.filter((d) => d.phase === phase);
  const index = ((Math.max(1, Math.floor(cycleDay)) - 1) % list.length + list.length) % list.length;
  return list[index];
}

export function getDevotional(id: string): Devotional | undefined {
  return DEVOTIONALS.find((d) => d.id === id);
}
