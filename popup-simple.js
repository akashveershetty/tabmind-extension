// TabMind Extension - Popup JavaScript
// This file contains all the JavaScript functionality for the simple popup

// Demo data
const demoData = {
    tabs: [
        { title: "Slack - Team Communication", domain: "app.slack.com", category: "work", tags: ["urgent", "meeting"] },
        { title: "GitHub - React Project", domain: "github.com", category: "work", tags: ["project-work"] },
        { title: "React Documentation", domain: "reactjs.org", category: "learning", tags: ["knowledge-building"] },
        { title: "Coursera - ML Course", domain: "coursera.org", category: "learning", tags: ["knowledge-building"] },
        { title: "Amazon - Headphones", domain: "amazon.com", category: "shopping", tags: ["shopping"] },
        { title: "Daycare Center", domain: "littlesproutsacademy.com", category: "parenting", tags: ["family-planning", "urgent"] },
        { title: "Booking.com - Paris Hotel", domain: "booking.com", category: "travel", tags: ["entertainment"] },
        { title: "YouTube - React Tutorial", domain: "youtube.com", category: "social", tags: ["knowledge-building"] },
        { title: "Chase Bank", domain: "chase.com", category: "finance", tags: ["financial-planning", "important"] },
        { title: "MyChart - Doctor Appointment", domain: "mychart.healthcare.org", category: "health", tags: ["important"] }
    ],
    categories: {
        work: { name: "Work", count: 2 },
        learning: { name: "Learning", count: 2 },
        shopping: { name: "Shopping", count: 1 },
        parenting: { name: "Parenting", count: 1 },
        travel: { name: "Travel", count: 1 },
        social: { name: "Social", count: 1 },
        finance: { name: "Finance", count: 1 },
        health: { name: "Health", count: 1 }
    }
};

// Analyze tabs function
async function analyzeTabs() {
    try {
        const tabs = await chrome.tabs.query({});
        const categorizedTabs = await categorizeTabs(tabs);
        displayResults(categorizedTabs.slice(0, 10), "AI Categorized Browser Tabs");
    } catch (error) {
        document.getElementById('results').innerHTML = `
            <div class="results">
                <h3>❌ Error</h3>
                <p>Could not access browser tabs. Make sure the extension has proper permissions.</p>
                <p><strong>Error:</strong> ${error.message}</p>
            </div>
        `;
    }
}

// AI Categorization function
async function categorizeTabs(tabs) {
    return tabs.map(tab => {
        const { title, url, domain } = tab;
        const text = `${title} ${url} ${domain}`.toLowerCase();
        
        // Determine category
        const category = inferCategory(text, title, url);
        const tags = generateTags(text, title, url);
        const priority = determinePriority(tags, text);
        
        return {
            id: tab.id,
            title: tab.title,
            url: tab.url,
            domain: extractDomain(tab.url),
            favicon: tab.favIconUrl || getDefaultFavicon(tab.url),
            category: category.id,
            categoryName: category.name,
            categoryColor: category.color,
            tags: tags,
            priority: priority,
            lastAccessed: Date.now()
        };
    });
}

// Extract domain from URL
function extractDomain(url) {
    try {
        const urlObj = new URL(url);
        return urlObj.hostname.replace('www.', '');
    } catch {
        return 'unknown';
    }
}

// Get default favicon
function getDefaultFavicon(url) {
    try {
        const domain = extractDomain(url);
        return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
    } catch {
        return 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23666"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>';
    }
}

// Infer category based on content
function inferCategory(text, title, url) {
    const categories = [
        { id: 'work', name: 'Work', color: '#f59e0b', keywords: [
            'slack', 'teams', 'zoom', 'meet', 'calendar', 'gmail', 'outlook',
            'jira', 'asana', 'trello', 'notion', 'confluence', 'github', 'gitlab',
            'linkedin', 'indeed', 'glassdoor', 'workday', 'hr', 'payroll',
            'office', 'workplace', 'business', 'corporate', 'enterprise',
            'project', 'task', 'assignment', 'deadline', 'meeting', 'conference'
        ]},
        { id: 'learning', name: 'Learning', color: '#10b981', keywords: [
            'coursera', 'udemy', 'edx', 'khan', 'youtube', 'tutorial', 'course',
            'learn', 'study', 'education', 'academy', 'university', 'college',
            'documentation', 'stackoverflow', 'medium', 'dev.to', 'blog',
            'training', 'certification', 'skill', 'knowledge', 'research',
            'book', 'article', 'guide', 'manual', 'reference'
        ]},
        { id: 'shopping', name: 'Shopping', color: '#8b5cf6', keywords: [
            'amazon', 'ebay', 'shopify', 'etsy', 'walmart', 'target', 'best buy',
            'shopping', 'buy', 'purchase', 'cart', 'checkout', 'store', 'mall',
            'price', 'deal', 'sale', 'discount', 'coupon', 'product', 'item',
            'order', 'shipping', 'delivery', 'payment', 'billing'
        ]},
        { id: 'parenting', name: 'Parenting', color: '#f97316', keywords: [
            'baby', 'toddler', 'kids', 'parenting', 'daycare', 'school', 'toys',
            'childcare', 'family', 'mom', 'dad', 'pregnancy', 'babycenter',
            'child', 'children', 'parent', 'family', 'nursery', 'kindergarten',
            'education', 'development', 'growth', 'health', 'safety'
        ]},
        { id: 'travel', name: 'Travel', color: '#06b6d4', keywords: [
            'booking', 'expedia', 'airbnb', 'hotels', 'flight', 'travel', 'trip',
            'vacation', 'airline', 'hotel', 'resort', 'destination', 'tourism',
            'ticket', 'reservation', 'itinerary', 'passport', 'visa', 'luggage',
            'airport', 'train', 'bus', 'car rental', 'cruise', 'adventure'
        ]},
        { id: 'social', name: 'Social', color: '#ec4899', keywords: [
            'facebook', 'instagram', 'twitter', 'tiktok', 'snapchat', 'reddit',
            'netflix', 'youtube', 'spotify', 'twitch', 'discord', 'social',
            'chat', 'message', 'post', 'share', 'like', 'follow', 'friend',
            'community', 'group', 'forum', 'discussion', 'comment'
        ]},
        { id: 'finance', name: 'Finance', color: '#84cc16', keywords: [
            'bank', 'banking', 'credit', 'debit', 'loan', 'mortgage', 'investment',
            'finance', 'money', 'budget', 'expense', 'income', 'tax', 'insurance',
            'retirement', 'savings', 'account', 'payment', 'transaction', 'financial'
        ]},
        { id: 'health', name: 'Health', color: '#ef4444', keywords: [
            'health', 'medical', 'doctor', 'hospital', 'clinic', 'pharmacy',
            'medicine', 'treatment', 'therapy', 'fitness', 'exercise', 'wellness',
            'diet', 'nutrition', 'mental health', 'counseling', 'therapy'
        ]},
        { id: 'entertainment', name: 'Entertainment', color: '#a855f7', keywords: [
            'movie', 'film', 'tv', 'television', 'show', 'series', 'episode',
            'music', 'song', 'album', 'artist', 'concert', 'game', 'gaming',
            'sport', 'sports', 'news', 'magazine', 'book', 'novel', 'story'
        ]}
    ];

    // Find the best matching category
    let bestCategory = { id: 'uncategorized', name: 'Uncategorized', color: '#6b7280' };
    let bestScore = 0;

    for (const category of categories) {
        const score = calculateCategoryScore(text, category.keywords);
        if (score > bestScore) {
            bestScore = score;
            bestCategory = category;
        }
    }

    return bestCategory;
}

// Calculate category score
function calculateCategoryScore(text, keywords) {
    let score = 0;
    const words = text.split(/\s+/);
    
    for (const keyword of keywords) {
        if (words.some(word => word.includes(keyword))) {
            score += 1;
        }
    }
    
    // Normalize score based on text length
    return score / Math.max(words.length, 1);
}

// Generate tags based on content
function generateTags(text, title, url) {
    const tags = [];

    // Priority tags
    if (matchesKeywords(text, ['urgent', 'asap', 'immediately', 'now'])) {
        tags.push('urgent');
    }

    if (matchesKeywords(text, ['important', 'critical', 'priority', 'essential'])) {
        tags.push('important');
    }

    if (matchesKeywords(text, ['meeting', 'call', 'interview', 'presentation', 'demo'])) {
        tags.push('meeting');
    }

    if (matchesKeywords(text, ['deadline', 'due', 'expires', 'expiry', 'end date'])) {
        tags.push('deadline');
    }

    // Content-based tags
    if (matchesKeywords(text, ['learn', 'study', 'tutorial', 'course', 'education', 'training'])) {
        tags.push('knowledge-building');
    }

    if (matchesKeywords(text, ['money', 'finance', 'budget', 'investment', 'banking', 'financial'])) {
        tags.push('financial-planning');
    }

    if (matchesKeywords(text, ['daycare', 'school', 'childcare', 'kids', 'family', 'parenting'])) {
        tags.push('family-planning');
    }

    if (matchesKeywords(text, ['news', 'article', 'blog', 'read', 'information', 'report'])) {
        tags.push('reading');
    }

    if (matchesKeywords(text, ['project', 'task', 'todo', 'work', 'assignment', 'job'])) {
        tags.push('project-work');
    }

    if (matchesKeywords(text, ['research', 'investigate', 'analysis', 'study', 'explore'])) {
        tags.push('research');
    }

    if (matchesKeywords(text, ['buy', 'purchase', 'shop', 'shopping', 'store', 'product'])) {
        tags.push('shopping');
    }

    if (matchesKeywords(text, ['movie', 'music', 'game', 'entertainment', 'fun', 'leisure'])) {
        tags.push('entertainment');
    }

    return [...new Set(tags)]; // Remove duplicates
}

// Check if text matches keywords
function matchesKeywords(text, keywords) {
    return keywords.some(keyword => text.includes(keyword));
}

// Determine priority based on tags and content
function determinePriority(tags, text) {
    // High priority tags
    if (tags.some(tag => ['urgent', 'deadline', 'meeting'].includes(tag))) {
        return 'high';
    }

    // Medium priority tags
    if (tags.some(tag => ['important', 'financial-planning', 'family-planning', 'project-work'].includes(tag))) {
        return 'medium';
    }

    // Check for time-sensitive indicators
    if (matchesKeywords(text, ['today', 'tomorrow', 'this week', 'asap'])) {
        return 'high';
    }

    return 'normal';
}

// Show demo function
function showDemo() {
    displayResults(demoData.tabs, "Demo Data - AI Categorized Tabs");
    showStats();
}

// Display results function
function displayResults(tabs, title) {
    const resultsDiv = document.getElementById('results');
    
    let html = `
        <div class="results">
            <h3>${title}</h3>
            <div class="stats">
                <div class="stat-item">
                    <div class="stat-number">${tabs.length}</div>
                    <div class="stat-label">Total Tabs</div>
                </div>
                <div class="stat-item">
                    <div class="stat-number">${new Set(tabs.map(t => t.category)).size}</div>
                    <div class="stat-label">Categories</div>
                </div>
                <div class="stat-item">
                    <div class="stat-number">${new Set(tabs.flatMap(t => t.tags || [])).size}</div>
                    <div class="stat-label">Tags</div>
                </div>
            </div>
            <ul class="tab-list">
    `;
    
    tabs.forEach(tab => {
        const category = tab.category || 'uncategorized';
        const categoryName = tab.categoryName || demoData.categories[category]?.name || category;
        const priority = tab.priority || 'normal';
        
        html += `
            <li class="tab-item ${priority === 'high' ? 'urgent' : priority === 'medium' ? 'high-priority' : ''}">
                <img src="${tab.favicon || `https://www.google.com/s2/favicons?domain=${tab.domain}&sz=16`}" 
                     class="tab-favicon">
                <div class="tab-content">
                    <div class="tab-title">${tab.title}</div>
                    <div class="tab-domain">${tab.domain}</div>
                    <div class="tab-meta">
                        <span class="category ${category}" style="background-color: ${tab.categoryColor || '#6b7280'}20; color: ${tab.categoryColor || '#6b7280'}">${categoryName}</span>
                        ${(tab.tags || []).map(tag => `<span class="tag ${tag}">${tag.replace('-', ' ')}</span>`).join('')}
                        ${priority !== 'normal' ? `<span class="priority-indicator ${priority}">${priority.toUpperCase()}</span>` : ''}
                    </div>
                </div>
            </li>
        `;
    });
    
    html += `
            </ul>
        </div>
    `;
    
    resultsDiv.innerHTML = html;
    
    // Add error handling for favicon images
    const favicons = resultsDiv.querySelectorAll('.tab-favicon');
    favicons.forEach(img => {
        img.addEventListener('error', function() {
            this.style.display = 'none';
        });
    });
}

// Show stats function
function showStats() {
    // This would show more detailed statistics in the full version
    console.log('Demo stats:', demoData);
}

// Initialize the popup when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    // Add event listeners to buttons
    const analyzeButton = document.getElementById('analyze-btn');
    const demoButton = document.getElementById('demo-btn');
    
    if (analyzeButton) {
        analyzeButton.addEventListener('click', analyzeTabs);
    }
    
    if (demoButton) {
        demoButton.addEventListener('click', showDemo);
    }
    
    // Initialize with demo data
    showDemo();
});
