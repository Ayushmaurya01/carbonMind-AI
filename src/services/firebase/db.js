import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  addDoc, 
  orderBy, 
  limit, 
  updateDoc 
} from 'firebase/firestore';
import { db, useMock } from './index';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// --- Mock Database Getters/Setters ---
const getLocalStorageData = (key, defaultVal = []) => {
  return JSON.parse(localStorage.getItem(key) || JSON.stringify(defaultVal));
};

const setLocalStorageData = (key, data) => {
  localStorage.setItem(key, JSON.stringify(data));
};

// --- DB Client Functions ---

export const getUserProfile = async (uid) => {
  if (useMock) {
    await delay(300);
    const profiles = getLocalStorageData('carbonmind_profiles', {});
    return profiles[uid] || { 
      uid, 
      points: 100, 
      badges: ['eco_pioneer'], 
      sustainabilityScore: 75 
    };
  } else {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    return docSnap.exists() ? docSnap.data() : null;
  }
};

export const saveUserProfile = async (uid, profileData) => {
  if (useMock) {
    await delay(200);
    const profiles = getLocalStorageData('carbonmind_profiles', {});
    profiles[uid] = { ...profiles[uid], ...profileData, uid };
    setLocalStorageData('carbonmind_profiles', profiles);
    
    // Automatically keep leaderboard synced
    await updateLeaderboardScore(uid, profileData.displayName || 'Eco Ally', profileData.points || 100);
    return profiles[uid];
  } else {
    const docRef = doc(db, 'users', uid);
    // Remove any undefined fields to prevent Firestore serialization errors
    const cleanData = {};
    Object.keys(profileData).forEach(key => {
      if (profileData[key] !== undefined) {
        cleanData[key] = profileData[key];
      }
    });
    await setDoc(docRef, cleanData, { merge: true });
    if (cleanData.points !== undefined || cleanData.displayName !== undefined) {
      await updateLeaderboardScore(uid, cleanData.displayName, cleanData.points);
    }
    return cleanData;
  }
};

export const getCarbonRecords = async (uid) => {
  if (useMock) {
    await delay(300);
    const records = getLocalStorageData('carbonmind_records');
    return records.filter(r => r.uid === uid).sort((a, b) => new Date(b.date) - new Date(a.date));
  } else {
    // Query without orderBy to eliminate the composite index requirement
    const q = query(
      collection(db, 'carbonRecords'), 
      where('uid', '==', uid)
    );
    const querySnapshot = await getDocs(q);
    const results = [];
    querySnapshot.forEach((doc) => {
      results.push({ id: doc.id, ...doc.data() });
    });
    // Sort client-side
    return results.sort((a, b) => new Date(b.date) - new Date(a.date));
  }
};

export const addCarbonRecord = async (uid, recordData) => {
  const newRecord = {
    ...recordData,
    uid,
    date: recordData.date || new Date().toISOString()
  };

  if (useMock) {
    await delay(300);
    const records = getLocalStorageData('carbonmind_records');
    newRecord.id = 'record_' + Math.random().toString(36).substr(2, 9);
    records.push(newRecord);
    setLocalStorageData('carbonmind_records', records);
    return newRecord;
  } else {
    const docRef = await addDoc(collection(db, 'carbonRecords'), newRecord);
    return { id: docRef.id, ...newRecord };
  }
};

export const getUserChallenges = async (uid) => {
  if (useMock) {
    await delay(300);
    const challenges = getLocalStorageData('carbonmind_challenges');
    const userChallenges = challenges.filter(c => c.uid === uid);
    
    // Seed default challenges if empty
    if (userChallenges.length === 0) {
      const defaults = [
        { id: 'ch_1', uid, title: 'Plastic-Free Shopping', type: 'waste', goal: 'Avoid single-use plastics for 7 days', points: 150, progress: 2, target: 7, completed: false, status: 'active', dateStarted: new Date().toISOString() },
        { id: 'ch_2', uid, title: 'Public Transport Commute', type: 'transport', goal: 'Take the bus or train to work/school', points: 200, progress: 0, target: 5, completed: false, status: 'active', dateStarted: new Date().toISOString() },
        { id: 'ch_3', uid, title: 'Unplug Standby Devices', type: 'energy', goal: 'Power down standby electronics nightly', points: 100, progress: 4, target: 4, completed: true, status: 'completed', dateStarted: new Date().toISOString() }
      ];
      const allChallenges = [...challenges, ...defaults];
      setLocalStorageData('carbonmind_challenges', allChallenges);
      return defaults;
    }
    return userChallenges;
  } else {
    const q = query(collection(db, 'challenges'), where('uid', '==', uid));
    const querySnapshot = await getDocs(q);
    const results = [];
    querySnapshot.forEach((doc) => {
      results.push({ id: doc.id, ...doc.data() });
    });
    return results;
  }
};

export const addUserChallenge = async (uid, challengeData) => {
  const newCh = {
    ...challengeData,
    uid,
    completed: false,
    progress: 0,
    status: 'active',
    dateStarted: challengeData.dateStarted || new Date().toISOString()
  };

  if (useMock) {
    await delay(200);
    const challenges = getLocalStorageData('carbonmind_challenges');
    newCh.id = 'ch_' + Math.random().toString(36).substr(2, 9);
    challenges.push(newCh);
    setLocalStorageData('carbonmind_challenges', challenges);
    return newCh;
  } else {
    const docRef = await addDoc(collection(db, 'challenges'), newCh);
    return { id: docRef.id, ...newCh };
  }
};

export const updateUserChallenge = async (uid, challengeId, updates) => {
  if (useMock) {
    await delay(200);
    const challenges = getLocalStorageData('carbonmind_challenges');
    const idx = challenges.findIndex(c => c.id === challengeId && c.uid === uid);
    if (idx !== -1) {
      challenges[idx] = { ...challenges[idx], ...updates };
      
      // If completed, add points to user profile
      if (updates.completed && !challenges[idx].pointsAwarded) {
        challenges[idx].pointsAwarded = true;
        const profile = await getUserProfile(uid);
        const newPoints = (profile.points || 0) + challenges[idx].points;
        const newBadges = [...(profile.badges || [])];
        if (newPoints >= 500 && !newBadges.includes('eco_champion')) {
          newBadges.push('eco_champion');
        }
        await saveUserProfile(uid, { points: newPoints, badges: newBadges });
      }
      
      setLocalStorageData('carbonmind_challenges', challenges);
      return challenges[idx];
    }
    throw new Error('Challenge not found');
  } else {
    const docRef = doc(db, 'challenges', challengeId);
    await updateDoc(docRef, updates);
    
    // Manage profile points addition on complete
    if (updates.completed) {
      const snap = await getDoc(docRef);
      const chData = snap.data();
      if (chData && !chData.pointsAwarded) {
        await updateDoc(docRef, { pointsAwarded: true });
        const profile = await getUserProfile(uid);
        const newPoints = (profile.points || 0) + chData.points;
        const newBadges = [...(profile.badges || [])];
        if (newPoints >= 500 && !newBadges.includes('eco_champion')) {
          newBadges.push('eco_champion');
        }
        await saveUserProfile(uid, { points: newPoints, badges: newBadges });
      }
    }
    return updates;
  }
};

export const getWeeklyReports = async (uid) => {
  if (useMock) {
    await delay(300);
    const reports = getLocalStorageData('carbonmind_reports');
    return reports.filter(r => r.uid === uid).sort((a, b) => new Date(b.dateGenerated) - new Date(a.dateGenerated));
  } else {
    // Query without orderBy to eliminate the composite index requirement
    const q = query(
      collection(db, 'reports'), 
      where('uid', '==', uid)
    );
    const querySnapshot = await getDocs(q);
    const results = [];
    querySnapshot.forEach((doc) => {
      results.push({ id: doc.id, ...doc.data() });
    });
    // Sort client-side
    return results.sort((a, b) => new Date(b.dateGenerated) - new Date(a.dateGenerated));
  }
};

export const saveWeeklyReport = async (uid, reportData) => {
  const newReport = {
    ...reportData,
    uid,
    dateGenerated: new Date().toISOString()
  };

  if (useMock) {
    await delay(300);
    const reports = getLocalStorageData('carbonmind_reports');
    newReport.id = 'report_' + Math.random().toString(36).substr(2, 9);
    reports.push(newReport);
    setLocalStorageData('carbonmind_reports', reports);
    return newReport;
  } else {
    const docRef = await addDoc(collection(db, 'reports'), newReport);
    return { id: docRef.id, ...newReport };
  }
};

export const getLeaderboard = async () => {
  if (useMock) {
    await delay(300);
    const leaderboard = getLocalStorageData('carbonmind_leaderboard');
    if (leaderboard.length === 0) {
      const defaults = [
        { uid: 'mock_1', displayName: 'Jane Green', points: 840, rank: 1, avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Jane' },
        { uid: 'mock_2', displayName: 'Alex Solar', points: 620, rank: 2, avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Alex' },
        { uid: 'mock_3', displayName: 'Maya Water', points: 510, rank: 3, avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Maya' },
        { uid: 'mock_4', displayName: 'Toby Waste', points: 380, rank: 4, avatar: 'https://api.dicebear.com/7.x/bottts/svg?seed=Toby' }
      ];
      setLocalStorageData('carbonmind_leaderboard', defaults);
      return defaults;
    }
    return leaderboard.sort((a, b) => b.points - a.points).map((item, idx) => ({ ...item, rank: idx + 1 }));
  } else {
    const q = query(
      collection(db, 'leaderboard'), 
      orderBy('points', 'desc'), 
      limit(10)
    );
    const querySnapshot = await getDocs(q);
    const results = [];
    querySnapshot.forEach((doc) => {
      results.push({ id: doc.id, ...doc.data() });
    });
    return results.map((item, idx) => ({ ...item, rank: idx + 1 }));
  }
};

export const updateLeaderboardScore = async (uid, displayName, points) => {
  if (useMock) {
    const leaderboard = getLocalStorageData('carbonmind_leaderboard');
    const idx = leaderboard.findIndex(item => item.uid === uid);
    if (idx !== -1) {
      if (points !== undefined) leaderboard[idx].points = points;
      if (displayName !== undefined) leaderboard[idx].displayName = displayName;
    } else {
      leaderboard.push({
        uid,
        displayName: displayName || 'Eco Ally',
        points: points || 100,
        avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(displayName || 'eco')}`
      });
    }
    setLocalStorageData('carbonmind_leaderboard', leaderboard);
    return true;
  } else {
    const docRef = doc(db, 'leaderboard', uid);
    // Build update object only including defined fields
    const updateData = { uid };
    if (displayName !== undefined && displayName !== null) {
      updateData.displayName = displayName;
      updateData.avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(displayName)}`;
    }
    if (points !== undefined && points !== null) {
      updateData.points = points;
    }
    await setDoc(docRef, updateData, { merge: true });
    return true;
  }
};
