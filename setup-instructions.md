# TabMind Extension Setup Instructions

## Quick Setup (Without Node.js)

If you don't have Node.js installed, you can still test the extension by following these steps:

### 1. Install Node.js

**Option A: Download from official website**
1. Go to [nodejs.org](https://nodejs.org/)
2. Download the LTS version for macOS
3. Run the installer and follow the instructions

**Option B: Install via Homebrew (if you have it)**
```bash
brew install node
```

**Option C: Install via NVM (Node Version Manager)**
```bash
# Install Xcode command line tools first
xcode-select --install

# Install NVM
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash

# Restart terminal or run:
source ~/.bashrc

# Install Node.js
nvm install node
nvm use node
```

### 2. Verify Installation

```bash
node --version
npm --version
```

Both commands should return version numbers.

### 3. Build the Extension

```bash
cd tabmind-extension
npm install
npm run build
```

### 4. Load in Chrome

1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `dist` folder from the tabmind-extension directory
5. The extension should now appear in your extensions list

## Alternative: Manual Setup

If you prefer to set up the extension manually without a build process:

### 1. Create a simple HTML file

Create `popup-simple.html` in the root directory:

```html
<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <title>TabMind - AI Tab Organizer</title>
    <style>
        body { width: 400px; height: 500px; margin: 0; padding: 20px; font-family: Arial, sans-serif; }
        .header { text-align: center; margin-bottom: 20px; }
        .button { background: #3b82f6; color: white; border: none; padding: 10px 20px; border-radius: 5px; cursor: pointer; margin: 5px; }
        .button:hover { background: #2563eb; }
        .demo-info { background: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0; }
    </style>
</head>
<body>
    <div class="header">
        <h1>🧠 TabMind</h1>
        <p>AI Tab Organizer</p>
    </div>
    
    <div class="demo-info">
        <h3>Demo Mode</h3>
        <p>This is a simplified version of TabMind. To use the full extension with AI categorization and mind-map interface, please follow the setup instructions above to build the complete version.</p>
    </div>
    
    <button class="button" onclick="analyzeTabs()">Analyze Tabs</button>
    <button class="button" onclick="showDemo()">Show Demo Data</button>
    
    <div id="results"></div>
    
    <script src="background.js"></script>
    <script>
        async function analyzeTabs() {
            try {
                const tabs = await chrome.tabs.query({});
                document.getElementById('results').innerHTML = `
                    <h3>Found ${tabs.length} tabs:</h3>
                    <ul>
                        ${tabs.slice(0, 10).map(tab => `<li>${tab.title}</li>`).join('')}
                        ${tabs.length > 10 ? `<li>... and ${tabs.length - 10} more</li>` : ''}
                    </ul>
                `;
            } catch (error) {
                document.getElementById('results').innerHTML = `<p>Error: ${error.message}</p>`;
            }
        }
        
        function showDemo() {
            document.getElementById('results').innerHTML = `
                <h3>Demo Categories:</h3>
                <ul>
                    <li>📁 Work (5 tabs)</li>
                    <li>📁 Learning (4 tabs)</li>
                    <li>📁 Shopping (3 tabs)</li>
                    <li>📁 Parenting (2 tabs)</li>
                    <li>📁 Travel (2 tabs)</li>
                    <li>📁 Social (2 tabs)</li>
                    <li>📁 Finance (2 tabs)</li>
                </ul>
                <p><em>Build the full extension to see the complete mind-map interface!</em></p>
            `;
        }
    </script>
</body>
</html>
```

### 2. Update manifest.json

Change the popup to use the simple HTML:

```json
{
  "action": {
    "default_popup": "popup-simple.html"
  }
}
```

### 3. Load the extension

1. Go to `chrome://extensions/`
2. Enable Developer mode
3. Click "Load unpacked"
4. Select the tabmind-extension folder

## Troubleshooting

### Common Issues

1. **"npm: command not found"**
   - Node.js is not installed or not in PATH
   - Follow the Node.js installation steps above

2. **"Permission denied" errors**
   - Make sure you have write permissions to the directory
   - Try running with `sudo` if necessary

3. **Extension won't load**
   - Check that all files are in the correct locations
   - Verify manifest.json syntax
   - Check Chrome's developer console for errors

4. **Build errors**
   - Make sure all dependencies are installed: `npm install`
   - Check that you're using Node.js 16 or higher
   - Try deleting `node_modules` and running `npm install` again

### Getting Help

If you encounter issues:

1. Check the browser console for error messages
2. Verify all files are present and correctly formatted
3. Make sure you're following the setup steps exactly
4. Try the manual setup approach as a fallback

## Next Steps

Once you have the extension working:

1. Test the tab analysis functionality
2. Try the mind-map interface
3. Experiment with different categories and tags
4. Use the search and filter features
5. Check out the statistics panel

The extension is designed to be intuitive and self-explanatory, but feel free to explore all the features!
