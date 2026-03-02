import { useState, useEffect, useCallback } from "react";

export interface Attack {
  id: string;
  attackType: string;
  intensity: number;
  duration?: number;
  timestamp: number;
  blocked: boolean;
  sourceCountry: string;
  sourceIp: string;
  sourceLat: number;
  sourceLng: number;
  targetCountry: string;
  targetIp: string;
  targetLat: number;
  targetLng: number;
}

export type AttackStats = {
  total: number;
  blocked: number;
  countries: Set<string>;
};

interface UseAttacksReturn {
  attacks: Attack[];
  stats: AttackStats;
  isLoading: boolean;
  error: string | null;
  timeRange: [number, number];
  setTimeRange: (range: [number, number]) => void;
  refreshData: () => Promise<void>;
  addMockAttack: () => void;
  clearAttacks: () => void;
}

// Mock threat locations for realistic simulation
const threatLocations = [
  {
    name: "Beijing",
    lat: 39.9042,
    lng: 116.4074,
    country: "China",
    countryCode: "CN",
    risk: "high",
  },
  {
    name: "Moscow",
    lat: 55.7558,
    lng: 37.6176,
    country: "Russia",
    countryCode: "RU",
    risk: "high",
  },
  {
    name: "Pyongyang",
    lat: 39.0392,
    lng: 125.7625,
    country: "North Korea",
    countryCode: "KP",
    risk: "high",
  },
  {
    name: "Tehran",
    lat: 35.6892,
    lng: 51.389,
    country: "Iran",
    countryCode: "IR",
    risk: "high",
  },
  {
    name: "New York",
    lat: 40.7128,
    lng: -74.006,
    country: "United States",
    countryCode: "US",
    risk: "medium",
  },
  {
    name: "London",
    lat: 51.5074,
    lng: -0.1278,
    country: "United Kingdom",
    countryCode: "GB",
    risk: "medium",
  },
  {
    name: "Tokyo",
    lat: 35.6762,
    lng: 139.6503,
    country: "Japan",
    countryCode: "JP",
    risk: "low",
  },
  {
    name: "Singapore",
    lat: 1.3521,
    lng: 103.8198,
    country: "Singapore",
    countryCode: "SG",
    risk: "low",
  },
  {
    name: "Sydney",
    lat: -33.8688,
    lng: 151.2093,
    country: "Australia",
    countryCode: "AU",
    risk: "low",
  },
  {
    name: "Mumbai",
    lat: 19.076,
    lng: 72.8777,
    country: "India",
    countryCode: "IN",
    risk: "medium",
  },
  {
    name: "São Paulo",
    lat: -23.5505,
    lng: -46.6333,
    country: "Brazil",
    countryCode: "BR",
    risk: "medium",
  },
  {
    name: "Lagos",
    lat: 6.5244,
    lng: 3.3792,
    country: "Nigeria",
    countryCode: "NG",
    risk: "medium",
  },
  {
    name: "Istanbul",
    lat: 41.0082,
    lng: 28.9784,
    country: "Turkey",
    countryCode: "TR",
    risk: "medium",
  },
  {
    name: "Dubai",
    lat: 25.2048,
    lng: 55.2708,
    country: "UAE",
    countryCode: "AE",
    risk: "low",
  },
  {
    name: "Frankfurt",
    lat: 50.1109,
    lng: 8.6821,
    country: "Germany",
    countryCode: "DE",
    risk: "low",
  },
  {
    name: "Seoul",
    lat: 37.5665,
    lng: 126.978,
    country: "South Korea",
    countryCode: "KR",
    risk: "medium",
  },
  {
    name: "Bangkok",
    lat: 13.7563,
    lng: 100.5018,
    country: "Thailand",
    countryCode: "TH",
    risk: "medium",
  },
];

const attackTypes: Attack["attackType"][] = [
  "ddos",
  "malware",
  "phishing",
  "vulnerability",
  "webcrawler",
  "bruteforce",
];

const generateRandomIp = (): string => {
  return `${Math.floor(Math.random() * 256)}.${Math.floor(
    Math.random() * 256
  )}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
};

const generateMockAttack = (): Attack => {
  const source =
    threatLocations[Math.floor(Math.random() * threatLocations.length)];
  const target =
    threatLocations[Math.floor(Math.random() * threatLocations.length)];
  const attackType =
    attackTypes[Math.floor(Math.random() * attackTypes.length)];

  // Higher probability of attacks from high-risk locations
  const sourceLocation =
    source.risk === "high" && Math.random() < 0.6
      ? source
      : threatLocations[Math.floor(Math.random() * threatLocations.length)];

  return {
    id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    sourceIp: generateRandomIp(),
    targetIp: generateRandomIp(),
    sourceLat: sourceLocation.lat + (Math.random() - 0.5) * 2, // Add some variance
    sourceLng: sourceLocation.lng + (Math.random() - 0.5) * 2,
    targetLat: target.lat + (Math.random() - 0.5) * 2,
    targetLng: target.lng + (Math.random() - 0.5) * 2,
    sourceCountry: sourceLocation.country,
    targetCountry: target.country,
    attackType,
    timestamp: Date.now(),
    intensity: Math.random() * 0.8 + 0.2,
    duration: Math.floor(Math.random() * 300) + 30, // 30-330 seconds
    blocked: Math.random() < 0.3, // 30% chance of being blocked
  };
};

export const useAttacks = (): UseAttacksReturn => {
  const [attacks, setAttacks] = useState<Attack[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [timeRange, setTimeRange] = useState<[number, number]>([
    Date.now() - 3600000, // 1 hour ago
    Date.now(),
  ]);

  // Calculate stats
  const stats: AttackStats = React.useMemo(() => {
    const filtered = attacks.filter(
      (attack) =>
        attack.timestamp >= timeRange[0] && attack.timestamp <= timeRange[1]
    );

    const countries = new Set<string>();
    let blockedCount = 0;

    filtered.forEach((attack) => {
      countries.add(attack.sourceCountry);
      if (attack.blocked) blockedCount++;
    });

    return { total: filtered.length, blocked: blockedCount, countries };
  }, [attacks, timeRange]);

  // Simulate real-time data fetching
  const fetchAttacks = useCallback(async (): Promise<Attack[]> => {
    setIsLoading(true);
    setError(null);

    try {
      // Simulate API delay
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // In a real app, this would be an API call
      // return await fetch('/api/attacks').then(res => res.json());

      // For demo, generate mock data
      const mockAttacks: Attack[] = [];
      const count = Math.floor(Math.random() * 20) + 10; // 10-30 attacks

      for (let i = 0; i < count; i++) {
        mockAttacks.push(generateMockAttack());
      }

      return mockAttacks;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Failed to fetch attacks";
      setError(message);
      return [];
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Auto-refresh attacks periodically
  useEffect(() => {
    const interval = setInterval(async () => {
      const newAttacks = await fetchAttacks();
      setAttacks((prev) => {
        // Keep attacks from last 24 hours
        const cutoff = Date.now() - 24 * 60 * 60 * 1000;
        const filtered = prev.filter((attack) => attack.timestamp > cutoff);
        return [...filtered, ...newAttacks];
      });
    }, 5000); // Fetch new attacks every 5 seconds

    // Initial fetch
    fetchAttacks().then((initialAttacks) => {
      setAttacks(initialAttacks);
    });

    return () => clearInterval(interval);
  }, [fetchAttacks]);

  // Auto-update time range to maintain "live" view
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeRange((prev) => {
        const now = Date.now();
        const duration = prev[1] - prev[0];
        return [now - duration, now];
      });
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const refreshData = useCallback(async () => {
    const newAttacks = await fetchAttacks();
    setAttacks(newAttacks);
  }, [fetchAttacks]);

  const addMockAttack = useCallback(() => {
    const newAttack = generateMockAttack();
    setAttacks((prev) => [...prev, newAttack]);
  }, []);

  const clearAttacks = useCallback(() => {
    setAttacks([]);
  }, []);

  return {
    attacks,
    stats,
    isLoading,
    error,
    timeRange,
    setTimeRange,
    refreshData,
    addMockAttack,
    clearAttacks,
  };
};
