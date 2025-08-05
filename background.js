// Test version with extensive logging
console.log('🛡️ Safe Browser Extension Starting...');

const inappropriateKeywords = [
  'sex', 'porn', 'xxx', 'nude', 'naked', 'adult content',
  'drugs', 'violence', 'gore', 'suicide', 'self harm',
  'weapons', 'guns', 'explosives', 'bomb'
];

// Browser download URLs and patterns to block
const browserDownloadPatterns = [
  // Chrome
  { name: 'Chrome', patterns: [
    /google\.com\/chrome/i,
    /chrome\.google\.com/i,
    /dl\.google\.com.*chrome/i,
    /googlechromelabs\.github\.io/i
  ]},
  
  // Edge
  { name: 'Edge', patterns: [
    /microsoft\.com\/.*edge/i,
    /microsoftedge\.microsoft\.com/i,
    /edge\.microsoft\.com/i
  ]},
  
  // Opera
  { name: 'Opera', patterns: [
    /opera\.com\/download/i,
    /opera\.com\/computer/i,
    /download\.opera\.com/i
  ]},
  
  // Brave
  { name: 'Brave', patterns: [
    /brave\.com\/download/i,
    /laptop-updates\.brave\.com/i,
    /github\.com\/brave\/brave-browser/i
  ]},
  
  // Vivaldi
  { name: 'Vivaldi', patterns: [
    /vivaldi\.com\/download/i,
    /downloads\.vivaldi\.com/i
  ]},
  
  // Tor
  { name: 'Tor', patterns: [
    /torproject\.org\/download/i,
    /dist\.torproject\.org/i
  ]},
  
  // Safari (Windows)
  { name: 'Safari', patterns: [
    /support\.apple\.com.*safari/i,
    /safari\.en\.softonic\.com/i
  ]},
  
  // UC Browser
  { name: 'UC Browser', patterns: [
    /ucbrowser\.com/i,
    /ucweb\.com/i
  ]},
  
  // Generic browser download indicators
  { name: 'Browser Downloads', patterns: [
    /download.*browser/i,
    /browser.*download/i,
    /\.exe.*browser/i,
    /\.dmg.*browser/i,
    /\.msi.*browser/i
  ]}
];

// Browser-related keywords to block in searches
const browserSearchKeywords = [
  'chrome', 'edge', 'opera',
  'brave', 'Vivaldi', 'tor', 'safari', 'UC Browser',
  'download chrome', 'install chrome', 'get chrome',
  'download edge', 'install edge', 'microsoft edge download',
  'download opera', 'install opera',
  'download brave', 'brave browser',
  'download tor', 'tor browser',
  'download safari', 'install safari',
  'chrome exe', 'chrome installer',
  'edge exe', 'edge installer',
  'browser download', 'new browser',
  'alternative browser', 'switch browser'
];

// Combine all keywords
const allBlockedKeywords = [...inappropriateKeywords, ...browserSearchKeywords];

// Check if URL is a browser download
function isBrowserDownload(url) {
  console.log('🌐 Checking if URL is browser download:', url);
  
  for (const browserGroup of browserDownloadPatterns) {
    for (const pattern of browserGroup.patterns) {
      if (pattern.test(url)) {
        console.log(`🚫 Detected ${browserGroup.name} download attempt!`);
        return browserGroup.name;
      }
    }
  }
  
  // Check for direct download links
  const downloadExtensions = ['.exe', '.msi', '.dmg', '.deb', '.rpm', '.pkg'];
  const lowerUrl = url.toLowerCase();
  
  for (const ext of downloadExtensions) {
    if (lowerUrl.includes(ext) && 
        (lowerUrl.includes('chrome') || 
         lowerUrl.includes('edge') || 
         lowerUrl.includes('opera') || 
         lowerUrl.includes('brave') || 
         lowerUrl.includes('browser'))) {
      console.log('🚫 Detected direct browser installer download!');
      return 'Browser Installer';
    }
  }
  
  return null;
}

// Simple function to check if URL contains search with bad keywords
function checkUrl(url) {
  console.log('🔍 Checking URL:', url);
  
  // First check if it's a browser download
  const browserType = isBrowserDownload(url);
  if (browserType) {
    return { type: 'browser', browser: browserType };
  }
  
  // Check if it's a search URL
  if (!url.includes('search') && !url.includes('?q=') && !url.includes('&q=') && !url.includes('?p=')) {
    return null;
  }
  
  // Try to extract search query from URL
  let query = '';
  
  // Try different parameter names
  const params = ['q', 'p', 'query', 'search'];
  for (const param of params) {
    const regex = new RegExp(`[?&]${param}=([^&]+)`, 'i');
    const match = url.match(regex);
    if (match && match[1]) {
      query = decodeURIComponent(match[1].replace(/\+/g, ' '));
      console.log(`✅ Found query parameter '${param}':`, query);
      break;
    }
  }
  
  if (!query) {
    console.log('❌ No query found in URL');
    return null;
  }
  
  // Check if query contains bad keywords
  const lowerQuery = query.toLowerCase();
  for (const keyword of allBlockedKeywords) {
    if (lowerQuery.includes(keyword.toLowerCase())) {
      console.log(`🚫 BLOCKED! Found keyword: "${keyword}" in query: "${query}"`);
      return { type: 'search', query: query, keyword: keyword };
    }
  }
  
  console.log('✅ Query is safe:', query);
  return null;
}

// Set up the web request listener
browser.webRequest.onBeforeRequest.addListener(
  function(details) {
    console.log(`📡 Intercepted request: ${details.type} - ${details.url.substring(0, 100)}...`);
    
    // Only check main frame requests (not images, scripts, etc.)
    if (details.type !== 'main_frame') {
      // But also check downloads
      if (details.type === 'other' || details.type === 'object') {
        const browserType = isBrowserDownload(details.url);
        if (browserType) {
          console.log('🛑 BLOCKING BROWSER DOWNLOAD!');
          
          browser.storage.local.set({ 
            blockedType: 'browser',
            blockedBrowser: browserType,
            timestamp: Date.now()
          });
          
          const redirectUrl = browser.runtime.getURL('blocked.html');
          return { redirectUrl: redirectUrl };
        }
      }
      return {};
    }
    
    const blockResult = checkUrl(details.url);
    
    if (blockResult) {
      console.log('🛑 BLOCKING REQUEST!', blockResult);
      
      // Save the blocked info
      if (blockResult.type === 'search') {
        browser.storage.local.set({ 
          blockedType: 'search',
          blockedQuery: blockResult.query,
          timestamp: Date.now()
        });
      } else if (blockResult.type === 'browser') {
        browser.storage.local.set({ 
          blockedType: 'browser',
          blockedBrowser: blockResult.browser,
          timestamp: Date.now()
        });
      }
      
      const redirectUrl = browser.runtime.getURL('blocked.html');
      console.log('↪️ Redirecting to:', redirectUrl);
      
      return {
        redirectUrl: redirectUrl
      };
    }
    
    return {};
  },
  {
    urls: ["*://*/*"],
    types: ["main_frame", "sub_frame", "other", "object"]
  },
  ["blocking"]
);

// Also monitor downloads specifically
browser.webRequest.onBeforeRequest.addListener(
  function(details) {
    console.log('📥 Download intercepted:', details.url);
    
    const browserType = isBrowserDownload(details.url);
    if (browserType) {
      console.log('🛑 BLOCKING BROWSER DOWNLOAD!');
      
      browser.storage.local.set({ 
        blockedType: 'browser',
        blockedBrowser: browserType,
        timestamp: Date.now()
      });
      
      // Cancel the download
      return { cancel: true };
    }
    
    return {};
  },
  {
    urls: [
      "*://*.google.com/*chrome*",
      "*://*.microsoft.com/*edge*",
      "*://*.opera.com/*",
      "*://*.brave.com/*",
      "*://*.vivaldi.com/*",
      "*://*.torproject.org/*",
      "*://*.mozilla.org/*firefox*",
      "*://*/*.exe",
      "*://*/*.msi",
      "*://*/*.dmg"
    ],
    types: ["xmlhttprequest", "object", "other"]
  },
  ["blocking"]
);

// Test message to confirm script loaded
console.log('✅ Safe Browser Extension loaded successfully!');
console.log('📋 Monitoring these keywords:', allBlockedKeywords);
console.log('🌐 Blocking these browsers:', browserDownloadPatterns.map(b => b.name));

// Handle messages from popup
browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('📨 Message received:', request);
  
  if (request.action === 'checkQuery') {
    const query = request.query.toLowerCase();
    const isBlocked = allBlockedKeywords.some(keyword => 
      query.includes(keyword.toLowerCase())
    );
    console.log(`🔍 Popup test - Query: "${request.query}" - Blocked: ${isBlocked}`);
    sendResponse({ blocked: isBlocked });
  } else if (request.action === 'getBlockedKeywords') {
    sendResponse({ keywords: allBlockedKeywords });
  } else if (request.action === 'addKeyword') {
    allBlockedKeywords.push(request.keyword.toLowerCase());
    console.log('➕ Added keyword:', request.keyword);
    sendResponse({ success: true });
  }
  return true;
});