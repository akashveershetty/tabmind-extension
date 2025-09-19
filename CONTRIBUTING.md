# Contributing to TabMind

Thank you for your interest in contributing to TabMind! This document provides guidelines and information for contributors.

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- Chrome browser for testing
- Git for version control

### Development Setup

1. **Fork the repository** on GitHub
2. **Clone your fork** locally:
   ```bash
   git clone https://github.com/YOUR_USERNAME/tabmind-extension.git
   cd tabmind-extension
   ```

3. **Install dependencies**:
   ```bash
   npm install
   ```

4. **Build the extension**:
   ```bash
   npm run build
   ```

5. **Load in Chrome**:
   - Go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked" and select the `dist` folder

## Development Workflow

### Making Changes

1. **Create a feature branch**:
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** following the coding standards below

3. **Test your changes**:
   - Test the simple version first (`popup-simple.html`)
   - Build and test the full version
   - Test in different browsers if possible

4. **Commit your changes**:
   ```bash
   git add .
   git commit -m "feat: add your feature description"
   ```

5. **Push to your fork**:
   ```bash
   git push origin feature/your-feature-name
   ```

6. **Create a Pull Request** on GitHub

## Coding Standards

### JavaScript/React

- Use ES6+ features
- Follow React best practices
- Use meaningful variable and function names
- Add comments for complex logic
- Use consistent indentation (2 spaces)

### CSS/Styling

- Use Tailwind CSS utility classes
- Follow the existing design system
- Use consistent spacing and colors
- Ensure responsive design

### File Organization

- Keep components small and focused
- Use descriptive file names
- Group related files in folders
- Follow the existing project structure

## Types of Contributions

### Bug Reports

When reporting bugs, please include:

- Clear description of the issue
- Steps to reproduce
- Expected vs actual behavior
- Browser and extension version
- Screenshots if applicable

### Feature Requests

When suggesting features:

- Clear description of the feature
- Use case and benefits
- Mockups or examples if possible
- Consider implementation complexity

### Code Contributions

We welcome contributions in these areas:

- **UI/UX improvements**: Better interfaces, animations, responsiveness
- **AI categorization**: Enhanced algorithms, new categories, better tagging
- **Performance**: Faster loading, better memory usage
- **Accessibility**: Better keyboard navigation, screen reader support
- **Documentation**: Better README, code comments, tutorials
- **Testing**: Unit tests, integration tests, E2E tests

## Pull Request Guidelines

### Before Submitting

- [ ] Code follows the project's coding standards
- [ ] All tests pass (if applicable)
- [ ] Code is properly commented
- [ ] No console.log statements in production code
- [ ] Extension builds without errors
- [ ] Tested in Chrome browser

### PR Description

Include:

- **What**: Brief description of changes
- **Why**: Motivation and context
- **How**: Implementation details
- **Testing**: How you tested the changes
- **Screenshots**: If UI changes are involved

### Example PR Description

```markdown
## What
Add dark mode support to the extension popup

## Why
Users requested dark mode for better night-time usage and reduced eye strain

## How
- Added dark mode toggle in header
- Created dark theme CSS classes
- Used CSS custom properties for theming
- Persisted theme preference in storage

## Testing
- Tested toggle functionality
- Verified theme persistence across sessions
- Tested with different tab categories
- Checked accessibility in both themes
```

## Code Review Process

1. **Automated checks** must pass
2. **At least one reviewer** must approve
3. **No merge conflicts** with main branch
4. **All discussions resolved**

## Release Process

1. **Version bump** in `package.json` and `manifest.json`
2. **Update CHANGELOG.md** with new features/fixes
3. **Create release tag** on GitHub
4. **Build and test** the release
5. **Publish** to Chrome Web Store (when ready)

## Community Guidelines

### Be Respectful

- Use welcoming and inclusive language
- Be respectful of differing viewpoints
- Accept constructive criticism gracefully
- Focus on what's best for the community

### Be Collaborative

- Help others when you can
- Share knowledge and resources
- Work together to solve problems
- Give credit where it's due

### Be Professional

- Keep discussions on-topic
- Use clear and concise communication
- Follow the project's code of conduct
- Report inappropriate behavior

## Getting Help

### Documentation

- Check the README.md for setup instructions
- Look at existing code for examples
- Check the GitHub issues for common problems

### Community

- Open a GitHub issue for bugs or questions
- Use GitHub Discussions for general questions
- Join our community chat (if available)

### Development Questions

- How do I add a new category?
- How do I modify the AI categorization?
- How do I add new UI components?
- How do I test the extension?

## Recognition

Contributors will be recognized in:

- CONTRIBUTORS.md file
- Release notes
- Project documentation
- GitHub contributor graph

Thank you for contributing to TabMind! 🧠✨
