import { useRef, useEffect } from "react";
import Globe, { type GlobeMethods } from "react-globe.gl";

// ✅ Define the type for each attack link
export type AttackLink = {
  src: { lat: number; lng: number };
  dst: { lat: number; lng: number };
};

// ✅ Define props for the component
interface GlobeViewProps {
  attacks: AttackLink[];
}

export default function GlobeView({ attacks }: GlobeViewProps) {
  // ✅ Add initial value for useRef
  const globeRef = useRef<GlobeMethods | undefined>(undefined);

  useEffect(() => {
    if (globeRef.current) {
      globeRef.current.controls().autoRotate = true;
      globeRef.current.controls().autoRotateSpeed = 0.5;
    }
  }, []);

  return (
    <Globe
      ref={globeRef} // Attach ref to control globe instance
      arcsData={attacks}
      arcStartLat={(d) => (d as AttackLink).src.lat}
      arcStartLng={(d) => (d as AttackLink).src.lng}
      arcEndLat={(d) => (d as AttackLink).dst.lat}
      arcEndLng={(d) => (d as AttackLink).dst.lng}
      arcColor={() => "red"}
      arcDashLength={0.5}
      arcDashGap={0.5}
      arcDashAnimateTime={1000}
    />
  );
}
