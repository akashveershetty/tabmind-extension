#!/bin/bash

echo "🤗 HuggingFace API Key Setup"
echo "=============================="
echo ""
echo "First, get your FREE API key:"
echo "👉 https://huggingface.co/settings/tokens"
echo ""
echo "Steps:"
echo "1. Create free account (or login)"
echo "2. Click 'New token'"
echo "3. Name it 'TabMind'"
echo "4. Copy the token (starts with hf_...)"
echo ""
echo "=============================="
echo ""
read -p "Paste your HuggingFace token here: " token

if [ -z "$token" ]; then
    echo "❌ No token provided. Exiting."
    exit 1
fi

# Update .env.local
echo "VITE_HUGGINGFACE_API_KEY=$token" > .env.local

echo ""
echo "✅ Token saved to .env.local!"
echo ""
echo "Now rebuilding extension..."
npm run build

echo ""
echo "=============================="
echo "✅ All done! Next steps:"
echo "=============================="
echo "1. Go to chrome://extensions/"
echo "2. Find 'TabMind'"
echo "3. Click the 🔄 reload button"
echo "4. Open extension and click 'Import & Analyze My Tabs'"
echo "5. Enjoy AI-powered smart grouping! 🚀"
echo ""




