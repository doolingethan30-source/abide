/**
 * Helpful nudges: notifications that open one of Abide's features. They take
 * turns with the daily messages on a gentle weekly rhythm (see
 * nudgeKindOn in src/domain/notifications.ts). Every one is safe on a lock
 * screen: nothing here mentions her cycle or body.
 */
export type NudgeKind = 'checkin' | 'word' | 'move' | 'eat' | 'prayer' | 'worship' | 'quiz' | 'recap';

export interface Nudge {
  title: string;
  body: string;
}

export const NUDGES: Record<NudgeKind, Nudge[]> = {
  checkin: [
    { title: 'Morning, {name}', body: 'How did you sleep? Tap to log it in ten seconds.' },
    { title: 'Quick check-in', body: 'How are you feeling today? Ten seconds is all it takes.' },
    { title: 'How’s your heart today?', body: 'Mood, energy, sleep: tap to note how today is going.' },
    { title: 'Checking in', body: 'Logging a little most days helps Abide learn what’s normal for you.' },
  ],
  word: [
    { title: 'A few minutes in the Word', body: 'Open your Bible for five minutes today. Even one verse is a good start.' },
    { title: 'Your Bible is waiting', body: 'Read a Psalm today. Psalm 23 is a lovely place to begin.' },
    { title: 'A lamp for your feet', body: 'Your word is a lamp to my feet and a light to my path. Psalm 119:105. Read a little today.' },
    { title: 'Start with one verse', body: 'Read one verse slowly, twice. Then ask: what is God saying to me in this?' },
    { title: 'Time with God', body: 'Make a cup of tea, find a quiet corner and open the Word. He is looking forward to it.' },
    { title: 'Read, then rest', body: 'Read a chapter today and let one line stay with you all day.' },
    { title: 'Feed your soul', body: 'Man shall not live on bread alone. Matthew 4:4. Give your soul something good today.' },
    { title: 'Before the scrolling', body: 'Put your phone down and open your Bible for a few minutes. Your soul will thank you.' },
  ],
  move: [
    { title: 'Today’s 20-minute workout', body: 'Five moves picked for this week. No gym, no pressure.' },
    { title: 'Up for some movement?', body: 'Today’s workout is ready, with an easier and a harder option for every move.' },
  ],
  eat: [
    { title: 'Feeling snacky tonight?', body: 'Here’s what might actually help. Yes, dark chocolate is on the list.' },
    { title: 'What’s for dinner?', body: 'A few easy, healthy ideas for this week are waiting in Abide.' },
    { title: 'Low on energy?', body: 'Some foods help more than others. See what might help today.' },
  ],
  prayer: [
    { title: 'Pray about it', body: 'Don’t be anxious about anything, but pray about everything. Philippians 4:6' },
    { title: 'Talk to Him', body: 'You don’t need fancy words. Tell God about your day, just as it is.' },
    { title: 'Pray for someone', body: 'Think of one person who needs prayer today and pray for them by name.' },
    { title: 'Say thank You', body: 'Name three things you’re thankful for and tell God. Gratitude changes a day.' },
    { title: 'Be still', body: 'Be still, and know that I am God. Psalm 46:10. Sit quietly with Him for two minutes.' },
    { title: 'Two quiet minutes?', body: 'Today’s verse and a short prayer are ready when you are.' },
    { title: 'A moment with God', body: 'Pause, breathe and bring Him your day. Your prayer list is waiting.' },
    { title: 'Anything answered?', body: 'Look back at your prayers. Some may already have been answered.' },
  ],
  worship: [
    { title: 'Put on some worship', body: 'Play a worship song you love and sing along, even if the house is listening.' },
    { title: 'Sing to Him', body: 'Sing to the Lord a new song. Psalm 96:1. Turn the worship up today.' },
    { title: 'Worship while you work', body: 'Chores go faster with worship music on. Try it today.' },
    { title: 'A song for your heart', body: 'Open Abide for songs picked for how you’re feeling today.' },
    { title: 'Dance in the kitchen', body: 'Worship doesn’t have to be quiet. Put a song on and move a little.' },
    { title: 'Build a worship playlist', body: 'Save three songs that lift your heart so they’re ready on harder days.' },
    { title: 'Worship first', body: 'Worship first, worries second. Play one song all the way through.' },
    { title: 'Praise on the road', body: 'Going somewhere today? Make the trip a worship service.' },
  ],
  quiz: [
    { title: 'Quick one: myth or fact?', body: 'Test what you know about your body in one minute.' },
    { title: 'Fancy a quiz?', body: 'Three quick questions about your body. See how many you get right.' },
  ],
  recap: [
    { title: 'Your week, wrapped', body: 'See what your patterns are telling you this week.' },
    { title: 'How was your week?', body: 'Your patterns are ready. Take a moment to look back.' },
  ],
};

/** On slower days (her period and the days just before it) the workout nudge is gentler. */
export const GENTLE_MOVE: Nudge[] = [
  { title: 'Five gentle moves', body: 'Today’s movement is soft and slow: stretches and a short walk. Ten minutes is plenty.' },
  { title: 'Feel like a stretch?', body: 'A few gentle stretches can help on a heavy, tired day. Today’s set is ready.' },
];
