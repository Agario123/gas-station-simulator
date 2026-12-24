// What is stacked in the walk-in cooler. Easy to change: each stack is a list of [beer, how many layers], bottom first.
// Beers are made up. Their colors and logos are in js/props-walkin.js
const z = { zone: 'walkin' };

export const walkinStock = [
  // ---- Along the long back wall, from the door to the far corner ----
  { kind: 'cantrays', x: -4.62, z: -11.08, cans: ['#e8cf2a/#2a4a9a', '#e8cf2a/#f2f2ee', '#e8cf2a/#1d1e22', '#e8cf2a/#2a4a9a', '#a8242e/#f2f2ee'], ...z },
  { kind: 'cantrays', x: -5.12, z: -11.08, cans: ['#c4303a/#f2f2ee', '#3fa9b5/#f2f2ee', '#f2f2ee/#c4303a', '#e0672a/#f2f2ee'], ...z },
  { kind: 'cantrays', x: -5.12, z: -10.62, cans: ['#e8cf2a/#c4303a', '#3b8f4c/#f2f2ee', '#2f56b8/#e0762a', '#2a3f9e/#c9ccd0'], ...z },
  { kind: 'singlesrack', x: -6.0, z: -11.05, ...z },
  { kind: 'cantrays', x: -6.0, z: -10.52, cans: ['#24402c/#c9a24a'], ...z },
  { kind: 'cantrays', x: -6.85, z: -11.08, cans: ['#d8b53a/#f2e6b0', '#f2f2ee/#c9a24a', '#f2f2ee/#c9a24a', '#f2f2ee/#c4303a', '#3b8f4c/#f2f2ee', '#c9ccd0/#2a4a9a'], ...z },
  { kind: 'cantrays', x: -6.85, z: -10.62, cans: ['#4a2f22/#c9a24a', '#e2c24a/#f2e6b0'], ...z },
  { kind: 'beerstack', x: -7.48, z: -11.08, items: [['hollandkraft', 3], ['holland', 2], ['openbox', 1]], ...z },
  { kind: 'beerstack', x: -8.0, z: -11.08, items: [['hopkraft', 2], ['tropic', 1], ['stellan', 2], ['sol', 3]], ...z },
  { kind: 'beerstack', x: -8.52, z: -11.08, items: [['morelia', 4], ['sol', 4]], ...z },
  { kind: 'beerstack', x: -9.04, z: -11.08, items: [['kingston', 7]], deep: 2, ...z },
  { kind: 'beerstack', x: -9.56, z: -11.08, items: [['kingston', 6], ['kingston30', 1]], deep: 2, ...z },
  { kind: 'beerstack', x: -10.08, z: -11.08, items: [['biglight', 6]], deep: 2, ...z },
  { kind: 'beerstack', x: -10.6, z: -11.08, items: [['biglight', 8]], ...z },
  { kind: 'opencase', x: -10.0, z: -10.02, beer: 'kingston30', cans: '#c4202b/#f2f2ee', turn: 0.1, ...z },
  { kind: 'opencase', x: -10.5, z: -10.45, beer: 'biglight', cans: '#2446a0/#c9ccd0', turn: -0.1, ...z },

  // ---- Far corner and the wall across from the door ----
  { kind: 'bucket', x: -12.5, z: -10.85, color: 'white', big: false, ...z },
  { kind: 'beerstack', x: -11.4, z: -11.1, items: [['limelight', 2]], ...z },
  { kind: 'beerstack', x: -11.95, z: -11.1, items: [['ultra', 4]], ...z },
  { kind: 'beerstack', x: -13.05, z: -11.1, items: [['ultra', 4]], ...z },
  { kind: 'beerstack', x: -13.57, z: -11.1, items: [['ultra', 6]], ...z },
  { kind: 'beerstack', x: -14.1, z: -11.1, items: [['ultra', 4]], ...z },
  { kind: 'beerstack', x: -14.58, z: -10.4, turn: 1, items: [['ultra', 5]], ...z },
  { kind: 'beerstack', x: -14.58, z: -9.88, turn: 1, items: [['ultra', 3], ['rocky', 1]], ...z },
  { kind: 'beerstack', x: -14.58, z: -9.36, turn: 1, items: [['rocky', 6]], ...z },
  { kind: 'beerstack', x: -14.58, z: -8.84, turn: 1, items: [['lott30', 7], ['rocky', 1]], ...z },
  { kind: 'beerstack', x: -14.58, z: -8.32, turn: 1, items: [['lott30', 6]], ...z },
  { kind: 'beerstack', x: -14.58, z: -7.8, turn: 1, items: [['lott', 8]], deep: 1, ...z },
  { kind: 'opencase', x: -14.1, z: -8.55, beer: 'lott30', cans: '#eceeee/#1d1e22', turn: 1.1, ...z },
  { kind: 'beerstack', x: -14.58, z: -7.28, turn: 1, items: [['lott', 3], ['rocky', 1], ['lott', 1]], ...z },
  { kind: 'beerstack', x: -14.12, z: -7.6, turn: 1, items: [['rockygold', 2]], ...z },

  // ---- Down the short leg, outside wall ----
  { kind: 'beerstack', x: -14.58, z: -6.76, turn: 1, items: [['lott', 2], ['rocky', 2]], ...z },
  { kind: 'beerstack', x: -14.58, z: -6.24, turn: 1, items: [['lott', 4]], ...z },
  { kind: 'beerstack', x: -14.58, z: -5.72, turn: 1, items: [['holland', 2]], ...z },
  { kind: 'beerstack', x: -14.58, z: -5.2, turn: 1, items: [['yorklight', 4]], ...z },
  { kind: 'beerstack', x: -14.58, z: -4.68, turn: 1, items: [['york', 7]], ...z },
  { kind: 'beerstack', x: -14.58, z: -4.16, turn: 1, items: [['york', 6]], ...z },
  { kind: 'beerstack', x: -14.58, z: -3.64, turn: 1, items: [['buck', 4]], ...z },
  { kind: 'opencase', x: -14.55, z: -3.12, beer: 'buck', cans: '#8fb4cf/#2a4a8c', turn: 1, ...z },
  { kind: 'beerstack', x: -14.58, z: -2.6, turn: 1, items: [['naturebottle', 6]], ...z },
  { kind: 'beerstack', x: -14.58, z: -2.08, turn: 1, items: [['naturebottle', 5]], ...z },
  { kind: 'beerstack', x: -14.58, z: -1.56, turn: 1, items: [['nature', 6]], ...z },
  { kind: 'beerstack', x: -14.58, z: -1.04, turn: 1, items: [['nature', 7]], ...z },
  // End wall
  { kind: 'beerstack', x: -14.58, z: -0.42, turn: 2, items: [['nature', 8]], ...z },
  { kind: 'beerstack', x: -14.06, z: -0.42, turn: 2, items: [['nature', 8]], ...z },
  { kind: 'beerstack', x: -13.5, z: -0.42, turn: 2, items: [['greenrock', 1], ['natureice', 1]], ...z },
  { kind: 'beerstack', x: -12.95, z: -0.42, turn: 2, items: [['natureice', 4]], ...z },

  // ---- Loose stacks around the bend ----
  { kind: 'beerstack', x: -10.93, z: -7.5, turn: 2, items: [['morelia', 7], ['sollight', 1]], tidy: true, ...z },
  { kind: 'beerstack', x: -10.93, z: -7.95, turn: 2, items: [['dorado', 2], ['stripe', 1], ['chelada', 1]], tidy: true, ...z },
  { kind: 'beerstack', x: -11.42, z: -8.0, turn: 2, items: [['dorado', 3], ['limeice', 1]], tidy: true, ...z },
  { kind: 'beerstack', x: -10.25, z: -8.02, turn: 2.35, items: [['stellan', 1]], ...z },
  { kind: 'opencase', x: -12.15, z: -8.5, beer: 'perugia', cans: '#eceeee/#8a2c2c', on: 'hollandkraft', turn: 0.3, ...z },
  { kind: 'beerstack', x: -12.62, z: -8.36, turn: 0.3, items: [['moreliablue', 3]], ...z },
  { kind: 'beerstack', x: -12.78, z: -5.02, turn: 3, items: [['hightime', 7]], deep: 1, ...z },
  { kind: 'beerstack', x: -13.25, z: -5.0, turn: 3, items: [['hightime', 3]], ...z },
];

// The wire shelves behind the beer doors. Bays go left to right as you face them. Each bay: top shelf first, floor last.
// [kind, beers, share of the shelf]. six = six packs of bottles, box = cartons, cans = loose cans
export const walkinShelves = {
  // Long wall
  seltzer: [[['box', ['tea', 'lemonade'], 0.5], ['six', ['redapple'], 0.5]], [['six', ['orchard', 'orchard', 'redapple'], 1]], [['box', ['lemonade'], 1]], [['box', ['realseltzer'], 1]], [['box', ['wave'], 1]], [['box', ['wave'], 1]]],
  tea: [[['six', ['redapple', 'lemonade'], 0.6], ['box', ['lemonade'], 0.4]], [['box', ['orchard'], 0.6], ['cans', ['#e8cf2a/#1d1e22', '#24402c/#c9ccd0'], 0.4]], [['box', ['lemonade', 'redapple', 'lemonade'], 1]], [['six', ['tea'], 0.6], ['box', ['orchard'], 0.4]], [['box', ['limeice', 'orangeice'], 0.8]], [['box', ['tea'], 1]]],
  craft: [[['six', ['nectar', 'hopwizard'], 1]], [['box', ['bluemoose'], 1]], [['six', ['nectar', 'hopwizard', 'greenshark'], 1]], [['box', ['tropic', 'lemonade'], 0.5], ['cans', ['#f2f2ee/#c4303a', '#e9b52c/#f2f2ee'], 0.5]], [['box', ['hopwizard'], 0.7]], [['box', ['nectar', 'greenshark', 'hopwizard'], 1]]],
  imports: [[['box', ['stellan'], 1]], [['box', ['equis'], 0.7], ['six', ['dorado'], 0.3]], [['six', ['holland'], 0.5], ['box', ['chelada'], 0.5]], [['six', ['sol'], 1]], [['box', ['stellan'], 0.4], ['box', ['solprem'], 0.4]], [['box', ['holland', 'stellan'], 1]]],
  mexican: [[['six', ['sol', 'dorado'], 1]], [['six', ['moreliablue'], 0.7], ['six', ['ultra'], 0.3]], [['box', ['chelada', 'moreliablue'], 1]], [['six', ['sol', 'sollight'], 1]], [['box', ['sollight', 'sol'], 0.8]], [['box', ['sol'], 1]]],
  // Behind the angled doors
  ultra: [[['six', ['ultra'], 1]], [['six', ['ultra'], 0.5], ['cans', ['#2446a0/#c9ccd0', '#dfe3e6/#2446a0'], 0.5]], [['box', ['ultra'], 1]], [['box', ['ultra'], 1]], [['box', ['limelight'], 1]], [['box', ['limelight', 'ultra'], 1]]],
  biglight: [[['six', ['biglight', 'kingston'], 1]], [['cans', ['#c4202b/#f2f2ee', '#2446a0/#c9ccd0'], 0.4], ['six', ['biglight'], 0.6]], [['box', ['biglight'], 1]], [['box', ['biglight'], 0.9]], [['box', ['kingston'], 1]], [['box', ['kingston', 'biglight'], 1]]],
  // Short leg
  york: [[['box', ['york'], 0.4], ['six', ['york'], 0.6]], [['six', ['york'], 1]], [['six', ['lott'], 1]], [['box', ['lott'], 1]], [['box', ['york'], 1]], [['box', ['york', 'hightime'], 1]]],
  rocky: [[['cans', ['#c9d8e4/#c4303a', '#f2f2ee/#8fb4cf'], 1]], [['six', ['rocky'], 0.5], ['cans', ['#c9d8e4/#c4303a'], 0.5]], [['box', ['rockygold'], 1]], [['box', ['rocky'], 1]], [['box', ['rockygold', 'rocky'], 1]], [['box', ['rocky'], 1]]],
  nature: [[['box', ['buck', 'zero'], 1]], [['cans', ['#f2f2ee/#2446a0', '#1d1e22/#3a7fd0'], 1]], [['box', ['greenrock', 'natureice'], 1]], [['box', ['nature', 'ribbon'], 1]], [['box', ['ribbon', 'buck'], 1]], [['box', ['buck', 'hightime'], 1]]],
};
