// TabMind - OpenAI Powered Side Panel
// This version uses OpenAI API for intelligent tab categorization

// Global variables
let categorizedTabs = [];
let customCategories = [];
let isSignedIn = false;
let isSignUpMode = true;
let lastAnalyzedTime = null;

// DOM elements
const contentArea = document.getElementById('content-area');
const loadingState = document.getElementById('loading-state');
const refreshAnalyzeBtn = document.getElementById('refresh-analyze-btn');
const lastAnalyzed = document.getElementById('last-analyzed');
const openaiStatus = document.getElementById('openai-status');
const searchInput = document.getElementById('main-search');
const signupBar = document.getElementById('signup-bar');
const signupModal = document.getElementById('signup-modal');

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    loadInitialTabs();
    
    // Hide sign-up bar by default (can be toggled later)
    // To show sign-up bar: call showSignupBar() or toggleSignupBar()
    hideSignupBar();
});

function setupEventListeners() {
    refreshAnalyzeBtn.addEventListener('click', refreshAndAnalyze);
    searchInput.addEventListener('input', handleSearch);
    
    // Modal event listeners
    document.getElementById('open-signup-modal').addEventListener('click', openSignupModal);
    document.getElementById('close-modal').addEventListener('click', closeSignupModal);
    document.getElementById('toggle-mode').addEventListener('click', toggleSignupMode);
    
    // Sign up/in event listeners
    document.getElementById('google-signup').addEventListener('click', signUpWithGoogle);
    document.getElementById('apple-signup').addEventListener('click', signUpWithApple);
    document.getElementById('modal-signup').addEventListener('click', signUpWithEmail);
    document.getElementById('modal-signin').addEventListener('click', signInWithEmail);
    
    // Close modal when clicking overlay
    signupModal.addEventListener('click', (e) => {
        if (e.target === signupModal) {
            closeSignupModal();
        }
    });
    
    // Add event delegation for dynamically created buttons
    document.addEventListener('click', function(e) {
        // Edit category button
        if (e.target.classList.contains('edit-category-btn')) {
            e.stopPropagation(); // Prevent accordion toggle
            const categoryId = e.target.getAttribute('data-category-id');
            startEditCategory(categoryId);
        }
        
        // Delete category button
        if (e.target.classList.contains('delete-category-btn')) {
            e.stopPropagation(); // Prevent accordion toggle
            const categoryId = e.target.getAttribute('data-category-id');
            deleteCategory(categoryId);
        }
        
        // Save category edit button
        if (e.target.classList.contains('save-category-btn')) {
            const categoryId = e.target.getAttribute('data-category-id');
            saveCategoryEdit(categoryId);
        }
        
        // Cancel category edit button
        if (e.target.classList.contains('cancel-category-btn')) {
            const categoryId = e.target.getAttribute('data-category-id');
            cancelCategoryEdit(categoryId);
        }
        
        // Create category button removed as requested
        
        // Accordion toggle
        if (e.target.closest('.category-header')) {
            console.log('Category header clicked');
            // Don't toggle if clicking on action buttons
            if (e.target.closest('.category-actions')) {
                console.log('Clicked on action buttons, not toggling');
                return;
            }
            const categoryId = e.target.closest('.category-header').getAttribute('data-category-id');
            console.log('Category ID from click:', categoryId);
            toggleAccordion(categoryId);
        }
        
        // Open tab button
        if (e.target.classList.contains('open-tab-btn')) {
            const tabId = parseInt(e.target.getAttribute('data-tab-id'));
            openTab(tabId);
        }
        
        // Close tab button
        if (e.target.classList.contains('close-tab-btn')) {
            const tabId = parseInt(e.target.getAttribute('data-tab-id'));
            closeTab(tabId);
        }
        
        // Clickable tab (entire tab clickable)
        if (e.target.closest('.clickable-tab')) {
            const tabId = parseInt(e.target.closest('.clickable-tab').getAttribute('data-tab-id'));
            openTab(tabId);
        }
    });
    
    // Add event delegation for favicon error handling
    document.addEventListener('error', function(e) {
        if (e.target.classList.contains('tab-favicon')) {
            e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" fill="%23666"/></svg>';
        }
    }, true);
    
    // Load saved data
    loadSavedData();
}

async function loadInitialTabs() {
    showLoading();
    
    // Check OpenAI API key status
    await updateOpenAIStatus();
    
    try {
        await refreshAndAnalyze();
    } catch (error) {
        console.error('Error loading initial tabs:', error);
        showError('Failed to load tabs. Please try again.');
    }
}

async function refreshAndAnalyze() {
    showLoading();
    try {
        console.log('Starting refresh and analyze...');
        
        // Capture tabs
        const tabs = await captureTabs();
        console.log(`Captured ${tabs.length} tabs`);
        
        if (tabs.length === 0) {
            showEmptyState();
            return;
        }
        
        // Analyze tabs with OpenAI
        const analyzedTabs = await analyzeTabsWithOpenAI(tabs);
        console.log(`Analyzed ${analyzedTabs.length} tabs with OpenAI`);
        
        // Categorize tabs
        categorizedTabs = categorizeTabs(analyzedTabs);
        console.log(`Categorized into ${Object.keys(groupTabsByCategory(categorizedTabs)).length} categories`);
        
        // Display results
        displayResults(categorizedTabs);
        
        // Update last analyzed time
        lastAnalyzedTime = new Date();
        updateLastAnalyzedDisplay();
        
        // Save data
        saveChanges();
        
        console.log('Refresh and analyze completed successfully');
    } catch (error) {
        console.error('Error in refresh and analyze:', error);
        showError('Failed to analyze tabs. Please check your OpenAI API key and try again.');
    }
}

async function captureTabs() {
    return new Promise((resolve, reject) => {
        chrome.runtime.sendMessage({ action: 'captureTabs' }, (response) => {
            if (response && response.success) {
                resolve(response.tabs);
            } else {
                reject(new Error(response?.error || 'Failed to capture tabs'));
            }
        });
    });
}

async function analyzeTabsWithOpenAI(tabs) {
    try {
        console.log('Starting OpenAI analysis...');
        
        // Check if OpenAI API key is configured
        const apiKey = await getOpenAIAPIKey();
        if (!apiKey) {
            console.log('No OpenAI API key found, using fallback categorization');
            // Update status to show fallback mode
            updateOpenAIStatusDisplay('🔄 Using Fallback Categorization', 'openai-status warning');
            return analyzeTabsWithFallback(tabs);
        }
        
        // Update status to show AI analysis in progress
        updateOpenAIStatusDisplay('🤖 AI Analyzing...');
        
        // Prepare tab data for OpenAI
        const tabData = tabs.map(tab => ({
            title: tab.title,
            url: tab.url,
            domain: tab.domain
        }));
        
        // Create OpenAI prompt
        const prompt = createOpenAIPrompt(tabData);
        
        // Call OpenAI API
        const response = await callOpenAIAPI(apiKey, prompt);
        
        // Parse OpenAI response
        const analysis = parseOpenAIResponse(response);
        
        // Apply analysis to tabs
        const analyzedTabs = tabs.map((tab, index) => {
            const analysisResult = analysis[index] || {};
            return {
                ...tab,
                category: analysisResult.category || 'uncategorized',
                categoryName: analysisResult.categoryName || 'Uncategorized',
                categoryColor: analysisResult.categoryColor || '#6b7280',
                tags: analysisResult.tags || [],
                priority: analysisResult.priority || 'normal',
                summary: analysisResult.summary || 'No summary available',
                subCategory: analysisResult.subCategory || '',
                notes: analysisResult.notes || ''
            };
        });
        
        // Update status to show success
        updateOpenAIStatusDisplay('✅ AI Analysis Complete');
        
        return analyzedTabs;
        
    } catch (error) {
        console.error('OpenAI analysis failed:', error);
        console.log('Falling back to rule-based categorization');
        
        // Update status to show error and fallback
        updateOpenAIStatusDisplay('❌ AI Failed - Using Fallback', 'openai-status error');
        
        return analyzeTabsWithFallback(tabs);
    }
}

function createOpenAIPrompt(tabData) {
    return `You are an AI assistant that helps organize browser tabs into meaningful categories with sub-categories and summaries.

Analyze the following browser tabs and categorize them intelligently. For each tab, provide:
1. A category name (3-6 words, descriptive)
2. A category color (hex code, choose appropriate colors)
3. Relevant tags (2-4 tags, short and descriptive)
4. Priority level (low, normal, high, urgent)
5. A 5-word summary describing the tab's purpose
6. Sub-category (if applicable, especially for Projects)

Categories should be intuitive and useful for productivity. Special attention to:
- "Projects" category for work-related projects, side projects, personal projects
- Sub-categories within Projects like "Web Development", "Mobile App", "Research", "Design", "Marketing"
- Other categories: "Work & Productivity", "Learning & Education", "Entertainment", "Shopping", "Social Media", "News & Information", "Development Tools", "Finance & Banking"

Return your response as a JSON array where each object has: category, categoryName, categoryColor, tags (array), priority, summary, subCategory.

Tabs to analyze:
${JSON.stringify(tabData, null, 2)}

Respond with only the JSON array, no other text.`;
}

async function callOpenAIAPI(apiKey, prompt) {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
            'Authorization': `Bearer ${apiKey}`,
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            model: 'gpt-3.5-turbo',
            messages: [
                {
                    role: 'user',
                    content: prompt
                }
            ],
            max_tokens: 2000,
            temperature: 0.3
        })
    });
    
    if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status} ${response.statusText}`);
    }
    
    const data = await response.json();
    return data.choices[0].message.content;
}

function parseOpenAIResponse(response) {
    try {
        // Clean the response (remove any markdown formatting)
        const cleanResponse = response.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        return JSON.parse(cleanResponse);
    } catch (error) {
        console.error('Failed to parse OpenAI response:', error);
        throw new Error('Invalid response format from OpenAI');
    }
}

function analyzeTabsWithFallback(tabs) {
    console.log('Using fallback rule-based categorization');
    
    // Fallback to rule-based categorization if OpenAI fails
    const categories = {
        'work': { name: 'Work & Productivity', color: '#3b82f6' },
        'learning': { name: 'Learning & Education', color: '#10b981' },
        'entertainment': { name: 'Entertainment', color: '#8b5cf6' },
        'shopping': { name: 'Shopping', color: '#f59e0b' },
        'social': { name: 'Social Media', color: '#ec4899' },
        'news': { name: 'News & Information', color: '#06b6d4' },
        'development': { name: 'Development Tools', color: '#84cc16' },
        'finance': { name: 'Finance & Banking', color: '#f97316' },
        'projects': { name: 'Projects', color: '#f59e0b' }
    };
    
    const workKeywords = ['gmail', 'slack', 'notion', 'trello', 'asana', 'jira', 'confluence', 'teams', 'zoom', 'calendar', 'drive', 'docs', 'sheets', 'workplace', 'office', 'microsoft', 'google workspace'];
    const learningKeywords = ['youtube', 'coursera', 'udemy', 'khan', 'edx', 'tutorial', 'course', 'learn', 'education', 'academy', 'university', 'school', 'study', 'training'];
    const entertainmentKeywords = ['netflix', 'spotify', 'youtube', 'twitch', 'gaming', 'game', 'movie', 'music', 'entertainment', 'fun', 'hobby', 'leisure'];
    const shoppingKeywords = ['amazon', 'ebay', 'shop', 'buy', 'purchase', 'cart', 'checkout', 'store', 'marketplace', 'ecommerce', 'retail'];
    const socialKeywords = ['facebook', 'twitter', 'instagram', 'linkedin', 'tiktok', 'reddit', 'discord', 'social', 'community', 'chat', 'message'];
    const newsKeywords = ['news', 'cnn', 'bbc', 'reuters', 'article', 'blog', 'medium', 'substack', 'information', 'update', 'current'];
    const devKeywords = ['github', 'stackoverflow', 'developer', 'code', 'programming', 'api', 'documentation', 'dev', 'tech', 'software', 'coding'];
    const financeKeywords = ['bank', 'paypal', 'stripe', 'finance', 'money', 'investment', 'trading', 'crypto', 'bitcoin', 'wallet', 'payment'];
    const projectKeywords = ['project', 'portfolio', 'personal', 'side', 'hobby', 'build', 'create', 'develop', 'design', 'prototype', 'mvp', 'startup'];
    
    return tabs.map(tab => {
        const title = tab.title.toLowerCase();
        const domain = tab.domain.toLowerCase();
        const url = tab.url.toLowerCase();
        const text = `${title} ${domain} ${url}`;
        
        let category = 'uncategorized';
        let categoryName = 'Uncategorized';
        let categoryColor = '#6b7280';
        let tags = [];
        let priority = 'normal';
        
        if (workKeywords.some(keyword => text.includes(keyword))) {
            category = 'work';
            categoryName = categories.work.name;
            categoryColor = categories.work.color;
            tags = ['work', 'productivity'];
        } else if (learningKeywords.some(keyword => text.includes(keyword))) {
            category = 'learning';
            categoryName = categories.learning.name;
            categoryColor = categories.learning.color;
            tags = ['learning', 'education'];
        } else if (entertainmentKeywords.some(keyword => text.includes(keyword))) {
            category = 'entertainment';
            categoryName = categories.entertainment.name;
            categoryColor = categories.entertainment.color;
            tags = ['entertainment', 'leisure'];
        } else if (shoppingKeywords.some(keyword => text.includes(keyword))) {
            category = 'shopping';
            categoryName = categories.shopping.name;
            categoryColor = categories.shopping.color;
            tags = ['shopping', 'commerce'];
        } else if (socialKeywords.some(keyword => text.includes(keyword))) {
            category = 'social';
            categoryName = categories.social.name;
            categoryColor = categories.social.color;
            tags = ['social', 'community'];
        } else if (newsKeywords.some(keyword => text.includes(keyword))) {
            category = 'news';
            categoryName = categories.news.name;
            categoryColor = categories.news.color;
            tags = ['news', 'information'];
        } else if (devKeywords.some(keyword => text.includes(keyword))) {
            category = 'development';
            categoryName = categories.development.name;
            categoryColor = categories.development.color;
            tags = ['development', 'programming'];
        } else if (financeKeywords.some(keyword => text.includes(keyword))) {
            category = 'finance';
            categoryName = categories.finance.name;
            categoryColor = categories.finance.color;
            tags = ['finance', 'money'];
        } else if (projectKeywords.some(keyword => text.includes(keyword))) {
            category = 'projects';
            categoryName = categories.projects.name;
            categoryColor = categories.projects.color;
            tags = ['project', 'personal'];
        }
        
        // Determine priority based on domain and title
        if (domain.includes('gmail') || domain.includes('slack') || title.includes('urgent') || title.includes('important')) {
            priority = 'high';
        } else if (domain.includes('youtube') || domain.includes('entertainment') || title.includes('fun')) {
            priority = 'low';
        }
        
        // Generate simple summary based on category
        let summary = 'No summary available';
        if (category === 'work') summary = 'Work-related productivity and communication';
        else if (category === 'learning') summary = 'Educational content and learning resources';
        else if (category === 'entertainment') summary = 'Entertainment and leisure content';
        else if (category === 'shopping') summary = 'Shopping and e-commerce websites';
        else if (category === 'social') summary = 'Social media and community platforms';
        else if (category === 'news') summary = 'News and information sources';
        else if (category === 'development') summary = 'Development tools and resources';
        else if (category === 'finance') summary = 'Financial services and banking';
        else if (category === 'projects') summary = 'Personal or work project related';

        return {
            ...tab,
            category,
            categoryName,
            categoryColor,
            tags,
            priority,
            summary,
            subCategory: '',
            notes: ''
        };
    });
}

function categorizeTabs(tabs) {
    // Apply custom category overrides
    return tabs.map(tab => {
        const customCategory = customCategories.find(cat => cat.id === tab.category);
        if (customCategory) {
            tab.categoryName = customCategory.name;
            tab.categoryColor = customCategory.color;
        }
        return tab;
    });
}

function groupTabsByCategory(tabs) {
    const groups = {};
    tabs.forEach(tab => {
        if (!groups[tab.category]) {
            groups[tab.category] = [];
        }
        groups[tab.category].push(tab);
    });
    return groups;
}

function displayResults(tabs) {
    if (tabs.length === 0) {
        showEmptyState();
        return;
    }
    
    const categories = groupTabsByCategory(tabs);
    let html = '';
    
    if (Object.keys(categories).length === 0) {
        html = '<div class="empty-state">No tabs found</div>';
    } else {
        html = '<div class="accordion-container">';
        
        for (const [categoryId, categoryTabs] of Object.entries(categories)) {
            const category = categoryTabs[0];
            const isUncategorized = categoryId === 'uncategorized';
            const urgentCount = categoryTabs.filter(tab => tab.priority === 'urgent' || tab.priority === 'high').length;
            const categoryIcon = getCategoryIcon(categoryId);
            const actionButtons = isUncategorized ? '' : `
                <div class="category-actions">
                    <button class="category-action edit-category-btn" data-category-id="${categoryId}" title="Rename">✏️</button>
                    <button class="category-action delete-category-btn" data-category-id="${categoryId}" title="Delete">🗑️</button>
                </div>
            `;
            
            const urgentBadge = urgentCount > 0 ? `<span class="urgent-badge">${urgentCount} urgent</span>` : '';
            
            html += `
                <div class="category-card" data-category-id="${categoryId}">
                    <div class="category-header" data-category-id="${categoryId}">
                        <div class="category-title-section">
                            <div class="category-chevron">▶</div>
                            <div class="category-icon">${categoryIcon}</div>
                            <div class="category-title" id="category-title-${categoryId}">${category.categoryName}</div>
                            <input type="text" class="category-edit-input" id="category-edit-${categoryId}" value="${category.categoryName}" style="display: none;">
                        </div>
                        <div class="category-badges">
                            <span class="category-count">${categoryTabs.length}</span>
                            ${urgentBadge}
                            ${actionButtons}
                        </div>
                    </div>
                    <div class="category-edit-buttons" id="category-edit-buttons-${categoryId}" style="display: none;">
                        <button class="category-edit-btn save save-category-btn" data-category-id="${categoryId}">Save</button>
                        <button class="category-edit-btn cancel cancel-category-btn" data-category-id="${categoryId}">Cancel</button>
                    </div>
                    <div class="category-tabs ${categoryTabs.length > 8 ? 'scrollable' : ''}" data-category-id="${categoryId}" data-tab-count="${categoryTabs.length}">
                        ${categoryTabs.map(tab => createTabHTML(tab)).join('')}
                    </div>
                </div>
            `;
        }
        
        // Create category button removed as requested
        
        html += '</div>';
    }
    
            contentArea.innerHTML = html;
            setupDragAndDrop();
            setupScrollableCategories();
            setupTabClickEvents();
}

function createTabHTML(tab) {
    const tagsHTML = tab.tags.map(tag => 
        `<span class="tag">${tag}</span>`
    ).join('');
    
    const priorityHTML = tab.priority !== 'normal' ? 
        `<span class="priority-indicator ${tab.priority}">${tab.priority}</span>` : '';
    
    const timeAgo = getTimeAgo(tab.lastAccessed);
    
    return `
        <div class="tab-item clickable-tab" data-tab-id="${tab.id}">
            <img src="${tab.favicon}" class="tab-favicon" data-tab-id="${tab.id}">
            <div class="tab-content">
                <div class="tab-title">${tab.title}</div>
                <div class="tab-domain">${tab.domain}</div>
                <div class="tab-summary">${tab.summary || 'No summary available'}</div>
                <div class="tab-meta">
                    ${tagsHTML}
                    ${priorityHTML}
                </div>
            </div>
            <div class="tab-time">${timeAgo}</div>
            <div class="tab-actions">
                <button class="tab-action close-tab-btn" data-tab-id="${tab.id}" title="Close">❌</button>
            </div>
        </div>
    `;
}

function setupDragAndDrop() {
    const tabItems = document.querySelectorAll('.tab-item');
    const categoryCards = document.querySelectorAll('.category-card');
    
    console.log('Setting up drag and drop for', tabItems.length, 'tabs and', categoryCards.length, 'categories');
    
    tabItems.forEach(tab => {
        tab.draggable = true;
        tab.addEventListener('dragstart', handleDragStart);
        tab.addEventListener('dragend', handleDragEnd);
    });
    
    // Make entire category cards drop zones
    categoryCards.forEach(card => {
        card.addEventListener('dragover', handleDragOver);
        card.addEventListener('drop', handleDrop);
        card.addEventListener('dragenter', handleDragEnter);
        card.addEventListener('dragleave', handleDragLeave);
    });
}

function setupScrollableCategories() {
    const scrollableCategories = document.querySelectorAll('.category-tabs.scrollable');
    
    scrollableCategories.forEach(category => {
        const tabCount = parseInt(category.getAttribute('data-tab-count'));
        const categoryCard = category.closest('.category-card');
        
        // Set dynamic max-height based on tab count
        let maxHeight = '300px'; // Default
        if (tabCount > 15) {
            maxHeight = '400px'; // Taller for many tabs
        } else if (tabCount > 8) {
            maxHeight = '300px'; // Standard height
        }
        
        // Store the max height for later use
        category.dataset.maxHeight = maxHeight;
        
        // Add scroll event listener to hide indicator when scrolled
        category.addEventListener('scroll', function() {
            const scrollTop = this.scrollTop;
            const scrollHeight = this.scrollHeight;
            const clientHeight = this.clientHeight;
            
            // Hide scroll indicator when scrolled to bottom
            if (scrollTop + clientHeight >= scrollHeight - 10) {
                this.classList.add('scrolled-to-bottom');
            } else {
                this.classList.remove('scrolled-to-bottom');
            }
        });
        
        // If category is already expanded, apply scrolling immediately
        if (categoryCard.classList.contains('expanded')) {
            category.style.maxHeight = maxHeight;
            category.style.overflowY = 'auto';
            category.style.overflowX = 'hidden';
        }
    });
}

function setupTabClickEvents() {
    const tabItems = document.querySelectorAll('.tab-item.clickable-tab');
    
    tabItems.forEach(tab => {
        tab.addEventListener('click', function(e) {
            if (!e.target.closest('.tab-action')) {
                const tabId = parseInt(this.getAttribute('data-tab-id'));
                openTab(tabId);
            }
        });
    });
}

function handleDragStart(e) {
    console.log('Drag started for tab:', e.target.dataset.tabId);
    e.dataTransfer.setData('text/plain', e.target.dataset.tabId);
    e.target.classList.add('dragging');
}

function handleDragEnd(e) {
    e.target.classList.remove('dragging');
}

function handleDragOver(e) {
    e.preventDefault();
    const categoryCard = e.target.closest('.category-card');
    if (categoryCard) {
        console.log('Drag over category:', categoryCard.getAttribute('data-category-id'));
        categoryCard.classList.add('drag-over');
    }
}

function handleDragEnter(e) {
    e.preventDefault();
    const categoryCard = e.target.closest('.category-card');
    if (categoryCard) {
        categoryCard.classList.add('drag-over');
    }
}

function handleDragLeave(e) {
    const categoryCard = e.target.closest('.category-card');
    if (categoryCard && !categoryCard.contains(e.relatedTarget)) {
        categoryCard.classList.remove('drag-over');
    }
}

function handleDrop(e) {
    e.preventDefault();
    const categoryCard = e.target.closest('.category-card');
    if (categoryCard) {
        const targetCategoryId = categoryCard.getAttribute('data-category-id');
        console.log('Drop on category card:', categoryCard);
        console.log('Category ID from data attribute:', targetCategoryId);
        console.log('Category card classes:', categoryCard.className);
        
        categoryCard.classList.remove('drag-over');
        
        const tabId = parseInt(e.dataTransfer.getData('text/plain'));
        
        console.log('Moving tab', tabId, 'to category', targetCategoryId);
        console.log('Available custom categories:', customCategories.map(c => c.id));
        
        moveTabToCategory(tabId, targetCategoryId);
    } else {
        console.log('No category card found for drop');
    }
}

function moveTabToCategory(tabId, categoryId) {
    console.log('moveTabToCategory called with tabId:', tabId, 'categoryId:', categoryId);
    const tab = categorizedTabs.find(t => t.id === tabId);
    if (!tab) {
        console.log('Tab not found:', tabId);
        return;
    }
    
    console.log('Found tab:', tab.title, 'current category:', tab.category);
    
    // Store original category before updating
    const originalCategory = tab.category;
    
    // Store which categories were expanded before the change
    const expandedCategories = new Set();
    document.querySelectorAll('.category-card.expanded').forEach(card => {
        expandedCategories.add(card.getAttribute('data-category-id'));
    });
    console.log('Expanded categories before move:', Array.from(expandedCategories));
    
    // Check if it's a custom category first
    const targetCategory = customCategories.find(cat => cat.id === categoryId);
    if (targetCategory) {
        tab.category = categoryId;
        tab.categoryName = targetCategory.name;
        tab.categoryColor = targetCategory.color;
        console.log('Moving to custom category:', targetCategory.name);
    } else {
        // Check if it's a default category
        const defaultCategories = {
            'work': { name: 'Work', color: '#3b82f6' },
            'learning': { name: 'Learning', color: '#10b981' },
            'entertainment': { name: 'Entertainment', color: '#f59e0b' },
            'shopping': { name: 'Shopping', color: '#ef4444' },
            'social': { name: 'Social', color: '#8b5cf6' },
            'news': { name: 'News', color: '#06b6d4' },
            'development': { name: 'Development', color: '#84cc16' },
            'finance': { name: 'Finance', color: '#f97316' },
            'projects': { name: 'Projects', color: '#ec4899' },
            'uncategorized': { name: 'Uncategorized', color: '#6b7280' }
        };
        
        const defaultCategory = defaultCategories[categoryId];
        if (defaultCategory) {
            tab.category = categoryId;
            tab.categoryName = defaultCategory.name;
            tab.categoryColor = defaultCategory.color;
            console.log('Moving to default category:', defaultCategory.name);
        } else {
            // Fallback to uncategorized
            tab.category = 'uncategorized';
            tab.categoryName = 'Uncategorized';
            tab.categoryColor = '#6b7280';
            console.log('Category not found, moving to uncategorized');
        }
    }
    
    // Update the UI without recreating everything
    updateTabInUI(tab, originalCategory, expandedCategories);
    saveChanges();
}

function updateTabInUI(tab, originalCategory, expandedCategories) {
    console.log('updateTabInUI called for tab:', tab.title, 'original category:', originalCategory, 'new category:', tab.category);
    
    // First, let's see what elements exist
    console.log('All tab elements with this ID:', document.querySelectorAll(`[data-tab-id="${tab.id}"]`));
    console.log('Elements in original category:', document.querySelectorAll(`[data-category-id="${originalCategory}"] [data-tab-id]`));
    
    // Remove tab from original category in UI
    const currentTabElement = document.querySelector(`[data-category-id="${originalCategory}"] [data-tab-id="${tab.id}"]`);
    if (currentTabElement) {
        console.log('Removing tab element from original category:', originalCategory);
        currentTabElement.remove();
    } else {
        console.log('Tab element not found in original category:', originalCategory);
        // Try to find it anywhere as fallback
        const fallbackElement = document.querySelector(`[data-tab-id="${tab.id}"]`);
        if (fallbackElement) {
            console.log('Found tab element as fallback, removing it');
            fallbackElement.remove();
        } else {
            console.log('No tab element found anywhere with ID:', tab.id);
        }
    }
    
    // Update category counts
    updateCategoryCounts();
    
    // Add tab to new category
    const targetCategoryElement = document.querySelector(`[data-category-id="${tab.category}"] .category-tabs`);
    if (targetCategoryElement) {
        console.log('Adding tab to new category element:', tab.category);
        const newTabHTML = createTabHTML(tab);
        targetCategoryElement.insertAdjacentHTML('beforeend', newTabHTML);
        
        // Verify the tab was added
        console.log('Tab elements after adding:', document.querySelectorAll(`[data-tab-id="${tab.id}"]`));
        console.log('Elements in target category after adding:', document.querySelectorAll(`[data-category-id="${tab.category}"] [data-tab-id]`));
        
        // Add visual highlight to show the tab was moved
        const targetCategoryCard = document.querySelector(`[data-category-id="${tab.category}"]`);
        if (targetCategoryCard) {
            targetCategoryCard.classList.add('tab-moved-highlight');
            setTimeout(() => {
                targetCategoryCard.classList.remove('tab-moved-highlight');
            }, 1000);
        }
        
        // Re-setup drag and drop for the new tab
        const newTabElement = document.querySelector(`[data-tab-id="${tab.id}"]`);
        if (newTabElement) {
            newTabElement.draggable = true;
            newTabElement.addEventListener('dragstart', handleDragStart);
            newTabElement.addEventListener('dragend', handleDragEnd);
            
            // Add click event for opening tab
            newTabElement.addEventListener('click', function(e) {
                if (!e.target.closest('.tab-action')) {
                    openTab(tab.id);
                }
            });
            console.log('Re-setup events for moved tab');
        }
    } else {
        console.log('Target category element not found:', tab.category);
    }
    
    // Restore expanded state
    console.log('Restoring expanded state for categories:', Array.from(expandedCategories));
    expandedCategories.forEach(categoryId => {
        const categoryCard = document.querySelector(`[data-category-id="${categoryId}"]`);
        if (categoryCard && !categoryCard.classList.contains('expanded')) {
            console.log('Restoring expanded state for category:', categoryId);
            toggleAccordion(categoryId);
        }
    });
}

function updateCategoryCounts() {
    // Update category counts without recreating the entire UI
    document.querySelectorAll('.category-card').forEach(card => {
        const categoryId = card.getAttribute('data-category-id');
        const tabCount = categorizedTabs.filter(tab => tab.category === categoryId).length;
        const countElement = card.querySelector('.category-count');
        if (countElement) {
            countElement.textContent = tabCount;
        }
        
        // Update urgent count
        const urgentCount = categorizedTabs.filter(tab => 
            tab.category === categoryId && (tab.priority === 'urgent' || tab.priority === 'high')
        ).length;
        
        const urgentBadge = card.querySelector('.urgent-badge');
        if (urgentCount > 0) {
            if (!urgentBadge) {
                const badgesContainer = card.querySelector('.category-badges');
                if (badgesContainer) {
                    const countElement = badgesContainer.querySelector('.category-count');
                    countElement.insertAdjacentHTML('afterend', `<span class="urgent-badge">${urgentCount} urgent</span>`);
                }
            } else {
                urgentBadge.textContent = `${urgentCount} urgent`;
            }
        } else if (urgentBadge) {
            urgentBadge.remove();
        }
    });
}

// Category management functions
function startEditCategory(categoryId) {
    const titleElement = document.getElementById(`category-title-${categoryId}`);
    const inputElement = document.getElementById(`category-edit-${categoryId}`);
    const buttonsElement = document.getElementById(`category-edit-buttons-${categoryId}`);
    
    if (titleElement && inputElement && buttonsElement) {
        // Hide title, show input and buttons
        titleElement.style.display = 'none';
        inputElement.style.display = 'block';
        buttonsElement.style.display = 'flex';
        
        // Focus and select text
        inputElement.focus();
        inputElement.select();
        
        // Add keyboard event listeners
        inputElement.onkeydown = function(e) {
            if (e.key === 'Enter') {
                saveCategoryEdit(categoryId);
            } else if (e.key === 'Escape') {
                cancelCategoryEdit(categoryId);
            }
        };
    }
}

function saveCategoryEdit(categoryId) {
    const titleElement = document.getElementById(`category-title-${categoryId}`);
    const inputElement = document.getElementById(`category-edit-${categoryId}`);
    const buttonsElement = document.getElementById(`category-edit-buttons-${categoryId}`);
    
    if (titleElement && inputElement && buttonsElement) {
        const newName = inputElement.value.trim();
        
        if (newName && newName !== titleElement.textContent) {
            // Update in custom categories
            let category = customCategories.find(cat => cat.id === categoryId);
            if (!category) {
                // Create new custom category
                category = {
                    id: categoryId,
                    name: newName,
                    color: getCategoryById(categoryId)?.color || '#6b7280'
                };
                customCategories.push(category);
            } else {
                category.name = newName;
            }
            
            // Update tabs in this category
            categorizedTabs.forEach(tab => {
                if (tab.category === categoryId) {
                    tab.categoryName = newName;
                }
            });
            
            // Update display
            titleElement.textContent = newName;
            inputElement.value = newName;
            
            // Save changes
            saveChanges();
        }
        
        // Hide input, show title
        titleElement.style.display = 'block';
        inputElement.style.display = 'none';
        buttonsElement.style.display = 'none';
        
        // Remove event listeners
        inputElement.onkeydown = null;
    }
}

function cancelCategoryEdit(categoryId) {
    const titleElement = document.getElementById(`category-title-${categoryId}`);
    const inputElement = document.getElementById(`category-edit-${categoryId}`);
    const buttonsElement = document.getElementById(`category-edit-buttons-${categoryId}`);
    
    if (titleElement && inputElement && buttonsElement) {
        // Reset input value
        inputElement.value = titleElement.textContent;
        
        // Hide input, show title
        titleElement.style.display = 'block';
        inputElement.style.display = 'none';
        buttonsElement.style.display = 'none';
        
        // Remove event listeners
        inputElement.onkeydown = null;
    }
}

function deleteCategory(categoryId) {
    const category = getCategoryById(categoryId);
    const categoryName = category?.name || 'this category';
    const tabCount = categorizedTabs.filter(tab => tab.category === categoryId).length;
    
    // Create custom confirmation dialog
    showDeleteConfirmation(categoryName, tabCount).then(confirmed => {
        if (confirmed) {
            // Move tabs to uncategorized
            categorizedTabs.forEach(tab => {
                if (tab.category === categoryId) {
                    tab.category = 'uncategorized';
                    tab.categoryName = 'Uncategorized';
                    tab.categoryColor = '#6b7280';
                }
            });
            
            // Remove from custom categories
            customCategories = customCategories.filter(cat => cat.id !== categoryId);
            
            // Re-display and save
            displayResults(categorizedTabs);
            saveChanges();
            
            console.log(`Deleted category: ${categoryName}`);
        }
    });
}

function showDeleteConfirmation(categoryName, tabCount) {
    // Create modal overlay
    const modal = document.createElement('div');
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 3000;
    `;
    
    // Create modal content
    const modalContent = document.createElement('div');
    modalContent.style.cssText = `
        background: white;
        border-radius: 12px;
        padding: 24px;
        max-width: 400px;
        width: 90%;
        text-align: center;
        box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
    `;
    
    modalContent.innerHTML = `
        <div style="font-size: 24px; margin-bottom: 16px;">⚠️</div>
        <h3 style="font-size: 18px; font-weight: 600; color: #1e293b; margin-bottom: 8px;">
            Delete Category
        </h3>
        <p style="color: #64748b; margin-bottom: 20px; line-height: 1.5;">
            Are you sure you want to delete <strong>"${categoryName}"</strong>?<br>
            ${tabCount} tab${tabCount !== 1 ? 's' : ''} will be moved to Uncategorized.
        </p>
        <div style="display: flex; gap: 12px; justify-content: center;">
            <button id="cancel-delete" style="
                background: #f1f5f9;
                color: #64748b;
                border: none;
                padding: 10px 20px;
                border-radius: 8px;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.2s;
            ">Cancel</button>
            <button id="confirm-delete" style="
                background: #ef4444;
                color: white;
                border: none;
                padding: 10px 20px;
                border-radius: 8px;
                font-size: 14px;
                font-weight: 500;
                cursor: pointer;
                transition: all 0.2s;
            ">Delete Category</button>
        </div>
    `;
    
    modal.appendChild(modalContent);
    document.body.appendChild(modal);
    
    // Return promise that resolves with user's choice
    return new Promise((resolve) => {
        const cancelBtn = document.getElementById('cancel-delete');
        const confirmBtn = document.getElementById('confirm-delete');
        
        cancelBtn.addEventListener('click', () => {
            document.body.removeChild(modal);
            resolve(false);
        });
        
        confirmBtn.addEventListener('click', () => {
            document.body.removeChild(modal);
            resolve(true);
        });
        
        // Close on overlay click
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                document.body.removeChild(modal);
                resolve(false);
            }
        });
        
        // Close on Escape key
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                document.body.removeChild(modal);
                document.removeEventListener('keydown', handleEscape);
                resolve(false);
            }
        };
        document.addEventListener('keydown', handleEscape);
    });
}

function showCreateCategoryModal() {
    const name = prompt('Enter category name:');
    if (name && name.trim()) {
        const colors = ['#f59e0b', '#10b981', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16', '#f97316', '#ef4444', '#6366f1', '#14b8a6'];
        const randomColor = colors[Math.floor(Math.random() * colors.length)];
        
        const newCategory = {
            id: 'custom_' + Date.now(),
            name: name.trim(),
            color: randomColor
        };
        
        customCategories.push(newCategory);
        saveChanges();
        displayResults(categorizedTabs);
    }
}

function toggleAccordion(categoryId) {
    console.log('toggleAccordion called for category:', categoryId);
    const categoryCard = document.querySelector(`[data-category-id="${categoryId}"]`);
    
    if (!categoryCard) {
        console.log('Category card not found for ID:', categoryId);
        return;
    }
    
    const categoryHeader = categoryCard.querySelector('.category-header');
    const categoryTabs = categoryCard.querySelector('.category-tabs');
    const chevron = categoryHeader.querySelector('.category-chevron');
    
    console.log('Category card found:', categoryCard);
    console.log('Current expanded state:', categoryCard.classList.contains('expanded'));
    
    if (categoryCard.classList.contains('expanded')) {
        // Collapse
        console.log('Collapsing category:', categoryId);
        
        // Reset all inline styles to allow CSS to take over
        categoryTabs.style.maxHeight = '';
        categoryTabs.style.overflowY = '';
        categoryTabs.style.overflowX = '';
        
        categoryCard.classList.remove('expanded');
        categoryHeader.classList.remove('expanded');
        categoryTabs.classList.remove('expanded');
        chevron.classList.remove('expanded');
        
        console.log('Category collapsed successfully');
    } else {
        // Expand
        console.log('Expanding category:', categoryId);
        categoryCard.classList.add('expanded');
        categoryHeader.classList.add('expanded');
        categoryTabs.classList.add('expanded');
        chevron.classList.add('expanded');
        console.log('Category expanded successfully');
        
        // Apply scrollable settings only after expansion is complete
        setTimeout(() => {
            if (categoryTabs.classList.contains('scrollable')) {
                const maxHeight = categoryTabs.dataset.maxHeight || '300px';
                categoryTabs.style.maxHeight = maxHeight;
                categoryTabs.style.overflowY = 'auto';
                categoryTabs.style.overflowX = 'hidden';
                console.log('Applied scrollable max-height:', maxHeight);
            } else {
                // For non-scrollable categories, ensure no inline styles interfere
                categoryTabs.style.maxHeight = '';
                categoryTabs.style.overflowY = '';
                categoryTabs.style.overflowX = '';
            }
        }, 350); // Wait for CSS transition to complete
    }
}

function getTimeAgo(timestamp) {
    if (!timestamp) return 'Unknown';
    
    const now = Date.now();
    const diffMs = now - timestamp;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return '1w+ ago';
}

function getCategoryIcon(categoryId) {
    const icons = {
        'work': '💼',
        'learning': '📚',
        'entertainment': '⭐',
        'shopping': '🛒',
        'social': '👥',
        'news': '📰',
        'development': '💻',
        'finance': '💰',
        'health': '🏥',
        'travel': '✈️',
        'food': '🍽️',
        'sports': '⚽',
        'projects': '🚀',
        'uncategorized': '📁'
    };
    
    return icons[categoryId] || '📁';
}

function getCategoryById(categoryId) {
    // Check custom categories first
    let category = customCategories.find(cat => cat.id === categoryId);
    
    // If not found, check predefined categories
    if (!category) {
        const predefinedCategories = {
            'work': { name: 'Work & Productivity', color: '#3b82f6' },
            'learning': { name: 'Learning & Education', color: '#10b981' },
            'entertainment': { name: 'Entertainment', color: '#8b5cf6' },
            'shopping': { name: 'Shopping', color: '#f59e0b' },
            'social': { name: 'Social Media', color: '#ec4899' },
            'news': { name: 'News & Information', color: '#06b6d4' },
            'development': { name: 'Development Tools', color: '#84cc16' },
            'finance': { name: 'Finance & Banking', color: '#f97316' },
            'projects': { name: 'Projects', color: '#f59e0b' },
            'uncategorized': { name: 'Uncategorized', color: '#6b7280' }
        };
        category = predefinedCategories[categoryId];
    }
    
    return category;
}

// Tab actions
function openTab(tabId) {
    chrome.runtime.sendMessage({ action: 'openTab', tabId }, (response) => {
        if (response && !response.success) {
            console.error('Error opening tab:', response.error);
        }
    });
}

function closeTab(tabId) {
    chrome.runtime.sendMessage({ action: 'closeTab', tabId }, (response) => {
        if (response && response.success) {
            // Remove from local data
            categorizedTabs = categorizedTabs.filter(tab => tab.id !== tabId);
            displayResults(categorizedTabs);
            saveChanges();
        } else {
            console.error('Error closing tab:', response?.error);
        }
    });
}

// Update OpenAI status display
function updateOpenAIStatusDisplay(text, className = '') {
    if (openaiStatus) {
        openaiStatus.textContent = text;
        openaiStatus.className = `openai-status ${className}`;
    }
}

// Search functionality
function handleSearch(e) {
    const query = e.target.value.toLowerCase();
    if (!query) {
        displayResults(categorizedTabs);
        return;
    }
    
    const filteredTabs = categorizedTabs.filter(tab => 
        tab.title.toLowerCase().includes(query) ||
        tab.domain.toLowerCase().includes(query) ||
        tab.tags.some(tag => tag.toLowerCase().includes(query))
    );
    
    displayResults(filteredTabs);
}

// Storage functions
function saveChanges() {
    const data = {
        categorizedTabs,
        customCategories,
        lastAnalyzedTime
    };
    
    chrome.storage.local.set({ tabmindData: data }, () => {
        console.log('Data saved successfully');
    });
}

function loadSavedData() {
    chrome.storage.local.get(['tabmindData'], (result) => {
        if (result.tabmindData) {
            const data = result.tabmindData;
            categorizedTabs = data.categorizedTabs || [];
            customCategories = data.customCategories || [];
            lastAnalyzedTime = data.lastAnalyzedTime;
            
            if (categorizedTabs.length > 0) {
                displayResults(categorizedTabs);
                updateLastAnalyzedDisplay();
            }
        }
    });
}

// OpenAI API Key management
async function getOpenAIAPIKey() {
    return new Promise((resolve) => {
        chrome.storage.local.get(['openaiApiKey'], (result) => {
            resolve(result.openaiApiKey || null);
        });
    });
}

function updateOpenAIStatusDisplay(text, className = 'openai-status') {
    const statusElement = document.getElementById('openai-status');
    if (statusElement) {
        statusElement.textContent = text;
        statusElement.className = className;
    }
}

async function updateOpenAIStatus() {
    const apiKey = await getOpenAIAPIKey();
    
    if (apiKey) {
        updateOpenAIStatusDisplay('🤖 OpenAI Ready');
    } else {
        updateOpenAIStatusDisplay('⚠️ OpenAI API Key Required', 'openai-status warning');
    }
}

async function setOpenAIAPIKey(apiKey) {
    return new Promise((resolve) => {
        chrome.storage.local.set({ openaiApiKey: apiKey }, () => {
            resolve();
        });
    });
}

// UI functions
function showLoading() {
    loadingState.style.display = 'flex';
    contentArea.innerHTML = '';
}

function showEmptyState() {
    loadingState.style.display = 'none';
    contentArea.innerHTML = `
        <div class="empty-state">
            <div class="empty-icon">📭</div>
            <div class="empty-title">No tabs found</div>
            <div class="empty-subtitle">Open some tabs and click "Refresh & Analyze"</div>
        </div>
    `;
}

function showError(message) {
    loadingState.style.display = 'none';
    contentArea.innerHTML = `
        <div class="error-state">
            <div class="error-icon">⚠️</div>
            <div class="error-title">Error</div>
            <div class="error-message">${message}</div>
            <button class="btn btn-primary" id="retry-btn">Try Again</button>
        </div>
    `;
    
    // Add event listener for retry button
    const retryBtn = document.getElementById('retry-btn');
    if (retryBtn) {
        retryBtn.addEventListener('click', refreshAndAnalyze);
    }
}

function updateLastAnalyzedDisplay() {
    if (lastAnalyzedTime) {
        const now = new Date();
        const diffMs = now - lastAnalyzedTime;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMins / 60);
        const diffDays = Math.floor(diffHours / 24);
        
        let timeStr;
        if (diffMins < 1) {
            timeStr = 'Just now';
        } else if (diffMins < 60) {
            timeStr = `${diffMins} min${diffMins !== 1 ? 's' : ''} ago`;
        } else if (diffHours < 24) {
            timeStr = `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
        } else {
            timeStr = `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
        }
        
        lastAnalyzed.textContent = `⏱️ Last analyzed: ${timeStr}`;
    } else {
        lastAnalyzed.textContent = '⏱️ Last analyzed: Never';
    }
}

// Sign-up bar toggle functions
function showSignupBar() {
    signupBar.classList.add('show');
}

function hideSignupBar() {
    signupBar.classList.remove('show');
}

function toggleSignupBar() {
    signupBar.classList.toggle('show');
}

// Modal functions
function openSignupModal() {
    signupModal.classList.add('show');
    document.body.style.overflow = 'hidden';
}

function closeSignupModal() {
    signupModal.classList.remove('show');
    document.body.style.overflow = 'auto';
}

function toggleSignupMode(e) {
    e.preventDefault();
    isSignUpMode = !isSignUpMode;
    
    const title = document.querySelector('.modal-title');
    const subtitle = document.querySelector('.modal-subtitle');
    const signupBtn = document.getElementById('modal-signup');
    const signinBtn = document.getElementById('modal-signin');
    const toggleLink = document.getElementById('toggle-mode');
    
    if (isSignUpMode) {
        title.textContent = '🔐 Sign Up / Sign In';
        subtitle.textContent = 'Access your organized tabs from any device';
        signupBtn.textContent = 'Sign Up';
        signinBtn.textContent = 'Sign In';
        toggleLink.textContent = 'Already have an account? Sign In';
    } else {
        title.textContent = '🔐 Sign In';
        subtitle.textContent = 'Welcome back! Access your organized tabs';
        signupBtn.textContent = 'Sign Up';
        signinBtn.textContent = 'Sign In';
        toggleLink.textContent = "Don't have an account? Sign Up";
    }
}

// Sign up/in functions
async function signUpWithGoogle() {
    try {
        console.log('Signing up with Google...');
        
        // For now, use mock implementation until Google OAuth is properly configured
        console.log('Using mock Google signup (OAuth setup required)');
        await mockGoogleSignup();
        
        // TODO: Uncomment when Google OAuth is properly configured
        /*
        if (chrome.identity) {
            const redirectUrl = chrome.identity.getRedirectURL();
            const clientId = 'YOUR_GOOGLE_CLIENT_ID'; // Replace with actual client ID
            const scopes = ['openid', 'email', 'profile'];
            
            const authUrl = `https://accounts.google.com/oauth/authorize?` +
                `client_id=${clientId}&` +
                `response_type=code&` +
                `scope=${scopes.join(' ')}&` +
                `redirect_uri=${encodeURIComponent(redirectUrl)}&` +
                `access_type=offline`;
            
            chrome.identity.launchWebAuthFlow({
                url: authUrl,
                interactive: true
            }, (responseUrl) => {
                if (responseUrl) {
                    handleGoogleAuth(responseUrl);
                } else {
                    console.error('Google auth failed');
                    showError('Failed to sign up with Google');
                }
            });
        } else {
            await mockGoogleSignup();
        }
        */
    } catch (error) {
        console.error('Google signup error:', error);
        showError('Failed to sign up with Google');
    }
}

async function signInWithGoogle() {
    try {
        console.log('Signing in with Google...');
        
        // For now, use mock implementation until Google OAuth is properly configured
        console.log('Using mock Google signin (OAuth setup required)');
        await mockGoogleSignin();
        
        // TODO: Uncomment when Google OAuth is properly configured
        /*
        if (chrome.identity) {
            const redirectUrl = chrome.identity.getRedirectURL();
            const clientId = 'YOUR_GOOGLE_CLIENT_ID'; // Replace with actual client ID
            const scopes = ['openid', 'email', 'profile'];
            
            const authUrl = `https://accounts.google.com/oauth/authorize?` +
                `client_id=${clientId}&` +
                `response_type=code&` +
                `scope=${scopes.join(' ')}&` +
                `redirect_uri=${encodeURIComponent(redirectUrl)}&` +
                `access_type=offline`;
            
            chrome.identity.launchWebAuthFlow({
                url: authUrl,
                interactive: true
            }, (responseUrl) => {
                if (responseUrl) {
                    handleGoogleAuth(responseUrl);
                } else {
                    console.error('Google auth failed');
                    showError('Failed to sign in with Google');
                }
            });
        } else {
            await mockGoogleSignin();
        }
        */
    } catch (error) {
        console.error('Google signin error:', error);
        showError('Failed to sign in with Google');
    }
}

// Mock functions for development
async function mockGoogleSignup() {
    console.log('Mock Google signup - simulating OAuth flow...');
    await new Promise(resolve => setTimeout(resolve, 1500));
    isSignedIn = true;
    closeSignupModal();
    showSignedInState();
    await loadTabsFromCloud();
    console.log('Mock Google signup completed successfully');
}

async function mockGoogleSignin() {
    console.log('Mock Google signin - simulating OAuth flow...');
    await new Promise(resolve => setTimeout(resolve, 1500));
    isSignedIn = true;
    closeSignupModal();
    showSignedInState();
    await loadTabsFromCloud();
    console.log('Mock Google signin completed successfully');
}

async function signUpWithApple() {
    try {
        console.log('Signing up with Apple...');
        await new Promise(resolve => setTimeout(resolve, 1500));
        isSignedIn = true;
        closeSignupModal();
        showSignedInState();
        await loadTabsFromCloud();
        console.log('Apple signup completed successfully');
    } catch (error) {
        console.error('Apple signup error:', error);
        showError('Failed to sign up with Apple');
    }
}

async function signInWithApple() {
    try {
        console.log('Signing in with Apple...');
        await new Promise(resolve => setTimeout(resolve, 1500));
        isSignedIn = true;
        closeSignupModal();
        showSignedInState();
        await loadTabsFromCloud();
        console.log('Apple signin completed successfully');
    } catch (error) {
        console.error('Apple signin error:', error);
        showError('Failed to sign in with Apple');
    }
}

async function signUpWithEmail() {
    const email = document.getElementById('modal-email').value;
    const password = document.getElementById('modal-password').value;
    
    if (!email || !password) {
        showError('Please fill in all fields');
        return;
    }
    
    try {
        console.log('Signing up with email:', email);
        await new Promise(resolve => setTimeout(resolve, 1500));
        isSignedIn = true;
        closeSignupModal();
        showSignedInState();
        await loadTabsFromCloud();
        console.log('Email signup completed successfully');
    } catch (error) {
        console.error('Email signup error:', error);
        showError('Failed to sign up with email');
    }
}

async function signInWithEmail() {
    const email = document.getElementById('modal-email').value;
    const password = document.getElementById('modal-password').value;
    
    if (!email || !password) {
        showError('Please fill in all fields');
        return;
    }
    
    try {
        console.log('Signing in with email:', email);
        await new Promise(resolve => setTimeout(resolve, 1500));
        isSignedIn = true;
        closeSignupModal();
        showSignedInState();
        await loadTabsFromCloud();
        console.log('Email signin completed successfully');
    } catch (error) {
        console.error('Email signin error:', error);
        showError('Failed to sign in with email');
    }
}

function showSignedInState() {
    const signupText = document.querySelector('.signup-text');
    const signupBtn = document.getElementById('open-signup-modal');
    
    signupText.innerHTML = '<span>✅</span><span>Signed in! Your tabs are synced</span>';
    signupBtn.textContent = 'Sign Out';
    signupBtn.onclick = signOut;
}

async function signOut() {
    isSignedIn = false;
    const signupText = document.querySelector('.signup-text');
    const signupBtn = document.getElementById('open-signup-modal');
    
    signupText.innerHTML = '<span>🔐</span><span>Sign up to save your tabs across devices</span>';
    signupBtn.textContent = 'Sign Up';
    signupBtn.onclick = openSignupModal;
    
    // Clear cloud data
    await saveTabsToCloud();
}

async function loadTabsFromCloud() {
    // Mock cloud loading
    console.log('Loading tabs from cloud...');
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log('Cloud tabs loaded successfully');
}

async function saveTabsToCloud() {
    // Mock cloud saving
    console.log('Saving tabs to cloud...');
    await new Promise(resolve => setTimeout(resolve, 500));
    console.log('Tabs saved to cloud successfully');
}

// Debug function to check scrollable state
function debugScrollableCategories() {
    const categories = document.querySelectorAll('.category-tabs');
    categories.forEach(category => {
        const isScrollable = category.classList.contains('scrollable');
        const isExpanded = category.classList.contains('expanded');
        const tabCount = category.getAttribute('data-tab-count');
        const maxHeight = category.style.maxHeight;
        const overflowY = category.style.overflowY;
        
        console.log(`Category: ${category.getAttribute('data-category-id')}`);
        console.log(`  Tab count: ${tabCount}`);
        console.log(`  Is scrollable: ${isScrollable}`);
        console.log(`  Is expanded: ${isExpanded}`);
        console.log(`  Max height: ${maxHeight}`);
        console.log(`  Overflow Y: ${overflowY}`);
        console.log('---');
    });
}

// Make debug functions available globally
window.debugScrollableCategories = debugScrollableCategories;
window.debugDragAndDrop = function() {
    console.log('=== Drag & Drop Debug ===');
    console.log('Categorized tabs:', categorizedTabs.length);
    console.log('Custom categories:', customCategories);
    
    const categoryCards = document.querySelectorAll('.category-card');
    console.log('Category cards in DOM:', categoryCards.length);
    
    categoryCards.forEach(card => {
        const categoryId = card.getAttribute('data-category-id');
        const tabCount = categorizedTabs.filter(tab => tab.category === categoryId).length;
        console.log(`Category ${categoryId}: ${tabCount} tabs`);
    });
};

// Test function to manually move a tab
window.testMoveTab = function(tabId, targetCategoryId) {
    console.log('=== Testing Manual Tab Move ===');
    console.log('Moving tab', tabId, 'to category', targetCategoryId);
    moveTabToCategory(tabId, targetCategoryId);
};

// Function to list all available categories
window.listCategories = function() {
    console.log('=== Available Categories ===');
    console.log('Custom categories:', customCategories);
    
    const defaultCategories = {
        'work': { name: 'Work', color: '#3b82f6' },
        'learning': { name: 'Learning', color: '#10b981' },
        'entertainment': { name: 'Entertainment', color: '#f59e0b' },
        'shopping': { name: 'Shopping', color: '#ef4444' },
        'social': { name: 'Social', color: '#8b5cf6' },
        'news': { name: 'News', color: '#06b6d4' },
        'development': { name: 'Development', color: '#84cc16' },
        'finance': { name: 'Finance', color: '#f97316' },
        'projects': { name: 'Projects', color: '#ec4899' },
        'uncategorized': { name: 'Uncategorized', color: '#6b7280' }
    };
    
    console.log('Default categories:', defaultCategories);
    
    const categoryCards = document.querySelectorAll('.category-card');
    console.log('Category cards in DOM:');
    categoryCards.forEach(card => {
        const categoryId = card.getAttribute('data-category-id');
        const categoryName = card.querySelector('.category-title')?.textContent;
        console.log(`  - ${categoryId}: ${categoryName}`);
    });
};

// Test function to manually toggle uncategorized
window.testToggleUncategorized = function() {
    console.log('=== Testing Uncategorized Toggle ===');
    toggleAccordion('uncategorized');
};

// Function to reset all category styles
window.resetAllCategoryStyles = function() {
    console.log('=== Resetting All Category Styles ===');
    const allCategoryTabs = document.querySelectorAll('.category-tabs');
    allCategoryTabs.forEach(tabs => {
        tabs.style.maxHeight = '';
        tabs.style.overflowY = '';
        tabs.style.overflowX = '';
        console.log('Reset styles for category tabs');
    });
};

// Function to check uncategorized category details
window.checkUncategorized = function() {
    console.log('=== Uncategorized Category Analysis ===');
    const uncategorizedCard = document.querySelector('[data-category-id="uncategorized"]');
    if (!uncategorizedCard) {
        console.log('Uncategorized category card not found');
        return;
    }
    
    const categoryTabs = uncategorizedCard.querySelector('.category-tabs');
    const tabCount = categorizedTabs.filter(tab => tab.category === 'uncategorized').length;
    const isScrollable = categoryTabs.classList.contains('scrollable');
    const isExpanded = uncategorizedCard.classList.contains('expanded');
    const maxHeight = categoryTabs.style.maxHeight;
    const scrollHeight = categoryTabs.scrollHeight;
    const clientHeight = categoryTabs.clientHeight;
    
    console.log('Tab count:', tabCount);
    console.log('Is scrollable:', isScrollable);
    console.log('Is expanded:', isExpanded);
    console.log('Max height:', maxHeight);
    console.log('Scroll height:', scrollHeight);
    console.log('Client height:', clientHeight);
    console.log('Category tabs element:', categoryTabs);
    console.log('Category tabs classes:', categoryTabs.className);
    
    // Check if there are any CSS issues
    const computedStyle = window.getComputedStyle(categoryTabs);
    console.log('Computed max-height:', computedStyle.maxHeight);
    console.log('Computed overflow-y:', computedStyle.overflowY);
    console.log('Computed height:', computedStyle.height);
};

console.log('TabMind OpenAI-powered sidepanel loaded');
