// Content script for additional protection and monitoring
(function() {
    'use strict';
    
    // List of inappropriate keywords for content filtering
    const contentKeywords = [
        'sex', 'porn', 'xxx', 'nude', 'naked', 'adult',
        'drugs', 'violence', 'gore', 'suicide', 'self harm',
        'weapons', 'guns', 'explosives'
    ];
    
    // Function to check if text contains inappropriate content
    function containsInappropriateContent(text) {
        const lowerText = text.toLowerCase();
        return contentKeywords.some(keyword => {
            const regex = new RegExp(`\\b${keyword}\\b`, 'i');
            return regex.test(lowerText);
        });
    }
    
    // Monitor dynamic content changes (for SPAs and AJAX content)
    const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
            if (mutation.type === 'childList') {
                mutation.addedNodes.forEach(function(node) {
                    if (node.nodeType === Node.TEXT_NODE) {
                        checkTextNode(node);
                    } else if (node.nodeType === Node.ELEMENT_NODE) {
                        checkElement(node);
                    }
                });
            }
        });
    });
    
    // Check text nodes for inappropriate content
    function checkTextNode(node) {
        if (node.textContent && containsInappropriateContent(node.textContent)) {
            // Create a replacement node
            const span = document.createElement('span');
            span.style.backgroundColor = '#ffcccc';
            span.style.color = '#cc0000';
            span.style.padding = '2px 5px';
            span.style.borderRadius = '3px';
            span.textContent = '[Content Filtered]';
            
            // Replace the text node
            if (node.parentNode) {
                node.parentNode.replaceChild(span, node);
            }
        }
    }
    
    // Check elements for inappropriate content
    function checkElement(element) {
        // Skip script and style elements
        if (element.tagName === 'SCRIPT' || element.tagName === 'STYLE') {
            return;
        }
        
        // Check alt text, titles, and other attributes
        const attributes = ['alt', 'title', 'placeholder', 'aria-label'];
        attributes.forEach(attr => {
            const value = element.getAttribute(attr);
            if (value && containsInappropriateContent(value)) {
                element.setAttribute(attr, '[Content Filtered]');
            }
        });
        
        // Check text content of the element
        const walker = document.createTreeWalker(
            element,
            NodeFilter.SHOW_TEXT,
            null,
            false
        );
        
        const textNodes = [];
        let node;
        while (node = walker.nextNode()) {
            textNodes.push(node);
        }
        
        textNodes.forEach(checkTextNode);
    }
    
    // Monitor form submissions
    function monitorForms() {
        document.addEventListener('submit', function(e) {
            const form = e.target;
            const inputs = form.querySelectorAll('input[type="text"], input[type="search"], textarea');
            
            for (let input of inputs) {
                if (containsInappropriateContent(input.value)) {
                    e.preventDefault();
                    
                    // Show warning message
                    const warning = document.createElement('div');
                    warning.style.cssText = `
                        position: fixed;
                        top: 50%;
                        left: 50%;
                        transform: translate(-50%, -50%);
                        background-color: #fff;
                        border: 2px solid #f44336;
                        padding: 20px;
                        border-radius: 10px;
                        box-shadow: 0 4px 8px rgba(0,0,0,0.2);
                        z-index: 10000;
                        max-width: 400px;
                        text-align: center;
                    `;
                    
                    warning.innerHTML = `
                        <h2 style="color: #f44336; margin: 0 0 10px 0;">⚠️ Content Blocked</h2>
                        <p style="margin: 0 0 15px 0;">This search contains inappropriate content and has been blocked.</p>
                        <button onclick="this.parentElement.remove()" style="
                            background-color: #4CAF50;
                            color: white;
                            border: none;
                            padding: 10px 20px;
                            border-radius: 5px;
                            cursor: pointer;
                            font-size: 16px;
                        ">OK</button>
                    `;
                    
                    document.body.appendChild(warning);
                    
                    // Clear the input
                    input.value = '';
                    
                    return;
                }
            }
        }, true);
    }
    
    // Initialize protection when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initialize);
    } else {
        initialize();
    }
    
    function initialize() {
        // Check existing content
        checkElement(document.body);
        
        // Start observing for new content
        observer.observe(document.body, {
            childList: true,
            subtree: true
        });
        
        // Monitor form submissions
        monitorForms();
    }
    
    // Listen for messages from the background script
    browser.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'checkPage') {
            // Perform a page-wide content check
            const pageText = document.body.innerText || document.body.textContent || '';
            const hasInappropriateContent = containsInappropriateContent(pageText);
            sendResponse({ inappropriate: hasInappropriateContent });
        }
        return true;
    });
})();