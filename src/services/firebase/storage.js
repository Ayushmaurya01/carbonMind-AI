import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage, useMock } from './index';

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const uploadReportFile = async (uid, reportId, reportTextContent) => {
  if (useMock) {
    await delay(400);
    // Emulate cloud storage upload by creating a local map of report files
    const storageKey = `carbonmind_storage_reports_${uid}`;
    const savedReports = JSON.parse(localStorage.getItem(storageKey) || '{}');
    savedReports[reportId] = reportTextContent;
    localStorage.setItem(storageKey, JSON.stringify(savedReports));
    console.log(`💾 [Mock Storage] Uploaded report ${reportId} for user ${uid}.`);
    return `mock-gs://carbonmind-ai.appspot.com/reports/${uid}/${reportId}.txt`;
  } else {
    const fileRef = ref(storage, `reports/${uid}/${reportId}.txt`);
    const blob = new Blob([reportTextContent], { type: 'text/markdown' });
    const snapshot = await uploadBytes(fileRef, blob);
    return await getDownloadURL(snapshot.ref);
  }
};

export const getReportDownloadUrl = async (uid, reportId) => {
  if (useMock) {
    await delay(200);
    const storageKey = `carbonmind_storage_reports_${uid}`;
    const savedReports = JSON.parse(localStorage.getItem(storageKey) || '{}');
    const content = savedReports[reportId] || '# Carbon Report\nNo content found.';
    
    // Generate a downloadable object URL
    const blob = new Blob([content], { type: 'text/markdown' });
    return URL.createObjectURL(blob);
  } else {
    const fileRef = ref(storage, `reports/${uid}/${reportId}.txt`);
    return await getDownloadURL(fileRef);
  }
};

export const downloadLocalFile = (filename, content, mimeType = 'text/plain') => {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
