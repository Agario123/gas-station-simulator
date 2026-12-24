// ROOSTER. He turns up in the parking lot some days and yells. Everyone in town is used to him.
// The joke, and the secret: a good part of what he yells is true. Nobody listens.
export const rooster = {
  name: 'Rooster',
  about: 'Has always been around. Shows up, yells, goes home happy.',
  look: { skin: '#cf9673', hair: '#a97f62', brow: '#5a4a40', hairStyle: 'buzz', beard: 'scruff', beardColor: '#6f6259', shirt: '#6d6a4c', trim: '#4d4b36', top: 'flannel', sleeves: 'long', loose: 0.02, pants: '#4a4a52', legs: 'cargo', shoes: '#4b3a2c', lids: 0, mouth: 'grin', body: { shoulders: 1, width: 0.9, belly: -0.01 }, shape: { wide: 0.96, tall: 1.06 } },
  chance: 0.5,                  // how likely he is to come on any day
  hours: [8, 26],               // some time between these. 26 is 2 in the morning
  stays: 110,                   // real seconds in the lot
  every: [5, 9],                // real seconds between yells
  // Where he comes from, and where he likes to stand and yell
  way: [[-47.5, -11.5], [-47.5, 3], [-21, 6]],
  spots: [[-16.5, 2.4], [-9.5, 11.4], [2.9, 11.4], [10.8, 2.3], [17.8, 2.4], [21.5, 1.2], [-9.4, 2.3], [16, 11.2]],
  yells: [
    'WHO KEEPS MOVING THE TREES?!', "YOU CAN'T TOW ME! I'M NOT A CAR!", 'THIS TOWN ONLY HAS ONE TUESDAY! THEY KEEP REUSING IT!', "I'VE SEEN THE ICE! IT'S JUST COLD WATER!", 'THE MOON IS THE BACK OF THE SUN!',
    "PUMP SIX KNOWS WHAT IT DID!", 'STOP CLAPPING! NOBODY ASKED FOR CLAPPING!', "THE CRABS STAY! IT'S ON THE SIGN! THEY STAY!", 'I WAS HERE FIRST! ASK THE GRAVEL!', 'WHO IS PAYING FOR ALL THIS SKY?!', "THAT'S NOT MY SHADOW! MINE IS TALLER!", 'EVERYBODY HERE HAS THE SAME DENTIST!',
  ],
  // These are true. You find out later, or you already know
  truths: [
    "THERE'S A GOAT UNDER THE FIELD AND HE'S GOOD AT POOL!", "HAY DOESN'T HAVE A BASEMENT! THAT ONE DOES!", "HE HASN'T AGED A DAY! LOOK AT THE PICTURE!", 'HOW BIG IS THE BACK SEAT OF THAT CAR?! HOW BIG?!', "IT ONLY WALKS WHEN YOU'RE NOT LOOKING!", 'THE CAT PAYS RENT!', 'SALT! IT HATES SALT! TELL THE COOLER!',
  ],
  tonight: { coldone: ["SOMEBODY'S IN THE COOLER TONIGHT! AND HE'S NOT SHOPPING!"], antlered: ["IT'S COMING TONIGHT! IT'S GOT ANTLERS AND NO MANNERS!"] },
  // When you walk up and talk to him
  calm: ['Oh, hi. Was I being loud?', 'Lovely evening. Anyway.', 'You keep a very clean store. Excuse me a moment.', 'Hi there. Almost done. Two or three more.', 'I like your floors. Okay, back to it.'],
  // When you give him the hot dog from your pocket. He tells you how the night will go, and he is always right
  thanks: 'For me? Nobody brings food to the yelling. Thank you.',
  advice: { coldone: 'Between us: stay out of the walk-in tonight. Or bring salt.', antlered: "Between us: stay in the light tonight. And don't look away from it.", none: 'Between us: quiet night tonight. I checked.' },
  bye: ['SAME TIME TOMORROW! OR NOT!', "THAT'S ALL! GOOD NIGHT, GRAVEL!", "I'VE SAID WHAT I CAME TO SAY!"],
  // Customers who are close by
  locals: ["Oh, that's just Rooster.", 'Hey, Rooster!', "He's right about the trees, you know.", 'Good points today.', "He was my kid's math teacher.", 'He has a lovely singing voice.'],
};
