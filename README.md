# A letter for Kshiti

    npm install
    npm run dev

| To change      | Edit                                               |
| -------------- | -------------------------------------------------- |
| Her photograph | replace `public/kshiti.jpg` (keep the filename)    |
| The music      | replace `public/music.m4a` (keep the filename)     |
| Any words      | `src/content.js`                                   |

With a different photograph, set `photo.tint` to `null` in `src/content.js`.
It is positioned to colour the rose in the current picture.

The music is a piano arrangement of "Auld Lang Syne" (traditional, public
domain), made for this letter.

## Putting it online

Run `npx vercel` in this folder and accept the defaults. The site asks search
engines not to list it, but anyone who has the link can open it.
