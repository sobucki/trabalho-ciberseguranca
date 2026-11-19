export interface Student {
  id: string;
  user_id: string;
  professor_id?: string;
  name: string;
  birthdate?: Date | null;
  gender?: string;
  height?: number | null;
  weight?: number | null;
  goal?: string;
  blood_type?: string;
  shirt_size?: string;
  training_frequency?: string;
  preferred_days?: string[];
  time_slots?: string[];
  emergency_contact_name?: string;
  emergency_contact_phone?: string;
  medical_history?: string;
}
