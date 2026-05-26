import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    auth,
    BonusType,
    createCampaign,
    db,
    loadProfile as firebaseLoadProfile,
    saveProfile as firebaseSaveProfile,
    getCampaigns,
    LeadSubmissionData,
    PostingData,
    ServiceLocation,
} from './firebase';

import {
    addDoc,
    collection,
    doc,
    getDoc,
    getDocs,
    limit,
    orderBy,
    query,
    Timestamp,
    where,
} from 'firebase/firestore';



export type CampaignCategory = string;

export type CampaignStatus = 'active' | 'inactive';
export type { BonusType, LeadSubmissionData, PostingData, ServiceLocation };

const profileStorageKey = (userId: string) => `profile_${userId}`;

async function saveProfileLocal(userId: string, profile: ProfileData) {
  try {
    await AsyncStorage.setItem(profileStorageKey(userId), JSON.stringify(profile));
  } catch (error) {
    console.error('Local profile save failed:', error);
  }
}

async function loadProfileLocal(userId: string): Promise<ProfileData | undefined> {
  try {
    const data = await AsyncStorage.getItem(profileStorageKey(userId));
    return data ? JSON.parse(data) as ProfileData : undefined;
  } catch (error) {
    console.error('Local profile load failed:', error);
    return undefined;
  }
}

export interface CampaignData {
  id: string;
  title: string;
  description: string;
  reward: string;
  category: string;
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

export async function loadProfile(): Promise<ProfileData | undefined> {
  const user = auth.currentUser;
  if (!user) return undefined;

  try {
    const profile = await firebaseLoadProfile(user.uid);
    if (profile) {
      await saveProfileLocal(user.uid, profile);
      return profile;
    }
  } catch (error: any) {
    console.warn('Firestore profile load failed, using local fallback:', error?.message || error);
  }

  return await loadProfileLocal(user.uid);
}

export async function saveProfile(profile: ProfileData): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');

  try {
    await firebaseSaveProfile(user.uid, profile);
    await saveProfileLocal(user.uid, profile);
  } catch (error: any) {
    console.warn('Firestore profile save failed, storing locally instead:', error?.message || error);
    await saveProfileLocal(user.uid, profile);
  }
}

export async function loadCampaigns(): Promise<CampaignData[]> {
  return getCampaigns();
}

export async function addCampaign(campaign: Omit<CampaignData, 'id' | 'createdAt' | 'status'>): Promise<CampaignData> {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');
  const id = await createCampaign({
    ...campaign,
    creatorId: user.uid,
  });
  return {
    ...campaign,
    creatorId: user.uid,
    id,
    createdAt: new Date().toISOString(),
    status: 'active',
  };
}

// Firestore collections
const postingsCollectionRef = collection(db, 'postings');
const leadsCollectionRef = collection(db, 'lead_submissions');


export async function createPosting(posting: Omit<PostingData, 'id' | 'createdAt' | 'updatedAt'>): Promise<PostingData> {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');

  const docRef = await addDoc(postingsCollectionRef, {
    ...posting,
    creatorId: user.uid,
    creatorName: posting.creatorName,
    creatorCompany: posting.creatorCompany,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    status: 'active',
  });

  return {
    ...posting,
    id: docRef.id,
    creatorId: user.uid,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'active',
  };
}

export async function getAllPostings(): Promise<PostingData[]> {
  const q = query(postingsCollectionRef, orderBy('createdAt', 'desc'), limit(50));
  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data() as any;
    return {
      id: d.id,
      title: data.title ?? '',
      description: data.description ?? '',
      idealProspect: data.idealProspect ?? '',
      industry: data.industry ?? '',
      bonusAmount: data.bonusAmount ?? '',
      bonusType: data.bonusType ?? 'per_lead',
      leadBonusAmount: data.leadBonusAmount ?? undefined,
      dealBonusAmount: data.dealBonusAmount ?? undefined,
      serviceLocation: data.serviceLocation ?? 'nationwide',
      serviceCity: data.serviceCity ?? undefined,
      salesCycleEstimate: data.salesCycleEstimate ?? '',
      creatorId: data.creatorId ?? '',
      creatorName: data.creatorName ?? '',
      creatorCompany: data.creatorCompany ?? '',
      createdAt: (data.createdAt?.toDate?.() ? data.createdAt.toDate().toISOString() : new Date().toISOString()),
      updatedAt: (data.updatedAt?.toDate?.() ? data.updatedAt.toDate().toISOString() : new Date().toISOString()),
      status: data.status ?? 'active',
    } as PostingData;
  });
}

export async function getPostingById(id: string): Promise<PostingData | undefined> {
  const ref = doc(db, 'postings', id);
  const d = await getDoc(ref);
  if (!d.exists()) return undefined;

  const data = d.data() as any;
  return {
    id: d.id,
    title: data.title ?? '',
    description: data.description ?? '',
    idealProspect: data.idealProspect ?? '',
    industry: data.industry ?? '',
    bonusAmount: data.bonusAmount ?? '',
    bonusType: data.bonusType ?? 'per_lead',
    leadBonusAmount: data.leadBonusAmount ?? undefined,
    dealBonusAmount: data.dealBonusAmount ?? undefined,
    serviceLocation: data.serviceLocation ?? 'nationwide',
    serviceCity: data.serviceCity ?? undefined,
    salesCycleEstimate: data.salesCycleEstimate ?? '',
    creatorId: data.creatorId ?? '',
    creatorName: data.creatorName ?? '',
    creatorCompany: data.creatorCompany ?? '',
    createdAt: (data.createdAt?.toDate?.() ? data.createdAt.toDate().toISOString() : new Date().toISOString()),
    updatedAt: (data.updatedAt?.toDate?.() ? data.updatedAt.toDate().toISOString() : new Date().toISOString()),
    status: data.status ?? 'active',
  } as PostingData;
}



export async function submitLead(lead: Omit<LeadSubmissionData, 'id' | 'createdAt' | 'status'>): Promise<LeadSubmissionData> {
  const user = auth.currentUser;
  if (!user) throw new Error('User not authenticated');

  const docRef = await addDoc(leadsCollectionRef, {
    ...lead,
    referrerId: user.uid,
    referrerName: '',
    referrerEmail: user.email || '',
    createdAt: Timestamp.now(),
    status: 'pending',
  });

  return {
    ...lead,
    id: docRef.id,
    referrerId: user.uid,
    referrerName: '',
    referrerEmail: user.email || '',
    createdAt: new Date().toISOString(),
    status: 'pending',
  };
}

export async function getAllLeads(): Promise<LeadSubmissionData[]> {
  const q = query(leadsCollectionRef, orderBy('createdAt', 'desc'), limit(100));
  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data() as any;
    return {
      id: d.id,
      postingId: data.postingId ?? '',
      referrerId: data.referrerId ?? '',
      referrerName: data.referrerName ?? '',
      referrerEmail: data.referrerEmail ?? '',
      prospectName: data.prospectName ?? '',
      prospectEmail: data.prospectEmail ?? '',
      prospectPhone: data.prospectPhone ?? '',
      notes: data.notes ?? '',
      createdAt: data.createdAt?.toDate?.() ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      status: data.status ?? 'pending',
    } as LeadSubmissionData;
  });
}

export async function getLeadsByPostingId(postingId: string): Promise<LeadSubmissionData[]> {
  const q = query(leadsCollectionRef, where('postingId', '==', postingId), orderBy('createdAt', 'desc'), limit(50));
  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data() as any;
    return {
      id: d.id,
      postingId: data.postingId ?? '',
      referrerId: data.referrerId ?? '',
      referrerName: data.referrerName ?? '',
      referrerEmail: data.referrerEmail ?? '',
      prospectName: data.prospectName ?? '',
      prospectEmail: data.prospectEmail ?? '',
      prospectPhone: data.prospectPhone ?? '',
      notes: data.notes ?? '',
      createdAt: data.createdAt?.toDate?.() ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      status: data.status ?? 'pending',
    } as LeadSubmissionData;
  });
}

export async function getLeadsByUserId(userId: string): Promise<LeadSubmissionData[]> {
  const q = query(leadsCollectionRef, where('referrerId', '==', userId), orderBy('createdAt', 'desc'), limit(50));
  const snap = await getDocs(q);

  return snap.docs.map((d) => {
    const data = d.data() as any;
    return {
      id: d.id,
      postingId: data.postingId ?? '',
      referrerId: data.referrerId ?? '',
      referrerName: data.referrerName ?? '',
      referrerEmail: data.referrerEmail ?? '',
      prospectName: data.prospectName ?? '',
      prospectEmail: data.prospectEmail ?? '',
      prospectPhone: data.prospectPhone ?? '',
      notes: data.notes ?? '',
      createdAt: data.createdAt?.toDate?.() ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      status: data.status ?? 'pending',
    } as LeadSubmissionData;
  });
}

