
export interface Event {
  id: string;
  professor_id: string;
  name: string;
  date: Date;
  distance_km?: number;
  location?: string;
  countdown?: number;
}
