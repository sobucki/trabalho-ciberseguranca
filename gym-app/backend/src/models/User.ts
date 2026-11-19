export interface User {
  id: string;
  created_at: Date;
  name: string;
  email: string;
  password_hash?: string;
  role: "professor" | "student";
}
