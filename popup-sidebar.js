// TabMind Extension - Sidebar Version JavaScript
// This file contains all the JavaScript functionality for the sidebar popup

// Demo data
const demoData = {
    tabs: [
        { title: "Linear - Sprint Planning", domain: "linear.app", category: "work", tags: ["project-management", "planning"], priority: "high" },
        { title: "GitHub - React Beautiful DnD", domain: "github.com", category: "learning", tags: ["development", "react", "ui"], priority: "medium" },
        { title: "React Documentation", domain: "react.dev", category: "learning", tags: ["documentation", "react", "reference"], priority: "medium" },
        { title: "TypeScript Handbook", domain: "typescriptlang.org", category: "learning", tags: ["typescript", "programming"], priority: "low" },
        { title: "Amazon - Wireless Headphones", domain: "amazon.com", category: "shopping", tags: ["electronics", "headphones"], priority: "low" },
        { title: "Best Laptop Bags 2024", domain: "wirecutter.nytimes.com", category: "shopping", tags: ["laptop", "accessories", "review"], priority: "low" },
        { title: "Daycare Center - Little Sprouts", domain: "littlesproutsacademy.com", category: "parenting", tags: ["family-planning", "childcare"], priority: "high" },
        { title: "BabyCenter - 6 Month Development", domain: "babycenter.com", category: "parenting", tags: ["family-planning", "development"], priority: "medium" },
        { title: "Chase Bank - Account Overview", domain: "chase.com", category: "finance", tags: ["financial-planning", "banking"], priority: "medium" },
        { title: "MyChart - Doctor Appointment", domain: "mychart.healthcare.org", category: "health", tags: ["medical", "appointment"], priority: "high" }
    ],
    categories: {
        work: { name: "Work", count: 1, color: "#8b5cf6" },
        learning: { name: "Learning", count: 3, color: "#8b5cf6" },
        shopping: { name: "Shopping", count: 2, color: "#ec4899" },
        parenting: { name: "Parenting", count: 2, color: "#f97316" },
        finance: { name: "Finance", count: 1, color: "#84cc16" },
        health: { name: "Health", count: 1, color: "#ef4444" }
    }
};

let currentTabs = [];
let filteredTabs = [];
let currentView = 'mindmap';

// Initialize the sidebar when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initializeSidebar();
    setupEventListeners();
    showDemo(); // Start with demo data
});

function initializeSidebar() {
    console.log('TabMind Sidebar initialized');
}

function setupEventListeners() {
    // Main action buttons
    const captureBtn = document.getElementById('capture-btn');
    const analyzeBtn = document.getElementById('analyze-btn');
    
    if (captureBtn) {
        captureBtn.addEventListener('click', captureTabs);
    }
    
    if (analyzeBtn) {
        analyzeBtn.addEventListener('click', analyzeTabs);
    }
    
    // Search functionality
    const mainSearch = document.getElementById('main-search');
    const rightSearch = document.getElementById('right-search');
    
    if (mainSearch) {
        mainSearch.addEventListener('input', handleMainSearch);
    }
    
    if (rightSearch) {
        rightSearch.addEventListener('input', handleRightSearch);
    }
    
    // Navigation items
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
        item.addEventListener('click', handleNavigation);
    });
    
    // View toggle
    const toggleBtns = document.querySelectorAll('.toggle-btn');
    toggleBtns.forEach(btn => {
        btn.addEventListener('click', handleViewToggle);
    });
}

// Capture tabs function
async function captureTabs() {
    try {
        showLoading();
        const tabs = await chrome.tabs.query({});
        currentTabs = tabs;
        filteredTabs = tabs;
        displayTabs(tabs);
    } catch (error) {
        console.error('Error capturing tabs:', error);
        showError('Could not capture tabs. Make sure the extension has proper permissions.');
    }
}

// Analyze tabs function
async function analyzeTabs() {
    try {
        showLoading();
        const tabs = await chrome.tabs.query({});
        const categorizedTabs = await categorizeTabs(tabs);
        currentTabs = categorizedTabs;
        filteredTabs = categorizedTabs;
        displayTabs(categorizedTabs);
    } catch (error) {
        console.error('Error analyzing tabs:', error);
        showError('Could not analyze tabs. Make sure the extension has proper permissions.');
    }
}

// Show demo data
function showDemo() {
    currentTabs = demoData.tabs;
    filteredTabs = demoData.tabs;
    displayTabs(demoData.tabs);
}

// Display tabs in both main content and right sidebar
function displayTabs(tabs) {
    displayMainContent(tabs);
    displayRightSidebar(tabs);
}

// Display main content (mind-map view)
function displayMainContent(tabs) {
    const contentArea = document.getElementById('content-area');
    
    if (tabs.length === 0) {
        contentArea.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📂</div>
                <div class="empty-title">No tabs found</div>
                <div class="empty-description">Click "Capture Tabs" to analyze your open browser tabs</div>
            </div>
        `;
        return;
    }
    
    // Group tabs by category
    const groupedTabs = groupTabsByCategory(tabs);
    
    let html = '<div class="categories-grid">';
    
    Object.entries(groupedTabs).forEach(([categoryId, categoryData]) => {
        const category = categoryData.category;
        const categoryTabs = categoryData.tabs;
        
        html += `
            <div class="category-card">
                <div class="category-header" style="border-left: 4px solid ${category.color || '#6b7280'}">
                    <div>
                        <div class="category-title">${category.name}</div>
                        <div class="category-count">${categoryTabs.length} tabs</div>
                    </div>
                </div>
                <div class="category-tabs">
        `;
        
        categoryTabs.forEach(tab => {
            html += createTabItem(tab);
        });
        
        html += `
                </div>
            </div>
        `;
    });
    
    html += '</div>';
    contentArea.innerHTML = html;
}

// Display right sidebar (compact list view)
function displayRightSidebar(tabs) {
    const rightContent = document.getElementById('right-content');
    
    if (tabs.length === 0) {
        rightContent.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📋</div>
                <div class="empty-title">No saved tabs</div>
                <div class="empty-description">Your organized tabs will appear here</div>
            </div>
        `;
        return;
    }
    
    // Group tabs by category
    const groupedTabs = groupTabsByCategory(tabs);
    
    let html = '';
    
    Object.entries(groupedTabs).forEach(([categoryId, categoryData]) => {
        const category = categoryData.category;
        const categoryTabs = categoryData.tabs;
        
        html += `
            <div class="category-section">
                <div class="category-section-header">
                    <div class="category-section-title">${category.name}</div>
                    <div class="category-section-count">(${categoryTabs.length})</div>
                </div>
                <div class="category-section-tabs">
        `;
        
        categoryTabs.forEach(tab => {
            html += createCompactTabItem(tab);
        });
        
        html += `
                </div>
            </div>
        `;
    });
    
    rightContent.innerHTML = html;
}

// Group tabs by category
function groupTabsByCategory(tabs) {
    const grouped = {};
    
    tabs.forEach(tab => {
        const categoryId = tab.category || 'uncategorized';
        const categoryName = tab.categoryName || demoData.categories[categoryId]?.name || categoryId;
        const categoryColor = tab.categoryColor || demoData.categories[categoryId]?.color || '#6b7280';
        
        if (!grouped[categoryId]) {
            grouped[categoryId] = {
                category: { name: categoryName, color: categoryColor },
                tabs: []
            };
        }
        
        grouped[categoryId].tabs.push(tab);
    });
    
    return grouped;
}

// Create tab item for main content
function createTabItem(tab) {
    const priority = tab.priority || 'normal';
    const tags = tab.tags || [];
    
    return `
        <div class="tab-item" data-tab-id="${tab.id}">
            <img src="${tab.favicon || `https://www.google.com/s2/favicons?domain=${tab.domain}&sz=16`}" 
                 class="tab-favicon">
            <div class="tab-content">
                <div class="tab-title">${tab.title}</div>
                <div class="tab-domain">${tab.domain}</div>
                <div class="tab-meta">
                    ${tags.map(tag => `<span class="tag ${tag}">${tag.replace('-', ' ')}</span>`).join('')}
                    ${priority !== 'normal' ? `<span class="priority-indicator ${priority}">${priority.toUpperCase()}</span>` : ''}
                </div>
            </div>
        </div>
    `;
}

// Create compact tab item for right sidebar
function createCompactTabItem(tab) {
    const priority = tab.priority || 'normal';
    const tags = tab.tags || [];
    
    return `
        <div class="compact-tab-item" data-tab-id="${tab.id}">
            <img src="${tab.favicon || `https://www.google.com/s2/favicons?domain=${tab.domain}&sz=12`}" 
                 class="compact-tab-favicon">
            <div class="compact-tab-content">
                <div class="compact-tab-title">${tab.title}</div>
                <div class="compact-tab-domain">${tab.domain}</div>
                <div class="compact-tab-meta">
                    ${tags.slice(0, 2).map(tag => `<span class="compact-tag ${tag}">${tag.replace('-', ' ')}</span>`).join('')}
                    ${tags.length > 2 ? `<span class="compact-tag">+${tags.length - 2}</span>` : ''}
                </div>
            </div>
        </div>
    `;
}

// Handle main search
function handleMainSearch(event) {
    const query = event.target.value.toLowerCase();
    if (query === '') {
        filteredTabs = currentTabs;
    } else {
        filteredTabs = currentTabs.filter(tab => 
            tab.title.toLowerCase().includes(query) ||
            tab.domain.toLowerCase().includes(query) ||
            (tab.tags && tab.tags.some(tag => tag.toLowerCase().includes(query)))
        );
    }
    displayTabs(filteredTabs);
}

// Handle right sidebar search
function handleRightSearch(event) {
    const query = event.target.value.toLowerCase();
    // This would filter the right sidebar content
    console.log('Right search:', query);
}

// Handle navigation clicks
function handleNavigation(event) {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => item.classList.remove('active'));
    event.currentTarget.classList.add('active');
    
    const navText = event.currentTarget.querySelector('.nav-text').textContent;
    console.log('Navigation clicked:', navText);
}

// Handle view toggle
function handleViewToggle(event) {
    const toggleBtns = document.querySelectorAll('.toggle-btn');
    toggleBtns.forEach(btn => {
        btn.classList.remove('active');
        btn.classList.add('inactive');
    });
    
    event.currentTarget.classList.remove('inactive');
    event.currentTarget.classList.add('active');
    
    const view = event.currentTarget.textContent.toLowerCase();
    console.log('View changed to:', view);
}

// Show loading state
function showLoading() {
    const contentArea = document.getElementById('content-area');
    const rightContent = document.getElementById('right-content');
    
    contentArea.innerHTML = `
        <div class="loading">
            <div class="loading-spinner"></div>
            <span>Analyzing your tabs...</span>
        </div>
    `;
    
    rightContent.innerHTML = `
        <div class="loading">
            <div class="loading-spinner"></div>
            <span>Loading...</span>
        </div>
    `;
}

// Show error state
function showError(message) {
    const contentArea = document.getElementById('content-area');
    contentArea.innerHTML = `
        <div class="empty-state">
            <div class="empty-icon">❌</div>
            <div class="empty-title">Error</div>
            <div class="empty-description">${message}</div>
        </div>
    `;
}

// AI Categorization function (same as before)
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
        { id: 'work', name: 'Work', color: '#8b5cf6', keywords: [
            'slack', 'teams', 'zoom', 'meet', 'calendar', 'gmail', 'outlook',
            'jira', 'asana', 'trello', 'notion', 'confluence', 'github', 'gitlab',
            'linkedin', 'indeed', 'glassdoor', 'workday', 'hr', 'payroll',
            'office', 'workplace', 'business', 'corporate', 'enterprise',
            'project', 'task', 'assignment', 'deadline', 'meeting', 'conference'
        ]},
        { id: 'learning', name: 'Learning', color: '#8b5cf6', keywords: [
            'coursera', 'udemy', 'edx', 'khan', 'youtube', 'tutorial', 'course',
            'learn', 'study', 'education', 'academy', 'university', 'college',
            'documentation', 'stackoverflow', 'medium', 'dev.to', 'blog',
            'training', 'certification', 'skill', 'knowledge', 'research',
            'book', 'article', 'guide', 'manual', 'reference'
        ]},
        { id: 'shopping', name: 'Shopping', color: '#ec4899', keywords: [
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

