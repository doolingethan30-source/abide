import type { CycleDay } from './types';

/** M1–M6: the days of her period, by day of bleeding. */
export const MENSTRUAL_DAYS: CycleDay[] = [
  {
    slot: 'M1',
    title: 'A gentle beginning',
    hormones: { oestrogen: 'low', progesterone: 'low', note: 'The fall in progesterone at the end of your last cycle is what started your period.' },
    body: 'Day 1 is counted from the first day of real flow, not spotting. Because no pregnancy began last cycle, the corpus luteum (a temporary gland in the ovary that made progesterone) has faded. That drop in progesterone signals your uterus to shed the lining it built. To help it let go, the lining releases prostaglandins, chemical messengers that make the muscle of the uterus contract. At the same time, your brain is already starting the next cycle: FSH (follicle-stimulating hormone) is rising to wake up a new group of follicles in your ovaries.',
    symptoms: [
      { text: 'Cramps', why: 'Prostaglandins make the uterus contract to release its lining. Higher levels usually mean stronger cramps, which is why the first day or two are often the most painful.' },
      { text: 'Low energy', why: 'Your hormones are at their lowest point of the month while your body does real work. Feeling flat or tired today is common.' },
      { text: 'Looser stools or a queasy tummy', why: 'Prostaglandins can also speed up the bowel nearby, so some women notice looser stools or nausea at the start of a period. Others notice none of this.' },
    ],
    encouragement: 'Today your body is quietly closing one chapter and beginning the next. You don’t need to push through as if nothing is happening. Moving a little slower today isn’t falling behind; it’s listening to the body God gave you.',
    verse: { passageId: 'matt_11_28', reflection: 'Jesus didn’t invite the strong and well-rested. He invited the weary and burdened. If day 1 finds you tired or sore, you are exactly who He was speaking to. Rest isn’t something you earn by finishing your list; it’s something you receive from Him.' },
    practices: [
      { text: 'Use warmth on your lower tummy or back', why: 'Heat relaxes the muscle of the uterus and, for many women, eases cramps about as well as some pain relief.' },
      { text: 'If you use pain relief, take it as cramps begin', why: 'Anti-inflammatories such as ibuprofen work by lowering prostaglandins, so they tend to work best early. Check they’re safe for you and follow the label or your pharmacist.' },
      { text: 'Move gently if you feel up to it', why: 'A slow walk or stretching increases blood flow to the pelvis and releases endorphins, your body’s own pain relievers. If you’d rather lie down, that’s fine too.' },
    ],
    watch: 'See a doctor if cramps stop you from doing everyday things even with pain relief, or if this period is very different from your usual.',
  },
  {
    slot: 'M2',
    title: 'The heavier days',
    hormones: { oestrogen: 'low', progesterone: 'low', note: 'FSH is nudging a handful of follicles to start growing.' },
    body: 'For many women, days 1 and 2 bring the heaviest flow, because most of the lining is released early. Across a whole period, most women lose about 30 to 40 ml of blood, a few tablespoons, although it can look like much more because it is mixed with tissue and mucus. Small clots can be normal on heavier days. They form when blood collects faster than your body’s natural anti-clotting enzymes can thin it.',
    symptoms: [
      { text: 'Heavier flow and small clots', why: 'Your body releases most of the lining early on, and when flow is quick, blood can pool and clot before it leaves.' },
      { text: 'Tiredness', why: 'Low hormone levels and blood loss can both leave you tired. If your periods are heavy month after month, iron stores can slowly run low.' },
      { text: 'Lower backache or aching thighs', why: 'The uterus shares nerve pathways with the lower back and legs, so cramps are often felt there too.' },
    ],
    encouragement: 'If today is heavy, let it be lighter in other ways. You’re allowed to cancel, simplify, say no or ask for help. Caring for yourself today is part of being faithful with the body God entrusted to you.',
    verse: { passageId: 'ps_73_26', reflection: 'Asaph admits that his body and his heart can fail. Scripture doesn’t pretend we are always strong. But it points to a strength that doesn’t depend on how we feel: God Himself, the strength of our heart when our own runs low.' },
    practices: [
      { text: 'Eat something rich in iron', why: 'Red meat, chicken, eggs, beans, lentils and dark leafy greens help replace iron lost in your period. Eating plant sources with vitamin C, like citrus or tomatoes, helps your body absorb it.' },
      { text: 'Keep water close', why: 'Even mild dehydration can make headaches and tiredness worse.' },
      { text: 'Change pads, tampons or cups regularly', why: 'It keeps you comfortable, and for tampons, following the time on the packet lowers the rare risk of toxic shock syndrome.' },
    ],
    watch: 'See a doctor if you soak through a pad or tampon every hour for several hours in a row, pass clots larger than about 2.5 cm, or feel faint or breathless.',
  },
  {
    slot: 'M3',
    title: 'Turning the corner',
    hormones: { oestrogen: 'rising', progesterone: 'low', note: 'Growing follicles have started making oestrogen again.' },
    body: 'Around day 3, flow often begins to ease. In your ovaries, several follicles (tiny fluid-filled sacs, each holding an immature egg) are growing in response to FSH. As they grow, the cells around each egg make oestrogen, so your levels are starting a slow climb from the lowest point of the month.',
    symptoms: [
      { text: 'Cramps easing', why: 'Prostaglandins fall as less lining remains to shed, so pain usually lessens after the first two days.' },
      { text: 'Lingering tiredness or low mood', why: 'Oestrogen supports serotonin and energy, and it’s only just beginning to rise. Many women feel a lift over the next few days rather than straight away.' },
      { text: 'Headache', why: 'Some women get headaches around their period because oestrogen fell sharply just before it began. Headaches have many other causes too, like dehydration, tension or poor sleep.' },
    ],
    encouragement: 'Turning a corner doesn’t always feel like a big moment. Sometimes it’s just noticing you’re a little less sore than yesterday. Notice it. Small mercies are still mercies, and they’re worth thanking God for.',
    verse: { passageId: 'isa_40_29', reflection: 'God gives power to the faint, not only to the strong. On a day when your strength is only beginning to return, this is a promise for the in-between: He meets you before you feel fully yourself again.' },
    practices: [
      { text: 'Choose warm, nourishing meals', why: 'Soups, stews and wholegrains are easy to digest and keep your energy steady while your appetite settles.' },
      { text: 'Get a few minutes of morning daylight', why: 'Daylight helps set your body clock and can lift mood and energy while hormones are still low.' },
      { text: 'Note how this period has been', why: 'Logging flow, pain and mood each cycle helps you see your own patterns and gives your doctor clear information if anything changes.' },
    ],
  },
  {
    slot: 'M4',
    title: 'Quietly rebuilding',
    hormones: { oestrogen: 'rising', progesterone: 'low', note: 'One follicle will soon begin to take the lead.' },
    body: 'Even while you’re still bleeding, your uterus has begun to rebuild. The deepest layer of the lining is never shed, and it is already regrowing under rising oestrogen. Meanwhile, the growing follicles are in a quiet competition. Over the next few days, usually one will become the dominant follicle while the others gradually stop growing.',
    symptoms: [
      { text: 'Lighter flow and darker blood', why: 'As flow slows, blood takes longer to leave the body and has time to darken, so brown or dark red is very common near the end of a period.' },
      { text: 'Energy beginning to return', why: 'Rising oestrogen supports energy and mood, so some women notice a gentle lift.' },
      { text: 'Bloating easing', why: 'Fluid held before your period usually settles once bleeding is underway.' },
    ],
    encouragement: 'Your body is rebuilding without being asked or thanked. The soul often works the same way: renewal happens slowly and out of sight before we notice it. Trust that God is at work in you in the hidden places too.',
    verse: { passageId: 'lam_3_22_23', reflection: '“New every morning.” Your body renews its lining month by month; God’s mercy renews morning by morning, without waiting for you to deserve it. Whatever yesterday was like, today begins with fresh mercy.' },
    practices: [
      { text: 'Ease back into movement', why: 'As energy returns, a brisk walk, dancing or light strength work builds stamina without overtaxing a body that’s still finishing its period.' },
      { text: 'Keep up protein and iron', why: 'Your body is rebuilding the uterine lining and replacing blood, and protein and iron are its building blocks.' },
      { text: 'Plan one thing you’re looking forward to', why: 'Looking forward to something good is a simple way to lift mood, and your energy for it will likely grow this week.' },
    ],
  },
  {
    slot: 'M5',
    title: 'Closing the chapter',
    hormones: { oestrogen: 'rising', progesterone: 'low', note: 'Oestrogen is now clearly on the rise.' },
    body: 'For many women, day 5 is the last day of bleeding or close to it. Periods that last anywhere from 3 to 7 days are all normal. Oestrogen from the developing follicles is now clearly rising, and it tells the lining of your uterus to thicken again; doctors call this the proliferative stage. Your cervix makes little mucus right now, so the days after a period often feel dry.',
    symptoms: [
      { text: 'Light brown spotting', why: 'Old blood clearing from the uterus at the end of a period is normal.' },
      { text: 'Feeling dry', why: 'Before oestrogen climbs higher, the cervix makes little mucus.' },
      { text: 'A clearer head', why: 'Rising oestrogen supports focus and mood for many women, and this often builds over the next week. If you still feel low, it may have other causes worth paying attention to.' },
    ],
    encouragement: 'As one chapter closes, notice what you came through. You kept going, you rested when you needed to, and here you are. You’re not starting from nothing. God has been carrying you all along.',
    verse: { passageId: 'cor2_4_16', reflection: 'Paul admits the outer self wears down, and that’s not failure; it’s being human. But something deeper is being renewed day by day. Your body’s rhythm can remind you that God does His renewing work patiently, from the inside.' },
    practices: [
      { text: 'Pick up one habit at a time', why: 'Restart one thing you let go of during your period, like a walk, devotions or an early night, rather than everything at once.' },
      { text: 'Eat colourful vegetables and fruit', why: 'Fibre keeps digestion regular, which also helps your body clear hormones it has finished using.' },
      { text: 'Restock your period kit', why: 'Having pads, pain relief and a hot water bottle ready takes stress off future you.' },
    ],
  },
  {
    slot: 'M6',
    title: 'When your period lasts longer',
    hormones: { oestrogen: 'rising', progesterone: 'low', note: 'The next cycle carries on while the last of the lining clears.' },
    body: 'Some women bleed for six or seven days, and that can be completely normal. It may simply mean the lining takes a little longer to clear, or flow tapers slowly at the end. Meanwhile your dominant follicle keeps growing and oestrogen keeps rising. Bleeding that regularly lasts more than seven days, or is very heavy, is worth checking with a doctor, because causes like fibroids, polyps, thyroid changes and low iron can be treated.',
    symptoms: [
      { text: 'Light bleeding or brown spotting', why: 'The final tissue and old blood can take a few days to leave.' },
      { text: 'Tiredness that lingers', why: 'More days of bleeding can mean more blood lost overall, and lower iron can leave you tired.' },
      { text: 'Feeling fed up', why: 'Bleeding for a week is tiring in every sense. That frustration is understandable.' },
    ],
    encouragement: 'If your period is going on longer than you’d like, you’re not alone and you’re not forgotten. A woman in Mark’s Gospel bled for twelve years, and Jesus didn’t turn away from her. He stopped, turned and called her “daughter”. He sees you too.',
    verse: { passageId: 'mark_5_25_34', reflection: 'This woman had been made to feel unclean and alone because of her bleeding. Jesus didn’t rebuke her for reaching out; He honoured her faith and restored her dignity in front of everyone. Whatever you carry in your body, you can bring it to Him without shame.' },
    practices: [
      { text: 'Keep logging the days', why: 'If your periods often last longer than seven days, a record in Abide lets you show your doctor the pattern.' },
      { text: 'Keep eating iron-rich foods', why: 'More days of bleeding can mean more iron lost.' },
      { text: 'Tell someone you trust how you feel', why: 'Sharing lightens the load, and they may notice if you seem unusually tired.' },
    ],
    watch: 'See a doctor if your period lasts longer than 7 days, if you soak through protection every hour for several hours, or if you feel faint or breathless.',
  },
];
