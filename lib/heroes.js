const ALL_HEROES_URL = 'https://akabab.github.io/superhero-api/api/all.json';
const DEFAULT_CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const DEFAULT_PAGE_SIZE = 9;
const cacheTtlMs = Number(process.env.HERO_CACHE_TTL_MS) || DEFAULT_CACHE_TTL_MS;

// Heroes sorted by id. The dataset has gaps in its id range, so pages are cut from this
// array instead of walking the ids one by one.
let heroesCache = null;
let heroesByIdCache = null;
let heroesPromise = null;
let heroesCacheExpiresAt = 0;

const isCacheFresh = () => heroesCache && heroesCacheExpiresAt > Date.now();

const saveHeroesCache = (heroes) => {
  heroesCache = [...heroes].sort((a, b) => a.id - b.id);
  heroesByIdCache = new Map(heroesCache.map((hero) => [hero.id, hero]));
  heroesCacheExpiresAt = Date.now() + cacheTtlMs;
};

const fetchAllHeroes = async () => {
  if (isCacheFresh()) {
    return heroesCache;
  }

  if (!heroesPromise) {
    heroesPromise = fetch(ALL_HEROES_URL, {
      headers: {
        'User-Agent': 'MarvelAppHeroApi/1.0',
        Accept: 'application/json',
      },
    })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error(`Hero API request failed with status ${response.status}`);
        }

        const data = await response.json();

        if (!Array.isArray(data)) {
          throw new Error('Hero API returned an unexpected payload');
        }

        saveHeroesCache(data);
        return heroesCache;
      })
      .catch((error) => {
        if (heroesCache) {
          console.error(`Failed to refresh hero cache, using stale data: ${error.message}`);
          return heroesCache;
        }

        throw error;
      })
      .finally(() => {
        heroesPromise = null;
      });
  }

  return heroesPromise;
};

const toPositiveInteger = (value) => {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
};

const findHeroById = async (id) => {
  const numericId = toPositiveInteger(id);

  if (!numericId) {
    return null;
  }

  await fetchAllHeroes();
  return heroesByIdCache.get(numericId) || null;
};

/**
 * Returns up to `limit` heroes whose id is >= `offset`.
 * `nextOffset` is the id to request next; `ended` is true once nothing is left after this page.
 */
const findHeroesPage = async ({ offset = 1, limit = DEFAULT_PAGE_SIZE } = {}) => {
  const heroes = await fetchAllHeroes();
  const startId = toPositiveInteger(offset) || 1;
  const pageSize = toPositiveInteger(limit) || DEFAULT_PAGE_SIZE;

  const startIndex = heroes.findIndex((hero) => hero.id >= startId);

  if (startIndex === -1) {
    return { characters: [], nextOffset: startId, ended: true };
  }

  const characters = heroes.slice(startIndex, startIndex + pageSize);

  return {
    characters,
    nextOffset: characters[characters.length - 1].id + 1,
    ended: startIndex + characters.length >= heroes.length,
  };
};

const findRandomHero = async () => {
  const heroes = await fetchAllHeroes();
  return heroes.length ? heroes[Math.floor(Math.random() * heroes.length)] : null;
};

// "Spider Man", "spiderman" and "Spider-Man" all compact to "spiderman"
const compact = (value) => value.replace(/[^a-z0-9]/g, '');

// Lower is better: exact name, then prefix, then the start of a later word, then anywhere.
const getMatchRank = (name, query) => {
  const compactName = compact(name);
  const compactQuery = compact(query);

  if (name === query || (compactQuery && compactName === compactQuery)) {
    return 0;
  }

  if (name.startsWith(query) || (compactQuery && compactName.startsWith(compactQuery))) {
    return 1;
  }

  if (name.split(/[\s\-.()/]+/).some((word) => word.startsWith(query))) {
    return 2;
  }

  return 3;
};

const isMatch = (name, query) => {
  const compactQuery = compact(query);
  return name.includes(query) || (compactQuery !== '' && compact(name).includes(compactQuery));
};

/** Case-insensitive partial match that ignores spaces and punctuation, best matches first. */
const findHeroesByName = async (name) => {
  const query = String(name || '').trim().toLowerCase();

  if (!query) {
    return [];
  }

  const heroes = await fetchAllHeroes();

  return heroes
    .map((hero) => ({ hero, name: hero.name.toLowerCase() }))
    .filter((entry) => isMatch(entry.name, query))
    .map((entry) => ({ ...entry, rank: getMatchRank(entry.name, query) }))
    .sort((a, b) => a.rank - b.rank || a.name.length - b.name.length || a.hero.id - b.hero.id)
    .map((entry) => entry.hero);
};

module.exports = {
  fetchAllHeroes,
  findHeroById,
  findHeroesPage,
  findRandomHero,
  findHeroesByName,
};
