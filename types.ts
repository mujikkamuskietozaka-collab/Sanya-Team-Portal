
export interface Application {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  skills: string;
  reason: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
}
