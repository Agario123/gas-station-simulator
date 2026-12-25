// GRANDMA THERESA: she is always at her barn with Artex, and rides him to the store once in a blue moon.
// Here is how often, what she thinks of how you treat Artex, what is in her bag, and her side missions.
// Who she is and what she says at the register is in data/characters.js.
export const theresa = {
  chance: 0.12,          // how likely she is to ride to the store on any day: about once in 8 days
  warns: 0.1,            // how likely she is to come and warn you on the evening before a creature. At the barn she always tells you
  kind: 2,               // this many pretzels since her last visit, and no pushing, earns cookies
  cookies: { name: 'Cookies', heal: 35, words: 'Oatmeal raisin. You feel looked after, and slightly judged.' },
  meet: 'This is Grandma Theresa. She keeps the animals around here, and Artex keeps her. Talk to her.',
  first: "Well, look what wandered in. Don't stand in front of him, honey. That end's the opinionated end.",
  // At the barn. The last ones are true
  chat: ["I poured that concrete in '98. He walked on it wet. That's him, by the door.", "Don't mind the third stall on the left. It minds you.", "Won him in a card game in 1995. I was playing for a lawn mower.", "He doesn't bite. He edits.", "Forty years with animals. People are easier. They only bite when they're hungry.", "You look tired. Not good tired. Haunted tired.",
    "There's a hay bale in the field behind your store that never moves right. I mind my business.", "Used to be a chicken barn. Now and then it forgets, and you hear them.", "Trevor asked if he could pet him in '96. Same haircut. Same car.", "That Rooster's got a good heart. And good hearing, which is worse."],
  lost: ["You haven't seen a small horse, have you? Big attitude?", "He said he was going to the store. I thought he was kidding.", "If he's at your place, don't push. He takes notes."],
  // ---- Side missions. One a day at most: first these three in order, after that whichever she feels like ----
  chores: {
    hat: {
      ask: "Have you seen my sun hat? I've looked everywhere. Artex hasn't seen it either, I asked him.", again: "It's my hat again. I had it a minute ago. No, I haven't asked him. Why?",
      hint: ["Check around the barn. It didn't walk off by itself.", "Gray, wide, a little chewed. Now you're looking at him. Why are you looking at him?"],
      no: ['He does not agree that it is your hat. Maybe he would trade. For a pretzel.', 'Artex would like to see your receipt. Or a pretzel.'], got: 'You have the hat. It is a little chewed. Take it back to Theresa.',
      done: ["There it is! Where was it? ...Artex. We talked about this.", "You're a treasure. He says he was keeping it warm."], pay: 800, note: '$8 from Grandma Theresa. It was in the hat.',
      chip: { look: "Find Grandma Theresa's hat", got: 'Give the hat back to Theresa' },
    },
    hens: {
      ask: "My hens got out. There's three of them. Come up slow, they run, and then they get winded. Like my cousin.", again: "Hens are out again. Same as before. I'd say how many, but you'd only argue.",
      hint: ["They get tired after a little run. That's your moment.", "Don't chase, honey. Be patient and be behind them."],
      one: '{n}. She feels lighter than she looks.', extra: 'That is {n}, all of them. But there is one more over there.', all: '{n} hens. You counted twice. Tell Theresa.',
      done: ["{n}? I own {own}. ...Well. Don't say it in front of them.", "{n}. It was {own} this morning. One of them's new, and she's not telling which."], pay: 1200, note: '$12 from Grandma Theresa. And one egg, which she took back.',
      chip: { catch: 'Hens caught: {n} of {m}', caught: 'Tell Theresa how many there are' },
    },
    bucket: {
      ask: "On your way back, take this bucket to the tree line right behind your store, would you? Set it down, say good evening, and don't wait around for a thank you.", again: "Bucket's ready for the big one. Same place. He liked the turnips.",
      hint: ["Tree line, behind your store, across the back road. You'll feel the spot.", "It's only supper. He's shy about chewing."],
      to: [-24, -32.4], back: [16.4, -11.9], left: 'You leave the bucket. The birds stop. Then they start again, a bit too loud.', found: "Theresa's bucket is here, behind the store. It is empty, and it has been washed.",
      pay: 2000, note: 'There is $20 in the bucket, and a note: THANK YOU. It is written in mud. The handwriting is lovely.',
      chip: { carry: 'Take the bucket to the tree line behind the store', back: 'Look in the bucket behind the store' },
    },
  },
  // On Artex
  riding: {
    hello: ["Don't rush him. I tried once, in 1998.", "Evening, morning, whatever it is. He sets the pace.", "Mind his face, honey.", "We're making good time. For us."],
    chat: ["He's not slow. The rest of you are in a hurry.", "He only carries me. He says the insurance is complicated.", "Thirty years of riding him and he still checks who it is.", "If he bites you, you were standing in his office."],
    bye: ["Home, Artex. Eventually.", "Come on, old man. I'll race you to supper.", "Thank you for shopping with us, he says."],
  },
  // What she says at the register, depending on what she has heard
  heard: {
    pushed: ["You PUSHED him? He told me. Well, he sat on me, but I got the point.", "I hear you've been pushing my horse. Hands where I can see them."],
    good: ["Somebody's been feeding him pretzels. He won't say who, but he hummed your name.", "He bit three people this week and none of them were you. I noticed."],
  },
  gift: {
    cookies: "Here. Cookies. Don't share them with him, he's had plenty.",
    full: "I had cookies for you, but look at those pockets. Next time, honey.",
    item: "And take this from my bag. {item}. Same rules as a raccoon: be loud and don't run.",
  },
};
