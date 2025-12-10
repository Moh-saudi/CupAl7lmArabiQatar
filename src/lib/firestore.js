import { db } from './firebase';
import { doc, setDoc, getDoc, collection, addDoc, getDocs, deleteDoc } from 'firebase/firestore';

// --- Image Upload ---
export const uploadImage = async (userId, file, folder = 'players') => {
  try {
    // Upload via API route (server-side)
    const formData = new FormData();
    formData.append('file', file);
    formData.append('folder', folder);
    formData.append('userId', userId);

    const response = await fetch('/api/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Server upload error:', errorData);
      throw new Error(errorData.details || errorData.error || 'Upload failed');
    }

    const data = await response.json();
    return data.url;
  } catch (error) {
    console.error("Error uploading image:", error);
    throw error;
  }
};

// --- Team Profile ---
export const saveTeamProfile = async (userId, profileData) => {
  try {
    if (!userId) throw new Error('Missing userId for profile save');
    const teamRef = doc(db, 'teams', userId);
    await setDoc(teamRef, profileData, { merge: true });
    return true;
  } catch (error) {
    console.error("Error saving profile:", error);
    throw error;
  }
};

export const getTeamProfile = async (userId) => {
  try {
    if (!userId) return null;
    const teamRef = doc(db, 'teams', userId);
    const snap = await getDoc(teamRef);
    if (snap.exists()) {
      return snap.data();
    } else {
      console.log("No profile found");
      return null;
    }
  } catch (error) {
    console.error("Error fetching profile:", error);
    throw error;
  }
};

export const getAllTeams = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, "teams"));
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error getting all teams:", error);
    throw error;
  }
};

// --- Players ---
export const addPlayer = async (userId, player) => {
  try {
    if (!userId) throw new Error('Missing userId for add player');
    const colRef = collection(db, 'teams', userId, 'players');
    const docRef = await addDoc(colRef, player);
    return { id: docRef.id, ...player };
  } catch (error) {
    console.error("Error adding player:", error);
    throw error;
  }
};

export const getPlayers = async (userId) => {
  try {
    const colRef = collection(db, 'teams', userId, 'players');
    const snapshot = await getDocs(colRef);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
  } catch (error) {
    console.error("Error fetching players:", error);
    throw error;
  }
};

export const deletePlayer = async (userId, playerId) => {
  try {
    const docRef = doc(db, 'teams', userId, 'players', playerId);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.error("Error deleting player:", error);
    throw error;
  }
};

export const updatePlayer = async (userId, playerId, playerData) => {
  try {
    if (!userId || !playerId) {
      throw new Error('Missing userId or playerId for update');
    }
    const docRef = doc(db, 'teams', userId, 'players', playerId);
    await setDoc(docRef, playerData, { merge: true });
    return true;
  } catch (error) {
    console.error("Error updating player:", error);
    throw error;
  }
};

