import { logEvent as firebaseLogEvent, setUserId as firebaseSetUserId } from 'firebase/analytics';
import { analytics, useMock } from './index';

export const logEvent = (eventName, eventParams = {}) => {
  if (useMock || !analytics) {
    console.log(`📊 [Analytics Event] Name: "${eventName}"`, eventParams);
  } else {
    try {
      firebaseLogEvent(analytics, eventName, eventParams);
    } catch (error) {
      console.warn("⚠️ Analytics logging failed", error);
    }
  }
};

export const setUserId = (userId) => {
  if (useMock || !analytics) {
    console.log(`📊 [Analytics ID] User identified as: "${userId}"`);
  } else {
    try {
      firebaseSetUserId(analytics, userId);
    } catch (error) {
      console.warn("⚠️ Analytics setUserId failed", error);
    }
  }
};

// Custom tracker shortcuts for readability
export const trackPageView = (screenName) => {
  logEvent('screen_view', { firebase_screen: screenName });
};

export const trackCalculatorCompletion = (score, totalEmissions) => {
  logEvent('calculator_completed', { score, totalEmissions });
};

export const trackChallengeStatus = (challengeId, status, points) => {
  logEvent('challenge_status_change', { challengeId, status, points });
};

export const trackCoachingInteraction = (promptLength, hasContext) => {
  logEvent('coach_interaction', { promptLength, hasContext });
};
