/**
 * Audit Pages for Nosnippet Tag
 * Demonstrates how to fetch URLs and check for meta robots 'nosnippet' 
 * which blocks Google AI Overviews and standard search snippets.
 */

const https = require('https');

// Sample URLs to audit (in a real scenario, read from a sitemap or database)
const urlsToAudit = [
  'https://example.com',
  'https://httpbin.org/html'
];

/**
 * Simple HTML parser helper to find meta robots tags
 * @param {string} html 
 * @returns {boolean}
 */
function hasNosnippet(html) {
  // Match meta tags like <meta name="robots" content="...nosnippet..."> or googlebot
  const metaRegex = /<meta\s+(?:name=["'](?:robots|googlebot)["']\s+content=["'][^"']*nosnippet[^"']*["']|content=["'][^"']*nosnippet[^"']*["']\s+name=["'](?:robots|googlebot)["'])[^>]*>/gi;
  
  return metaRegex.test(html);
}

/**
 * Fetch a URL and check for nosnippet
 * @param {string} url 
 */
function auditUrl(url) {
  return new Promise((resolve) => {
    https.get(url, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        const blocked = hasNosnippet(data);
        resolve({ url, status: res.statusCode, blocked, error: null });
      });

    }).on('error', (err) => {
      resolve({ url, status: null, blocked: false, error: err.message });
    });
  });
}

async function runAudit() {
  console.log('Starting SEO nosnippet audit for AI Overviews...\n');
  
  for (const url of urlsToAudit) {
    console.log(`Checking: ${url}`);
    const result = await auditUrl(url);
    
    if (result.error) {
      console.log(`  [ERROR] Could not fetch: ${result.error}`);
    } else if (result.blocked) {
      console.log(`  [WARNING] ⚠️ Nosnippet found! This page may be excluded from AI Overviews.`);
    } else {
      console.log(`  [OK] Clean. No blocking nosnippet meta tag detected.`);
    }
    console.log('-'.repeat(50));
  }
}

runAudit();
