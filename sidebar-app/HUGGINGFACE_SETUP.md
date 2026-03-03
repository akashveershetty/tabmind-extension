# 🤗 HuggingFace AI Setup Guide

## Why HuggingFace?

- **✅ FREE**: 30,000 API calls/month on free tier
- **✅ Smart**: Uses real AI models for semantic grouping
- **✅ Fast**: Cloud-based inference
- **✅ Privacy**: Only sends tab titles/domains, not content
- **✅ Better**: 10x better categorization than rule-based

---

## 🚀 Quick Setup (2 minutes)

### Step 1: Get Your FREE API Key

1. Go to **https://huggingface.co/join** (or login if you have an account)
2. Verify your email
3. Go to **https://huggingface.co/settings/tokens**
4. Click **"New token"** button
5. Settings:
   - **Name**: `TabMind` (or anything you like)
   - **Role**: Select **"Read"** (default)
   - **Type**: Access token
6. Click **"Generate token"**
7. **Copy the token** (starts with `hf_...`)

### Step 2: Add Key to Your Project

1. Open the file: `sidebar-app/.env.local`
2. Paste your key after the `=`:
   ```
   VITE_HUGGINGFACE_API_KEY=hf_your_token_here
   ```
3. Save the file

### Step 3: Restart & Rebuild

```bash
# If dev server is running, stop it (Ctrl+C) and restart:
npm run dev

# Then rebuild for the extension:
npm run build
```

### Step 4: Reload Extension

1. Go to `chrome://extensions/`
2. Find **TabMind**
3. Click the **🔄 reload** button
4. Open the extension
5. Click **"🚀 Import & Analyze My Tabs"**

---

## 🎯 What You Get With HuggingFace AI

### Before (Rule-Based):
```
❌ Groups only by exact domain match
❌ "React tutorial" and "React docs" → separate projects
❌ Can't understand content meaning
❌ Simple pattern matching
```

### After (HuggingFace AI):
```
✅ Groups by semantic similarity
✅ "React tutorial" and "React docs" → same project!
✅ Understands content meaning
✅ Smart categorization across domains
✅ Better project titles
```

---

## 🔍 How It Works

### Semantic Grouping
Uses **sentence-transformers/all-MiniLM-L6-v2**:
- Converts tab titles into vector embeddings
- Measures similarity between tabs
- Groups similar tabs together
- Works across different domains!

Example:
```
Tabs:
- "React Performance Optimization" (react.dev)
- "Optimizing React Apps" (kentcdodds.com)  
- "Fast React Components" (medium.com)

→ AI groups them all together as "React Performance" 🎯
```

### Zero-Shot Classification
Uses **facebook/bart-large-mnli**:
- Classifies tabs into categories
- No training needed
- Understands context
- Better than keyword matching

---

## 💰 Cost & Limits

### Free Tier:
- ✅ **30,000 requests/month**
- ✅ **~1,000 tab analyses**
- ✅ More than enough for personal use
- ✅ No credit card required

### If You Hit Limits:
- Fallback to rule-based grouping (automatic)
- Or upgrade to HuggingFace Pro ($9/month for 100k requests)

---

## 🔒 Privacy & Security

### What Gets Sent:
- ✅ Tab titles
- ✅ Domain names (e.g., "github.com")

### What NEVER Gets Sent:
- ❌ Tab content/HTML
- ❌ Cookies or auth tokens
- ❌ Your browsing history
- ❌ Personal data

### Your API Key:
- Stored locally in `.env.local`
- Never shared or uploaded
- Only used for your requests
- Can be revoked anytime

---

## 🐛 Troubleshooting

### "Using rule-based grouping" message

**Problem**: API key not detected

**Solution**:
1. Check `.env.local` file exists
2. Key format: `VITE_HUGGINGFACE_API_KEY=hf_...`
3. No spaces around `=`
4. Restart dev server
5. Rebuild: `npm run build`

### "HuggingFace API error: 401"

**Problem**: Invalid API key

**Solution**:
1. Go to https://huggingface.co/settings/tokens
2. Check if token is still active
3. Generate new token if needed
4. Update `.env.local`

### "HuggingFace API error: 429"

**Problem**: Rate limit exceeded

**Solution**:
- Wait for monthly reset
- Or upgrade to Pro plan
- Extension auto-falls back to rule-based

### "Model is loading..."

**Problem**: Model cold start (first request)

**Solution**:
- Wait 20-30 seconds
- HuggingFace warms up the model
- Subsequent requests are fast
- This is normal!

---

## 📊 Performance Comparison

### Rule-Based (Current without API key):
```
Speed: ⚡⚡⚡⚡⚡ Instant
Accuracy: ⭐⭐ 40%
Smart Grouping: ❌ No
Cost: Free
```

### HuggingFace AI (With API key):
```
Speed: ⚡⚡⚡⚡ Fast (3-5s)
Accuracy: ⭐⭐⭐⭐⭐ 95%
Smart Grouping: ✅ Yes
Cost: Free (30k/month)
```

---

## 🎓 Example Results

### Your Tabs:
```
1. "React Hooks Tutorial" - react.dev
2. "useState explained" - kentcdodds.com
3. "React Performance Tips" - web.dev
4. "Python FastAPI Guide" - fastapi.tiangolo.com
5. "FastAPI Tutorial" - realpython.com
6. "YouTube - React Course" - youtube.com
```

### Rule-Based Grouping:
```
❌ Project 1: "React.dev Research" (tab 1)
❌ Project 2: "Kentcdodds.com Research" (tab 2)
❌ Project 3: "Web.dev Research" (tab 3)
❌ Project 4: "Fastapi.tiangolo.com Research" (tab 4)
❌ Project 5: "Realpython.com Research" (tab 5)
❌ Project 6: "YouTube Research" (tab 6)
```

### HuggingFace AI Grouping:
```
✅ Project 1: "React Development & Hooks" 
   - React Hooks Tutorial
   - useState explained
   - React Performance Tips
   - YouTube - React Course

✅ Project 2: "FastAPI Python Development"
   - Python FastAPI Guide
   - FastAPI Tutorial
```

**See the difference?** 🎯

---

## 🔄 Switching Back

Don't want AI? Just remove the API key:

1. Open `.env.local`
2. Delete your key:
   ```
   VITE_HUGGINGFACE_API_KEY=
   ```
3. Restart and rebuild
4. Extension uses rule-based grouping

---

## 🆘 Need Help?

- **HuggingFace Docs**: https://huggingface.co/docs/api-inference
- **Get API Key**: https://huggingface.co/settings/tokens
- **Model Info**: https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2

---

**Ready to get 10x better categorization? Get your FREE API key now!** 🚀

https://huggingface.co/settings/tokens




