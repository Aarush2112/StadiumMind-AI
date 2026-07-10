// TypeScript Interfaces for StadiumMind AI

export type SeverityLevel = 'Low' | 'Medium' | 'High' | 'Critical';
export type IncidentStatus = 'Open' | 'Dispatched' | 'Escalated' | 'Resolved';

export interface Location {
  x: number; // percentage coordinate on stadium canvas (0-100)
  y: number; // percentage coordinate on stadium canvas (0-100)
  label: string;
}

export interface Incident {
  id: string;
  type: string;
  severity: SeverityLevel;
  status: IncidentStatus;
  location: Location;
  timestamp: string;
  aiSummary: string;
  suggestedAction: string;
  assignedResponderId?: string;
  responseHistory: string[];
}

export interface Volunteer {
  id: string;
  name: string;
  role: string;
  status: 'Available' | 'On Mission' | 'Off Duty';
  location: Location;
  assignedIncidentId?: string;
  efficiencyRating: number; // 0-100
  phone: string;
}

export interface TransportRoute {
  id: string;
  type: 'Metro' | 'Bus' | 'Shuttle' | 'Taxi' | 'Train';
  name: string;
  status: 'On Time' | 'Delayed' | 'Suspended';
  delayMinutes: number;
  occupancy: number; // percentage 0-100
  nextArrival: string; // ISO timestamp or countdown format
  predictedDemand: 'Low' | 'Medium' | 'High' | 'Critical';
  aiSuggestion: string;
}

export interface ParkingZone {
  id: string;
  name: string;
  totalSpaces: number;
  occupiedSpaces: number;
  occupancyRate: number; // 0-100
  status: 'Normal' | 'Filling Fast' | 'Full';
}

export interface MedicalResponder {
  id: string;
  name: string;
  role: 'Doctor' | 'Paramedic' | 'First Aider';
  status: 'Ready' | 'Responding' | 'Busy';
  location: Location;
  assignedIncidentId?: string;
}

export interface Hospital {
  name: string;
  distanceKm: number;
  travelTimeMinutes: number;
  burnBedsAvailable: number;
  generalBedsAvailable: number;
  specialty: string;
}

export interface SustainabilityMetrics {
  energyUsageKwh: number;
  solarGenerationKwh: number;
  waterUsageLiters: number;
  wasteCollectedKg: number;
  wasteRecycledPercent: number;
  foodWasteKg: number;
  carbonOffsetKg: number;
  aiOptimizations: string[];
}

export interface Alert {
  id: string;
  type: 'Security' | 'Medical' | 'Weather' | 'Transport' | 'Operations';
  severity: 'Critical' | 'Warning' | 'Info';
  message: string;
  timestamp: string;
  acknowledged: boolean;
  acknowledgedBy?: string;
}

export interface StadiumState {
  attendance: number;
  maxCapacity: number;
  activeVolunteers: number;
  activeResponders: number;
  incidents: Incident[];
  volunteers: Volunteer[];
  transportRoutes: TransportRoute[];
  parkingZones: ParkingZone[];
  medicalResponders: MedicalResponder[];
  sustainability: SustainabilityMetrics;
  alerts: Alert[];
  gateFlowRates: Record<string, number>; // flow in people per min
  foodQueueTimes: Record<string, number>; // queue wait time in minutes
}

export interface AssistantRole {
  id: 'security' | 'volunteer' | 'medical' | 'fan' | 'operations' | 'transport';
  name: string;
  description: string;
  systemPrompt: string;
  avatarColor: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  reasoning?: string;
  confidence?: number;
  priority?: SeverityLevel;
  expectedImpact?: string;
  nextAction?: string;
}

export interface DecisionEngineResult {
  scenarioName: string;
  situationSummary: string;
  riskAssessment: string;
  recommendations: string[];
  priority: SeverityLevel;
  expectedImpact: string;
  confidence: number; // 0-100
  reasoning: string;
  timeline: string[];
  alternativeActions: string[];
  timestamp: string;
}

export interface AccessibilitySettings {
  voiceMode: boolean;
  highContrast: boolean;
  textSize: 'small' | 'medium' | 'large';
  simpleLanguage: boolean;
}
