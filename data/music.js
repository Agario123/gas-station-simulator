// THE STORE MUSIC. Two made-up easy listening tunes, written as notes so there are no music files to load.
// chords: one per bar. tune: one line per bar, each note is beat:pitch:length (pitch 60 is middle C)
export const parse = text => text.trim().split('\n').map(bar => bar.trim().split(/\s+/).filter(n => n !== '-').map(n => n.split(':').map(Number)));
const A = `
0:69:1.5 1.5:72:.5 2:76:1.5
0:74:.5 .5:72:.5 1:69:2.5
0:70:1.5 1.5:74:.5 2:77:1.5
0:76:.5 .5:74:.5 1:70:1 2.5:67:1
0:67:1.5 1.5:72:.5 2:76:1
0:75:.5 .5:74:.5 1:72:1 2.5:69:1
0:70:1 1:69:.5 1.5:67:1.5 3:62:.5
0:64:1 1.5:67:.5 2:70:1.5`;
const B = `
0:77:2 2:74:1 3:72:.5
0:73:2 2:70:1.5
0:72:1.5 1.5:76:.5 2:79:1.5
0:78:.5 .5:75:.5 1:74:2
0:74:1 1:77:1 2:81:1.5
0:79:1 1:76:.5 1.5:73:1.5
0:72:1 1:69:.5 1.5:65:2
-`;
const C = `
0:78:2.5 3:76:.5
0:74:1 1:73:.5 1.5:71:2
0:71:1 1:74:1 2:79:1.5
0:78:.5 .5:76:.5 1:73:2.5
0:74:2 2:78:1 3:81:.5
0:83:1.5 1.5:81:.5 2:78:1.5
0:79:1 1:78:.5 1.5:76:1 3:74:.5
0:73:1 1:76:1 2:69:1.5`;
const D = `
0:83:2 2:81:1 3:79:.5
0:78:1 1:76:.5 1.5:73:2
0:81:2 2:78:1 3:76:.5
0:74:3
0:79:1.5 1.5:78:.5 2:76:1.5
0:80:1 1:78:.5 1.5:76:2
0:76:1 1:74:1 2:71:1.5
0:73:1.5 2:76:1.5`;
export const music = [
  { name: 'Aisle Five Bossa', bpm: 118, beat: 'bossa', chords: [...'FM7 FM7 Gm7 C7 Am7 D7 Gm7 C7'.split(' '), ...'FM7 FM7 Gm7 C7 Am7 D7 Gm7 C7'.split(' '), ...'A#M7 A#m7 Am7 D7 Gm7 C7 FM7 C7'.split(' '), ...'FM7 FM7 Gm7 C7 Am7 D7 Gm7 C7'.split(' ')],
    tune: [['vibes', A], ['flute', A], ['strings', B], ['flute', A]].flatMap(([voice, t]) => parse(t).map(notes => ({ voice, notes }))) },
  { name: 'Coupon Sunset', bpm: 88, beat: 'soft', chords: [...'DM7 Bm7 Em7 A7 DM7 Bm7 Em7 A7'.split(' '), ...'GM7 F#m7 Bm7 Bm7 Em7 E7 Em7 A7'.split(' '), ...'DM7 Bm7 Em7 A7 DM7 Bm7 Em7 A7'.split(' ')],
    tune: [['flute', C], ['strings', D], ['vibes', C]].flatMap(([voice, t]) => parse(t).map(notes => ({ voice, notes }))) },
];
