// WHAT YOU CAN LOOK LIKE. Everything here shows up on the character screen, in this order.
// Each choice is [what is saved, what the button says]. Colors have a name for people who can't see them.
export const usual = {   // Slade, the way you find him
  name: 'Slade', skin: '#d09a74', head: 'normal', lids: 'tired', mouth: 'flat', nose: 'normal', details: [],
  hairStyle: 'short', hair: '#3a2a22', beard: 'stubble', build: 'normal', belly: 'none', height: 'normal',
  top: 'polo', shirt: '#c4252b', sleeves: 'short', print: 'none', legs: 'jeans', pants: '#2f3947', shoes: '#1d1d20', hat: 'cap', cap: '#1d1e22', glasses: 'none',
};
const skins = [['#f6dcc8', 'Porcelain'], ['#efc6a6', 'Fair'], ['#e6b48e', 'Peach'], ['#d09a74', 'Tan'], ['#bb8259', 'Honey'], ['#9c6844', 'Bronze'], ['#7f5136', 'Brown'], ['#633d29', 'Deep brown'], ['#482c20', 'Espresso'], ['#8fae7f', 'Swamp green']];
const hairs = [['#17120f', 'Black'], ['#3a2a22', 'Dark brown'], ['#6a4528', 'Brown'], ['#a87440', 'Light brown'], ['#d8b060', 'Blond'], ['#efe0b0', 'Platinum'], ['#b5502a', 'Red'], ['#8d8f92', 'Gray'], ['#eceae4', 'White'], ['#d9468c', 'Pink'], ['#3a6fc4', 'Blue'], ['#4d9a55', 'Green'], ['#7a4ab0', 'Purple']];
const cloth = [['#c4252b', 'Red'], ['#e0702a', 'Orange'], ['#e6b52e', 'Yellow'], ['#4a8a4e', 'Green'], ['#2f6b6b', 'Teal'], ['#3f78c0', 'Blue'], ['#2f3947', 'Navy'], ['#7a4aa0', 'Purple'], ['#d9709c', 'Pink'], ['#8a5a34', 'Brown'], ['#c9b48a', 'Tan'], ['#8f959b', 'Gray'], ['#f1f0ea', 'White'], ['#1d1e22', 'Black']];
// kind: color for swatches, many when more than one can be on. when: only shown if this is true
export const tabs = [
  { key: 'face', name: 'Face', near: true, groups: [
    { key: 'skin', name: 'Skin', kind: 'color', list: skins },
    { key: 'head', name: 'Head', list: [['slim', 'Slim'], ['normal', 'Normal'], ['round', 'Round'], ['square', 'Square']] },
    { key: 'lids', name: 'Eyes', list: [['wide', 'Wide awake'], ['normal', 'Normal'], ['tired', 'Tired'], ['done', 'Double shift']] },
    { key: 'mouth', name: 'Mouth', list: [['flat', 'Flat'], ['smile', 'Smile'], ['smirk', 'Smirk'], ['grin', 'Grin'], ['frown', 'Frown']] },
    { key: 'nose', name: 'Nose', list: [['small', 'Small'], ['normal', 'Normal'], ['big', 'Big']] },
    { key: 'details', name: 'Details', kind: 'many', list: [['freckles', 'Freckles'], ['blush', 'Rosy cheeks'], ['lashes', 'Lashes'], ['wrinkles', 'Wrinkles']] },
  ] },
  { key: 'hair', name: 'Hair', near: true, groups: [
    { key: 'hairStyle', name: 'Hairstyle', list: [['short', 'Short'], ['buzz', 'Buzz cut'], ['swept', 'Swept back'], ['curly', 'Curly'], ['bob', 'Bob'], ['long', 'Long'], ['bun', 'Bun'], ['bald', 'Bald']] },
    { key: 'hair', name: 'Hair color', kind: 'color', list: hairs },
    { key: 'beard', name: 'Beard', list: [['none', 'None'], ['stubble', 'Stubble'], ['scruff', 'Scruff'], ['short', 'Short'], ['full', 'Full'], ['goatee', 'Goatee'], ['mustache', 'Mustache']] },
  ] },
  { key: 'body', name: 'Body', groups: [
    { key: 'build', name: 'Build', list: [['slim', 'Slim'], ['normal', 'Normal'], ['curvy', 'Curvy'], ['strong', 'Strong'], ['big', 'Big']] },
    { key: 'belly', name: 'Belly', list: [['none', 'Flat'], ['some', 'Some'], ['lots', 'Proud']] },
    { key: 'height', name: 'Height', list: [['short', 'Short'], ['normal', 'Normal'], ['tall', 'Tall']] },
  ] },
  { key: 'clothes', name: 'Clothes', groups: [
    { key: 'top', name: 'Top', list: [['polo', 'Work polo'], ['tee', 'T-shirt'], ['work', 'Name tag shirt'], ['button', 'Button-up'], ['flannel', 'Flannel'], ['hoodie', 'Hoodie'], ['vest', 'Safety vest'], ['tank', 'Tank top'], ['blouse', 'Blouse'], ['scrubs', 'Scrubs']] },
    { key: 'shirt', name: 'Top color', kind: 'color', list: cloth },
    { key: 'sleeves', name: 'Sleeves', when: c => c.top !== 'tank', list: [['short', 'Short'], ['long', 'Long']] },
    { key: 'print', name: 'Print', when: c => ['tee', 'hoodie', 'tank'].includes(c.top), list: [['none', 'None'], ['bolt', 'Lightning'], ['number', 'Lucky 7'], ['skyline', 'Skyline']] },
    { key: 'legs', name: 'Bottoms', list: [['jeans', 'Jeans'], ['cargo', 'Cargos'], ['sweats', 'Sweats'], ['skirt', 'Skirt']] },
    { key: 'pants', name: 'Bottoms color', kind: 'color', list: cloth },
    { key: 'shoes', name: 'Shoes', kind: 'color', list: [...cloth.slice(0, 6), ...cloth.slice(9)] },
  ] },
  { key: 'extras', name: 'Extras', near: true, groups: [
    { key: 'hat', name: 'Hat', list: [['none', 'None'], ['cap', 'Cap'], ['beanie', 'Beanie'], ['cowboy', 'Cowboy hat']] },
    { key: 'cap', name: 'Hat color', kind: 'color', when: c => c.hat !== 'none', list: cloth },
    { key: 'glasses', name: 'Glasses', list: [['none', 'None'], ['thin', 'Thin'], ['thick', 'Thick'], ['shades', 'Shades']] },
  ] },
];
// What the words above mean for the 3D person
export const meaning = {
  head: { slim: { wide: 0.94, jaw: 0.92, tall: 1.04 }, normal: {}, round: { wide: 1.1, jaw: 1.2, tall: 0.97 }, square: { wide: 1.07, jaw: 1.36 } },
  lids: { wide: 0, normal: 0.24, tired: 0.38, done: 0.56 }, nose: { small: 0.82, normal: 1, big: 1.28 },
  build: { slim: { shoulders: 0.9, width: 0.88, hips: 0.92 }, normal: {}, curvy: { shoulders: 0.88, width: 0.92, hips: 1.1, bust: 0.03 }, strong: { shoulders: 1.2, width: 1.1 }, big: { shoulders: 1.2, width: 1.5, hips: 1.32 } },
  belly: { none: 0, some: 0.055, lots: 0.11 }, height: { short: 0.92, normal: 1, tall: 1.07 }, arms: { slim: 0.92, strong: 1.28, big: 1.24 }, neck: { strong: 1.2, big: 1.25, slim: 0.94 },
};
export const surprises = ['Sam', 'Alex', 'Riley', 'Moe', 'Frankie', 'Jo', 'Max', 'Casey', 'Lou', 'Robin', 'Gus', 'Dee'];
