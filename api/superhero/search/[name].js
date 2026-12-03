const { searchHeroes, sendResult } = require('../../../lib/api');

module.exports = async (req, res) => sendResult(res, await searchHeroes(req.query.name));
