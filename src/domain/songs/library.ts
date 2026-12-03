/**
 * Curated worship-song library (title + credited artist + mood tags only).
 *
 * Every entry is a real, released recording. Only add a song after checking
 * the title and artist credit against the artist's official catalogue (their
 * site, Apple Music or Spotify artist page) — never add a title from memory
 * alone. See docs/SONG_LIBRARY.md for the checklist.
 *
 * This file is the seed for the `song_library` table (supabase/seed.sql is
 * generated from it by `npm run songs:seed`). The app reads songs from the
 * database so new ones can be added without shipping an app update; this
 * bundled copy is the offline fallback.
 *
 * No lyrics, no artwork, no streaming links — by design.
 */
import type { SongMood } from './moods';

export interface Song {
  id: string;
  title: string;
  artist: string;
  moods: SongMood[];
}

function slug(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

function s(title: string, artist: string, moods: SongMood[]): Song {
  return { id: slug(`${title}--${artist}`), title, artist, moods };
}

export const SONG_LIBRARY: Song[] = [
  // Bethel Music
  s('Goodness of God', 'Bethel Music, Jenn Johnson', ['grateful', 'heavy', 'weary']),
  s('Raise a Hallelujah', 'Bethel Music, Jonathan David Helser, Melissa Helser', ['spiritual_attack', 'energetic']),
  s('No Longer Slaves', 'Bethel Music, Jonathan David Helser, Melissa Helser', ['anxious', 'spiritual_attack', 'self_critical']),
  s('It Is Well', 'Bethel Music, Kristene DiMarco', ['anxious', 'heavy']),
  s('You Make Me Brave', 'Bethel Music, Amanda Cook', ['anxious', 'self_critical']),
  s('Ever Be', 'Bethel Music, Kalley Heiligenthal', ['grateful', 'weary']),
  s('King of My Heart', 'Bethel Music, Steffany Gretzinger', ['grateful', 'heavy']),
  s('Champion', 'Bethel Music, Dante Bowe', ['energetic', 'spiritual_attack']),
  s('Peace', 'Bethel Music, We The Kingdom', ['anxious', 'weary']),
  s('We Will Not Be Shaken', 'Bethel Music, Brian Johnson', ['spiritual_attack', 'anxious']),
  s('Reckless Love', 'Cory Asbury', ['self_critical', 'grateful']),

  // Hillsong Worship
  s('What a Beautiful Name', 'Hillsong Worship', ['grateful', 'energetic']),
  s('King of Kings', 'Hillsong Worship', ['grateful', 'energetic']),
  s('Who You Say I Am', 'Hillsong Worship', ['self_critical', 'spiritual_attack']),
  s('Cornerstone', 'Hillsong Worship', ['anxious', 'spiritual_attack']),
  s('Mighty to Save', 'Hillsong Worship', ['energetic', 'spiritual_attack']),
  s('Seasons', 'Hillsong Worship', ['weary', 'heavy']),
  s('Christ Is Enough', 'Hillsong Worship', ['heavy', 'self_critical']),
  s('Still', 'Hillsong Worship', ['anxious', 'weary']),
  s('This I Believe (The Creed)', 'Hillsong Worship', ['spiritual_attack', 'grateful']),

  // Hillsong UNITED
  s('Oceans (Where Feet May Fail)', 'Hillsong UNITED', ['anxious', 'weary']),
  s('So Will I (100 Billion X)', 'Hillsong UNITED', ['grateful', 'energetic']),
  s('Another in the Fire', 'Hillsong UNITED', ['spiritual_attack', 'anxious', 'heavy']),
  s('Even When It Hurts (Praise Song)', 'Hillsong UNITED', ['heavy', 'weary']),
  s('Touch the Sky', 'Hillsong UNITED', ['grateful', 'heavy']),
  s('Good Grace', 'Hillsong UNITED', ['anxious', 'weary']),
  s('Whole Heart (Hold Me Now)', 'Hillsong UNITED', ['self_critical', 'heavy']),
  s('Highlands (Song of Ascent)', 'Hillsong UNITED', ['grateful', 'weary']),

  // Jesus Culture
  s('Your Love Never Fails', 'Jesus Culture', ['heavy', 'grateful']),
  s('Holy Spirit', 'Jesus Culture, Kim Walker-Smith', ['weary', 'heavy']),
  s('Fierce', 'Jesus Culture', ['self_critical', 'energetic']),
  s('Set a Fire', 'Will Reagan, United Pursuit', ['weary', 'energetic']),
  s('Rooftops', 'Jesus Culture', ['grateful', 'energetic']),
  s('Break Every Chain', 'Jesus Culture, Kim Walker-Smith', ['spiritual_attack']),
  s('How He Loves', 'Jesus Culture, Kim Walker-Smith', ['self_critical', 'heavy']),
  s('One Thing Remains', 'Jesus Culture', ['self_critical', 'energetic']),

  // Elevation Worship
  s('Graves Into Gardens', 'Elevation Worship, Brandon Lake', ['energetic', 'heavy']),
  s('Do It Again', 'Elevation Worship', ['weary', 'heavy', 'anxious']),
  s('O Come to the Altar', 'Elevation Worship', ['self_critical', 'heavy']),
  s('The Blessing', 'Kari Jobe, Cody Carnes, Elevation Worship', ['anxious', 'grateful']),
  s('Here Again', 'Elevation Worship', ['weary', 'heavy']),
  s('See a Victory', 'Elevation Worship', ['spiritual_attack', 'energetic']),
  s('Same God', 'Elevation Worship', ['anxious', 'heavy']),
  s('Praise', 'Elevation Worship', ['energetic', 'grateful']),
  s('Jireh', 'Elevation Worship, Maverick City Music', ['self_critical', 'anxious']),
  s('Talking to Jesus', 'Elevation Worship, Maverick City Music', ['heavy', 'weary']),
  s('Trust in God', 'Elevation Worship', ['anxious', 'grateful']),
  s('Rattle!', 'Elevation Worship', ['energetic', 'spiritual_attack']),
  s('Resurrecting', 'Elevation Worship', ['grateful', 'energetic']),
  s('Won’t Stop Now', 'Elevation Worship', ['energetic']),
  s('Lion', 'Elevation Worship', ['energetic', 'spiritual_attack']),
  s('More Than Able', 'Elevation Worship', ['anxious', 'weary']),
  s('Never Lost', 'Elevation Worship', ['spiritual_attack', 'heavy']),

  // Maverick City Music
  s('Promises', 'Maverick City Music', ['anxious', 'heavy']),
  s('Wait on You', 'Maverick City Music, Elevation Worship', ['weary', 'anxious']),
  s('Refiner', 'Maverick City Music', ['self_critical', 'weary']),
  s('Man of Your Word', 'Maverick City Music', ['anxious', 'grateful']),
  s('Most Beautiful / So in Love', 'Maverick City Music', ['grateful', 'self_critical']),
  s('I Thank God', 'Maverick City Music, UPPERROOM', ['grateful', 'energetic']),

  // UPPERROOM
  s('Surrounded (Fight My Battles)', 'UPPERROOM', ['spiritual_attack', 'anxious']),
  s('Rest on Us', 'Maverick City Music, UPPERROOM', ['weary', 'heavy']),

  // The Belonging Co
  s('Peace Be Still', 'The Belonging Co, Lauren Daigle', ['anxious', 'weary']),
  s('Isn’t He (This Jesus)', 'The Belonging Co, Natalie Grant', ['grateful', 'energetic']),
  s('Every Victory', 'The Belonging Co, Danny Gokey', ['spiritual_attack', 'energetic']),
  s('Mighty Name of Jesus', 'The Belonging Co, Hope Darst', ['spiritual_attack', 'energetic']),
  s('The Dove', 'The Belonging Co, Kari Jobe', ['weary', 'heavy']),
  s('Turn Your Eyes', 'The Belonging Co, Natalie Grant', ['anxious', 'heavy']),
  s('Firm Foundation (He Won’t)', 'Cody Carnes', ['anxious', 'spiritual_attack']),

  // Phil Wickham
  s('Living Hope', 'Phil Wickham', ['grateful', 'heavy']),
  s('This Is Amazing Grace', 'Phil Wickham', ['grateful', 'energetic']),
  s('Battle Belongs', 'Phil Wickham', ['spiritual_attack', 'anxious']),
  s('House of the Lord', 'Phil Wickham', ['energetic', 'grateful']),
  s('Hymn of Heaven', 'Phil Wickham', ['grateful', 'weary']),
  s('Great Things', 'Phil Wickham', ['energetic', 'grateful']),

  // Leeland
  s('Way Maker', 'Leeland', ['anxious', 'heavy', 'energetic']),
  s('Lion and the Lamb', 'Leeland', ['energetic', 'spiritual_attack']),
  s('Tears of the Saints', 'Leeland', ['heavy']),

  // Mosaic MSC
  s('Tremble', 'Mosaic MSC', ['anxious', 'spiritual_attack']),
  s('Glory & Wonder', 'Mosaic MSC', ['grateful']),
  s('This Is How I Thank the Lord', 'Mosaic MSC', ['grateful', 'energetic']),

  // Other well-known worship recordings
  s('Christ Be Magnified', 'Cody Carnes', ['energetic', 'grateful']),
  s('Gratitude', 'Brandon Lake', ['grateful', 'weary']),
  s('I Am Not Alone', 'Kari Jobe', ['anxious', 'spiritual_attack', 'heavy']),
  s('You Say', 'Lauren Daigle', ['self_critical']),
  s('Rescue', 'Lauren Daigle', ['heavy', 'self_critical']),
  s('Trust in You', 'Lauren Daigle', ['anxious', 'weary']),
  s('Lord, I Need You', 'Matt Maher', ['weary', 'heavy', 'self_critical']),
  s('Hills and Valleys', 'Tauren Wells', ['heavy', 'weary']),
  s('Known', 'Tauren Wells', ['self_critical']),
  s('Good Good Father', 'Chris Tomlin', ['self_critical', 'grateful']),
  s('Psalm 46 (Lord of Hosts)', 'Shane & Shane', ['spiritual_attack', 'anxious']),
  s('Build My Life', 'Housefires', ['energetic', 'grateful']),
  s('Alive', 'Hillsong Young & Free', ['energetic']),
  s('Broken Vessels (Amazing Grace)', 'Hillsong Worship', ['self_critical', 'grateful']),
  s('Scandal of Grace', 'Hillsong UNITED', ['self_critical', 'grateful']),
  s('You Know Me', 'Bethel Music, Steffany Gretzinger', ['self_critical', 'anxious']),
  s('Fear Is a Liar', 'Zach Williams', ['anxious', 'self_critical', 'spiritual_attack']),
  s('Clean', 'Natalie Grant', ['self_critical', 'heavy']),
  s('Even If', 'MercyMe', ['heavy', 'weary']),
  s('Gracefully Broken', 'Tasha Cobbs Leonard', ['self_critical', 'heavy']),
  s('Beautiful Things', 'Gungor', ['self_critical', 'heavy']),
  s('Thank You Jesus for the Blood', 'Charity Gayle', ['grateful', 'self_critical']),
];
