import { Incident, VehicleType } from './types';

export const LOCATIONS = [
  'Junction_A',
  'Highway_Exit_3',
  'Main_St_Cross',
  'Downtown_Zone_1',
  'School_Zone_B'
];

export const VEHICLE_TYPES = [
  VehicleType.MOTORCYCLE,
  VehicleType.SCOOTER,
  VehicleType.BICYCLE
];

// Generate realistic mock data
export const generateMockData = (count: number = 200): Incident[] => {
  const data: Incident[] = [];
  const now = new Date();
  
  for (let i = 0; i < count; i++) {
    // Random date within last 30 days
    const date = new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000);
    const locationId = LOCATIONS[Math.floor(Math.random() * LOCATIONS.length)];
    const vehicleType = VEHICLE_TYPES[Math.floor(Math.random() * VEHICLE_TYPES.length)];
    
    // Determine riders and violations based on random probabilities
    const totalRiders = Math.floor(Math.random() * 3) + 1; // 1 to 3 riders
    const isSafe = Math.random() > 0.4; // 60% compliance roughly
    
    let helmetCount = 0;
    let violationCount = 0;

    if (isSafe) {
      helmetCount = totalRiders;
      violationCount = 0;
    } else {
      // Random mix
      helmetCount = Math.floor(Math.random() * totalRiders);
      violationCount = totalRiders - helmetCount;
    }

    data.push({
      id: `INC-${1000 + i}`,
      timestamp: date.toISOString(),
      locationId,
      totalRiders,
      helmetCount,
      violationCount,
      vehicleType,
      imageLink: `https://picsum.photos/400/300?random=${i}`
    });
  }

  return data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};