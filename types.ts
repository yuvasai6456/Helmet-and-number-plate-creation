export enum VehicleType {
  MOTORCYCLE = 'Motorcycle',
  SCOOTER = 'Scooter',
  BICYCLE = 'Bicycle'
}

export interface Incident {
  id: string;
  timestamp: string; // ISO string
  locationId: string;
  totalRiders: number;
  helmetCount: number;
  violationCount: number;
  vehicleType: VehicleType;
  imageLink: string;
}

export interface FilterState {
  location: string;
  vehicleType: string;
  dateRange: '7days' | '30days' | 'all';
}

export interface DashboardMetrics {
  totalViolations: number;
  totalRiders: number;
  complianceRate: number;
  avgViolationsPerHour: number;
}

export interface ChartDataPoint {
  name: string;
  value: number;
  [key: string]: any;
}

export interface RiderAnalysis {
  id: number;
  wearingHelmet: boolean;
  description: string; // e.g., "Driver", "Pillion Rider"
}

export interface ImageAnalysisResult {
  vehicleType: string;
  numberPlate: string;
  riderCount: number;
  riders: RiderAnalysis[];
  isViolation: boolean;
}