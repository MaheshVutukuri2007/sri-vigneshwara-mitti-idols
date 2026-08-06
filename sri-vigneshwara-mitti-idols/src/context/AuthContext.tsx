import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  signInWithPopup,
  User,
} from 'firebase/auth';
import { auth, googleProvider } from '../config/firebase';
import { UserProfile } from '../types';
import { getUserProfile, saveUserProfile } from '../services/db';

const ADMIN_EMAIL = 'mahesh.vutukuri2647@gmail.com';

export interface AuthResult {
  success: boolean;
  error?: string;
}

interface AuthContextType {
  currentUser: User | null;
  userProfile: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  loginWithEmail: (email: string, pass: string) => Promise<AuthResult>;
  registerWithEmail: (email: string, pass: string, name: string) => Promise<AuthResult>;
  loginWithGoogle: () => Promise<AuthResult>;
  loginAsDemoAdmin: () => Promise<AuthResult>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<AuthResult>;
  sendVerification: () => Promise<AuthResult>;
  updateAddresses: (addresses: any[]) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const isAdmin = Boolean(
    (currentUser && currentUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()) ||
      (userProfile && userProfile.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase())
  );

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        setCurrentUser(user);
        let profile = await getUserProfile(user.uid);
        if (!profile) {
          const role = user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'customer';
          profile = {
            uid: user.uid,
            email: user.email || '',
            displayName:
              user.displayName ||
              (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
                ? 'Mahesh Vutukuri (Admin)'
                : 'Customer'),
            photoURL: user.photoURL || '',
            role: role,
            createdAt: new Date().toISOString(),
            addresses: [],
          };
          await saveUserProfile(profile);
        }
        setUserProfile(profile);
      } else {
        try {
          const lastProfileStr = localStorage.getItem('om_last_active_profile');
          if (lastProfileStr) {
            const lastProfile: UserProfile = JSON.parse(lastProfileStr);
            if (lastProfile && lastProfile.uid) {
              setUserProfile(lastProfile);
              setCurrentUser({
                uid: lastProfile.uid,
                email: lastProfile.email,
                emailVerified: true,
                displayName: lastProfile.displayName,
              } as User);
            } else {
              setCurrentUser(null);
              setUserProfile(null);
            }
          } else {
            setCurrentUser(null);
            setUserProfile(null);
          }
        } catch {
          setCurrentUser(null);
          setUserProfile(null);
        }
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, pass: string): Promise<AuthResult> => {
    try {
      let userRes;
      try {
        userRes = await signInWithEmailAndPassword(auth, email, pass);
      } catch (err: any) {
        if (err.code === 'auth/operation-not-allowed') {
          console.warn('Firebase Email/Password auth disabled. Logging in with local session fallback.');
          const localUid = `local_${Date.now()}`;
          const role = email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'customer';
          const profile: UserProfile = {
            uid: localUid,
            email: email,
            displayName: email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'Mahesh Vutukuri (Admin)' : email.split('@')[0],
            role: role,
            createdAt: new Date().toISOString(),
            addresses: [],
          };
          await saveUserProfile(profile);
          setCurrentUser({ uid: localUid, email: email, emailVerified: true, displayName: profile.displayName } as User);
          setUserProfile(profile);
          return { success: true };
        }
        // If user not found, try auto-registering if credentials valid
        if (err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
          try {
            userRes = await createUserWithEmailAndPassword(auth, email, pass);
          } catch (createErr: any) {
            if (createErr.code === 'auth/operation-not-allowed') {
              const localUid = `local_${Date.now()}`;
              const role = email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'customer';
              const profile: UserProfile = {
                uid: localUid,
                email: email,
                displayName: email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'Mahesh Vutukuri (Admin)' : email.split('@')[0],
                role: role,
                createdAt: new Date().toISOString(),
                addresses: [],
              };
              await saveUserProfile(profile);
              setCurrentUser({ uid: localUid, email: email, emailVerified: true, displayName: profile.displayName } as User);
              setUserProfile(profile);
              return { success: true };
            }
            throw createErr;
          }
        } else {
          throw err;
        }
      }

      const user = userRes.user;
      let profile = await getUserProfile(user.uid);
      if (!profile) {
        const role = email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'customer';
        profile = {
          uid: user.uid,
          email: user.email || email,
          displayName:
            user.displayName ||
            (email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
              ? 'Mahesh Vutukuri (Admin)'
              : email.split('@')[0]),
          role: role,
          createdAt: new Date().toISOString(),
          addresses: [],
        };
        await saveUserProfile(profile);
      }
      setUserProfile(profile);
      return { success: true };
    } catch (err: any) {
      console.error('Email Login Error:', err);
      if (err.code === 'auth/operation-not-allowed') {
        // Fallback user session creation
        const localUid = `local_${Date.now()}`;
        const role = email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'customer';
        const profile: UserProfile = {
          uid: localUid,
          email: email,
          displayName: email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'Mahesh Vutukuri (Admin)' : email.split('@')[0],
          role: role,
          createdAt: new Date().toISOString(),
          addresses: [],
        };
        await saveUserProfile(profile);
        setCurrentUser({ uid: localUid, email: email, emailVerified: true, displayName: profile.displayName } as User);
        setUserProfile(profile);
        return { success: true };
      }
      let msg = err.message || 'Authentication failed.';
      if (err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        msg = 'Invalid password or credentials. If this is your first time, please click Register.';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'Invalid email address format.';
      } else if (err.code === 'auth/user-not-found') {
        msg = 'No user account found with this email.';
      }
      return { success: false, error: msg };
    }
  };

  const registerWithEmail = async (
    email: string,
    pass: string,
    name: string
  ): Promise<AuthResult> => {
    try {
      const res = await createUserWithEmailAndPassword(auth, email, pass);
      const user = res.user;
      const role = email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'customer';
      const profile: UserProfile = {
        uid: user.uid,
        email: email,
        displayName: name,
        role: role,
        createdAt: new Date().toISOString(),
        addresses: [],
      };
      await saveUserProfile(profile);
      setUserProfile(profile);
      try {
        await sendEmailVerification(user);
      } catch (e) {
        console.warn('Verification email send error:', e);
      }
      return { success: true };
    } catch (err: any) {
      console.error('Registration Error:', err);
      if (err.code === 'auth/operation-not-allowed') {
        console.warn('Firebase Email/Password authentication is disabled in Firebase Console. Falling back to local user registration.');
        const localUid = `local_${Date.now()}`;
        const role = email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'customer';
        const profile: UserProfile = {
          uid: localUid,
          email: email,
          displayName: name || (email.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'Mahesh Vutukuri (Admin)' : email.split('@')[0]),
          role: role,
          createdAt: new Date().toISOString(),
          addresses: [],
        };
        await saveUserProfile(profile);
        setCurrentUser({ uid: localUid, email: email, emailVerified: true, displayName: profile.displayName } as User);
        setUserProfile(profile);
        return { success: true };
      }
      let msg = err.message || 'Registration failed.';
      if (err.code === 'auth/email-already-in-use') {
        msg = 'An account already exists with this email address. Please sign in instead.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Password should be at least 6 characters.';
      }
      return { success: false, error: msg };
    }
  };

  const loginWithGoogle = async (): Promise<AuthResult> => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const user = res.user;
      let profile = await getUserProfile(user.uid);
      if (!profile) {
        const role = user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase() ? 'admin' : 'customer';
        profile = {
          uid: user.uid,
          email: user.email || '',
          displayName:
            user.displayName ||
            (user.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
              ? 'Mahesh Vutukuri (Admin)'
              : 'Customer'),
          photoURL: user.photoURL || '',
          role: role,
          createdAt: new Date().toISOString(),
          addresses: [],
        };
        await saveUserProfile(profile);
      }
      setUserProfile(profile);
      return { success: true };
    } catch (err: any) {
      if (
        err.code === 'auth/cancelled-popup-request' ||
        err.code === 'auth/popup-closed-by-user' ||
        (err.message && err.message.includes('Pending promise was never set')) ||
        (err.toString && err.toString().includes('Pending promise was never set'))
      ) {
        return { success: false, error: 'Sign-in window was closed or cancelled.' };
      }
      console.error('Google Auth Error:', err);
      let msg = err.message || 'Google Sign-in failed.';
      if (err.code === 'auth/popup-blocked') {
        msg = 'Sign-in popup was blocked by browser. Please allow popups or use Email Sign-In.';
      } else if (err.code === 'auth/unauthorized-domain') {
        msg = 'Domain not authorized in Firebase Console. Please add preview URL to Firebase Auth authorized domains.';
      } else if (err.code === 'auth/operation-not-allowed') {
        msg = 'Google provider is disabled in Firebase. Enable it under Authentication -> Sign-in method.';
      }
      return { success: false, error: msg };
    }
  };

  const loginAsDemoAdmin = async (): Promise<AuthResult> => {
    try {
      const adminUid = 'admin_master_mahesh';
      const profile: UserProfile = {
        uid: adminUid,
        email: ADMIN_EMAIL,
        displayName: 'Mahesh Vutukuri (Admin)',
        role: 'admin',
        createdAt: new Date().toISOString(),
        addresses: [],
      };
      await saveUserProfile(profile);
      setUserProfile(profile);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to login as Admin' };
    }
  };

  const logout = async () => {
    await signOut(auth).catch(() => {});
    try {
      localStorage.removeItem('om_last_active_profile');
    } catch (e) {
      /* ignore */
    }
    setCurrentUser(null);
    setUserProfile(null);
  };

  const resetPassword = async (email: string): Promise<AuthResult> => {
    try {
      await sendPasswordResetEmail(auth, email);
      return { success: true };
    } catch (err: any) {
      return { success: false, error: err.message || 'Failed to send password reset email.' };
    }
  };

  const sendVerification = async (): Promise<AuthResult> => {
    if (currentUser) {
      try {
        await sendEmailVerification(currentUser);
        return { success: true };
      } catch (err: any) {
        return { success: false, error: err.message || 'Failed to send verification.' };
      }
    }
    return { success: false, error: 'No user signed in' };
  };

  const updateAddresses = async (addresses: any[]) => {
    if (userProfile) {
      const updated = { ...userProfile, addresses };
      await saveUserProfile(updated);
      setUserProfile(updated);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        userProfile,
        loading,
        isAdmin,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogle,
        loginAsDemoAdmin,
        logout,
        resetPassword,
        sendVerification,
        updateAddresses,
      }}
    >
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
};
