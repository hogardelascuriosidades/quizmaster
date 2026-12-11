// QuizMaster — online play settings.
// Paste here the address of the Firebase Realtime Database (looks like
// https://quizmaster-xxxxx-default-rtdb.europe-west1.firebasedatabase.app).
// While it is empty, online play stays hidden and the rest of the app works as always.
export const ONLINE_DB_URL = 'https://quizmaster-ba962-default-rtdb.europe-west1.firebasedatabase.app';

/** Address in use: the setting above, or a test address saved on this device (for development). */
export function dbUrl() {
  let local = '';
  try { local = localStorage.getItem('quizmaster:db') || ''; } catch { /* private mode */ }
  return (ONLINE_DB_URL || local).replace(/\/+$/, '');
}
export const onlineReady = () => /^https?:\/\/[^\s]+$/.test(dbUrl());
