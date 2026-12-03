const { getHeroesPage, sendResult } = require('../../../lib/api');

module.exports = async (req, res) => sendResult(res, await getHeroesPage(req.query.offset));
