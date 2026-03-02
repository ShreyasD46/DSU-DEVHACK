import { useState } from "react";
import GlobeView from "./components/GlobeView";
import type { AttackLink } from "./components/GlobeView";

// ✅ Sample attack data
const sampleAttacks: AttackLink[] = [
  {
    src: { lat: 37.7749, lng: -122.4194 },
    dst: { lat: 40.7128, lng: -74.006 },
  },
  { src: { lat: 51.5074, lng: -0.1278 }, dst: { lat: 48.8566, lng: 2.3522 } },
];

export default function App({
  attacks = sampleAttacks,
}: {
  attacks?: AttackLink[];
}) {
  const [attackData] = useState<AttackLink[]>(attacks);

  return (
    <div style={{ width: "100vw", height: "100vh" }}>
      <GlobeView attacks={attackData} />
    </div>
  );
}
