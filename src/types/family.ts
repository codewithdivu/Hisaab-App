export interface FamilyMember {
  userId: string;
  displayName: string;
  email: string;
  photoURL?: string;
  role: 'owner' | 'member';
  joinedAt: Date;
  totalSpentThisMonth: number; // paise
  monthlyBudget?: number; // paise
}

export interface Family {
  id: string;
  name: string;
  ownerId: string;
  members: FamilyMember[];
  inviteCode: string;
  monthlyBudget?: number; // paise
  createdAt: Date;
}
