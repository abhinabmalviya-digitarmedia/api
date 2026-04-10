const urlPatterns = {
  score: /cricket-scores\/(\d+)/,
  overs: /live-cricket-over-by-over\/(\d+)/,
  scorecard: /cricket-scorecard\/(\d+)/,
  commentary: /cricket-full-commentary\/(\d+)/,
  generic: /matches\/(\d+)/
};

function urlDetect(url) {
  for (const [type, pattern] of Object.entries(urlPatterns)) {
    const match = url.match(pattern);
    if (match) return { type, id: match[1] };
  }
  return { type: 'unknown', id: null };
}

function normalizeUrlForInnings(url, matchId) {
  // Always use the main score URL for innings-based fetching to ensure stability
  const slug = url.split('/').pop();
  return `https://www.cricbuzz.com/live-cricket-scores/${matchId}/${slug}`;
}

module.exports = { urlDetect, normalizeUrlForInnings };
