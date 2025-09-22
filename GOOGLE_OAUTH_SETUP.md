# Google OAuth Setup Guide

## 🚀 **Quick Setup for Google Sign-In**

### **1. Create Google Cloud Project**

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable the Google+ API

### **2. Configure OAuth Consent Screen**

1. Go to **APIs & Services** → **OAuth consent screen**
2. Choose **External** user type
3. Fill in required fields:
   - **App name**: TabMind
   - **User support email**: your-email@domain.com
   - **Developer contact**: your-email@domain.com
4. Add scopes: `openid`, `email`, `profile`
5. Add test users (for development)

### **3. Create OAuth 2.0 Credentials**

1. Go to **APIs & Services** → **Credentials**
2. Click **Create Credentials** → **OAuth 2.0 Client ID**
3. Choose **Web application**
4. Add authorized origins:
   - `chrome-extension://YOUR_EXTENSION_ID`
   - `http://localhost:3000` (for development)
5. Copy the **Client ID**

### **4. Update Extension Code**

Replace `YOUR_GOOGLE_CLIENT_ID` in `sidepanel.js`:

```javascript
// In signUpWithGoogle() and signInWithGoogle() functions
const client = google.accounts.oauth2.initCodeClient({
    client_id: 'YOUR_ACTUAL_CLIENT_ID_HERE', // Replace this
    scope: 'openid email profile',
    ux_mode: 'popup',
    callback: handleGoogleAuth
});
```

### **5. Get Extension ID**

1. Load the extension in Chrome
2. Go to `chrome://extensions/`
3. Find TabMind extension
4. Copy the Extension ID
5. Add it to Google OAuth authorized origins

### **6. Test the Integration**

1. Reload the extension
2. Click "Sign Up" in the bottom bar
3. Click "Sign up with Google"
4. Complete OAuth flow
5. Verify sign-in state updates

## 🔧 **Production Setup**

### **For Chrome Web Store**

1. **OAuth Consent Screen**:
   - Complete verification process
   - Add privacy policy URL
   - Add terms of service URL

2. **Authorized Origins**:
   - Add your production domain
   - Add Chrome Web Store URL

3. **Scopes**:
   - Only request necessary scopes
   - Document why each scope is needed

## 📱 **Apple Sign-In Setup**

### **1. Apple Developer Account**

1. Go to [Apple Developer Console](https://developer.apple.com/)
2. Create App ID with Sign In capability
3. Configure Sign In with Apple service

### **2. Add Apple Script**

Add to `sidepanel.html`:

```html
<script type="text/javascript" src="https://appleid.cdn-apple.com/appleauth/static/jsapi/appleid/1/en_US/appleid.auth.js"></script>
```

### **3. Configure Apple Sign-In**

```javascript
// In sidepanel.js
AppleID.auth.init({
    clientId: 'YOUR_APPLE_CLIENT_ID',
    scope: 'name email',
    redirectURI: 'YOUR_REDIRECT_URI',
    state: 'state',
    usePopup: true
});
```

## 🛠 **Development vs Production**

### **Development**
- Use test OAuth credentials
- Add localhost origins
- Use mock functions for testing

### **Production**
- Use verified OAuth credentials
- Add production domains
- Implement real API calls

## 🔒 **Security Best Practices**

1. **Never expose client secrets** in extension code
2. **Use HTTPS** for all redirect URIs
3. **Validate tokens** on your backend
4. **Implement proper error handling**
5. **Use state parameter** to prevent CSRF

## 🐛 **Troubleshooting**

### **Common Issues**

1. **"Invalid client" error**:
   - Check client ID is correct
   - Verify extension ID in authorized origins

2. **"Redirect URI mismatch"**:
   - Add correct extension ID to authorized origins
   - Check redirect URI format

3. **"Access blocked"**:
   - Complete OAuth consent screen
   - Add test users for development

4. **CORS errors**:
   - Ensure proper origins are configured
   - Check manifest permissions

### **Debug Steps**

1. Check browser console for errors
2. Verify OAuth configuration
3. Test with different browsers
4. Check network requests in DevTools

## 📋 **Checklist**

- [ ] Google Cloud project created
- [ ] OAuth consent screen configured
- [ ] Client ID generated
- [ ] Extension ID added to authorized origins
- [ ] Client ID updated in code
- [ ] Google OAuth script loaded
- [ ] Test sign-in flow works
- [ ] Error handling implemented
- [ ] Production credentials ready

## 🎯 **Next Steps**

1. **Backend Integration**: Set up server to handle OAuth tokens
2. **User Management**: Create user accounts and sync data
3. **Data Storage**: Implement cloud storage for tab data
4. **Security**: Add token validation and refresh logic
5. **Analytics**: Track sign-in success rates

---

**Need Help?** Check the [Google OAuth Documentation](https://developers.google.com/identity/oauth2/web/guides/overview) for detailed guides.
