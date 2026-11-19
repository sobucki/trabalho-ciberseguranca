
export interface User {
  id: string;
  created_at: Date;
  name: string;
  email: string;
  role: 'professor' | 'student';
}
