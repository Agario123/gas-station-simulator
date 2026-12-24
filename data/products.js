// THINGS CUSTOMERS BUY. Prices are in cents, tax included, and always end in 0, 25, 50 or 75 so change is quick to count.
// id: true means you must check ID before selling it.
// shape: can, bottle, bag, box, cup, pack (a carton), dog. at: the place in the store where it is picked up (see places in layout-station.js)
export const products = {
  coffee: { name: 'Coffee', price: 175, shape: 'cup', color: '#f3f3f0', at: 'coffee' },
  fountain: { name: 'Fountain soda', price: 150, shape: 'cup', color: '#2f62b8', at: 'soda' },
  hotdog: { name: 'Hot dog', price: 225, shape: 'dog', color: '#c98a4a', at: 'hotdog' },
  cola: { name: 'Cola', price: 225, shape: 'bottle', color: '#2a1410', label: '#c4202b', at: 'cola' },
  water: { name: 'Water', price: 175, shape: 'bottle', color: '#a9d3ec', label: '#2a6fc0', at: 'tea' },
  tea: { name: 'Iced tea', price: 250, shape: 'bottle', color: '#b5652a', label: '#2f6e4c', at: 'tea' },
  sport: { name: 'Sports drink', price: 275, shape: 'bottle', color: '#e8842a', label: '#d8dadc', at: 'tea' },
  energy: { name: 'Energy drink', price: 325, shape: 'can', color: '#2446a0', label: '#c9ccd0', at: 'energy' },
  chips: { name: 'Chips', price: 250, shape: 'bag', color: '#e9b52c', at: 'chips' },
  jerky: { name: 'Jerky', price: 675, shape: 'bag', color: '#7a2f22', at: 'chips' },
  pretzels: { name: 'Pretzels', price: 225, shape: 'bag', color: '#3f7fc1', at: 'chips' },
  single: { name: 'Tall can', price: 300, shape: 'can', color: '#c4252b', label: '#f2f2ee', at: 'singles', id: true },
  mead: { name: 'Mead', price: 1450, shape: 'bottle', color: '#b98a2c', label: '#f6efd8', at: 'mead', id: true },
  redwine: { name: 'Red wine', price: 1300, shape: 'bottle', color: '#241318', label: '#efe9dc', at: 'wine', id: true },
  whitewine: { name: 'Chardonnay', price: 1100, shape: 'bottle', color: '#9fb45a', label: '#f7f5ea', at: 'wine', id: true },
  biglight: { name: 'Big Light 12 pack', price: 1575, shape: 'pack', color: '#2148b8', label: '#ffffff', at: 'beer', id: true },
  kingston: { name: 'Kingston 12 pack', price: 1575, shape: 'pack', color: '#c61f2c', label: '#ffffff', at: 'beer', id: true },
  rockies: { name: 'Rockies 12 pack', price: 1650, shape: 'pack', color: '#e6cf74', label: '#3a2a14', at: 'beerend', id: true },
  starla: { name: 'Starla 12 pack', price: 1850, shape: 'pack', color: '#efece4', label: '#b3202a', at: 'beerend', id: true },
  hollander: { name: 'Hollander 12 pack', price: 1900, shape: 'pack', color: '#1f8a3a', label: '#ffffff', at: 'beerend', id: true },
};
