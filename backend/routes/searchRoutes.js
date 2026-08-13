const express = require('express');
const router = express.Router();
const SearchService = require('../services/searchService');
const { authMiddleware } = require('../middleware/authMiddleware');

router.get('/', authMiddleware, (req, res) => {
  const results = SearchService.search(req.query);
  return res.json(results);
});

module.exports = router;
