
export interface Training {
  id: string;
  student_id: string;
  professor_id: string;
  date: Date;
  shift?: 'morning' | 'afternoon';
  type?: string;
  distance_km?: number;
  details?: string;
  intensity?: string;
  feedback?: string;
}
