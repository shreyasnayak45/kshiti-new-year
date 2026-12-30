/*
 * Everything personal lives in this file.
 *
 *   Photo   replace  public/kshiti.jpg   (keep the same filename)
 *   Music   replace  public/music.m4a    (keep the same filename)
 *
 * In the letter, *asterisks* draw a hand-inked underline beneath the words.
 */
export const content = {
  name: 'Kshiti',
  from: 'Shreyas',

  prelude: 'Touch the rose',
  preludeNote: 'with your sound on',

  greeting: 'A little something for you...',
  openLabel: 'Open Letter',
  postmark: '31 DEC 2026',

  photo: {
    src: '/kshiti.jpg',
    alt: 'Kshiti, eyes lowered and softly smiling, holding a rose',
    // Hand-tints the rose, like an old studio photograph. The position is a
    // percentage of the picture. Set to null when you use a different photo.
    tint: { x: 35, y: 74.6, w: 29, h: 17.5 },
  },

  salutation: 'Dear Kshiti,',
  letter: [
    'Before 2026 comes to an end, I just wanted to take a moment to tell you something.',
    { large: 'Thank you for being a part of my year.' },
    "You probably don't even realise how many times you've made an ordinary day better, how many conversations have made me smile, or how much happiness your presence has brought into my life.",
    "Some people make a year memorable simply by being in it. And you're *one of those people* for me.",
    "I'm genuinely grateful for all the laughter, the random conversations, the little moments, and everything in between.",
    'As we step into 2027, I hope life brings you endless happiness, beautiful opportunities, exciting adventures, good health, and everything your heart wishes for.',
    'Never stop being yourself. Never stop smiling. And never forget how much you are *appreciated.*',
    "Here's to another year of memories, madness, laughter and countless conversations.",
  ],

  wish: 'Happy New Year',
  year: '2027',
  closing: 'With lots of love,',
  again: 'Read it again',
}
