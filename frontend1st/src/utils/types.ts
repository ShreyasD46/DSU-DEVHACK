export type AttackEvent = {
  id: string;
  src: { lat: number; lon: number; country: string };
  dst: { lat: number; lon: number; country: string };
  confidence: number;
  category: string; // e.g., DDoS, Malware
};
