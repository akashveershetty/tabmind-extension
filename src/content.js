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

