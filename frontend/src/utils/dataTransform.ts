import type { Attack } from "../hooks/useAttacks";

// IP geolocation interface
export interface GeoLocation {
  lat: number;
  lng: number;
  country: string;
  countryCode: string;
  city?: string;
  region?: string;
}

// Heatmap data point
export interface HeatmapPoint {
  lat: number;
  lng: number;
  value: number;
  intensity: number;
  country: string;
  attackCount: number;
}

// Attack aggregation for statistics
export interface AttackAggregation {
  country: string;
  attackTypes: Record<string, number>;
  totalAttacks: number;
  averageIntensity: number;
  coordinates: { lat: number; lng: number };
  timeRange: { earliest: number; latest: number };
}

/**
 * Convert IP address to geographic coordinates
 * In a real application, this would call a geolocation API
 */
export const ipToGeo = async (ip: string): Promise<GeoLocation | null> => {
  try {
    // Mock implementation - in production, use services like:
    // - MaxMind GeoIP2
    // - IPGeolocation.io
    // - ip-api.com

    // For demo purposes, return mock data based on IP ranges
    const ipParts = ip.split(".").map(Number);
    const firstOctet = ipParts[0];

    // Mock geolocation based on IP ranges (simplified)
    const mockGeoData: Record<number, GeoLocation> = {
      1: {
        lat: 39.9042,
        lng: 116.4074,
        country: "China",
        countryCode: "CN",
        city: "Beijing",
      },
      2: {
        lat: 55.7558,
        lng: 37.6176,
        country: "Russia",
        countryCode: "RU",
        city: "Moscow",
      },
      14: {
        lat: 40.7128,
        lng: -74.006,
        country: "United States",
        countryCode: "US",
        city: "New York",
      },
      46: {
        lat: 51.5074,
        lng: -0.1278,
        country: "United Kingdom",
        countryCode: "GB",
        city: "London",
      },
      91: {
        lat: 19.076,
        lng: 72.8777,
        country: "India",
        countryCode: "IN",
        city: "Mumbai",
      },
      103: {
        lat: 1.3521,
        lng: 103.8198,
        country: "Singapore",
        countryCode: "SG",
        city: "Singapore",
      },
      125: {
        lat: 35.6762,
        lng: 139.6503,
        country: "Japan",
        countryCode: "JP",
        city: "Tokyo",
      },
      185: {
        lat: 50.1109,
        lng: 8.6821,
        country: "Germany",
        countryCode: "DE",
        city: "Frankfurt",
      },
      200: {
        lat: -23.5505,
        lng: -46.6333,
        country: "Brazil",
        countryCode: "BR",
        city: "São Paulo",
      },
    };

    // Find closest match or use a default
    const geoData = mockGeoData[firstOctet] || {
      lat: 0 + (Math.random() - 0.5) * 60,
      lng: 0 + (Math.random() - 0.5) * 120,
      country: "Unknown",
      countryCode: "XX",
      city: "Unknown",
    };

    // Add some variance to make it more realistic
    return {
      ...geoData,
      lat: geoData.lat + (Math.random() - 0.5) * 2,
      lng: geoData.lng + (Math.random() - 0.5) * 2,
    };
  } catch (error) {
    console.error("Failed to geocode IP:", ip, error);
    return null;
  }
};

/**
 * Aggregate attacks by geographic location for heatmap
 */
export const aggregateAttacksForHeatmap = (
  attacks: Attack[],
  timeRange?: [number, number]
): HeatmapPoint[] => {
  // Filter attacks by time range if provided
  const filteredAttacks = timeRange
    ? attacks.filter(
        (attack) =>
          attack.timestamp >= timeRange[0] && attack.timestamp <= timeRange[1]
      )
    : attacks;

  // Group attacks by approximate location (rounded coordinates)
  const locationGroups = new Map<
    string,
    {
      attacks: Attack[];
      lat: number;
      lng: number;
      country: string;
    }
  >();

  filteredAttacks.forEach((attack) => {
    // Round coordinates to create location buckets
    const roundedLat = Math.round(attack.sourceLat * 10) / 10;
    const roundedLng = Math.round(attack.sourceLng * 10) / 10;
    const key = `${roundedLat}-${roundedLng}`;

    if (!locationGroups.has(key)) {
      locationGroups.set(key, {
        attacks: [],
        lat: roundedLat,
        lng: roundedLng,
        country: attack.sourceCountry,
      });
    }

    locationGroups.get(key)!.attacks.push(attack);
  });

  // Convert to heatmap points
  return Array.from(locationGroups.values()).map((group) => {
    const totalIntensity = group.attacks.reduce(
      (sum, attack) => sum + attack.intensity,
      0
    );
    const averageIntensity = totalIntensity / group.attacks.length;

    return {
      lat: group.lat,
      lng: group.lng,
      value: Math.min(group.attacks.length * 2, 20), // Cap maximum heat value
      intensity: averageIntensity,
      country: group.country,
      attackCount: group.attacks.length,
    };
  });
};

/**
 * Aggregate attacks by country for statistics
 */
export const aggregateAttacksByCountry = (
  attacks: Attack[],
  timeRange?: [number, number]
): AttackAggregation[] => {
  // Filter attacks by time range if provided
  const filteredAttacks = timeRange
    ? attacks.filter(
        (attack) =>
          attack.timestamp >= timeRange[0] && attack.timestamp <= timeRange[1]
      )
    : attacks;

  // Group attacks by source country
  const countryGroups = new Map<string, Attack[]>();

  filteredAttacks.forEach((attack) => {
    if (!countryGroups.has(attack.sourceCountry)) {
      countryGroups.set(attack.sourceCountry, []);
    }
    countryGroups.get(attack.sourceCountry)!.push(attack);
  });

  // Convert to aggregated data
  return Array.from(countryGroups.entries())
    .map(([country, countryAttacks]) => {
      // Count attack types
      const attackTypes: Record<string, number> = {};
      let totalIntensity = 0;
      let minTimestamp = Number.MAX_SAFE_INTEGER;
      let maxTimestamp = 0;

      countryAttacks.forEach((attack) => {
        // Count attack types
        attackTypes[attack.attackType] =
          (attackTypes[attack.attackType] || 0) + 1;

        // Sum intensity
        totalIntensity += attack.intensity;

        // Track time range
        minTimestamp = Math.min(minTimestamp, attack.timestamp);
        maxTimestamp = Math.max(maxTimestamp, attack.timestamp);
      });

      // Calculate average coordinates for this country
      const avgLat =
        countryAttacks.reduce((sum, attack) => sum + attack.sourceLat, 0) /
        countryAttacks.length;
      const avgLng =
        countryAttacks.reduce((sum, attack) => sum + attack.sourceLng, 0) /
        countryAttacks.length;

      return {
        country,
        attackTypes,
        totalAttacks: countryAttacks.length,
        averageIntensity: totalIntensity / countryAttacks.length,
        coordinates: { lat: avgLat, lng: avgLng },
        timeRange: { earliest: minTimestamp, latest: maxTimestamp },
      };
    })
    .sort((a, b) => b.totalAttacks - a.totalAttacks); // Sort by attack count descending
};

/**
 * Calculate time-based statistics for attacks
 */
export const calculateTimeBasedStats = (
  attacks: Attack[],
  bucketSizeMs: number = 60000 // 1 minute buckets by default
) => {
  if (attacks.length === 0) return [];

  const sortedAttacks = [...attacks].sort((a, b) => a.timestamp - b.timestamp);
  const startTime = sortedAttacks[0].timestamp;
  const endTime = sortedAttacks[sortedAttacks.length - 1].timestamp;

  // Create time buckets
  const buckets = new Map<
    number,
    {
      timestamp: number;
      count: number;
      attackTypes: Record<string, number>;
      averageIntensity: number;
      blocked: number;
    }
  >();

  // Initialize buckets
  for (let time = startTime; time <= endTime; time += bucketSizeMs) {
    const bucketKey = Math.floor(time / bucketSizeMs);
    buckets.set(bucketKey, {
      timestamp: time,
      count: 0,
      attackTypes: {},
      averageIntensity: 0,
      blocked: 0,
    });
  }

  // Fill buckets with attack data
  attacks.forEach((attack) => {
    const bucketKey = Math.floor(attack.timestamp / bucketSizeMs);
    const bucket = buckets.get(bucketKey);

    if (bucket) {
      bucket.count++;
      bucket.attackTypes[attack.attackType] =
        (bucket.attackTypes[attack.attackType] || 0) + 1;
      bucket.averageIntensity += attack.intensity;
      if (attack.blocked) bucket.blocked++;
    }
  });

  // Calculate averages and return sorted results
  return Array.from(buckets.values())
    .map((bucket) => ({
      ...bucket,
      averageIntensity:
        bucket.count > 0 ? bucket.averageIntensity / bucket.count : 0,
    }))
    .sort((a, b) => a.timestamp - b.timestamp);
};

/**
 * Filter attacks by various criteria
 */
export const filterAttacks = (
  attacks: Attack[],
  filters: {
    attackTypes?: string[];
    countries?: string[];
    timeRange?: [number, number];
    minIntensity?: number;
    maxIntensity?: number;
    blockedOnly?: boolean;
    activeOnly?: boolean;
  }
): Attack[] => {
  return attacks.filter((attack) => {
    // Filter by attack types
    if (filters.attackTypes && filters.attackTypes.length > 0) {
      if (!filters.attackTypes.includes(attack.attackType)) return false;
    }

    // Filter by countries
    if (filters.countries && filters.countries.length > 0) {
      if (!filters.countries.includes(attack.sourceCountry)) return false;
    }

    // Filter by time range
    if (filters.timeRange) {
      if (
        attack.timestamp < filters.timeRange[0] ||
        attack.timestamp > filters.timeRange[1]
      ) {
        return false;
      }
    }

    // Filter by intensity range
    if (
      filters.minIntensity !== undefined &&
      attack.intensity < filters.minIntensity
    ) {
      return false;
    }
    if (
      filters.maxIntensity !== undefined &&
      attack.intensity > filters.maxIntensity
    ) {
      return false;
    }

    // Filter by blocked status
    if (filters.blockedOnly && !attack.blocked) return false;
    if (filters.activeOnly && attack.blocked) return false;

    return true;
  });
};

/**
 * Export attacks data for analysis (CSV format)
 */
export const exportAttacksAsCSV = (attacks: Attack[]): string => {
  const headers = [
    "ID",
    "Source IP",
    "Target IP",
    "Source Country",
    "Target Country",
    "Source Lat",
    "Source Lng",
    "Target Lat",
    "Target Lng",
    "Attack Type",
    "Timestamp",
    "Intensity",
    "Duration",
    "Blocked",
    "Date/Time",
  ];

  const rows = attacks.map((attack) => [
    attack.id,
    attack.sourceIp,
    attack.targetIp,
    attack.sourceCountry,
    attack.targetCountry,
    attack.sourceLat.toString(),
    attack.sourceLng.toString(),
    attack.targetLat.toString(),
    attack.targetLng.toString(),
    attack.attackType,
    attack.timestamp.toString(),
    attack.intensity.toString(),
    attack.duration?.toString() || "",
    attack.blocked.toString(),
    new Date(attack.timestamp).toISOString(),
  ]);

  return [headers, ...rows]
    .map((row) => row.map((field) => `"${field}"`).join(","))
    .join("\n");
};
