import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signUpWithEmail, 
  signInWithEmail, 
  signInWithGoogle, 
  signOutUser, 
  resetPassword, 
  updateUserProfile, 
  onAuthStateChangedListener 
} from '../services/firebase/auth';
import { getUserProfile, saveUserProfile } from '../services/firebase/db';
import { setUserId, logEvent } from '../services/firebase/analytics';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChangedListener(async (user) => {
      setLoading(true);
      if (user) {
        // Sync profile from Firestore or Mock DB
        try {
          let profile = await getUserProfile(user.uid);
          if (!profile) {
            // New user profile initialization
            profile = {
              uid: user.uid,
              displayName: user.displayName || user.email.split('@')[0],
              points: 100,
              badges: ['eco_pioneer'],
              sustainabilityScore: 100,
              createdAt: new Date().toISOString()
            };
            await saveUserProfile(user.uid, profile);
          }
          
          setCurrentUser(user);
          setUserProfile(profile);
          setUserId(user.uid);
          logEvent('login', { method: user.providerId || 'email' });
        } catch (err) {
          console.error("Auth listener sync error:", err);
          setError(err.message);
        }
      } else {
        setCurrentUser(null);
        setUserProfile(null);
      }
      setLoading(false);
    });

    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const result = await signInWithEmail(email, password);
      logEvent('login_success', { method: 'email' });
      return result;
    } catch (err) {
      logEvent('login_failed', { method: 'email', reason: err.code || err.message });
      let message = err.message;
      if (err.message.includes('auth/invalid-credential')) {
        message = 'Invalid email or password. Please try again.';
      }
      setError(message);
      throw new Error(message);
    }
  };

  const register = async (email, password, displayName) => {
    setError(null);
    try {
      const result = await signUpWithEmail(email, password, displayName);
      logEvent('signup_success', { method: 'email' });
      return result;
    } catch (err) {
      logEvent('signup_failed', { method: 'email', reason: err.code || err.message });
      let message = err.message;
      if (err.message.includes('auth/email-already-in-use')) {
        message = 'This email is already in use by another account.';
      }
      setError(message);
      throw new Error(message);
    }
  };

  const loginWithGoogle = async () => {
    setError(null);
    try {
      const result = await signInWithGoogle();
      logEvent('login_success', { method: 'google' });
      return result;
    } catch (err) {
      logEvent('login_failed', { method: 'google', reason: err.code || err.message });
      setError(err.message);
      throw err;
    }
  };

  const logout = async () => {
    setError(null);
    try {
      await signOutUser();
      logEvent('logout');
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const resetPasswordEmail = async (email) => {
    setError(null);
    try {
      await resetPassword(email);
      logEvent('password_reset_sent');
      return true;
    } catch (err) {
      let message = err.message;
      if (err.message.includes('auth/user-not-found')) {
        message = 'No account associated with this email exists.';
      }
      setError(message);
      throw new Error(message);
    }
  };

  const updateProfileInfo = async (displayName, photoURL) => {
    setError(null);
    try {
      if (currentUser) {
        await updateUserProfile(displayName, photoURL);
        const updatedProfile = await getUserProfile(currentUser.uid);
        setUserProfile(updatedProfile);
        logEvent('profile_updated');
        return true;
      }
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  const incrementPoints = async (pointsToAdd) => {
    if (currentUser && userProfile) {
      const newPoints = (userProfile.points || 0) + pointsToAdd;
      const newBadges = [...(userProfile.badges || [])];
      
      // Award badges dynamically
      if (newPoints >= 250 && !newBadges.includes('eco_guardian')) {
        newBadges.push('eco_guardian');
      }
      if (newPoints >= 500 && !newBadges.includes('eco_champion')) {
        newBadges.push('eco_champion');
      }
      
      const updatedData = { points: newPoints, badges: newBadges };
      await saveUserProfile(currentUser.uid, updatedData);
      setUserProfile(prev => ({ ...prev, ...updatedData }));
      logEvent('points_earned', { amount: pointsToAdd, total: newPoints });
    }
  };

  const updateSustainabilityScore = async (score) => {
    if (currentUser && userProfile) {
      const updatedData = { sustainabilityScore: score };
      await saveUserProfile(currentUser.uid, updatedData);
      setUserProfile(prev => ({ ...prev, ...updatedData }));
      logEvent('sustainability_score_updated', { score });
    }
  };

  const value = {
    currentUser,
    userProfile,
    loading,
    error,
    login,
    register,
    loginWithGoogle,
    logout,
    resetPasswordEmail,
    updateProfileInfo,
    incrementPoints,
    updateSustainabilityScore
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
