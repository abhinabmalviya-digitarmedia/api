const { fetchJson } = require('./scraper');

async function fetchOboPage(url) {
  try {
    return await fetchJson(url);
  } catch (err) {
    console.error('Error fetching OBO JSON:', err.message);
    return null;
  }
}

function parseOboResponse(data) {
  if (!data || !data.paginatedData) return { overs: [], nextPaginationURL: null };

  const overs = data.paginatedData.map(item => {
    if (!item.ovrSummary) return null;
    const s = item.ovrSummary;
    
    // Support multiple possible key names for runs/wickets
    const runs = s.runs !== undefined ? s.runs : (s.totalRuns !== undefined ? s.totalRuns : 0);
    const wickets = s.wickets !== undefined ? s.wickets : (s.totalWickets !== undefined ? s.totalWickets : 0);
    const overNo = s.overNo !== undefined ? s.overNo : (s.overNumber !== undefined ? s.overNumber : 0);

    return {
      overNumber: overNo,
      scoreAtEnd: `${runs}-${wickets}`,
      runsInOver: s.runsInOver || 0,
      bowler: s.bowlingStats?.[0]?.name || s.bowlerName || 'Unknown',
      balls: (item.ballEventData || []).map(ball => ({
        label: ball.ballLabel || ball.label || '',
        runs: ball.runs !== undefined ? ball.runs : 0,
        isWicket: ball.isWicket || false,
        isWide: ball.isWide || false,
        isNoBall: ball.isNoBall || false,
        isFour: ball.runs === 4,
        isSix: ball.runs === 6,
        isDot: ball.runs === 0 && !ball.isWicket && !ball.isWide && !ball.isNoBall
      }))
    };
  }).filter(o => o !== null && o.overNumber !== 0);

  return {
    overs,
    nextPaginationURL: data.nextPaginationURL || null
  };
}

module.exports = { fetchOboPage, parseOboResponse };
