const { getHeroById, sendResult } = require('../../../lib/api');

module.exports = async (req, res) => {
  const heroId = String(req.query.id).replace(/\.json$/, '');
  return sendResult(res, await getHeroById(heroId));
};
