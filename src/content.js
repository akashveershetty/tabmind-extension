// Content script for TabMind extension
// Handles page analysis and metadata extraction

class TabMindContent {
  constructor() {
    this.initialize();
  }

  initialize() {
    // Listen for messages from background script
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
      this.handleMessage(request, sender, sendResponse);
      return true;
    });

    // Extract page metadata when script loads
    this.extractPageMetadata();

    // Trigger intent capture toast on user opt-in or new active tab
    this.checkAndShowIntentToast();
  }

  async checkAndShowIntentToast() {
    // Only show on standard web pages, ignore iframe or non-http pages
    if (!window.location.protocol.startsWith('http')) return;
    // Don't duplicate toast if already present
    if (document.getElementById('wren-intent-toast')) return;

    // Prevent showing on page refresh / reloads in the same tab session
    const sessionKey = `wren_intent_prompted_${window.location.href}`;
    if (sessionStorage.getItem(sessionKey)) return;

    // Check if the page has sufficient text/DOM content loaded
    const hasEnoughContent = () => {
      const text = document.body ? (document.body.innerText || '').trim() : '';
      const contentElements = document.querySelectorAll('p, h1, h2, h3, article, section, main, table');
      return text.length >= 100 || contentElements.length >= 2;
    };

    // If page is still loading or doesn't have enough content yet, wait briefly for load
    if (!hasEnoughContent()) {
      await new Promise(resolve => {
        if (document.readyState === 'complete') {
          setTimeout(resolve, 800);
        } else {
          window.addEventListener('load', () => setTimeout(resolve, 800), { once: true });
        }
      });
      if (!hasEnoughContent()) return; // Skip if still empty or insufficient content
    }

    // Check with background if this tab/URL already has an intent assigned or was dismissed
    try {
      const response = await new Promise(resolve => {
        chrome.runtime.sendMessage(
          { action: 'CHECK_SHOULD_PROMPT_INTENT', url: window.location.href },
          res => resolve(res || {})
        );
      });

      if (response && response.shouldPrompt === false) {
        sessionStorage.setItem(sessionKey, 'true');
        return;
      }
    } catch (e) {
      // Ignore background communication errors
    }

    // Mark as checked in sessionStorage so refreshing the tab won't show it again!
    sessionStorage.setItem(sessionKey, 'true');

    const toast = document.createElement('div');
    toast.id = 'wren-intent-toast';
    toast.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 2147483647;
      background: rgba(15, 23, 42, 0.95);
      color: #f8fafc;
      box-shadow: 0 16px 36px -6px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(99, 102, 241, 0.2);
      border: 1px solid rgba(51, 65, 85, 0.8);
      backdrop-filter: blur(12px);
      border-radius: 12px;
      padding: 12px 14px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      font-size: 12px;
      width: 290px;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      opacity: 0;
      transform: translateY(-10px);
    `;

    toast.innerHTML = `
      <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 8px;">
        <div style="display: flex; align-items: center; gap: 6px; font-weight: 700; color: #06b6d4;">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8z"/><path d="M12 6v6l4 2"/></svg>
          Wren AI: Goal for this tab?
        </div>
        <button id="wren-toast-close" style="background: none; border: none; cursor: pointer; color: #64748b; font-size: 14px;">✕</button>
      </div>
      <div style="display: flex; flex-wrap: wrap; gap: 4px; margin-bottom: 8px;">
        <button class="wren-chip" data-intent="Debugging" style="background: rgba(30, 41, 59, 0.9); border: 1px solid rgba(51,65,85,0.8); border-radius: 6px; padding: 3px 8px; font-size: 11px; cursor: pointer; color: #f8fafc;">🐞 Debugging</button>
        <button class="wren-chip" data-intent="Research" style="background: rgba(30, 41, 59, 0.9); border: 1px solid rgba(51,65,85,0.8); border-radius: 6px; padding: 3px 8px; font-size: 11px; cursor: pointer; color: #f8fafc;">🔍 Research</button>
        <button class="wren-chip" data-intent="Shopping" style="background: rgba(30, 41, 59, 0.9); border: 1px solid rgba(51,65,85,0.8); border-radius: 6px; padding: 3px 8px; font-size: 11px; cursor: pointer; color: #f8fafc;">🛒 Shopping</button>
        <button class="wren-chip" data-intent="Writing" style="background: rgba(30, 41, 59, 0.9); border: 1px solid rgba(51,65,85,0.8); border-radius: 6px; padding: 3px 8px; font-size: 11px; cursor: pointer; color: #f8fafc;">✍️ Writing</button>
      </div>
      <div style="display: flex; gap: 4px;">
        <input type="text" id="wren-intent-input" placeholder="Or type goal..." style="flex: 1; background: #0f172a; border: 1px solid #334155; border-radius: 6px; padding: 4px 8px; font-size: 11px; color: #f8fafc; outline: none;" />
        <button id="wren-intent-submit" style="background: linear-gradient(135deg, #6366f1, #4f46e5); color: #fff; border: none; border-radius: 6px; padding: 4px 10px; font-size: 11px; font-weight: 600; cursor: pointer; box-shadow: 0 2px 8px rgba(99,102,241,0.3);">Save</button>
      </div>
    `;

    document.body.appendChild(toast);

    // Fade in
    requestAnimationFrame(() => {
      toast.style.opacity = '1';
      toast.style.transform = 'translateY(0)';
    });

    let autoDismissTimer = setTimeout(() => {
      this.dismissToast(toast);
    }, 4000);

    const cancelTimer = () => {
      if (autoDismissTimer) {
        clearTimeout(autoDismissTimer);
        autoDismissTimer = null;
      }
    };

    toast.addEventListener('mouseenter', cancelTimer);

    document.getElementById('wren-toast-close')?.addEventListener('click', () => {
      cancelTimer();
      this.dismissToast(toast);
      try {
        chrome.runtime.sendMessage({ action: 'DISMISS_TAB_INTENT', url: window.location.href });
      } catch (e) {}
    });

    toast.querySelectorAll('.wren-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        cancelTimer();
        const intent = e.target.getAttribute('data-intent');
        this.saveTabIntent(intent);
        this.dismissToast(toast);
      });
    });

    const submitBtn = document.getElementById('wren-intent-submit');
    const inputEl = document.getElementById('wren-intent-input');

    const handleCustomSubmit = () => {
      cancelTimer();
      const val = inputEl?.value?.trim();
      if (val) {
        this.saveTabIntent(val);
      }
      this.dismissToast(toast);
    };

    submitBtn?.addEventListener('click', handleCustomSubmit);
    inputEl?.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleCustomSubmit();
    });
  }

  saveTabIntent(intent) {
    if (!intent) return;
    try {
      chrome.runtime.sendMessage({
        action: 'ASSIGN_TAB_INTENT',
        intent: intent,
        url: window.location.href,
        title: document.title
      });
    } catch (e) {
      console.warn('[Wren AI] Failed to send tab intent:', e);
    }
  }

  dismissToast(toast) {
    if (!toast) return;
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    setTimeout(() => {
      toast.remove();
    }, 300);
  }

  async handleMessage(request, sender, sendResponse) {
    switch (request.action) {
      case 'extractMetadata':
        const metadata = await this.extractPageMetadata();
        sendResponse({ success: true, metadata });
        break;
        
      case 'analyzeContent':
        const analysis = await this.analyzePageContent();
        sendResponse({ success: true, analysis });
        break;
        
      default:
        sendResponse({ success: false, error: 'Unknown action' });
    }
  }

  async extractPageMetadata() {
    const metadata = {
      title: document.title,
      url: window.location.href,
      domain: window.location.hostname,
      description: this.getMetaDescription(),
      keywords: this.getMetaKeywords(),
      author: this.getMetaAuthor(),
      image: this.getMetaImage(),
      language: document.documentElement.lang || 'en',
      lastModified: document.lastModified,
      wordCount: this.getWordCount(),
      readingTime: this.estimateReadingTime(),
      hasVideo: this.hasVideoContent(),
      hasAudio: this.hasAudioContent(),
      hasForms: this.hasFormContent(),
      isSecure: window.location.protocol === 'https:',
      favicon: this.getFaviconUrl()
    };

    return metadata;
  }

  getMetaDescription() {
    const meta = document.querySelector('meta[name="description"]');
    return meta ? meta.getAttribute('content') : '';
  }

  getMetaKeywords() {
    const meta = document.querySelector('meta[name="keywords"]');
    return meta ? meta.getAttribute('content').split(',').map(k => k.trim()) : [];
  }

  getMetaAuthor() {
    const meta = document.querySelector('meta[name="author"]');
    return meta ? meta.getAttribute('content') : '';
  }

  getMetaImage() {
    // Try Open Graph image first
    let meta = document.querySelector('meta[property="og:image"]');
    if (meta) return meta.getAttribute('content');
    
    // Try Twitter card image
    meta = document.querySelector('meta[name="twitter:image"]');
    if (meta) return meta.getAttribute('content');
    
    // Try to find the first image on the page
    const img = document.querySelector('img');
    return img ? img.src : '';
  }

  getFaviconUrl() {
    const favicon = document.querySelector('link[rel="icon"]') || 
                   document.querySelector('link[rel="shortcut icon"]') ||
                   document.querySelector('link[rel="apple-touch-icon"]');
    return favicon ? favicon.href : '';
  }

  getWordCount() {
    const text = document.body.innerText || document.body.textContent || '';
    return text.split(/\s+/).filter(word => word.length > 0).length;
  }

  estimateReadingTime() {
    const wordCount = this.getWordCount();
    const wordsPerMinute = 200; // Average reading speed
    return Math.ceil(wordCount / wordsPerMinute);
  }

  hasVideoContent() {
    return document.querySelector('video') !== null;
  }

  hasAudioContent() {
    return document.querySelector('audio') !== null;
  }

  hasFormContent() {
    return document.querySelector('form') !== null;
  }

  async analyzePageContent() {
    const analysis = {
      contentType: this.determineContentType(),
      topics: this.extractTopics(),
      sentiment: this.analyzeSentiment(),
      complexity: this.analyzeComplexity(),
      interactivity: this.analyzeInteractivity(),
      accessibility: this.analyzeAccessibility()
    };

    return analysis;
  }

  determineContentType() {
    const url = window.location.href.toLowerCase();
    const title = document.title.toLowerCase();
    const content = document.body.innerText.toLowerCase();

    if (url.includes('youtube.com') || url.includes('vimeo.com')) {
      return 'video';
    }
    
    if (url.includes('github.com') || content.includes('code') || content.includes('programming')) {
      return 'code';
    }
    
    if (url.includes('news') || content.includes('breaking') || content.includes('reported')) {
      return 'news';
    }
    
    if (url.includes('blog') || content.includes('blog') || content.includes('post')) {
      return 'blog';
    }
    
    if (url.includes('shop') || url.includes('store') || content.includes('buy') || content.includes('price')) {
      return 'ecommerce';
    }
    
    if (url.includes('docs') || content.includes('documentation') || content.includes('api')) {
      return 'documentation';
    }
    
    return 'general';
  }

  extractTopics() {
    const text = document.body.innerText || document.body.textContent || '';
    const words = text.toLowerCase().split(/\s+/);
    
    // Simple keyword extraction (in a real implementation, this would be more sophisticated)
    const topicKeywords = {
      'technology': ['tech', 'software', 'programming', 'code', 'development', 'computer', 'digital'],
      'business': ['business', 'company', 'corporate', 'enterprise', 'management', 'strategy'],
      'health': ['health', 'medical', 'fitness', 'wellness', 'doctor', 'medicine', 'treatment'],
      'education': ['education', 'learning', 'school', 'university', 'course', 'study', 'student'],
      'finance': ['money', 'finance', 'investment', 'banking', 'economy', 'financial', 'budget'],
      'travel': ['travel', 'trip', 'vacation', 'hotel', 'flight', 'destination', 'tourism'],
      'entertainment': ['entertainment', 'movie', 'music', 'game', 'fun', 'leisure', 'hobby'],
      'science': ['science', 'research', 'study', 'experiment', 'discovery', 'innovation']
    };

    const topics = [];
    for (const [topic, keywords] of Object.entries(topicKeywords)) {
      const matches = keywords.filter(keyword => 
        words.some(word => word.includes(keyword))
      );
      if (matches.length > 0) {
        topics.push(topic);
      }
    }

    return topics;
  }

  analyzeSentiment() {
    // Simple sentiment analysis based on keywords
    const text = document.body.innerText || document.body.textContent || '';
    const positiveWords = ['good', 'great', 'excellent', 'amazing', 'wonderful', 'fantastic', 'love', 'best'];
    const negativeWords = ['bad', 'terrible', 'awful', 'horrible', 'hate', 'worst', 'disappointing', 'poor'];
    
    const words = text.toLowerCase().split(/\s+/);
    const positiveCount = words.filter(word => positiveWords.some(pw => word.includes(pw))).length;
    const negativeCount = words.filter(word => negativeWords.some(nw => word.includes(nw))).length;
    
    if (positiveCount > negativeCount) return 'positive';
    if (negativeCount > positiveCount) return 'negative';
    return 'neutral';
  }

  analyzeComplexity() {
    const text = document.body.innerText || document.body.textContent || '';
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 0);
    const words = text.split(/\s+/).filter(w => w.length > 0);
    
    const avgWordsPerSentence = words.length / sentences.length;
    const longWords = words.filter(w => w.length > 6).length;
    const complexityScore = (avgWordsPerSentence + (longWords / words.length) * 10) / 2;
    
    if (complexityScore > 15) return 'high';
    if (complexityScore > 10) return 'medium';
    return 'low';
  }

  analyzeInteractivity() {
    const forms = document.querySelectorAll('form').length;
    const buttons = document.querySelectorAll('button').length;
    const inputs = document.querySelectorAll('input, textarea, select').length;
    const links = document.querySelectorAll('a').length;
    
    const interactivityScore = forms * 3 + buttons * 1 + inputs * 1 + (links > 10 ? 2 : 0);
    
    if (interactivityScore > 20) return 'high';
    if (interactivityScore > 10) return 'medium';
    return 'low';
  }

  analyzeAccessibility() {
    const hasHeadings = document.querySelectorAll('h1, h2, h3, h4, h5, h6').length > 0;
    const hasAltText = Array.from(document.querySelectorAll('img')).every(img => img.alt);
    const hasLabels = Array.from(document.querySelectorAll('input')).every(input => 
      input.labels && input.labels.length > 0
    );
    const hasLang = document.documentElement.lang;
    
    const accessibilityScore = [hasHeadings, hasAltText, hasLabels, hasLang].filter(Boolean).length;
    
    if (accessibilityScore >= 3) return 'good';
    if (accessibilityScore >= 2) return 'fair';
    return 'poor';
  }
}

// Initialize content script
new TabMindContent();

