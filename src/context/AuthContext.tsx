import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, onAuthStateChanged, signInWithPopup, signOut, signInAnonymously } from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, googleAuthProvider, db } from '../lib/firebase';
import { UserProfile } from '../types';

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isSigningIn: boolean;
  authError: string | null;
  loginWithGoogle: () => Promise<void>;
  loginAnonymously: (name: string, email: string) => Promise<void>;
  logout: () => Promise<void>;
  clearAuthError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    // 1. Check if we have an active persistent sandbox/demo session
    const simUid = localStorage.getItem('sim_active_uid');
    if (simUid) {
      const simName = localStorage.getItem('sim_active_name') || 'Explorer Guest';
      const simEmail = localStorage.getItem('sim_active_email') || 'guest@classroom.edu';
      const simAvatar = localStorage.getItem('sim_active_avatar') || `https://api.dicebear.com/7.x/adventurer/svg?seed=${simUid}`;

      setUser({
        uid: simUid,
        email: simEmail,
        displayName: simName,
        photoURL: simAvatar,
      } as any);

      setProfile({
        name: simName,
        email: simEmail,
        avatarUrl: simAvatar,
      });

      setLoading(false);
      return;
    }

    // 2. Otherwise set up the original firebase auth sync listener
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        let resolvedName = currentUser.displayName || localStorage.getItem(`demo_name_${currentUser.uid}`) || 'Explorer Guest';
        let resolvedEmail = currentUser.email || localStorage.getItem(`demo_email_${currentUser.uid}`) || 'guest@classroom.edu';
        let resolvedAvatar = currentUser.photoURL || localStorage.getItem(`demo_avatar_${currentUser.uid}`) || `https://api.dicebear.com/7.x/adventurer/svg?seed=${currentUser.uid}`;

        const userProfile: UserProfile = {
          name: resolvedName,
          email: resolvedEmail,
          avatarUrl: resolvedAvatar,
        };
        
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const docSnap = await getDoc(userDocRef);
          
          if (docSnap.exists()) {
            const data = docSnap.data();
            userProfile.name = data.name || resolvedName;
            userProfile.email = data.email || resolvedEmail;
            userProfile.avatarUrl = data.avatarUrl || resolvedAvatar;
          } else {
            await setDoc(userDocRef, {
              uid: currentUser.uid,
              name: userProfile.name,
              email: userProfile.email,
              avatarUrl: userProfile.avatarUrl
            }, { merge: true });
          }
        } catch (e) {
          console.error("Could not sync user profile to firestore", e);
        }
        
        setProfile(userProfile);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithGoogle = async () => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    setAuthError(null);
    try {
      // Clear any previous mockup session when initiating real google logging
      localStorage.removeItem('sim_active_uid');
      localStorage.removeItem('sim_active_name');
      localStorage.removeItem('sim_active_email');
      localStorage.removeItem('sim_active_avatar');
      await signInWithPopup(auth, googleAuthProvider);
    } catch (error: any) {
      console.error("Google login failed:", error);
      let errMsg = "An error occurred during sign in.";
      if (error?.code === 'auth/popup-closed-by-user') {
        errMsg = "The login popup was closed before completing. Please try again or make sure your browser allows popups.";
      } else if (error?.code === 'auth/cancelled-popup-request') {
        errMsg = "Sign-in request was cancelled. Multiple attempts were made. Please wait a moment and try again.";
      } else if (error?.code === 'auth/popup-blocked') {
        errMsg = "Popups are blocked by your browser settings. Please allow popups or use the 'Open in New Tab' option in the top right to sign in.";
      } else if (error?.message) {
        errMsg = error.message;
      }
      setAuthError(errMsg);
    } finally {
      setIsSigningIn(false);
    }
  };

  const loginAnonymously = async (name: string, email: string) => {
    if (isSigningIn) return;
    setIsSigningIn(true);
    setAuthError(null);
    try {
      const uid = `demo-${email.replace(/[^a-zA-Z0-9]/g, '_')}`;
      const avatarUrl = `https://api.dicebear.com/7.x/adventurer/svg?seed=${uid}`;
      
      // Persist locally for immediate page auto-restoration
      localStorage.setItem('sim_active_uid', uid);
      localStorage.setItem('sim_active_name', name);
      localStorage.setItem('sim_active_email', email);
      localStorage.setItem('sim_active_avatar', avatarUrl);

      // Pre-seed user record in the 'users' firestore collection with deep fallback
      try {
        const userDocRef = doc(db, 'users', uid);
        await setDoc(userDocRef, {
          uid: uid,
          name: name,
          email: email,
          avatarUrl: avatarUrl
        }, { merge: true });
      } catch (dbErr) {
        console.warn("Could not pre-seed user profile in Firestore (will proceed with local states):", dbErr);
      }

      // Sync state variables immediately
      setUser({
        uid,
        email,
        displayName: name,
        photoURL: avatarUrl,
      } as any);

      setProfile({
        name,
        email,
        avatarUrl
      });
    } catch (error: any) {
      console.error("Simulation fallback failed:", error);
      setAuthError(error?.message || "Simulation login failed.");
    } finally {
      setIsSigningIn(false);
    }
  };

  const logout = async () => {
    try {
      localStorage.removeItem('sim_active_uid');
      localStorage.removeItem('sim_active_name');
      localStorage.removeItem('sim_active_email');
      localStorage.removeItem('sim_active_avatar');
      await signOut(auth);
      setUser(null);
      setProfile(null);
      setAuthError(null);
    } catch (error) {
      console.error("Sign out failed:", error);
    }
  };

  const clearAuthError = () => setAuthError(null);

  return (
    <AuthContext.Provider value={{ user, profile, loading, isSigningIn, authError, loginWithGoogle, loginAnonymously, logout, clearAuthError }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
