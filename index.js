const express = require('express');
const NodeCache = require('node-cache');
const fs = require('fs');
const path = require('path');
const { fetchPage } = require('./lib/scraper');
const { decodeRSC, parseMatchInfo, parseInningsTabs, parseScorecard, parseCommentary, parseOverByOver } = require('./lib/parser');
const { fetchOboPage, parseOboResponse } = require('./lib/jsonParser');
const { urlDetect, normalizeUrlForInnings } = require('./lib/urlUtils');

const app = express();
const cache = new NodeCache({ stdTTL: 60 });
const CACHE_DIR = path.join(__dirname, 'cache');
if (!fs.existsSync(CACHE_DIR)) fs.mkdirSync(CACHE_DIR);

app.get('/api/match', async (req, res) => {
  const { url } = req.query;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  const { type, id: matchId } = urlDetect(url);
  if (!matchId) return res.status(400).json({ error: 'Invalid Cricbuzz URL' });

  const cacheKey = `match_${matchId}_${type}`;
  const diskCacheFile = path.join(CACHE_DIR, `${cacheKey}.json`);

  if (req.query.cache !== 'false') {
    const memCached = cache.get(cacheKey);
    if (memCached) return res.json(memCached);
    if (fs.existsSync(diskCacheFile)) {
      const diskData = JSON.parse(fs.readFileSync(diskCacheFile, 'utf8'));
      if (diskData.matchInfo && diskData.matchInfo.state === 'Complete') return res.json(diskData);
    }
  }

  try {
    const html = await fetchPage(url);
    const rsc = decodeRSC(html);
    const matchInfo = parseMatchInfo(html, rsc, matchId);
    
    let responseData = { matchId, type, fetchedAt: new Date().toISOString(), matchInfo };

    if (type === 'scorecard') {
      responseData.scorecard = parseScorecard(html, rsc);
    } else if (type === 'commentary') {
      responseData.commentary = parseCommentary(html, rsc);
    } else if (type === 'overs' || type === 'score') {
      const inningsTabs = parseInningsTabs(html);
      responseData.innings = [];

      const baseInningsUrl = normalizeUrlForInnings(url, matchId);

      for (const tab of inningsTabs) {
        const inningsUrl = `${baseInningsUrl}?innings=${tab.inningsId}`;
        const jsonUrl = `https://www.cricbuzz.com/api/mcenter/over-by-over/${matchId}/${tab.inningsId}`;
        
        let overData = [];
        const firstData = await fetchOboPage(jsonUrl);
        
        if (firstData && firstData.paginatedData && firstData.paginatedData.length > 0) {
          const parsed = parseOboResponse(firstData);
          overData = parsed.overs;
          let nextUrl = parsed.nextPaginationURL;
          while (nextUrl && overData.length < 100) {
            const moreData = await fetchOboPage(`https://www.cricbuzz.com${nextUrl}`);
            const moreParsed = parseOboResponse(moreData);
            overData = overData.concat(moreParsed.overs);
            nextUrl = moreParsed.nextPaginationURL;
          }
        } else {
          const innHtml = await fetchPage(inningsUrl);
          overData = parseOverByOver(innHtml);
        }
        
        responseData.innings.push({ ...tab, overData });
      }
    }

    cache.set(cacheKey, responseData);
    if (matchInfo.state === 'Complete') fs.writeFileSync(diskCacheFile, JSON.stringify(responseData));
    
    res.json(responseData);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(4000, () => console.log('Cricbuzz API running on http://localhost:4000'));
