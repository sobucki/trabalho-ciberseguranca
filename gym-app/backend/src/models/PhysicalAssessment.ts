
export interface PhysicalAssessment {
  id: string;
  student_id: string;
  date: Date;
  cooper_distance?: number;
  cooper_time?: string;
  vo2max?: number;
  fat_percentage?: number;
  muscle_mass?: number;
  body_fat_mass?: number;
  flexibility_score?: number;
  strength_score?: number;
  notes?: string;
}
