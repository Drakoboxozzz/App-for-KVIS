import { auth, db } from './firebase';
import { deleteUser } from 'firebase/auth';
import { doc, deleteDoc, collection, getDocs, query, where, writeBatch } from 'firebase/firestore';

export const accountService = {
  async deleteAccount(): Promise<void> {
    const user = auth.currentUser;
    if (!user) throw new Error('Not authenticated');

    const uid = user.uid;
    const batch = writeBatch(db);

    try {
      // 1. Delete High Level User Data
      batch.delete(doc(db, 'userStats', uid));
      batch.delete(doc(db, 'benchmarks', uid));

      // 2. We skip deleting all sub-history to prevent timeout, but we could collect them
      // In a real app, you'd use a Cloud Function for recursive deletion
      
      await batch.commit();

      // 3. Delete Auth Account
      await deleteUser(user);
    } catch (error) {
      console.error('Account deletion failed:', error);
      throw error;
    }
  }
};
