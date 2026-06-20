import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut, 
  sendPasswordResetEmail,
  updateProfile,
  onAuthStateChanged
} from 'firebase/auth';
import { auth, useMock } from './index';

// Simple delay helper for mock latency
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Mock user list & active session storage
const getMockUsers = () => JSON.parse(localStorage.getItem('carbonmind_mock_users') || '[]');
const saveMockUsers = (users) => localStorage.setItem('carbonmind_mock_users', JSON.stringify(users));

export const signUpWithEmail = async (email, password, displayName) => {
  if (useMock) {
    await delay(600);
    const users = getMockUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("auth/email-already-in-use");
    }
    const newUser = {
      uid: 'mock_uid_' + Math.random().toString(36).substr(2, 9),
      email: email.toLowerCase(),
      password, // Note: Mock purposes only
      displayName: displayName || email.split('@')[0],
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    saveMockUsers(users);
    
    // Set active session
    localStorage.setItem('carbonmind_mock_current_user', JSON.stringify(newUser));
    triggerMockAuthListeners();
    return { user: newUser };
  } else {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName });
    return userCredential;
  }
};

export const signInWithEmail = async (email, password) => {
  if (useMock) {
    await delay(500);
    const users = getMockUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!user) {
      throw new Error("auth/invalid-credential");
    }
    localStorage.setItem('carbonmind_mock_current_user', JSON.stringify(user));
    triggerMockAuthListeners();
    return { user };
  } else {
    return await signInWithEmailAndPassword(auth, email, password);
  }
};

export const signInWithGoogle = async () => {
  if (useMock) {
    await delay(800);
    const mockGoogleUser = {
      uid: 'mock_google_uid_' + Math.random().toString(36).substr(2, 9),
      email: 'eco.champion@gmail.com',
      displayName: 'Eco Champion',
      photoURL: 'https://api.dicebear.com/7.x/bottts/svg?seed=eco',
      createdAt: new Date().toISOString()
    };
    
    const users = getMockUsers();
    if (!users.some(u => u.email === mockGoogleUser.email)) {
      users.push(mockGoogleUser);
      saveMockUsers(users);
    }
    
    localStorage.setItem('carbonmind_mock_current_user', JSON.stringify(mockGoogleUser));
    triggerMockAuthListeners();
    return { user: mockGoogleUser };
  } else {
    const provider = new GoogleAuthProvider();
    return await signInWithPopup(auth, provider);
  }
};

export const signOutUser = async () => {
  if (useMock) {
    await delay(300);
    localStorage.removeItem('carbonmind_mock_current_user');
    triggerMockAuthListeners();
    return true;
  } else {
    return await signOut(auth);
  }
};

export const resetPassword = async (email) => {
  if (useMock) {
    await delay(400);
    const users = getMockUsers();
    const exists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (!exists && email.toLowerCase() !== 'eco.champion@gmail.com') {
      throw new Error("auth/user-not-found");
    }
    return true;
  } else {
    return await sendPasswordResetEmail(auth, email);
  }
};

export const updateUserProfile = async (displayName, photoURL) => {
  if (useMock) {
    await delay(300);
    const currentUser = JSON.parse(localStorage.getItem('carbonmind_mock_current_user'));
    if (currentUser) {
      currentUser.displayName = displayName || currentUser.displayName;
      currentUser.photoURL = photoURL || currentUser.photoURL;
      
      // Update in users database
      const users = getMockUsers();
      const idx = users.findIndex(u => u.uid === currentUser.uid);
      if (idx !== -1) {
        users[idx] = { ...users[idx], ...currentUser };
        saveMockUsers(users);
      }
      localStorage.setItem('carbonmind_mock_current_user', JSON.stringify(currentUser));
      triggerMockAuthListeners();
    }
    return true;
  } else {
    if (auth.currentUser) {
      return await updateProfile(auth.currentUser, { displayName, photoURL });
    }
  }
};

// Mock authentication change listeners
const mockAuthListeners = new Set();
const triggerMockAuthListeners = () => {
  const currentUser = JSON.parse(localStorage.getItem('carbonmind_mock_current_user'));
  mockAuthListeners.forEach(cb => cb(currentUser));
};

export const onAuthStateChangedListener = (callback) => {
  if (useMock) {
    mockAuthListeners.add(callback);
    // Initial trigger
    const currentUser = JSON.parse(localStorage.getItem('carbonmind_mock_current_user'));
    // Defer callback slightly to emulate async SDK behavior
    setTimeout(() => callback(currentUser), 50);
    return () => mockAuthListeners.delete(callback);
  } else {
    return onAuthStateChanged(auth, callback);
  }
};
