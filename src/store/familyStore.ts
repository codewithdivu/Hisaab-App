// familyStore.ts
import { create } from 'zustand';
import { Family, FamilyMember } from '../types/family';
import { createFamily, getFamily, updateFamily, getFamilyByInviteCode, generateInviteCode } from '../api/firebase';

interface FamilyState {
  family: Family | null;
  isLoading: boolean;
  error: string | null;

  loadFamily: (familyId: string) => Promise<void>;
  createFamily: (name: string, ownerId: string, ownerName: string, ownerEmail: string) => Promise<string>;
  joinFamily: (inviteCode: string, member: FamilyMember) => Promise<void>;
  leaveFamily: (userId: string) => Promise<void>;
  removeMember: (userId: string) => Promise<void>;
  clearError: () => void;
}

export const useFamilyStore = create<FamilyState>((set, get) => ({
  family: null,
  isLoading: false,
  error: null,

  loadFamily: async (familyId) => {
    set({ isLoading: true });
    try {
      const family = await getFamily(familyId);
      set({ family, isLoading: false });
    } catch {
      set({ error: 'Failed to load family data.', isLoading: false });
    }
  },

  createFamily: async (name, ownerId, ownerName, ownerEmail) => {
    set({ isLoading: true, error: null });
    try {
      const inviteCode = generateInviteCode();
      const owner: FamilyMember = {
        userId: ownerId,
        displayName: ownerName,
        email: ownerEmail,
        role: 'owner',
        joinedAt: new Date(),
        totalSpentThisMonth: 0,
      };
      const familyData = {
        name,
        ownerId,
        members: [owner],
        inviteCode,
        createdAt: new Date(),
      };
      const id = await createFamily(familyData);
      const family = { ...familyData, id };
      set({ family, isLoading: false });
      return id;
    } catch (err: unknown) {
      set({ error: (err as Error).message, isLoading: false });
      throw err;
    }
  },

  joinFamily: async (inviteCode, member) => {
    set({ isLoading: true, error: null });
    try {
      const family = await getFamilyByInviteCode(inviteCode);
      if (!family) throw new Error('Invalid invite code. Please check and try again.');
      if (family.members.length >= 10) throw new Error('This family has reached the maximum member limit.');
      const updatedMembers = [...family.members, member];
      await updateFamily(family.id, { members: updatedMembers });
      set({ family: { ...family, members: updatedMembers }, isLoading: false });
    } catch (err: unknown) {
      set({ error: (err as Error).message, isLoading: false });
      throw err;
    }
  },

  leaveFamily: async (userId) => {
    const { family } = get();
    if (!family) return;
    const updatedMembers = family.members.filter(m => m.userId !== userId);
    await updateFamily(family.id, { members: updatedMembers });
    set({ family: null });
  },

  removeMember: async (userId) => {
    const { family } = get();
    if (!family) return;
    const updatedMembers = family.members.filter(m => m.userId !== userId);
    await updateFamily(family.id, { members: updatedMembers });
    set({ family: { ...family, members: updatedMembers } });
  },

  clearError: () => set({ error: null }),
}));
