# Firebase App Check Setup Guide

Firebase App Check protects your backend resources from abuse by unverified traffic. This guide shows how to set up App Check with reCAPTCHA v3 for the SINAK application.

## 🚀 Quick Setup

### 1. Get reCAPTCHA v3 Keys

1. Go to [Google reCAPTCHA Console](https://www.google.com/recaptcha/admin)
2. Click "+" to create a new site
3. Choose **reCAPTCHA v3**
4. Add your domains:
   - `localhost` (for development)
   - Your production domain (e.g., `your-app.web.app`)
5. Get your **Site Key** (public) and **Secret Key** (private)

### 2. Configure Firebase Console

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Go to **Project Settings** > **App Check**
4. Click **Add app** next to your web app
5. Choose **reCAPTCHA v3** as provider
6. Enter your **Secret Key** from step 1
7. Save the configuration

### 3. Update Environment Variables

Add to your `.env.local` file:

```bash
# Your existing Firebase config
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_APP_ID=your_app_id

# Add this for App Check
VITE_RECAPTCHA_SITE_KEY=your_recaptcha_site_key_here

# Gemini API
VITE_GEMINI_API_KEY=your_gemini_key
```

### 4. Test Your Setup

1. Restart your development server: `npm run dev`
2. Open browser console
3. Look for: `✅ App Check initialized successfully`
4. If you see `⚠️ App Check disabled`, check your reCAPTCHA site key

## 🔧 Development Mode Setup

For development, you'll need to set up debug tokens to bypass reCAPTCHA verification:

### Option 1: Auto-generate Debug Token

1. Open your app in development (`npm run dev`)
2. Open browser console
3. Run: `enableAppCheckDebug()`
4. Copy the generated debug token
5. Go to Firebase Console > App Check
6. Add the debug token to your app registration
7. Add `VITE_APPCHECK_DEBUG_TOKEN=your_token` to `.env.local`
8. Restart dev server

### Option 2: Manual Debug Token

1. Generate a UUID (you can use online generators)
2. Go to Firebase Console > App Check > Debug tokens
3. Add your debug token
4. Add to `.env.local`: `VITE_APPCHECK_DEBUG_TOKEN=your_token`
5. Restart dev server

## 🛡️ Production Deployment

### 1. Enable Enforcement

⚠️ **Important**: Only enable enforcement after thoroughly testing!

1. Go to Firebase Console > App Check
2. Click **Enforcement** tab
3. Enable enforcement for:
   - **Firestore** ✅
   - **Firebase Auth** ✅
   - **Cloud Functions** ✅

### 2. Monitor Metrics

1. Go to **App Check** > **Metrics** 
2. Monitor legitimate vs blocked requests
3. Adjust enforcement as needed

### 3. Deployment Checklist

- [ ] reCAPTCHA site key added to production domain
- [ ] Environment variables set correctly
- [ ] Debug tokens removed from production build
- [ ] App Check enforcement enabled gradually
- [ ] Metrics monitored for 24-48 hours

## 🔍 Troubleshooting

### Common Issues

1. **"App Check disabled" message**
   - Check `VITE_RECAPTCHA_SITE_KEY` in environment
   - Verify reCAPTCHA site key is correct
   - Ensure domain is registered in reCAPTCHA console

2. **"Failed to get App Check token" in console**
   - Verify reCAPTCHA secret key in Firebase Console
   - Check network connectivity
   - Try regenerating debug token

3. **"Permission denied" errors after enabling enforcement**
   - Verify App Check is working in production
   - Check that enforcement is enabled for correct services
   - Monitor App Check metrics for blocked requests

### Debug Commands

```javascript
// Check if App Check is loaded
console.log(window.FIREBASE_APPCHECK_DEBUG_TOKEN)

// Generate new debug token
enableAppCheckDebug()

// Check environment variables
console.log(import.meta.env.VITE_RECAPTCHA_SITE_KEY)
```

## 📚 Resources

- [Firebase App Check Documentation](https://firebase.google.com/docs/app-check)
- [reCAPTCHA v3 Documentation](https://developers.google.com/recaptcha/docs/v3)
- [App Check Best Practices](https://firebase.google.com/docs/app-check/best-practices)

## 🔄 Migration from Development to Production

1. **Test thoroughly** in development with debug tokens
2. **Gradually enable** enforcement (start with one service)
3. **Monitor metrics** for legitimate traffic patterns
4. **Full enforcement** after confirming no issues
5. **Remove debug tokens** from production environment

## 🚨 Security Notes

- Never commit secret keys to version control
- Use environment variables for all sensitive data
- Monitor App Check metrics regularly
- Keep reCAPTCHA keys secure
- Rotate debug tokens periodically
