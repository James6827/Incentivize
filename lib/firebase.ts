import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import {
  addDoc,
  collection,
  getDocs,
  initializeFirestore,
  limit,
  orderBy,
  query,
  Timestamp,
  where,
} from 'firebase/firestore';
import 'react-native-get-random-values';
import 'react-native-url-polyfill/auto';

const firebaseConfig = {
  apiKey: 'AIzaSyAoZwFTs3yVXiJTzWnLGEjl37z5Ujjj5tk',
  authDomain: 'incentivize-3224d.firebaseapp.com',
  projectId: 'incentivize-3224d',
  storageBucket: 'incentivize-3224d.firebasestorage.app',
  messagingSenderId: '948653953061',
  appId: '1:948653953061:web:c00e052e9e0083ade0afcc',
  // IMPORTANT: tell the SDK which Firestore database instance to use.
  // Your Firestore Database (console) shows database id `incentivize`.
  // The SDK needs this exact id.
  // NOTE: database= parameter must match your Firestore database id.
  // Your console connection strings show the database name/id is the Firestore database:
  // .../incentivize (at the end of the connection URL)
  databaseURL: 'https://incentivize-3224d.firebaseio.com?database=incentivize',
};

const app = (() => {
  // expo/metro HMR can evaluate this module multiple times.
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { getApps } = require('firebase/app') as typeof import('firebase/app');
    const existing = getApps().find((a: any) => a?.options?.projectId === firebaseConfig.projectId);
    if (existing) return existing;
  } catch {
    // ignore
  }
  return initializeApp(firebaseConfig);
})();

export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  experimentalForceLongPolling: true,
});

// Campaign types and enums
export type CampaignCategory = string;
export type CampaignStatus = 'active' | 'inactive';

export interface CampaignData {
  id: string;
  title: string;
  description: string;
  reward: string;
  category: CampaignCategory;
  terms: string;
  creatorId?: string;
  creatorName: string;
  createdAt: string;
  status: CampaignStatus;
}

export interface ProfileData {
  fullName: string;
  username: string;
  email: string;
  phone: string;
  company: string;
  website: string;
  bio: string;
  profileCompleted: boolean;
  updatedAt: string;
}

export type BonusType = 'per_lead' | 'per_deal' | 'both';
export type ServiceLocation = 'nationwide' | 'province' | 'city' | 'multi_city';

export interface PostingData {
  id: string;
  title: string;
  description: string;
  idealProspect: string;
  industry: string;

  // Bonus display amounts (kept for backward compatibility)
  bonusAmount: string;
  bonusType: BonusType;
  // When bonusType === 'both'
  leadBonusAmount?: string;
  dealBonusAmount?: string;

  // Location display amounts
  serviceLocation: ServiceLocation;
  // When serviceLocation === 'city'
  serviceCity?: string;

  salesCycleEstimate: string;
  creatorId: string;
  creatorName: string;
  creatorCompany: string;
  createdAt: string;
  updatedAt: string;
  status: 'active' | 'inactive';
}

export interface LeadSubmissionData {
  id: string;
  postingId: string;
  referrerId: string;
  referrerName: string;
  referrerEmail: string;
  prospectName: string;
  prospectEmail: string;
  prospectPhone: string;
  notes: string;
  createdAt: string;
  status: 'pending' | 'accepted' | 'rejected' | 'paid';
}

// Campaign Firestore functions
export type CreateCampaignData = {
  title: string;
  description: string;
  reward: string;
  category: CampaignCategory;
  terms: string;
  creatorId?: string;
  creatorName: string;
};

export const campaignsCollection = collection(db, 'campaigns');

export async function createCampaign(campaignData: CreateCampaignData): Promise<string> {
  const docRef = await addDoc(campaignsCollection, {
    ...campaignData,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    status: 'active',
  });
  return docRef.id;
}

export async function getCampaigns(limitCount: number = 20): Promise<CampaignData[]> {
  const q = query(campaignsCollection, orderBy('createdAt', 'desc'), limit(limitCount));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  } as CampaignData));
}

export async function getCampaignsByCategory(category: CampaignCategory, limitCount: number = 20): Promise<CampaignData[]> {
  const q = query(
    campaignsCollection,
    where('category', '==', category),
    where('status', '==', 'active'),
    orderBy('createdAt', 'desc'),
    limit(limitCount)
  );
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({
    id: doc.id,
    ...doc.data(),
  } as CampaignData));
}

// Profile Firestore functions

export async function saveProfile(userId: string, profile: ProfileData): Promise<void> {
  // Use the client SDK instead of Firestore REST to avoid CORS/REST config issues in Expo.
  // Writing uses the users/{userId} document.
  const { doc, setDoc } = await import('firebase/firestore');
  const userRef = doc(db, 'users', userId);

  const configuredDbFromUrl = firebaseConfig.databaseURL?.includes('database=')
    ? firebaseConfig.databaseURL.split('database=')[1]
    : undefined;

  console.log('[saveProfile] start', { userId });
  console.log('[saveProfile] currentUser', { currentUserUid: auth.currentUser?.uid });
  console.log('[saveProfile] configured firebaseConfig.projectId', { projectId: firebaseConfig.projectId });
  console.log('[saveProfile] configured firebaseConfig.databaseURL', { databaseURL: firebaseConfig.databaseURL });
  console.log('[saveProfile] parsed configured database id from databaseURL', { configuredDbFromUrl });

  try {
    await setDoc(
      userRef,
      {
        ...profile,
        updatedAt: profile.updatedAt ?? new Date().toISOString(),
      },
      { merge: true }
    );

    console.log('[saveProfile] setDoc success', { userId });
  } catch (error: any) {
    console.error('[saveProfile] setDoc failed', {
      userId,
      code: error?.code,
      message: error?.message,
      name: error?.name,
    });
    throw error;
  }
}


export async function loadProfile(userId: string): Promise<ProfileData | undefined> {
  const { doc, getDoc } = await import('firebase/firestore');
  const userRef = doc(db, 'users', userId);
  const snap = await getDoc(userRef);
  if (!snap.exists()) return undefined;
  const data = snap.data() as ProfileData;
  return {
    fullName: data.fullName ?? '',
    username: data.username ?? '',
    email: data.email ?? '',
    phone: data.phone ?? '',
    company: data.company ?? '',
    website: data.website ?? '',
    bio: data.bio ?? '',
    profileCompleted: data.profileCompleted ?? false,
    updatedAt: data.updatedAt ?? new Date().toISOString(),
  };
}

