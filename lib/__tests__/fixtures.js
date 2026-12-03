// Small stand-in for akabab's all.json, used by the tests in this folder.
// Ids have gaps like the real dataset; 13-16 sit right after the first page of nine.
const NAMES = {
  1: 'A-Bomb',
  2: 'Abe Sapien',
  3: 'Abin Sur',
  7: 'Thor',
  8: 'Thor Girl',
  9: 'Lex Luthor',
  10: 'Hulk',
  11: 'She-Hulk',
  12: 'Red Hulk',
  17: 'Batman',
  18: 'Batman II',
  19: 'Superman',
  20: 'Spider-Man',
  21: 'Iron Man',
  22: 'Ant-Man',
  23: 'Aquaman',
  24: 'Hawkman',
  25: 'Sandman',
  26: 'Man-Bat',
  27: 'Mandarin',
  28: 'Manhunter',
  35: 'Zoom',
};

const createHero = (id, name) => ({
  id,
  name,
  slug: `${id}-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
  powerstats: { intelligence: 50, strength: 50, speed: 50, durability: 50, power: 50, combat: 50 },
  biography: { fullName: name, publisher: 'Marvel Comics' },
  images: { md: `https://example.com/${id}.jpg` },
});

// Shuffled on purpose: the cache must not rely on the upstream order
const createHeroes = () => Object.entries(NAMES)
  .map(([id, name]) => createHero(Number(id), name))
  .reverse();

const jsonResponse = (data, status = 200) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => data,
});

module.exports = { createHeroes, jsonResponse };
