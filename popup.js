// Test button functionality
document.getElementById('testButton').addEventListener('click', async () => {
    const testInput = document.getElementById('testInput');
    const resultDiv = document.getElementById('testResult');
    const query = testInput.value.trim();
    
    if (!query) {
        resultDiv.style.display = 'none';
        return;
    }
    
    // Send message to background script to check the query
    const response = await browser.runtime.sendMessage({
        action: 'checkQuery',
        query: query
    });
    
    resultDiv.style.display = 'block';
    
    if (response.blocked) {
        resultDiv.className = 'result blocked';
        resultDiv.textContent = '❌ This search would be blocked - inappropriate content detected';
    } else {
        resultDiv.className = 'result safe';
        resultDiv.textContent = '✅ This search is safe and would be allowed';
    }
});

// Add keyword functionality
document.getElementById('addButton').addEventListener('click', async () => {
    const keywordInput = document.getElementById('keywordInput');
    const keyword = keywordInput.value.trim();
    
    if (!keyword) {
        return;
    }
    
    const response = await browser.runtime.sendMessage({
        action: 'addKeyword',
        keyword: keyword
    });
    
    if (response.success) {
        keywordInput.value = '';
        loadKeywords(); // Refresh the keyword list
        
        // Show success message
        const resultDiv = document.getElementById('testResult');
        resultDiv.style.display = 'block';
        resultDiv.className = 'result safe';
        resultDiv.textContent = '✅ Keyword added successfully!';
        
        setTimeout(() => {
            resultDiv.style.display = 'none';
        }, 3000);
    } else {
        // Show error message
        const resultDiv = document.getElementById('testResult');
        resultDiv.style.display = 'block';
        resultDiv.className = 'result blocked';
        resultDiv.textContent = '❌ ' + (response.message || 'Failed to add keyword');
        
        setTimeout(() => {
            resultDiv.style.display = 'none';
        }, 3000);
    }
});

// Load and display sample keywords
async function loadKeywords() {
    const response = await browser.runtime.sendMessage({
        action: 'getBlockedKeywords'
    });
    
    const keywordList = document.getElementById('keywordList');
    const sampleKeywords = response.keywords.slice(0, 10); // Show only first 10 as sample
    
    keywordList.innerHTML = sampleKeywords
        .map(keyword => `<span class="keyword-item">${keyword}</span>`)
        .join(' ');
    
    if (response.keywords.length > 10) {
        keywordList.innerHTML += `<span class="keyword-item">... and ${response.keywords.length - 10} more</span>`;
    }
}

// Enter key support for inputs
document.getElementById('testInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('testButton').click();
    }
});

document.getElementById('keywordInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('addButton').click();
    }
});

// Load keywords when popup opens
loadKeywords();