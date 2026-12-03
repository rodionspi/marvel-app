// Request handlers shared by the Express server (server.js) and the Vercel functions (api/).
// Each one resolves to { status, body, cacheControl }; sendResult() writes it to the response.
const { findHeroById, findHeroesPage, findRandomHero, findHeroesByName } = require('./heroes');

const MAX_SEARCH_RESULTS = 10;

// The hero list only changes when the upstream dataset does, so successful responses can be
// cached by the browser for a few minutes and by the Vercel CDN for a day.
const CACHE_PUBLIC = 'public, max-age=300, s-maxage=86400, stale-while-revalidate=86400';
const CACHE_NONE = 'no-store';

const result = (status, body, cacheControl = CACHE_NONE) => ({ status, body, cacheControl });

const upstreamError = (error, fallbackMessage) => result(502, {
  response: 'error',
  error: error.message || fallbackMessage,
});

const heroNotFound = () => result(404, {
  response: 'error',
  error: 'character with given id not found',
});

// Route params usually arrive decoded already; decoding twice must not throw on a literal "%".
const safeDecode = (value) => {
  try {
    return decodeURIComponent(value);
  } catch (error) {
    return value;
  }
};

const getHeroById = async (id) => {
  try {
    const hero = await findHeroById(id);
    return hero ? result(200, hero, CACHE_PUBLIC) : heroNotFound();
  } catch (error) {
    return upstreamError(error, 'Failed to load superhero data');
  }
};

const getRandomHero = async () => {
  try {
    const hero = await findRandomHero();
    return hero ? result(200, hero) : heroNotFound();
  } catch (error) {
    return upstreamError(error, 'Failed to load superhero data');
  }
};

// `/api/superhero/random` is served by the same route as `/api/superhero/:id`.
const getHeroByIdOrRandom = (id) => (id === 'random' ? getRandomHero() : getHeroById(id));

const getHeroesPage = async (offset) => {
  try {
    return result(200, await findHeroesPage({ offset }), CACHE_PUBLIC);
  } catch (error) {
    return upstreamError(error, 'Failed to load superhero page');
  }
};

const searchHeroes = async (name) => {
  try {
    const matches = await findHeroesByName(safeDecode(String(name || '')));

    return result(200, {
      response: matches.length ? 'success' : 'error',
      error: matches.length ? undefined : 'character with given name not found',
      total: matches.length,
      results: matches.slice(0, MAX_SEARCH_RESULTS),
    }, CACHE_PUBLIC);
  } catch (error) {
    return upstreamError(error, 'Failed to load superhero data');
  }
};

const sendResult = (res, { status, body, cacheControl }) => {
  res.setHeader('Cache-Control', cacheControl);
  return res.status(status).json(body);
};

module.exports = {
  MAX_SEARCH_RESULTS,
  getHeroById,
  getRandomHero,
  getHeroByIdOrRandom,
  getHeroesPage,
  searchHeroes,
  sendResult,
};
