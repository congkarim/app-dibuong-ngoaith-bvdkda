
import { Patient, PatientNote } from '../types';

const DB_NAME = 'BVDK_DongAnh_DB';
const DB_VERSION = 2; // Increased version to add notes store
const STORE_PATIENTS = 'patients';
const STORE_NOTES = 'notes';

export const db = {
  open: (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event: any) => {
        const db = event.target.result;
        
        // Create Patients Store
        if (!db.objectStoreNames.contains(STORE_PATIENTS)) {
          db.createObjectStore(STORE_PATIENTS, { keyPath: 'id' });
        }

        // Create Notes Store
        if (!db.objectStoreNames.contains(STORE_NOTES)) {
          const notesStore = db.createObjectStore(STORE_NOTES, { keyPath: 'id' });
          notesStore.createIndex('patientId', 'patientId', { unique: false });
          notesStore.createIndex('userId', 'userId', { unique: false });
        }
      };

      request.onsuccess = (event: any) => {
        resolve(event.target.result);
      };

      request.onerror = (event: any) => {
        reject(event.target.error);
      };
    });
  },

  getAllPatients: async (): Promise<Patient[]> => {
    const database = await db.open();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction([STORE_PATIENTS], 'readonly');
      const store = transaction.objectStore(STORE_PATIENTS);
      const request = store.getAll();

      request.onsuccess = () => {
        resolve(request.result);
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
  },

  getPatientById: async (id: string): Promise<Patient | undefined> => {
    const database = await db.open();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction([STORE_PATIENTS], 'readonly');
      const store = transaction.objectStore(STORE_PATIENTS);
      const request = store.get(id);

      request.onsuccess = () => {
        resolve(request.result);
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
  },

  savePatients: async (patients: Patient[]): Promise<void> => {
    const database = await db.open();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction([STORE_PATIENTS], 'readwrite');
      const store = transaction.objectStore(STORE_PATIENTS);
      
      patients.forEach(p => {
        store.put(p);
      });

      transaction.oncomplete = () => {
        resolve();
      };
      transaction.onerror = () => {
        reject(transaction.error);
      };
    });
  },

  updatePatient: async (patient: Patient): Promise<void> => {
    const database = await db.open();
    return new Promise((resolve, reject) => {
       const transaction = database.transaction([STORE_PATIENTS], 'readwrite');
       const store = transaction.objectStore(STORE_PATIENTS);
       store.put(patient);
       transaction.oncomplete = () => resolve();
       transaction.onerror = () => reject(transaction.error);
    });
  },

  // --- NOTES METHODS ---

  saveNote: async (note: PatientNote): Promise<void> => {
    const database = await db.open();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction([STORE_NOTES], 'readwrite');
      const store = transaction.objectStore(STORE_NOTES);
      store.put(note);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  },

  getPatientNotes: async (patientId: string, userId: string): Promise<PatientNote[]> => {
    const database = await db.open();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction([STORE_NOTES], 'readonly');
      const store = transaction.objectStore(STORE_NOTES);
      // Since IDB indexes are simple, we get all and filter or use cursor. 
      // For simplicity in this demo, we use getAll and filter in memory.
      // Ideally use an index on patientId.
      const index = store.index('patientId');
      const request = index.getAll(IDBKeyRange.only(patientId));

      request.onsuccess = () => {
        const allNotes = request.result as PatientNote[];
        // Filter by user to ensure privacy as requested
        const userNotes = allNotes.filter(n => n.userId === userId);
        // Sort by createdAt desc
        userNotes.sort((a, b) => b.createdAt - a.createdAt);
        resolve(userNotes);
      };
      request.onerror = () => {
        reject(request.error);
      };
    });
  },

  deleteNote: async (id: string): Promise<void> => {
    const database = await db.open();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction([STORE_NOTES], 'readwrite');
      const store = transaction.objectStore(STORE_NOTES);
      store.delete(id);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    });
  }
};
