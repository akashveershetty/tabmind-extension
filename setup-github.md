# GitHub Repository Setup for TabMind

This guide will help you set up a GitHub repository for the TabMind extension.

## Prerequisites

1. **GitHub Account**: Create one at [github.com](https://github.com)
2. **Git**: Install Git on your system
3. **Xcode Command Line Tools** (for macOS):
   ```bash
   xcode-select --install
   ```

## Step 1: Create GitHub Repository

1. **Go to GitHub** and sign in to your account
2. **Click "New repository"** (green button or + icon)
3. **Repository details**:
   - **Repository name**: `tabmind-extension`
   - **Description**: `AI-powered browser extension for smart tab organization with mind-map interface`
   - **Visibility**: Public (recommended) or Private
   - **Initialize**: Don't check any boxes (we'll push existing code)
4. **Click "Create repository"**

## Step 2: Set Up Local Git Repository

Open terminal in the project directory and run:

```bash
# Navigate to project directory
cd /Users/akashveershetty/tabmind-extension

# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: TabMind AI Tab Organizer extension

- AI-powered tab categorization and tagging
- Mind-map interface with drag-and-drop
- Search and filter functionality
- Persistent storage with IndexedDB
- Chrome extension manifest v3
- React + Tailwind CSS frontend
- Complete project structure with documentation"

# Add remote origin (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/tabmind-extension.git

# Set main branch
git branch -M main

# Push to GitHub
git push -u origin main
```

## Step 3: Configure Repository Settings

### Repository Settings

1. **Go to repository settings** (Settings tab in your repo)
2. **General settings**:
   - Add topics: `browser-extension`, `ai`, `tab-management`, `react`, `chrome-extension`
   - Add description: `AI-powered browser extension for smart tab organization with mind-map interface`
   - Add website: `https://github.com/YOUR_USERNAME/tabmind-extension#readme`

### Branch Protection

1. **Go to Settings > Branches**
2. **Add rule for main branch**:
   - Require pull request reviews
   - Require status checks to pass
   - Require branches to be up to date

### GitHub Pages (Optional)

1. **Go to Settings > Pages**
2. **Source**: Deploy from a branch
3. **Branch**: main
4. **Folder**: / (root)
5. **Save**

## Step 4: Create Repository Files

The following files are already created in your project:

- ✅ `README.md` - Comprehensive project documentation
- ✅ `LICENSE` - MIT License
- ✅ `CONTRIBUTING.md` - Contribution guidelines
- ✅ `CHANGELOG.md` - Version history
- ✅ `.gitignore` - Git ignore rules
- ✅ `setup-instructions.md` - Setup guide
- ✅ `setup-github.md` - This file

## Step 5: Create GitHub Issues

Create initial issues to track development:

### Issue Templates

1. **Bug Report Template**:
   ```markdown
   ## Bug Description
   Brief description of the bug

   ## Steps to Reproduce
   1. Step one
   2. Step two
   3. Step three

   ## Expected Behavior
   What should happen

   ## Actual Behavior
   What actually happens

   ## Environment
   - Browser: Chrome XX
   - Extension Version: 1.0.0
   - OS: macOS/Windows/Linux

   ## Screenshots
   If applicable, add screenshots
   ```

2. **Feature Request Template**:
   ```markdown
   ## Feature Description
   Brief description of the feature

   ## Use Case
   Why is this feature needed?

   ## Proposed Solution
   How should this feature work?

   ## Alternatives Considered
   Other solutions you've thought about

   ## Additional Context
   Any other context or screenshots
   ```

## Step 6: Set Up GitHub Actions (Optional)

Create `.github/workflows/ci.yml`:

```yaml
name: CI

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Build extension
      run: npm run build
    
    - name: Lint code
      run: npm run lint
    
    - name: Test extension
      run: npm test
```

## Step 7: Create Releases

### First Release

1. **Go to Releases** in your repository
2. **Click "Create a new release"**
3. **Tag version**: `v1.0.0`
4. **Release title**: `TabMind v1.0.0 - Initial Release`
5. **Description**:
   ```markdown
   # TabMind v1.0.0 - Initial Release

   🎉 First release of TabMind AI Tab Organizer!

   ## Features
   - AI-powered tab categorization
   - Mind-map interface with drag-and-drop
   - Smart tagging system
   - Search and filter functionality
   - Persistent storage
   - Chrome extension support

   ## Installation
   1. Download the latest release
   2. Extract the files
   3. Load as unpacked extension in Chrome
   4. Enjoy organized tabs!

   ## Documentation
   See README.md for detailed setup instructions.
   ```

6. **Attach files**: Upload the built extension files
7. **Publish release**

## Step 8: Community Setup

### Code of Conduct

Create `CODE_OF_CONDUCT.md`:

```markdown
# Contributor Covenant Code of Conduct

## Our Pledge

We pledge to make participation in our project a harassment-free experience for everyone.

## Our Standards

- Use welcoming and inclusive language
- Be respectful of differing viewpoints
- Accept constructive criticism gracefully
- Focus on what's best for the community

## Enforcement

Instances of abusive behavior may be reported to the project maintainers.
```

### Issue Labels

Set up these labels in your repository:

- `bug` - Something isn't working
- `enhancement` - New feature or request
- `documentation` - Improvements to documentation
- `good first issue` - Good for newcomers
- `help wanted` - Extra attention is needed
- `question` - Further information is requested
- `wontfix` - This will not be worked on

## Step 9: Documentation

### Update README

Make sure your README includes:

- ✅ Project description and features
- ✅ Installation instructions
- ✅ Usage guide
- ✅ Development setup
- ✅ Contributing guidelines
- ✅ License information
- ✅ Screenshots/GIFs
- ✅ Badges (build status, version, etc.)

### Add Badges

Add these badges to your README:

```markdown
[![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)](https://github.com/YOUR_USERNAME/tabmind-extension)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension-yellow.svg)](https://chrome.google.com/webstore)
[![React](https://img.shields.io/badge/React-18-blue.svg)](https://reactjs.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38B2AC.svg)](https://tailwindcss.com)
```

## Step 10: Promote Your Project

### Social Media

- Share on Twitter, LinkedIn, Reddit
- Post in relevant communities
- Create a demo video

### Communities

- Chrome Extensions subreddit
- React communities
- Developer forums
- GitHub trending

## Troubleshooting

### Common Issues

1. **"Permission denied" errors**:
   - Check your GitHub credentials
   - Use SSH instead of HTTPS
   - Verify repository permissions

2. **"Repository not found"**:
   - Check the repository URL
   - Verify you have access
   - Check if the repository is private

3. **"Push rejected"**:
   - Pull latest changes first
   - Check for conflicts
   - Verify branch protection rules

### Getting Help

- Check GitHub documentation
- Ask in GitHub Community
- Create an issue in your repository
- Check Stack Overflow

## Next Steps

After setting up the repository:

1. **Invite collaborators** if working with a team
2. **Set up project boards** for task management
3. **Create milestone** for future releases
4. **Start accepting contributions** from the community
5. **Monitor issues and pull requests**
6. **Plan regular releases**

## Repository Structure

Your final repository should look like:

```
tabmind-extension/
├── .github/
│   └── workflows/
│       └── ci.yml
├── src/
│   ├── components/
│   ├── hooks/
│   ├── services/
│   └── styles/
├── icons/
├── .gitignore
├── .gitattributes
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── CONTRIBUTING.md
├── LICENSE
├── README.md
├── manifest.json
├── package.json
├── webpack.config.js
└── tailwind.config.js
```

Congratulations! Your TabMind extension is now on GitHub and ready for the world to see! 🎉
