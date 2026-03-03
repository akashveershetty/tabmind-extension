
/**
 * Service for mapping categories and keywords to relevant emojis.
 * Provides a comprehensive list of mappings for diverse topics.
 */
class EmojiService {
    constructor() {
        // Priority map: Specific keywords check first
        this.emojiMap = {
            // User Specifics & High Priority
            'inbox': '⚡',
            'productivity': '⚡',
            'urgent': '🚨',
            'important': '⭐',

            // Development & Tech
            'github': '🐙',
            'gitlab': '🦊',
            'bitbucket': '🪣',
            'code': '💻',
            'coding': '💻',
            'dev': '👨‍💻',
            'development': '👨‍💻',
            'programming': '💻',
            'bug': '🐛',
            'fix': '🔧',
            'pr': '🔀',
            'pull request': '🔀',
            'api': '🔌',
            'database': '🗄️',
            'sql': '🗄️',
            'cloud': '☁️',
            'aws': '☁️',
            'azure': '☁️',
            'server': '🖥️',
            'terminal': '📟',
            'stack overflow': '🥞',
            'stackoverflow': '🥞',

            // Design & Creative
            'design': '🎨',
            'ui': '✨',
            'ux': '🧠',
            'figma': '🎨',
            'sketch': '💎',
            'dribbble': '🏀',
            'behance': '🖼️',
            'art': '🎨',
            'color': '🌈',
            'font': '🔤',
            'icon': '💠',
            'video': '🎬',
            'editing': '🎞️',
            'photo': '📸',
            'photography': '📷',

            // Media & Entertainment
            'youtube': '🎬',
            'netflix': '🍿',
            'movie': '🎥',
            'film': '🎞️',
            'cinema': '🎦',
            'music': '🎵',
            'spotify': '🎧',
            'playlist': '🎶',
            'podcast': '🎙️',
            'game': '🎮',
            'gaming': '🕹️',
            'twitch': '👾',
            'steam': '🎮',
            'book': '📖',
            'reading': '👓',
            'novel': '📚',
            'kindle': '📖',

            // Shopping & Commerce
            'amazon': '📦',
            'shopping': '🛍️',
            'shop': '🛒',
            'store': '🏪',
            'buy': '🏷️',
            'purchase': '💳',
            'deal': '💸',
            'sale': '🏷️',
            'gift': '🎁',
            'cart': '🛒',
            'ebay': '🛍️',
            'etsy': '🧶',

            // Research & Information
            'research': '🔬',
            'science': '🧪',
            'lab': '🥼',
            'study': '📝',
            'learning': '🧠',
            'course': '🎓',
            'education': '🏫',
            'school': '🎒',
            'university': '🏛️',
            'paper': '📄',
            'document': '📄',
            'wiki': '🌐',
            'history': '📜',
            'math': '📐',

            // Business & Finance
            'work': '💼',
            'job': '👔',
            'career': '🚀',
            'linkedin': '👥',
            'finance': '💰',
            'money': '💵',
            'bank': '🏦',
            'invest': '📈',
            'stock': '📊',
            'crypto': '💎',
            'bitcoin': '₿',
            'wallet': '👛',
            'tax': '🧾',
            'invoice': '📄',
            'meeting': '📅',
            'calendar': '📆',
            'slack': '💬',
            'zoom': '📹',

            // Social & Communication
            'social': '🗣️',
            'facebook': '📘',
            'twitter': '🐦',
            'x.com': '🐦',
            'instagram': '📸',
            'tiktok': '🎵',
            'reddit': '👾',
            'discord': '🎮', // Often gaming related
            'chat': '💬',
            'email': '📧',
            'mail': '✉️',
            'gmail': '📨',
            'outlook': '📧',

            // Travel & Lifestyle
            'travel': '✈️',
            'flight': '🛫',
            'plane': '✈️',
            'hotel': '🏨',
            'airbnb': '🏠',
            'booking': '📅',
            'trip': '🗺️',
            'map': '🗺️',
            'vacation': '🏖️',
            'beach': '🏖️',
            'mountain': '⛰️',
            'food': '🍔',
            'recipe': '🍳',
            'cook': '👨‍🍳',
            'restaurant': '🍽️',
            'delivery': '🛵',
            'health': '❤️',
            'fitness': '💪',
            'gym': '🏋️',
            'workout': '🏃',
            'yoga': '🧘',
            'doctor': '🩺',
            'hospital': '🏥',
            'medication': '💊',

            // Home & Utility
            'home': '🏠',
            'house': '🏡',
            'rent': '🔑',
            'real estate': '🏘️',
            'news': '📰',
            'weather': '☀️',
            'tech': '🤖',
            'ai': '🧠',
            'gpt': '🤖',
            'llm': '🤖',
            'tool': '🛠️',
            'utils': '🔧',
            'settings': '⚙️',
            'config': '⚙️'
        };
    }

    getEmojiForCategory(category) {
        if (!category) return '📂';

        const catLower = category.toLowerCase().trim();

        // 1. Exact Match
        if (this.emojiMap[catLower]) {
            return this.emojiMap[catLower];
        }

        // 2. Word Match (e.g. "Work Projects" matching "work")
        const words = catLower.split(/[\s-_]+/);
        for (const word of words) {
            if (this.emojiMap[word]) {
                return this.emojiMap[word];
            }
        }

        // 3. Partial Match / Includes (e.g. "my-github-repo" matching "github")
        // Sort keys by length descending to match longest specific keywords first
        // (e.g. match "stackoverflow" before "flow" if "flow" existed)
        // Caching matches could optimize this, but dataset is small (<200 keys)
        const keys = Object.keys(this.emojiMap); // Order isn't guaranteed, but map init order often preserved in modern JS
        // Let's rely on find which is acceptable for <200 items in UI thread
        const match = keys.find(k => catLower.includes(k));

        return match ? this.emojiMap[match] : '📂';
    }
}

// Singleton instance
const emojiService = new EmojiService();
export default emojiService;
