// Firebase init with App Check
import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore, enableIndexedDbPersistence } from 'firebase/firestore'
import { initializeAppCheck, ReCaptchaV3Provider } from 'firebase/app-check'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
}

export const app = initializeApp(firebaseConfig)

// Initialize App Check with reCAPTCHA v3
if (import.meta.env.VITE_RECAPTCHA_SITE_KEY) {
  try {
    initializeAppCheck(app, {
      provider: new ReCaptchaV3Provider(import.meta.env.VITE_RECAPTCHA_SITE_KEY),
      // Enable automatic token refresh
      isTokenAutoRefreshEnabled: true
    })
    console.log('✅ App Check initialized successfully')
  } catch (error) {
    console.warn('⚠️ App Check initialization failed:', error)
  }
} else {
  console.warn('⚠️ App Check disabled: VITE_RECAPTCHA_SITE_KEY not provided')
}

export const auth = getAuth(app)
export const db = getFirestore(app)

export async function enableOffline() {
  try { await enableIndexedDbPersistence(db) } catch {}
}
