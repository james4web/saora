// What the artist would publish from Saora Studio. Sizes in cm, height x width.
window.ARTIST = { name: 'Lena Vogt', role: 'Painter, Vienna', email: 'studio@example.com' };

window.WORKS = {
  'krumau':       { t: 'Krumau Landscape', y: 2025, m: 'Oil on canvas', s: [110, 140], st: 'available' },
  'suburb':       { t: 'Suburb', y: 2023, m: 'Oil on canvas', s: [100, 120], st: 'sold' },
  'laundry':      { t: 'Houses with Laundry', y: 2023, m: 'Oil on canvas', s: [100, 120], st: 'available' },
  'small-city':   { t: 'The Small City III', y: 2022, m: 'Oil on canvas', s: [101, 90], st: 'sold' },
  'window-wall':  { t: 'Window Wall', y: 2021, m: 'Oil on canvas', s: [110, 141], st: 'poa' },
  'four-trees':   { t: 'Four Trees', y: 2024, m: 'Oil on canvas', s: [110, 141], st: 'available' },
  'autumn-trees': { t: 'Autumn Trees I', y: 2025, m: 'Oil on canvas', s: [80, 80], st: 'available' },
  'winter-trees': { t: 'Winter Trees', y: 2024, m: 'Oil on canvas', s: [80, 80], st: 'sold' },
  'river-trees':  { t: 'River with Two Trees', y: 2023, m: 'Oil on canvas', s: [90, 90], st: 'available' },
  'autumn-sun':   { t: 'Autumn Sun', y: 2022, m: 'Oil on canvas', s: [80, 80], st: 'available' },
  'chestnut':     { t: 'Chestnut Tree at the Lake', y: 2020, m: 'Gouache on paper', s: [40, 26], st: 'available' },
  'trieste':      { t: 'Boats at Trieste', y: 2019, m: 'Oil on board', s: [25, 18], st: 'sold' },
  'mill':         { t: 'The Mill', y: 2024, m: 'Oil on canvas', s: [110, 140], st: 'available' },
  'bridge':       { t: 'The Bridge', y: 2024, m: 'Oil on canvas', s: [90, 90], st: 'available' },
  'dead-city':    { t: 'Dead City', y: 2022, m: 'Oil on panel', s: [80, 80], st: 'available' },
  'dead-city-iv': { t: 'Dead City IV', y: 2021, m: 'Oil on panel', s: [73, 59], st: 'sold' },
  'sunflowers':   { t: 'Sunflowers', y: 2021, m: 'Oil on canvas', s: [90, 80], st: 'available' },
  'sunflowers-ii':{ t: 'Sunflowers II', y: 2020, m: 'Oil on canvas', s: [150, 30], st: 'poa' }
};

// Order = rack order. The first work of each series is its cover.
window.SERIES = [
  { slug: 'small-towns', t: 'Small Towns', years: '2021 to now', intro: 'Roofs, laundry and river walls, painted from the same few streets in all seasons.', works: ['krumau', 'suburb', 'laundry', 'small-city', 'window-wall'] },
  { slug: 'trees', t: 'Trees', years: '2020 to now', intro: 'Single trees on bare ground, watched through a year. The thinner the tree, the longer it takes.', works: ['four-trees', 'autumn-trees', 'winter-trees', 'river-trees', 'autumn-sun', 'chestnut'] },
  { slug: 'water', t: 'Water', years: '2019 to now', intro: 'Mills, bridges and harbours: anywhere the river is made to work.', works: ['trieste', 'mill', 'bridge'] },
  { slug: 'dead-cities', t: 'Dead Cities', years: '2021 to 2022', intro: 'The old town at night, with every window shut. Small panels, painted from memory.', works: ['dead-city', 'dead-city-iv'] },
  { slug: 'sunflowers', t: 'Sunflowers', years: '2020 to 2021', intro: 'Two summers of the same garden, painted standing up.', works: ['sunflowers', 'sunflowers-ii'] }
];

window.workMeta = function (k) {
  var w = WORKS[k];
  return w.y + ' · ' + w.m + ' · ' + w.s[0] + ' × ' + w.s[1] + ' cm';
};
window.seriesMeta = function (s) { return s.years + ' · ' + s.works.length + ' works'; };
window.img = function (k, size) { return 'img/' + k + '-' + size + '.webp'; };
window.STATUS = { available: 'Available', sold: 'Sold', poa: 'Price on application' };
