import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { 
  getCarbonRecords, 
  addCarbonRecord, 
  getUserChallenges, 
  addUserChallenge, 
  updateUserChallenge, 
  getWeeklyReports, 
  saveWeeklyReport, 
  getLeaderboard 
} from '../services/firebase/db';
import { generateWeeklyReport } from '../services/ai';
import { uploadReportFile } from '../services/firebase/storage';
import { trackCalculatorCompletion, trackChallengeStatus, logEvent } from '../services/firebase/analytics';

import { 
  calculateCategoryEmissions, 
  calculateSustainabilityScore 
} from '../utils/carbonCalculations';

const AppDataContext = createContext();

export const useAppData = () => useContext(AppDataContext);

export const AppDataProvider = ({ children }) => {
  const { currentUser, incrementPoints, updateSustainabilityScore } = useAuth();
  const [carbonRecords, setCarbonRecords] = useState([]);
  const [challenges, setChallenges] = useState([]);
  const [weeklyReports, setWeeklyReports] = useState([]);
  const [leaderboard, setLeaderboard] = useState([]);
  const [loadingData, setLoadingData] = useState(false);

  // Sync user data on authentication change
  useEffect(() => {
    const loadAllData = async () => {
      if (currentUser) {
        setLoadingData(true);
        try {
          const records = await getCarbonRecords(currentUser.uid);
          const chs = await getUserChallenges(currentUser.uid);
          const reports = await getWeeklyReports(currentUser.uid);
          const lb = await getLeaderboard();
          
          setCarbonRecords(records);
          setChallenges(chs);
          setWeeklyReports(reports);
          setLeaderboard(lb);

          // Update sustainability score based on latest calculation
          if (records.length > 0) {
            const latest = records[0];
            const score = calculateSustainabilityScore(latest.total);
            await updateSustainabilityScore(score);
          }
        } catch (err) {
          console.error("Error loading user app data:", err);
        } finally {
          setLoadingData(false);
        }
      } else {
        // Clear states on logout
        setCarbonRecords([]);
        setChallenges([]);
        setWeeklyReports([]);
      }
    };

    loadAllData();
  }, [currentUser]);

  const addRecord = async (recordInput) => {
    if (!currentUser) return;
    try {
      const calculatedEmissions = calculateCategoryEmissions(recordInput);
      const total = Object.values(calculatedEmissions).reduce((a, b) => a + b, 0);
      const score = calculateSustainabilityScore(total);

      const recordData = {
        ...calculatedEmissions,
        inputs: recordInput,
        total,
        score,
        date: new Date().toISOString()
      };

      const savedRecord = await addCarbonRecord(currentUser.uid, recordData);
      setCarbonRecords(prev => [savedRecord, ...prev]);
      
      // Update score in authentication context profile
      await updateSustainabilityScore(score);
      
      // Trigger analytics
      trackCalculatorCompletion(score, total);
      
      // Refresh leaderboard list
      const lb = await getLeaderboard();
      setLeaderboard(lb);
      
      return savedRecord;
    } catch (error) {
      console.error("Error adding carbon record:", error);
      throw error;
    }
  };


  const createChallenge = async (challengeData) => {
    if (!currentUser) return;
    try {
      const added = await addUserChallenge(currentUser.uid, challengeData);
      setChallenges(prev => [...prev, added]);
      trackChallengeStatus(added.id, 'accepted', added.points);
      return added;
    } catch (error) {
      console.error("Error creating challenge:", error);
    }
  };

  const checkInChallenge = async (challengeId, newProgress) => {
    if (!currentUser) return;
    try {
      const challenge = challenges.find(c => c.id === challengeId);
      if (!challenge) return;

      const isCompleted = newProgress >= challenge.target;
      const updates = { 
        progress: Math.min(newProgress, challenge.target), 
        completed: isCompleted,
        status: isCompleted ? 'completed' : 'active',
        dateUpdated: new Date().toISOString()
      };

      await updateUserChallenge(currentUser.uid, challengeId, updates);
      
      // Update local state
      setChallenges(prev => prev.map(c => c.id === challengeId ? { ...c, ...updates } : c));
      
      if (isCompleted) {
        await incrementPoints(challenge.points);
        trackChallengeStatus(challengeId, 'completed', challenge.points);
        
        // Refresh rankings
        const lb = await getLeaderboard();
        setLeaderboard(lb);
      } else {
        trackChallengeStatus(challengeId, 'progress_updated', 0);
      }
    } catch (error) {
      console.error("Error checking in challenge:", error);
    }
  };

  const generateAIWeeklyReport = async () => {
    if (!currentUser || carbonRecords.length === 0) {
      throw new Error("Cannot generate report. Please fill the calculator questionnaire first.");
    }
    
    try {
      const reportMarkdownText = await generateWeeklyReport(carbonRecords, challenges);
      
      const reportPayload = {
        title: `AI Footprint Audit - ${new Date().toLocaleDateString()}`,
        content: reportMarkdownText,
        dateGenerated: new Date().toISOString(),
        scoreSnapshot: carbonRecords[0].score,
        emissionsSnapshot: carbonRecords[0].total
      };

      const savedReport = await saveWeeklyReport(currentUser.uid, reportPayload);
      
      // Attempt uploading text file to Firebase Storage
      try {
        const fileUrl = await uploadReportFile(currentUser.uid, savedReport.id, reportMarkdownText);
        savedReport.fileUrl = fileUrl;
      } catch (err) {
        console.warn("Storage upload failed (mocked file reference set):", err);
      }

      setWeeklyReports(prev => [savedReport, ...prev]);
      logEvent('report_generated', { reportId: savedReport.id });
      return savedReport;
    } catch (error) {
      console.error("Error generating report:", error);
      throw error;
    }
  };

  return (
    <AppDataContext.Provider value={{
      carbonRecords,
      challenges,
      weeklyReports,
      leaderboard,
      loadingData,
      addRecord,
      createChallenge,
      checkInChallenge,
      generateAIWeeklyReport
    }}>
      {children}
    </AppDataContext.Provider>
  );
};
