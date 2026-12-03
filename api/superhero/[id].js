const { getHeroByIdOrRandom, sendResult } = require('../../lib/api');

// Also answers /api/superhero/random
module.exports = async (req, res) => sendResult(res, await getHeroByIdOrRandom(req.query.id));
