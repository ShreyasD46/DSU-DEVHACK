import React, { useEffect, useRef, useState } from "react";
import Globe from "react-globe.gl";

interface Attack {
  id: string;
  sourceIp: string;
  targetIp: string;
  sourceLat: number;
  sourceLng: number;
  targetLat: number;
  targetLng: number;
  sourceCountry: string;
  targetCountry: string;
  attackType: string;
  timestamp: number;
  intensity: number;
}

interface HeatPoint {
  lat: number;
  lng: number;
  value: number;
  country: string;
}

interface GlobeViewProps {
  attacks: Attack[];
  showHeatmap: boolean;
  selectedTimeRange: [number, number];
  onAttackClick?: (attack: Attack) => void;
}

const GlobeView: React.FC<GlobeViewProps> = ({
  attacks,
  showHeatmap,
  selectedTimeRange,
  onAttackClick,
}) => {
  const globeEl = useRef<any>();
  const [heatPoints, setHeatPoints] = useState<HeatPoint[]>([]);
  const [filteredAttacks, setFilteredAttacks] = useState<Attack[]>([]);

  // Filter attacks by time range
  useEffect(() => {
    const filtered = attacks.filter(
      (attack) =>
        attack.timestamp >= selectedTimeRange[0] &&
        attack.timestamp <= selectedTimeRange[1]
    );
    setFilteredAttacks(filtered);
  }, [attacks, selectedTimeRange]);

  // Generate heatmap data
  useEffect(() => {
    if (!showHeatmap) {
      setHeatPoints([]);
      return;
    }

    const locationCounts = new Map<
      string,
      { lat: number; lng: number; count: number; country: string }
    >();

    filteredAttacks.forEach((attack) => {
      // Count source locations
      const sourceKey = `${attack.sourceLat}-${attack.sourceLng}`;
      const existing = locationCounts.get(sourceKey);
      if (existing) {
        existing.count++;
      } else {
        locationCounts.set(sourceKey, {
          lat: attack.sourceLat,
          lng: attack.sourceLng,
          count: 1,
          country: attack.sourceCountry,
        });
      }
    });

    const points = Array.from(locationCounts.values()).map((location) => ({
      lat: location.lat,
      lng: location.lng,
      value: Math.min(location.count * 2, 15), // Cap max intensity
      country: location.country,
    }));

    setHeatPoints(points);
  }, [filteredAttacks, showHeatmap]);

  // Globe setup
  useEffect(() => {
    if (globeEl.current) {
      const globe = globeEl.current;

      // Initial camera position
      globe.pointOfView({ lat: 20, lng: 0, altitude: 2.2 }, 1200);

      // Auto-rotation
      const timeoutId = setTimeout(() => {
        if (globe.controls()) {
          globe.controls().autoRotate = true;
          globe.controls().autoRotateSpeed = 0.4;
          globe.controls().enableDamping = true;
          globe.controls().dampingFactor = 0.1;
        }
      }, 1000);

      // Cleanup on unmount
      return () => clearTimeout(timeoutId);
    }
  }, []);

  const getAttackColor = (attackType: string) => {
    const colors = {
      ddos: "#ff0080",
      malware: "#00ffff",
      phishing: "#ff8000",
      vulnerability: "#8000ff",
      webcrawler: "#00ff80",
      bruteforce: "#ffff00",
      default: "#ffffff",
    };
    return colors[attackType.toLowerCase()] || colors.default;
  };

  const handleArcClick = (arc: object, event: MouseEvent, coords: { lat: number; lng: number; altitude: number; }) => {
    if (onAttackClick) {
      onAttackClick(arc as Attack);
    }
  };

  return (
    <div className="w-full h-full relative">
      <Globe
        ref={globeEl}
        // Globe appearance
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-night.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"
        // Attack arcs
        arcsData={filteredAttacks}
        arcStartLat={(d: Attack) => d.sourceLat}
        arcStartLng={(d: Attack) => d.sourceLng}
        arcEndLat={(d: Attack) => d.targetLat}
        arcEndLng={(d: Attack) => d.targetLng}
        arcColor={(d: Attack) => getAttackColor(d.attackType)}
        arcAltitude={(_: any) => Math.random() * 0.4 + 0.1}
        arcStroke={1.8}
        arcDashLength={0.15}
        arcDashGap={0.3}
        arcDashAnimateTime={1800}
        arcLabel={(d) => `
          <div class="bg-black/80 text-white p-2 rounded text-sm max-w-xs">
            <div class="font-bold text-cyan-400">${(d as Attack).attackType.toUpperCase()}</div>
            <div>${(d as Attack).sourceCountry} → ${(d as Attack).targetCountry}</div>
            <div class="text-xs text-gray-300">
              ${new Date((d as Attack).timestamp).toLocaleString()}
            </div>
          </div>
        `}
        onArcClick={handleArcClick}
        // Heatmap
        heatmapsData={showHeatmap ? heatPoints : []}
        heatmapPointLat={(d: HeatPoint) => d.lat}
        heatmapPointLng={(d: HeatPoint) => d.lng}
        heatmapPointWeight={(d: HeatPoint) => d.value}
        heatmapBandwidth={4}
        heatmapColorFn={(t: number) =>
          `rgba(255, ${Math.round(t * 120)}, 0, ${Math.sqrt(t) * 0.6})`
        }
        // Attack source points
        pointsData={filteredAttacks.map((attack) => ({
          lat: attack.sourceLat,
          lng: attack.sourceLng,
          attackType: attack.attackType,
          country: attack.sourceCountry,
          id: attack.id,
        }))}
        pointLat={(d: any) => d.lat}
        pointLng={(d: any) => d.lng}
        pointColor={(d: any) => getAttackColor(d.attackType)}
        pointAltitude={0.01}
        pointRadius={0.12}
        pointLabel={(d: any) => `
          <div class="bg-black/80 text-white p-2 rounded text-sm">
            <div class="font-bold">${d.country}</div>
            <div class="text-xs text-gray-300">${d.attackType}</div>
          </div>
        `}
        // Styling
        atmosphereColor="rgba(0, 255, 255, 0.15)"
        atmosphereAltitude={0.12}
        // Performance
        rendererConfig={{
          antialias: true,
          alpha: true,
        }}
      />

      {/* Loading overlay */}
      {filteredAttacks.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50">
          <div className="text-white text-lg">Loading attack data...</div>
        </div>
      )}
    </div>
  );
};

export default GlobeView;
