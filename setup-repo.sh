#!/bin/bash

# TabMind Extension - GitHub Repository Setup Script
# This script helps set up the Git repository and prepare for GitHub

echo "🧠 TabMind Extension - GitHub Setup"
echo "=================================="

# Check if we're in the right directory
if [ ! -f "manifest.json" ]; then
    echo "❌ Error: Please run this script from the tabmind-extension directory"
    exit 1
fi

# Check if Git is installed
if ! command -v git &> /dev/null; then
    echo "❌ Error: Git is not installed. Please install Git first:"
    echo "   macOS: xcode-select --install"
    echo "   Ubuntu: sudo apt install git"
    echo "   Windows: https://git-scm.com/download/win"
    exit 1
fi

# Check if Git is already initialized
if [ -d ".git" ]; then
    echo "⚠️  Git repository already initialized"
    read -p "Do you want to reinitialize? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        rm -rf .git
        echo "🗑️  Removed existing Git repository"
    else
        echo "ℹ️  Keeping existing Git repository"
    fi
fi

# Initialize Git repository
if [ ! -d ".git" ]; then
    echo "🔧 Initializing Git repository..."
    git init
    echo "✅ Git repository initialized"
fi

# Add all files
echo "📁 Adding files to Git..."
git add .

# Create initial commit
echo "💾 Creating initial commit..."
git commit -m "Initial commit: TabMind AI Tab Organizer extension

- AI-powered tab categorization and tagging
- Mind-map interface with drag-and-drop
- Search and filter functionality
- Persistent storage with IndexedDB
- Chrome extension manifest v3
- React + Tailwind CSS frontend
- Complete project structure with documentation"

echo "✅ Initial commit created"

# Set main branch
echo "🌿 Setting main branch..."
git branch -M main

echo ""
echo "🎉 Git repository setup complete!"
echo ""
echo "Next steps:"
echo "1. Create a repository on GitHub: https://github.com/new"
echo "2. Copy the repository URL"
echo "3. Run these commands:"
echo ""
echo "   git remote add origin https://github.com/YOUR_USERNAME/tabmind-extension.git"
echo "   git push -u origin main"
echo ""
echo "Or follow the detailed instructions in setup-github.md"
echo ""
echo "📚 For more help, see:"
echo "   - README.md - Project documentation"
echo "   - setup-github.md - GitHub setup guide"
echo "   - CONTRIBUTING.md - How to contribute"
echo ""
echo "Happy coding! 🚀"

