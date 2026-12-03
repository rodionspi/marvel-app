const express = require('express');
const http = require('http');
const fs = require('fs');
const path = require('path');
require('dotenv').config();
const { fetchAllHeroes } = require('./lib/heroes');
const {
  getHeroById,
  getHeroByIdOrRandom,
  getHeroesPage,
  searchHeroes,
  sendResult,
} = require('./lib/api');

const app = express();
const port = process.env.PORT || 5001;
const buildPath = path.join(__dirname, 'build');

// Same endpoints as the Vercel functions in api/superhero/
app.get('/api/superhero/page/:offset', async (req, res) => {
  sendResult(res, await getHeroesPage(req.params.offset));
});

app.get('/api/superhero/search/:name', async (req, res) => {
  sendResult(res, await searchHeroes(req.params.name));
});

app.get('/api/superhero/id/:id.json', async (req, res) => {
  sendResult(res, await getHeroById(req.params.id));
});

app.get('/api/superhero/:id', async (req, res) => {
  sendResult(res, await getHeroByIdOrRandom(req.params.id));
});

app.all('/api/*', (req, res) => {
  res.status(404).json({ response: 'error', error: 'Unknown API endpoint' });
});

if (fs.existsSync(buildPath)) {
  app.use(express.static(buildPath));

  app.get('*', (req, res) => {
    res.sendFile(path.join(buildPath, 'index.html'));
  });
}

const server = http.createServer(app);

server.once('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.log(`Hero API server is already running on http://localhost:${port}`);
    process.exit(0);
  }

  throw error;
});

server.listen(port, () => {
  console.log(`Hero API server is running on http://localhost:${port}`);
  fetchAllHeroes().catch((error) => {
    console.error(`Failed to warm hero cache: ${error.message}`);
  });
});
