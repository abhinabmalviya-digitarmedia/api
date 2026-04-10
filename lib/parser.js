const cheerio = require('cheerio');

function decodeRSC(html) {
  const chunks = [];
  const regex = /self\.__next_f\.push\(\[1,"([\s\S]*?)"\]\)/g;
  let m;
  while ((m = regex.exec(html)) !== null) {
    try { chunks.push(JSON.parse(`"${m[1]}"`)); } catch (_) {}
  }
  return chunks.join('');
}

function extractJsonForKey(text, key) {
  const results = [];
  const prefix = `"${key}":`;
  let idx = 0;
  while ((idx = text.indexOf(prefix, idx)) !== -1) {
    const startChar = text[idx + prefix.length];
    if (startChar === '{' || startChar === '[') {
      const open = startChar, close = startChar === '{' ? '}' : ']';
      let depth = 0, i = idx + prefix.length;
      for (; i < text.length; i++) {
        if (text[i] === open) depth++;
        else if (text[i] === close) { depth--; if (depth === 0) { i++; break; } }
      }
      try { results.push(JSON.parse(text.substring(idx + prefix.length, i))); } catch (_) {}
    }
    idx += prefix.length;
  }
  return results;
}

function parseMatchInfo(html, rsc, targetMatchId) {
  const $ = cheerio.load(html);
  const tId = String(targetMatchId);
  const mObjs = extractJsonForKey(rsc, 'matchInfo');
  let mInfo = mObjs.find(o => String(o.matchId) === tId) || {};
  const sObjs = extractJsonForKey(rsc, 'matchScore');
  const mScore = sObjs.find(o => String(o.matchId) === tId) || null;

  return {
    matchId: parseInt(tId),
    title: mInfo.team1 ? `${mInfo.team1.teamName} vs ${mInfo.team2.teamName}` : $('h1').first().text().trim(),
    status: mInfo.status || '',
    state: mInfo.state || '',
    currentScore: mScore ? { team1: mScore.team1Score, team2: mScore.team2Score } : null
  };
}

function parseOverByOver(html) {
  const $ = cheerio.load(html);
  const overs = [];
  
  // Find "Ov 20", "Ov 19" etc.
  $('span').each((_, el) => {
    const text = $(el).text().trim();
    if (!text.match(/^Ov\s+\d+$/)) return;
    
    const overNumber = parseInt(text.split(' ')[1]);
    
    // Look up for a container that likely holds the entire row
    // We try multiple parent levels to find the one containing ball chips
    let $row = null;
    let $parent = $(el).parent();
    for (let i = 0; i < 5; i++) {
       if ($parent.find('div[class*="rounded"]').length > 1) {
         $row = $parent;
         break;
       }
       $parent = $parent.parent();
    }
    
    if ($row) {
      let scoreAtEnd = "0-0";
      $row.parents().first().find('span').each((_, s) => {
        const t = $(s).text().trim();
        if (/\d+-\d+/.test(t) && t.length < 10) { scoreAtEnd = t; return false; }
      });

      const commNode = $row.find('div[class*="text-gray-500"]').first();
      const bowler = commNode.text().split(' to ')[0].trim() || "Unknown";

      const balls = [];
      $row.find('div[class*="rounded"]').each((_, chip) => {
        const label = $(chip).text().trim();
        const cls = $(chip).attr('class') || '';
        if (label && label.length <= 3 && !label.includes('Ov')) {
           let runs = parseInt(label);
           if (label === '•') runs = 0;
           if (isNaN(runs)) runs = 0;
           balls.push({
             label, runs,
             isWicket: label.includes('W') || cls.includes('cbLive'),
             isFour: label === '4', isSix: label === '6', isDot: label === '•'
           });
        }
      });

      if (balls.length > 0) {
        overs.push({ overNumber, scoreAtEnd, bowler, balls });
      }
    }
  });

  return overs.sort((a,b) => b.overNumber - a.overNumber);
}

function parseScorecard(html, rsc) {
  const scData = extractJsonForKey(rsc, 'scoreCard') || extractJsonForKey(rsc, 'scorecard') || [];
  const scorecard = [];
  scData.flat().forEach(inn => {
    if (!inn.batTeamName) return;
    scorecard.push({
      teamName: inn.batTeamName,
      batters: (inn.batters || []).map(b => ({ name: b.name, runs: b.runs, balls: b.balls, fours: b.fours, sixes: b.sixes, sr: b.strikeRate })),
      bowlers: (inn.bowlers || []).map(b => ({ name: b.name, overs: b.overs, runs: b.runs, wickets: b.wickets, eco: b.economy }))
    });
  });
  return scorecard;
}

function parseCommentary(html, rsc) {
  const commData = extractJsonForKey(rsc, 'commentaryList') || [];
  return commData.map(c => ({ over: c.overNumber, comm: c.commText })).filter(c => c.comm);
}

function parseInningsTabs(html) {
  const $ = cheerio.load(html), tabs = [];
  $('div[class*="rounded-full"], span[class*="rounded-full"]').each((_, el) => {
    const label = $(el).text().trim();
    if (label && /Inn/i.test(label)) {
      const m = label.match(/(\d+)/);
      tabs.push({ label, team: label.split('(')[0].trim(), inningsId: m ? parseInt(m[1]) : 1 });
    }
  });
  return tabs;
}

module.exports = { decodeRSC, parseMatchInfo, parseInningsTabs, parseScorecard, parseCommentary, parseOverByOver };
