// TabMind Side Panel JavaScript
let currentTabs = [];
let categorizedTabs = [];
let lastAnalyzedTime = null;
let customCategories = [];
let isSignedIn = false;
let isSignUpMode = true; // true for signup, false for signin

// DOM Elements
const contentArea = document.getElementById('content-area');
const loadingState = document.getElementById('loading-state');
const refreshAnalyzeBtn = document.getElementById('refresh-analyze-btn');
const lastAnalyzed = document.getElementById('last-analyzed');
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
            const categoryId = e.target.getAttribute('data-category-id');
            startEditCategory(categoryId);
        }
        
        // Delete category button
        if (e.target.classList.contains('delete-category-btn')) {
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
        
        // Create category button
        if (e.target.closest('#create-category-btn')) {
            showCreateCategoryModal();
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
    try {
        await refreshAndAnalyze();
    } catch (error) {
        console.error('Error loading tabs:', error);
        showError('Failed to load tabs');
    }
}

async function refreshAndAnalyze() {
    showLoading();
    try {
        // Capture tabs
        const tabs = await chrome.tabs.query({});
        const allWindows = await chrome.windows.getAll({ populate: true });
        const allTabs = allWindows.flatMap(window => window.tabs || []);
        const finalTabs = allTabs.length > tabs.length ? allTabs : tabs;
        
        console.log('Total tabs found:', finalTabs.length);
        currentTabs = finalTabs;
        
        // Analyze tabs
        categorizedTabs = await categorizeTabs(finalTabs);
        console.log('Categorized tabs:', categorizedTabs.length);
        
        // Update last analyzed time
        lastAnalyzedTime = new Date();
        updateLastAnalyzedDisplay();
        
        // Save to storage if signed in
        if (isSignedIn) {
            await saveTabsToCloud(categorizedTabs);
        }
        
        displayResults(categorizedTabs);
        hideLoading();
    } catch (error) {
        console.error('Error refreshing and analyzing:', error);
        showError('Failed to refresh and analyze tabs');
        hideLoading();
    }
}

function updateLastAnalyzedDisplay() {
    if (lastAnalyzedTime) {
        const now = new Date();
        const diffMs = now - lastAnalyzedTime;
        const diffMins = Math.floor(diffMs / 60000);
        
        if (diffMins < 1) {
            lastAnalyzed.textContent = '⏱️ Last analyzed: Just now';
        } else if (diffMins < 60) {
            lastAnalyzed.textContent = `⏱️ Last analyzed: ${diffMins} mins ago`;
        } else {
            const diffHours = Math.floor(diffMins / 60);
            lastAnalyzed.textContent = `⏱️ Last analyzed: ${diffHours} hours ago`;
        }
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
    const googleBtn = document.getElementById('google-signup');
    const appleBtn = document.getElementById('apple-signup');
    const signupBtn = document.getElementById('modal-signup');
    const signinBtn = document.getElementById('modal-signin');
    const toggleLink = document.getElementById('toggle-mode');
    
    if (isSignUpMode) {
        title.textContent = '🔐 Sign Up / Sign In';
        googleBtn.innerHTML = '<span>🔵</span> Sign up with Google';
        appleBtn.innerHTML = '<span>⚫</span> Sign up with Apple';
        signupBtn.style.display = 'block';
        signinBtn.style.display = 'none';
        toggleLink.textContent = 'Already have an account? Sign In';
    } else {
        title.textContent = '🔐 Sign In';
        googleBtn.innerHTML = '<span>🔵</span> Sign in with Google';
        appleBtn.innerHTML = '<span>⚫</span> Sign in with Apple';
        signupBtn.style.display = 'none';
        signinBtn.style.display = 'block';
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

async function signUpWithApple() {
    try {
        console.log('Signing up with Apple...');
        
        // Apple Sign In implementation
        if (typeof AppleID !== 'undefined') {
            const data = await AppleID.auth.signIn();
            handleAppleAuth(data);
        } else {
            // Fallback for development
            await mockAppleSignup();
        }
    } catch (error) {
        console.error('Apple signup error:', error);
        showError('Failed to sign up with Apple');
    }
}

async function signInWithApple() {
    try {
        console.log('Signing in with Apple...');
        
        if (typeof AppleID !== 'undefined') {
            const data = await AppleID.auth.signIn();
            handleAppleAuth(data);
        } else {
            await mockAppleSignin();
        }
    } catch (error) {
        console.error('Apple signin error:', error);
        showError('Failed to sign in with Apple');
    }
}

async function signUpWithEmail() {
    const email = document.getElementById('modal-email').value;
    const password = document.getElementById('modal-password').value;
    
    if (!email || !password) {
        showError('Please enter email and password');
        return;
    }
    
    try {
        console.log('Signing up with email:', email);
        
        // Mock API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        isSignedIn = true;
        closeSignupModal();
        showSignedInState();
        await loadTabsFromCloud();
    } catch (error) {
        console.error('Email signup error:', error);
        showError('Failed to sign up with email');
    }
}

async function signInWithEmail() {
    const email = document.getElementById('modal-email').value;
    const password = document.getElementById('modal-password').value;
    
    if (!email || !password) {
        showError('Please enter email and password');
        return;
    }
    
    try {
        console.log('Signing in with email:', email);
        
        // Mock API call
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        isSignedIn = true;
        closeSignupModal();
        showSignedInState();
        await loadTabsFromCloud();
    } catch (error) {
        console.error('Email signin error:', error);
        showError('Failed to sign in with email');
    }
}

// OAuth handlers
function handleGoogleAuth(responseUrl) {
    console.log('Google auth response URL:', responseUrl);
    
    // Extract authorization code from URL
    const urlParams = new URLSearchParams(responseUrl.split('?')[1]);
    const code = urlParams.get('code');
    
    if (code) {
        console.log('Authorization code received:', code);
        // Here you would typically exchange the code for tokens
        // For now, we'll just mark as signed in
        isSignedIn = true;
        closeSignupModal();
        showSignedInState();
        loadTabsFromCloud();
    } else {
        console.error('No authorization code in response');
        showError('Failed to authenticate with Google');
    }
}

function handleAppleAuth(data) {
    console.log('Apple auth response:', data);
    // Process Apple OAuth response
    isSignedIn = true;
    closeSignupModal();
    showSignedInState();
    loadTabsFromCloud();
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

async function mockAppleSignup() {
    await new Promise(resolve => setTimeout(resolve, 1000));
    isSignedIn = true;
    closeSignupModal();
    showSignedInState();
    await loadTabsFromCloud();
}

async function mockAppleSignin() {
    await new Promise(resolve => setTimeout(resolve, 1000));
    isSignedIn = true;
    closeSignupModal();
    showSignedInState();
    await loadTabsFromCloud();
}

function showSignedInState() {
    signupBar.innerHTML = `
        <div class="signup-text">
            <span>✅</span>
            <span>Signed in! Your tabs are synced to the cloud</span>
        </div>
        <button class="signup-btn" id="signout-btn">Sign Out</button>
    `;
    
    document.getElementById('signout-btn').addEventListener('click', signOut);
}

function signOut() {
    isSignedIn = false;
    signupBar.innerHTML = `
        <div class="signup-text">
            <span>🔐</span>
            <span>Sign up to save your tabs across devices</span>
        </div>
        <button class="signup-btn" id="open-signup-modal">Sign Up</button>
    `;
    
    // Re-attach event listener
    document.getElementById('open-signup-modal').addEventListener('click', openSignupModal);
}

// Cloud sync functions (mock)
async function saveTabsToCloud(tabs) {
    console.log('Saving tabs to cloud:', tabs.length);
    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 500));
}

async function loadTabsFromCloud() {
    console.log('Loading tabs from cloud...');
    // Mock API call
    await new Promise(resolve => setTimeout(resolve, 500));
    // For now, just refresh local tabs
    await refreshAndAnalyze();
}

function loadSavedData() {
    // Load custom categories from localStorage
    const saved = localStorage.getItem('tabmind-custom-categories');
    if (saved) {
        customCategories = JSON.parse(saved);
    }
}

// Removed old captureTabs and analyzeTabs functions - now using refreshAndAnalyze

async function categorizeTabs(tabs) {
    return tabs.map(tab => {
        const { title, url, domain } = tab;
        const text = `${title} ${url} ${domain}`.toLowerCase();
        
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

function inferCategory(text, title, url) {
    const categories = [
        { id: 'work', name: 'Work', color: '#f59e0b', keywords: ['work', 'job', 'career', 'meeting', 'project', 'task', 'deadline', 'office', 'business', 'professional', 'team', 'client', 'email', 'slack', 'zoom', 'teams', 'calendar', 'schedule'] },
        { id: 'learning', name: 'Learning', color: '#10b981', keywords: ['learn', 'tutorial', 'course', 'education', 'study', 'training', 'skill', 'knowledge', 'documentation', 'guide', 'tutorial', 'academy', 'university', 'school', 'book', 'article', 'research'] },
        { id: 'entertainment', name: 'Entertainment', color: '#8b5cf6', keywords: ['entertainment', 'fun', 'game', 'movie', 'music', 'video', 'youtube', 'netflix', 'spotify', 'gaming', 'streaming', 'social', 'facebook', 'instagram', 'twitter', 'tiktok', 'reddit'] },
        { id: 'shopping', name: 'Shopping', color: '#ec4899', keywords: ['shop', 'buy', 'purchase', 'amazon', 'ebay', 'store', 'cart', 'checkout', 'price', 'deal', 'sale', 'product', 'review', 'rating', 'delivery', 'shipping'] },
        { id: 'finance', name: 'Finance', color: '#06b6d4', keywords: ['bank', 'money', 'finance', 'investment', 'stock', 'trading', 'budget', 'expense', 'income', 'tax', 'credit', 'loan', 'mortgage', 'insurance', 'retirement', 'savings'] },
        { id: 'health', name: 'Health', color: '#84cc16', keywords: ['health', 'fitness', 'medical', 'doctor', 'hospital', 'medicine', 'exercise', 'workout', 'diet', 'nutrition', 'wellness', 'mental', 'therapy', 'counseling', 'appointment'] },
        { id: 'travel', name: 'Travel', color: '#f97316', keywords: ['travel', 'trip', 'vacation', 'hotel', 'flight', 'booking', 'airbnb', 'booking', 'expedia', 'maps', 'directions', 'restaurant', 'food', 'tourism', 'destination'] },
        { id: 'news', name: 'News', color: '#ef4444', keywords: ['news', 'article', 'breaking', 'update', 'current', 'events', 'politics', 'world', 'local', 'weather', 'sports', 'technology', 'business', 'science'] },
        { id: 'development', name: 'Development', color: '#6366f1', keywords: ['code', 'programming', 'development', 'github', 'stackoverflow', 'developer', 'api', 'documentation', 'framework', 'library', 'debug', 'test', 'deploy', 'git', 'repository'] },
        { id: 'research', name: 'Research', color: '#14b8a6', keywords: ['research', 'study', 'analysis', 'data', 'statistics', 'report', 'survey', 'experiment', 'findings', 'conclusion', 'methodology', 'academic', 'paper', 'journal'] }
    ];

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

function calculateCategoryScore(text, keywords) {
    let score = 0;
    for (const keyword of keywords) {
        if (text.includes(keyword)) {
            score += 1;
        }
    }
    return score;
}

function generateTags(text, title, url) {
    const tags = [];
    
    // Priority tags
    if (text.includes('urgent') || text.includes('asap') || text.includes('immediate')) {
        tags.push({ name: 'urgent', type: 'priority' });
    }
    if (text.includes('important') || text.includes('critical') || text.includes('priority')) {
        tags.push({ name: 'important', type: 'priority' });
    }
    
    // Context tags
    if (text.includes('meeting') || text.includes('call') || text.includes('zoom') || text.includes('teams')) {
        tags.push({ name: 'meeting', type: 'context' });
    }
    if (text.includes('learn') || text.includes('tutorial') || text.includes('course') || text.includes('study')) {
        tags.push({ name: 'knowledge-building', type: 'context' });
    }
    if (text.includes('finance') || text.includes('money') || text.includes('budget') || text.includes('investment')) {
        tags.push({ name: 'financial-planning', type: 'context' });
    }
    if (text.includes('family') || text.includes('kids') || text.includes('parent') || text.includes('child')) {
        tags.push({ name: 'family-planning', type: 'context' });
    }
    if (text.includes('read') || text.includes('article') || text.includes('book') || text.includes('blog')) {
        tags.push({ name: 'reading', type: 'context' });
    }
    if (text.includes('project') || text.includes('task') || text.includes('work') || text.includes('assignment')) {
        tags.push({ name: 'project-work', type: 'context' });
    }
    if (text.includes('research') || text.includes('analysis') || text.includes('data') || text.includes('study')) {
        tags.push({ name: 'research', type: 'context' });
    }
    if (text.includes('shop') || text.includes('buy') || text.includes('purchase') || text.includes('amazon')) {
        tags.push({ name: 'shopping', type: 'context' });
    }
    if (text.includes('entertainment') || text.includes('fun') || text.includes('game') || text.includes('video')) {
        tags.push({ name: 'entertainment', type: 'context' });
    }
    
    return tags;
}

function determinePriority(tags, text) {
    if (tags.some(tag => tag.name === 'urgent')) return 'high';
    if (tags.some(tag => tag.name === 'important')) return 'medium';
    if (text.includes('low') || text.includes('later') || text.includes('someday')) return 'low';
    return 'medium';
}

function extractDomain(url) {
    try {
        return new URL(url).hostname;
    } catch {
        return url;
    }
}

function getDefaultFavicon(url) {
    try {
        const domain = new URL(url).hostname;
        return `https://www.google.com/s2/favicons?domain=${domain}&sz=16`;
    } catch {
        return 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16"><rect width="16" height="16" fill="%23666"/></svg>';
    }
}

function displayResults(tabs) {
    console.log('Displaying results for tabs:', tabs.length);
    const categories = groupTabsByCategory(tabs);
    console.log('Categories found:', Object.keys(categories).length);
    console.log('Category breakdown:', Object.entries(categories).map(([cat, tabs]) => `${cat}: ${tabs.length}`));
    
    let html = '';
    
    if (Object.keys(categories).length === 0) {
        html = `
            <div class="empty-state">
                <div class="empty-icon">📂</div>
                <div class="empty-title">No tabs found</div>
                <div class="empty-description">Click "Refresh & Analyze" to analyze your open tabs</div>
            </div>
        `;
    } else {
        html = '<div class="categories-grid">';
        
        for (const [categoryId, categoryTabs] of Object.entries(categories)) {
            const category = categoryTabs[0];
            const isUncategorized = categoryId === 'uncategorized';
            const actionButtons = isUncategorized ? '' : `
                <div class="category-actions">
                    <button class="category-action edit-category-btn" data-category-id="${categoryId}" title="Rename">✏️</button>
                    <button class="category-action delete-category-btn" data-category-id="${categoryId}" title="Delete">🗑️</button>
                </div>
            `;
            
            html += `
                <div class="category-card" data-category-id="${categoryId}">
                    <div class="category-header">
                        <div class="category-title" id="category-title-${categoryId}">${category.categoryName}</div>
                        <input type="text" class="category-edit-input" id="category-edit-${categoryId}" value="${category.categoryName}" style="display: none;">
                        <div class="category-count">${categoryTabs.length}</div>
                        ${actionButtons}
                    </div>
                    <div class="category-edit-buttons" id="category-edit-buttons-${categoryId}" style="display: none;">
                        <button class="category-edit-btn save save-category-btn" data-category-id="${categoryId}">Save</button>
                        <button class="category-edit-btn cancel cancel-category-btn" data-category-id="${categoryId}">Cancel</button>
                    </div>
                    <div class="category-tabs" data-category-id="${categoryId}">
                        ${categoryTabs.map(tab => createTabHTML(tab)).join('')}
                        <div class="drop-zone" data-category-id="${categoryId}">
                            + Drop tabs here to move to ${category.categoryName}
                        </div>
                    </div>
                </div>
            `;
        }
        
        // Add create category button
        html += `
            <div class="create-category" id="create-category-btn">
                <div class="create-category-icon">➕</div>
                <div class="create-category-text">Create New Category</div>
            </div>
        `;
        
        html += '</div>';
    }
    
    contentArea.innerHTML = html;
    hideLoading();
    
    // Setup drag and drop
    setupDragAndDrop();
}

function groupTabsByCategory(tabs) {
    const categories = {};
    tabs.forEach(tab => {
        if (!categories[tab.category]) {
            categories[tab.category] = [];
        }
        categories[tab.category].push(tab);
    });
    return categories;
}

function createTabHTML(tab) {
    const tagsHTML = tab.tags.map(tag => 
        `<span class="tag ${tag.name}">${tag.name.replace('-', ' ')}</span>`
    ).join('');
    
    const priorityHTML = tab.priority !== 'medium' ? 
        `<span class="priority-indicator ${tab.priority}">${tab.priority}</span>` : '';
    
    return `
        <div class="tab-item" data-tab-id="${tab.id}">
            <img src="${tab.favicon}" class="tab-favicon" data-tab-id="${tab.id}">
            <div class="tab-content">
                <div class="tab-title">${tab.title}</div>
                <div class="tab-domain">${tab.domain}</div>
                <div class="tab-meta">
                    ${tagsHTML}
                    ${priorityHTML}
                </div>
            </div>
        </div>
    `;
}

function handleSearch(event) {
    const query = event.target.value.toLowerCase();
    if (!query) {
        displayResults(categorizedTabs);
        return;
    }
    
    const filteredTabs = categorizedTabs.filter(tab => 
        tab.title.toLowerCase().includes(query) ||
        tab.url.toLowerCase().includes(query) ||
        tab.domain.toLowerCase().includes(query) ||
        tab.tags.some(tag => tag.name.toLowerCase().includes(query))
    );
    
    displayResults(filteredTabs);
}

function showLoading() {
    loadingState.style.display = 'flex';
    contentArea.innerHTML = '';
}

function hideLoading() {
    loadingState.style.display = 'none';
}

function showError(message) {
    contentArea.innerHTML = `
        <div class="empty-state">
            <div class="empty-icon">⚠️</div>
            <div class="empty-title">Error</div>
            <div class="empty-description">${message}</div>
        </div>
    `;
    hideLoading();
}

function showSuccess(message) {
    // Could add a toast notification here
    console.log('Success:', message);
}

// Drag and Drop functionality
function setupDragAndDrop() {
    const tabItems = document.querySelectorAll('.tab-item');
    const dropZones = document.querySelectorAll('.drop-zone');
    const categoryCards = document.querySelectorAll('.category-card');
    
    // Make tab items draggable
    tabItems.forEach(tabItem => {
        tabItem.draggable = true;
        tabItem.addEventListener('dragstart', handleDragStart);
        tabItem.addEventListener('dragend', handleDragEnd);
    });
    
    // Setup drop zones
    dropZones.forEach(dropZone => {
        dropZone.addEventListener('dragover', handleDragOver);
        dropZone.addEventListener('drop', handleDrop);
        dropZone.addEventListener('dragleave', handleDragLeave);
    });
    
    // Setup category cards as drop targets
    categoryCards.forEach(card => {
        card.addEventListener('dragover', handleDragOver);
        card.addEventListener('drop', handleDrop);
        card.addEventListener('dragleave', handleDragLeave);
    });
}

let draggedTab = null;

function handleDragStart(e) {
    draggedTab = e.target;
    draggedTab.classList.add('dragging');
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/html', draggedTab.outerHTML);
}

function handleDragEnd(e) {
    draggedTab.classList.remove('dragging');
    draggedTab = null;
}

function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    e.currentTarget.classList.add('drag-over');
}

function handleDragLeave(e) {
    e.currentTarget.classList.remove('drag-over');
}

function handleDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('drag-over');
    
    if (!draggedTab) return;
    
    const targetCategoryId = e.currentTarget.dataset.categoryId;
    const sourceTabId = parseInt(draggedTab.dataset.tabId);
    
    if (targetCategoryId) {
        moveTabToCategory(sourceTabId, targetCategoryId);
    }
}

function moveTabToCategory(tabId, newCategoryId) {
    // Find the tab in categorizedTabs
    const tabIndex = categorizedTabs.findIndex(tab => tab.id === tabId);
    if (tabIndex === -1) return;
    
    // Update the tab's category
    const tab = categorizedTabs[tabIndex];
    const newCategory = getCategoryById(newCategoryId);
    
    if (newCategory) {
        tab.category = newCategoryId;
        tab.categoryName = newCategory.name;
        tab.categoryColor = newCategory.color;
        
        // Re-display results
        displayResults(categorizedTabs);
        
        // Save changes
        saveChanges();
    }
}

function getCategoryById(categoryId) {
    const predefinedCategories = [
        { id: 'work', name: 'Work', color: '#f59e0b' },
        { id: 'learning', name: 'Learning', color: '#10b981' },
        { id: 'entertainment', name: 'Entertainment', color: '#8b5cf6' },
        { id: 'shopping', name: 'Shopping', color: '#ec4899' },
        { id: 'finance', name: 'Finance', color: '#06b6d4' },
        { id: 'health', name: 'Health', color: '#84cc16' },
        { id: 'travel', name: 'Travel', color: '#f97316' },
        { id: 'news', name: 'News', color: '#ef4444' },
        { id: 'development', name: 'Development', color: '#6366f1' },
        { id: 'research', name: 'Research', color: '#14b8a6' },
        { id: 'uncategorized', name: 'Uncategorized', color: '#6b7280' }
    ];
    
    // Check predefined categories
    let category = predefinedCategories.find(cat => cat.id === categoryId);
    
    // Check custom categories
    if (!category) {
        category = customCategories.find(cat => cat.id === categoryId);
    }
    
    return category;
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
        
        // Re-display to show new category
        displayResults(categorizedTabs);
    }
}

function saveChanges() {
    // Save custom categories to localStorage
    localStorage.setItem('tabmind-custom-categories', JSON.stringify(customCategories));
    
    // Save to cloud if signed in
    if (isSignedIn) {
        saveTabsToCloud(categorizedTabs);
    }
}

// Add click handlers for tabs
document.addEventListener('click', function(event) {
    const tabItem = event.target.closest('.tab-item');
    if (tabItem) {
        const tabId = parseInt(tabItem.dataset.tabId);
        chrome.tabs.update(tabId, { active: true });
        chrome.windows.update(chrome.windows.WINDOW_ID_CURRENT, { focused: true });
    }
});
