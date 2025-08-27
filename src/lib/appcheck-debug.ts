// src/lib/appcheck-debug.ts

/**
 * App Check Debug Helper for Development
 * This provides utilities to set up App Check in development mode
 */

/**
 * Enable debug mode by setting debug token
 * Call this in browser console during development
 */
export function enableAppCheckDebug() {
  if (import.meta.env.DEV) {
    // Generate a debug token and log instructions
    const debugToken = crypto.randomUUID()
    console.log(`
🔧 App Check Debug Mode Setup:

1. Copy this debug token: ${debugToken}

2. Go to Firebase Console > Project Settings > App Check
   
3. Add this debug token to your app registration

4. Add to your .env.local file:
   VITE_APPCHECK_DEBUG_TOKEN=${debugToken}

5. Restart your dev server

This allows App Check to work in development without real reCAPTCHA verification.
    `)
    
    // Store in localStorage for convenience
    localStorage.setItem('appcheck_debug_token', debugToken)
    
    return debugToken
  }
}

// Auto-enable debug mode in development
if (import.meta.env.DEV && typeof window !== 'undefined') {
  // Check if debug token exists
  const debugToken = localStorage.getItem('appcheck_debug_token') || import.meta.env.VITE_APPCHECK_DEBUG_TOKEN
  if (debugToken) {
    // @ts-ignore
    window.FIREBASE_APPCHECK_DEBUG_TOKEN = debugToken
    console.log('🔧 App Check debug token loaded:', debugToken.substring(0, 8) + '...')
  } else {
    console.log('💡 Run enableAppCheckDebug() to set up App Check for development')
    // @ts-ignore
    window.enableAppCheckDebug = enableAppCheckDebug
  }
}
