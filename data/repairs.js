// WHAT BREAKS AT THERESA'S BARN, and how it is fixed. Grandma Theresa asks for one of these as a side mission. Money is in cents.
// spot: where you stand [x, z]. eye and look: where the camera goes while you work. The barn itself is in layout-barn.js.
export const repairs = {
  roof: {
    game: 'nail', title: 'Loose roof panel', label: 'Climb up and fix the panel', at: [-145.75, 2.98, -243], ladder: [-143.45, 0, -243], spot: [-143.2, -243], eye: [-141.6, 4.7, -240.4], look: [-146, 3, -243.4],
    start: 'The nails are gone. The holes are very clean.',
    ask: "Got a roof panel flapping, on the right side of the barn. Sounds like applause all night. Take the ladder up and nail it down?", chip: 'Nail down the loose roof panel, right side of the barn', hint: "Right side of the barn, from the front. The ladder's up already. Don't ask who put it there.",
    fixed: 'The panel is down. Something under it sighs.', done: ["That's the eleventh time that one's been nailed down. Something in there likes the stars.", "Quiet as a church. I'll miss the applause."], pay: 2000, note: '$20 from Grandma Theresa, and a pat on the back that hurt a little.',
  },
  door: {
    game: 'lift', title: 'Stall door off its track', label: 'Lift the stall door', at: [-151.815, 0, -258.05], spot: [-150.6, -258.05], eye: [-149.2, 1.65, -256.6], look: [-152.2, 1.1, -258.2],
    start: 'It came off from the inside.',
    ask: "Pearl's door jumped its track, last stall on the left. It weighs what I weigh, and I'm not telling you what that is. Heave it back up?", chip: 'Lift the last stall door on the left back on its track', hint: "Last stall on the left, going back from the front. Lift, then hold it steady.",
    fixed: 'It drops onto the track. From the empty stall comes a polite little knock.', done: ["Good. Pearl's been gone since 2009, but she likes it shut.", "Strong back. You ever think about hay?"], pay: 2000, note: '$20 from Grandma Theresa. She counted it twice, out loud.',
  },
  fence: {
    game: 'nail', title: 'Broken fence rail', label: 'Fix the fence rail', at: [-132, 0, -288.5], spot: [-133, -288.5], eye: [-135.6, 1.35, -286.9], look: [-132, 0.4, -288.7],
    start: 'Snapped right in the middle. There is a small horse shaped dent.',
    ask: "Somebody sat on my pasture fence. I'm not naming names, but he's black, he's short, and he's standing right there. Nail up a new rail?", chip: 'Fix the broken rail in the pasture, behind the barn', hint: "Out back, right hand side of the pasture. Follow the smug look on his face.",
    fixed: 'Good as new. Artex is already looking at the next one.', done: ["He says it was like that when he got there.", "Thank you, honey. He'll have it down by Sunday."], pay: 1500, note: '$15 from Grandma Theresa. Artex was asked to chip in. He did not.',
  },
  lantern: {
    game: 'twist', title: 'Dead lantern', label: 'Change the bulb', at: [-150, 2.79, -255], number: 1, spot: [-150, -255], eye: [-148.9, 2.1, -253.9], look: [-150, 2.85, -255],
    start: 'The old bulb is still warm. It has been out for a week.',
    ask: "One of my lanterns quit, the third one in. I'd do it, but it goes out when I look at it. Screw a new bulb in for me? Gently.", chip: 'Change the bulb in the third lantern in the barn', hint: "Third lantern from the front. Turn it snug, not tight. It's a bulb, not a grudge.",
    fixed: 'Light. Down the aisle, somebody who is not there says "ooh".', done: ["There we go. Now they can see me coming.", "Bright! I could've sworn we had fewer stalls."], pay: 1500, note: '$15 from Grandma Theresa, in very old quarters. All from the same year.',
  },
};

// ---- The three games. Numbers go from 0 to 1 along the bar ----
export const games = {
  nail: { kind: 'nail', times: 4, button: 'Hit', count: 'Nail {n} of {m}', hint: 'Hit when the mark is in the green. Way off is your thumb.', width: 0.24, narrow: 0.025, speed: 0.75, faster: 0.12,
    words: { good: ['Straight in.', 'Good one.', 'That one is staying.'], miss: ['Bent it. Another one.', 'You hit the wood. The wood remembers.'], thumb: ['That was your thumb.', 'Thumb. Artex heard that word.'] } },
  lift: { kind: 'lift', times: 1, button: 'Heave!', count: 'On the track: {n}%', hint: 'Tap to lift. Keep it in the green until it hooks on.', zone: [0.6, 0.86], heave: 0.1, heavy: 0.31, hold: 2.6,
    words: { good: 'Hold it there...', high: 'Too high. It is a door, not a kite.', low: 'It is slipping. Lift!' } },
  twist: { kind: 'twist', times: 3, button: 'Hold to turn', count: 'Turn {n} of {m}', hint: 'Hold to turn, let go in the green. Past it, and the bulb pops.', width: 0.24, narrow: 0.045, high: 0.94, speed: 0.6, faster: 0.12,
    words: { good: ['Snug.', 'It hums a little.', 'Nice and easy.'], miss: ['Not far enough. It wiggles back.', 'Still loose.'], pop: ['Pop. There is a whole box of them. Now you know why.', 'Pop. Somebody in the dark says "aww".'] } },
};
