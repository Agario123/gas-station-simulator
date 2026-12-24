// EVERYTHING ABOUT TREVOR: his errands, what is in the back of his car, where he turns up, and the long mystery.
// Places use the same map as layout-roads.js. Money is in cents.

// Where he waits out on the roads. x, z: his car. yaw: where the car points. face: which way he looks (0 is toward the country, PI toward the highway)
const N = 0, S = Math.PI, W = Math.PI / 2, E = -Math.PI / 2;
export const stops = [
  { x: -155.2, z: -66, yaw: N, face: E, say: 'I like this corner. Good shade, later.' },
  { x: 155.2, z: -50, yaw: S, face: W, say: 'You can see the whole road from here. Both of them.' },
  { x: -100, z: -23.2, yaw: E, face: S, say: "Shortcut. Don't tell anybody." },
  { x: 100, z: -23.2, yaw: E, face: S, say: 'Waiting on a guy. He might be late. Might be tomorrow.' },
  { x: 0, z: -122.4, yaw: W, face: S, say: 'Best view of the back of your store in the county.' },
  { x: -72, z: -133.6, yaw: W, face: S, say: 'Just stretching my legs.' },
  { x: 72, z: -135.6, yaw: W, face: S, say: 'I had a feeling you would come this way.' },
  { x: 190, z: 17.4, yaw: E, face: S, say: 'Highway sounds like the ocean if you squint.' },
  { x: -192, z: 17.4, yaw: E, face: S, say: 'Took a wrong turn. Then took it again, on purpose.' },
];
// What he says when you find him. {time} is what the clock says, {name} is you. He never looks at his watch
export const greetings = ["Hey, how's it going?", 'Oh, hey. {time}, by the way.', 'There you are, {name}. Nice bike.', 'Hey. Small world.', "Hey, how's it going? Feels like I just saw you.", "It's {time}. In case you were wondering."];
// Said now and then once you have met him a few times
export const later = ['You looked at that picture yet?', 'I passed you. You waved.', "People always ask how I get around. I just leave earlier.", 'I used to know the guy who moved that bale.'];

// The errands, in order. After the last one they start over. to: where. at: how high the thing is left
export const errands = [
  { key: 'boot', item: 'One left boot', to: [-44, -55.2], place: 'the boot post, hay field', act: 'Hang up the boot', pay: 1500,
    ask: 'Could you drop this off at the boot post? Just the left one. They have enough rights.', done: 'You add it to the others. They are all left boots. There is $15 in one of them, and your name on it.', after: 'They liked the boot. They said so.' },
  { key: 'casserole', item: 'A warm casserole', to: [-143.9, -36], place: 'the mailbox, West Loop Rd', act: 'Mail the casserole', pay: 2000,
    ask: 'This goes in the mailbox on West Loop. Keep it level. It knows.', done: 'It fits perfectly. There is no house here. The little flag goes up by itself, and there is $20 inside.', after: 'She said it needed salt. She always says that.' },
  { key: 'envelope', item: 'An envelope marked DO NOT BEND', to: [-115, 60.4], place: 'under the crab billboard', act: 'Leave the envelope', pay: 2000, clue: 'bill',
    ask: "Under the crab billboard, please. Don't bend it. Well. Don't bend it more.", done: 'There is already an envelope there for you. A crisp $20 bill.', after: 'You bent it a little. That is fine. That was part of it.' },
  { key: 'cake', item: 'A birthday cake', to: [60.6, -76.6], place: 'Kevin, in the plowed field', act: 'Give Kevin his cake', pay: 2500, clue: 'kevin',
    ask: "It's Kevin's birthday. He's out in the plowed field. He won't get up.", done: 'Kevin is a scarecrow. He looks touched. $25 falls out of his sleeve.', after: 'Kevin turned thirty nine again. Good for him.' },
  { key: 'pickles', item: 'A jar of pickles', to: [17, -102.6], place: 'the picnic by the back road', act: 'Leave the pickles', pay: 2000,
    ask: 'There is a picnic by the back road. They forgot the pickles.', done: 'A picnic for four. The tea is still hot. Nobody is here. Somebody left you $20 and a sandwich.', after: "I hear you met them. Oh, you didn't see them? Huh." },
  { key: 'lamp', item: 'A lamp that is on', to: [143.4, -26], place: 'the East Loop Rd sign', act: 'Set down the lamp', pay: 2500,
    ask: 'Take this lamp to the East Loop sign. It gets nervous in the dark. The sign, not the lamp.', done: 'It is not plugged in to anything. The sign does look calmer. $25 is taped to the back.', after: 'Slept like a baby, that sign.' },
  { key: 'gnome', item: 'A very serious gnome', to: [-176, -88], place: 'the gnome meeting, far west', act: 'Seat the gnome', pay: 3000,
    ask: 'He is late for a meeting. West side, past the road. He does not like bumps.', done: 'The others make room. You are fairly sure they did. $30 is on the little table.', after: 'The meeting ran long. They voted. You did fine.' },
  { key: 'box', item: 'A humming box', to: [226.5, 15.6], place: 'the door, far east on the highway', act: 'Knock on the door', pay: 4000, clue: 'box',
    ask: 'Last one on the list. There is a door out east, just past where people stop. Knock, leave it, do not wait.', done: 'You knock. Something knocks back, politely. $40 slides out from under the door.', after: 'So that is done, then. Thank you. Really.' },
];

// What is in the back seat. One new thing each time you see him. The shapes are in js/props-trevor.js
export const backseat = [
  { key: 'gnomes', name: 'Garden gnomes', note: 'Seven garden gnomes, all wearing seat belts.' },
  { key: 'paddle', name: 'A canoe paddle', note: 'A canoe paddle. The nearest lake is two hours away. The paddle is wet.' },
  { key: 'goat', name: 'A goat', note: 'A goat. It looks very familiar. It nods.' },
  { key: 'snowman', name: 'A snowman', note: 'A snowman. It is not melting, and it seems smug about that.' },
  { key: 'disco', name: 'A disco ball', note: 'A disco ball, slowly turning. The car is parked.' },
  { key: 'tuba', name: 'A tuba', note: 'A tuba. A tiny snore comes out of it.' },
  { key: 'cactus', name: 'A cactus', note: 'A cactus in the good seat. It has a pillow.' },
  { key: 'clock', name: 'A clock', note: 'An old clock. It is running backwards, and it is right anyway.' },
  { key: 'duck', name: 'A big rubber duck', note: 'A rubber duck the size of a dog. Danny would like a word.' },
  { key: 'boots', name: 'Right boots', note: 'Boots. All right ones. So that is where they went.' },
  { key: 'sign', name: 'An old sign', note: 'The RACEAWAY grand opening sign. The paint is still wet.' },
  { key: 'pumpkin', name: 'A pumpkin', note: 'A pumpkin carved to look like you. It is a good likeness.' },
];

// The mystery: who is Trevor? hint is shown in the notebook until you find it. Order does not matter, except the last one
export const clues = [
  { key: 'photo', title: 'The picture from 1974', text: 'Opening day at the station, 1974. The man by the pumps is Trevor. Same shirt. Same age.', hint: 'An old picture hangs in a room that is not supposed to be there.' },
  { key: 'watch', title: 'His watch', text: 'Trevor always knows what time it is. His watch has no hands.', hint: 'Keep running into him out on the roads.' },
  { key: 'bill', title: 'The new old money', text: 'The $20 he paid you with looks brand new. It was printed in 1974.', hint: 'Do not bend it.' },
  { key: 'miles', title: 'The odometer', text: 'You looked at the dashboard. This car has gone 4 miles. Ever.', hint: 'Keep looking in the back of his car. Then look in the front.' },
  { key: 'kevin', title: "Kevin's sleeve", text: 'Kevin the scarecrow is wearing an old work shirt from your station. The name tag says TREVOR.', hint: 'Somebody has a birthday.' },
  { key: 'box', title: 'The label', text: 'The label on the humming box said: To Trevor. From Trevor. Deliver by 1974.', hint: 'Do the whole list. All of it.' },
  { key: 'two', title: 'The picture changed', text: 'There are two people in the picture now. The new one is you. On the back it says: Good first day, {name}.', hint: 'When you know everything else, look at the first thing again.', last: true },
];
export const MEETINGS = 3, LOOKS = 4;   // how many times you meet him on the road, or look in the back, before he slips up
