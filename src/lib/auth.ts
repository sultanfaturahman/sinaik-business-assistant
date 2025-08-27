// src/lib/auth.ts
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  updateProfile,
  User
} from 'firebase/auth'
import { doc, setDoc, getDoc } from 'firebase/firestore'
import { auth, db } from './firebase'

export interface UserProfile {
  uid: string
  email: string
  displayName?: string
  city?: string
  umkmLevel?: 'mikro' | 'kecil' | 'menengah' | 'besar'
  createdAt: Date
  lastLoginAt: Date
}

export const authService = {
  // Register new user
  async register(email: string, password: string, displayName?: string): Promise<User> {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password)
    const user = userCredential.user
    
    // Update display name if provided
    if (displayName) {
      await updateProfile(user, { displayName })
    }
    
    // Create user profile in Firestore
    const userProfile: UserProfile = {
      uid: user.uid,
      email: user.email!,
      displayName: displayName || '',
      umkmLevel: 'mikro', // default
      createdAt: new Date(),
      lastLoginAt: new Date()
    }
    
    await setDoc(doc(db, 'users', user.uid), {
      profile: userProfile,
      createdAt: new Date(),
      lastLoginAt: new Date()
    })
    
    return user
  },

  // Login existing user
  async login(email: string, password: string): Promise<User> {
    const userCredential = await signInWithEmailAndPassword(auth, email, password)
    const user = userCredential.user
    
    // Update last login time
    const userDocRef = doc(db, 'users', user.uid)
    const userDoc = await getDoc(userDocRef)
    
    if (userDoc.exists()) {
      await setDoc(userDocRef, {
        ...userDoc.data(),
        lastLoginAt: new Date()
      }, { merge: true })
    }
    
    return user
  },

  // Logout
  async logout(): Promise<void> {
    await firebaseSignOut(auth)
  },

  // Reset password
  async resetPassword(email: string): Promise<void> {
    await sendPasswordResetEmail(auth, email)
  },

  // Get user profile
  async getUserProfile(uid: string): Promise<UserProfile | null> {
    const userDoc = await getDoc(doc(db, 'users', uid))
    if (userDoc.exists()) {
      return userDoc.data().profile as UserProfile
    }
    return null
  }
}
