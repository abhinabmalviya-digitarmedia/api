const axios = require('axios');

const headers = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8',
  'Accept-Language': 'en-US,en;q=0.9'
};

async function fetchPage(url) {
  try {
    const response = await axios.get(url, { headers, timeout: 10000 });
    return response.data;
  } catch (err) {
    throw new Error(`Failed to fetch page: ${err.message}`);
  }
}

async function fetchJson(url) {
  try {
    const response = await axios.get(url, {
      headers: { ...headers, 'Accept': 'application/json' },
      timeout: 10000 
    });
    return response.data;
  } catch (err) {
    throw new Error(`Failed to fetch JSON: ${err.message}`);
  }
}

module.exports = { fetchPage, fetchJson };
