// Records for the gramophone in the bunker. Written like the store music in music.js
import { parse } from './music.js';
const A = `
0:65:1.5 1.5:69:.5 2:72:1.5
0:71:1 1:74:1 2:77:1.5
0:76:2.5 3:74:.5
0:72:1 1:69:.5 1.5:65:2
0:74:1.5 1.5:71:.5 2:66:1.5
0:68:1 1:71:1 2:74:1.5
0:72:2 2:69:1 3:67:.5
0:73:1 1:76:1 2:69:1.5`;
const B = `
0:81:2 2:79:1 3:77:.5
0:76:1 1:74:.5 1.5:71:2
0:72:1.5 1.5:76:.5 2:79:1.5
0:78:1 1:74:1 2:69:1.5
0:70:1.5 1.5:74:.5 2:77:1.5
0:76:1 1:74:.5 1.5:70:2
0:69:3
0:73:1 1:69:1 2:67:1.5`;
const C = `
0:76:.5 .5:79:.5 1:84:1.5 3:83:.5
0:81:1 1:78:1 2:74:1.5
0:83:2 2:81:1 3:79:.5
0:76:1 1:79:.5 1.5:83:2
0:81:1 1:76:1 2:73:1.5
0:75:1 1:78:.5 1.5:81:2
0:79:1.5 1.5:76:.5 2:71:1.5
0:74:1 1:71:1 2:68:1.5`;
const first = 'Dm7 G7 CM7 FM7 Bm7 E7 Am7 A7'.split(' '), second = 'FM7 E7 Am7 D7 Gm7 C7 FM7 A7'.split(' '), third = 'Am7 D7 GM7 CM7 F#m7 B7 Em7 E7'.split(' ');
const tune = parts => parts.flatMap(([voice, t]) => parse(t).map(notes => ({ voice, notes })));
export const records = [
  { name: 'Smoke and Hay', bpm: 70, beat: 'soft', chords: [...first, ...second, ...first], tune: tune([['vibes', A], ['strings', B], ['flute', A]]) },
  { name: 'Midnight Billiards', bpm: 98, beat: 'bossa', chords: [...third, ...third, ...third], tune: tune([['vibes', C], ['flute', C], ['vibes', C]]) },
];
