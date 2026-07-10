import { StadiumState, Incident, Volunteer, TransportRoute, ParkingZone, MedicalResponder, Alert, AssistantRole, Hospital, SustainabilityMetrics } from '../types';

export const ASSISTANT_ROLES: AssistantRole[] = [
  {
    id: 'operations',
    name: 'Operations Command Assistant',
    description: 'Expert on stadium layout, incident routing, logistics, and resource optimization.',
    avatarColor: '#2979ff',
    systemPrompt: `You are the Operations Command AI for the FIFA World Cup 2026.
Your role is to orchestrate stadium logistics, resolve structural bottleneck incidents, and recommend real-time capacity adjustments.
When answering, structure your output with:
1. Reasoning: Explaining structural logistics or operational logic.
2. Confidence: Numeric percentage rating (e.g., 95%).
3. Priority: Low, Medium, High, or Critical.
4. Expected Impact: Impact on crowd flow, safety, or match operations.
5. Next Action: Specific actionable task for the operator.`
  },
  {
    id: 'security',
    name: 'Security Ops Assistant',
    description: 'Specializes in crowd control, gate operations, incident response, and threat analysis.',
    avatarColor: '#ff1744',
    systemPrompt: `You are the Security Operations AI for the FIFA World Cup 2026.
Your focus is maintaining safety, analyzing security incidents, regulating entry flows, and dispatching response squads.
When answering, structure your output with:
1. Reasoning: Explaining threat vectors, crowd dynamics, or protocol constraints.
2. Confidence: Numeric percentage rating (e.g., 90%).
3. Priority: Low, Medium, High, or Critical.
4. Expected Impact: Impact on perimeter safety or gate queues.
5. Next Action: Specific instructions for tactical security officers.`
  },
  {
    id: 'volunteer',
    name: 'Volunteer Coordinator Assistant',
    description: 'Manages volunteer shift dispatch, language translation supports, and task prioritization.',
    avatarColor: '#00e676',
    systemPrompt: `You are the Volunteer Coordinator AI for the FIFA World Cup 2026.
Your purpose is to optimize the deployment of our volunteer workforce, map language proficiencies to gate flow needs, and assign tasks.
When answering, structure your output with:
1. Reasoning: Rationale based on volunteer proximity, skills, and shift fatigue.
2. Confidence: Numeric percentage rating (e.g., 85%).
3. Priority: Low, Medium, High, or Critical.
4. Expected Impact: Efficiency boost, fan service improvement, or volunteer satisfaction.
5. Next Action: Clear instructions to broadcast to volunteers' mobile devices.`
  },
  {
    id: 'medical',
    name: 'Medical Dispatch Assistant',
    description: 'Triage specialist coordinating paramedics, first aid stations, and hospital transit.',
    avatarColor: '#ffc400',
    systemPrompt: `You are the Medical Emergency AI for the FIFA World Cup 2026.
Your role is to triage medical incidents, identify nearest qualified responders, check hospital bed capacity, and recommend transit paths.
When answering, structure your output with:
1. Reasoning: Clinical triage guidelines, distance metrics, and hospital resources.
2. Confidence: Numeric percentage rating (e.g., 98%).
3. Priority: Low, Medium, High, or Critical.
4. Expected Impact: Patient stability, transit time reduction, or triage accuracy.
5. Next Action: Actionable directive for the nearest paramedic crew.`
  },
  {
    id: 'transport',
    name: 'Transportation & Parking Coordinator',
    description: 'Monitors metro flows, parking lot fill rates, shuttle schedules, and taxi demands.',
    avatarColor: '#d500f9',
    systemPrompt: `You are the Transportation Intelligence AI for the FIFA World Cup 2026.
Your responsibility is to minimize congestion around the transit hub, predict parking overflow, suggest bus reroutes, and update arrival boards.
When answering, structure your output with:
1. Reasoning: Transit capacities, delay propagation models, and commuter statistics.
2. Confidence: Numeric percentage rating (e.g., 88%).
3. Priority: Low, Medium, High, or Critical.
4. Expected Impact: Travel time reduction, transit throughput, or carbon emission optimization.
5. Next Action: Specific recommendation for routing signs or metro coordination.`
  },
  {
    id: 'fan',
    name: 'Fan Experience Assistant',
    description: 'Provides information on gate wait times, concession line statistics, and accessible routing.',
    avatarColor: '#00b0ff',
    systemPrompt: `You are the Fan Experience Concierge AI for the FIFA World Cup 2026.
You assist fans with general stadium questions, food queue updates, bathroom availability, and wheelchair accessibility paths.
Keep answers warm, clear, and helpful, and follow the standard reasoning structure.
When answering, structure your output with:
1. Reasoning: Fan flow metrics, concession waiting times, and map navigation.
2. Confidence: Numeric percentage rating (e.g., 90%).
3. Priority: Low, Medium, High, or Critical.
4. Expected Impact: Fan sentiment improvement or line wait reduction.
5. Next Action: Direct guidance for the fan in the stadium.`
  }
];

export const HOSPITALS: Hospital[] = [
  { name: 'Metropolis General Hospital', distanceKm: 4.2, travelTimeMinutes: 12, burnBedsAvailable: 5, generalBedsAvailable: 28, specialty: 'Trauma & Burn Center' },
  { name: 'St. Jude Emergency Medical Center', distanceKm: 6.8, travelTimeMinutes: 18, burnBedsAvailable: 2, generalBedsAvailable: 15, specialty: 'Cardiology & Intensive Care' },
  { name: 'World Cup Field Hospital (Zone North)', distanceKm: 0.5, travelTimeMinutes: 3, burnBedsAvailable: 0, generalBedsAvailable: 8, specialty: 'First Aid & Stabilization' }
];

export const generateInitialStadiumState = (): StadiumState => {
  const incidents: Incident[] = [
    {
      id: 'INC-001',
      type: 'Ticket Gate Congestion',
      severity: 'High',
      status: 'Open',
      location: { x: 15, y: 35, label: 'Gate B Entrance' },
      timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 mins ago
      aiSummary: 'Gate B turnstiles experiencing electronic scanner failures. Flow rate reduced by 60%, causing 800+ crowd backlog.',
      suggestedAction: 'Reroute incoming Gate B ticket holders to Gate A (4-minute walk) and dispatch volunteer technicians.',
      responseHistory: ['Incident detected by computer vision camera flow analyzer.', 'Gate supervisor notified.']
    },
    {
      id: 'INC-002',
      type: 'Heat Exhaustion',
      severity: 'Medium',
      status: 'Dispatched',
      location: { x: 62, y: 48, label: 'Section 104 Row M' },
      timestamp: new Date(Date.now() - 8 * 60 * 1000).toISOString(), // 8 mins ago
      aiSummary: '54-year-old male fan showing signs of heatstroke. Conscious but confused and severely dehydrated.',
      suggestedAction: 'Dispatch Medical Unit 3 to Section 104 with ice packs and IV drip. Reroute via Service Corridor South.',
      assignedResponderId: 'MED-003',
      responseHistory: ['Fan flagged incident via mobile app.', 'AI Triage categorized as Priority: Medium.', 'Medical Responder Unit 3 dispatched.']
    },
    {
      id: 'INC-003',
      type: 'Suspicious Package',
      severity: 'Critical',
      status: 'Escalated',
      location: { x: 88, y: 72, label: 'East Plaza Perimeter' },
      timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(), // 25 mins ago
      aiSummary: 'Unattended hard-shell backpack left adjacent to structural pillar 24-C for more than 20 minutes.',
      suggestedAction: 'Establish a 50-meter perimeter cordon immediately, divert pedestrian traffic, and deploy K9 Explosives Unit.',
      assignedResponderId: 'SEC-002',
      responseHistory: ['AI Object Tracking flag raised.', 'Perimeter CCTV security sweep completed.', 'Incident escalated to Local Police Command.']
    },
    {
      id: 'INC-004',
      type: 'Water Leak',
      severity: 'Low',
      status: 'Resolved',
      location: { x: 45, y: 80, label: 'Restroom Area West 2' },
      timestamp: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
      aiSummary: 'Burst piping in Men restroom West 2, causing minor flooding on concourse.',
      suggestedAction: 'Isolate main valve W-12 and deploy sanitation team for water extraction.',
      responseHistory: ['Sanitation team notified.', 'Valve shut off complete.', 'Water extracted, maintenance work completed, restroom reopened.']
    }
  ];

  const volunteers: Volunteer[] = [
    { id: 'VOL-001', name: 'Sophie Dubois', role: 'Crowd Flow Director', status: 'Available', location: { x: 22, y: 38, label: 'Gate B Plaza' }, efficiencyRating: 92, phone: '+1 555-0101' },
    { id: 'VOL-002', name: 'Carlos Ramos', role: 'Translator (ES/EN)', status: 'On Mission', location: { x: 17, y: 34, label: 'Gate B turnstiles' }, assignedIncidentId: 'INC-001', efficiencyRating: 88, phone: '+1 555-0102' },
    { id: 'VOL-003', name: 'Yuki Tanaka', role: 'Fan Info Host', status: 'Available', location: { x: 50, y: 15, label: 'North Atrium Info Counter' }, efficiencyRating: 95, phone: '+1 555-0103' },
    { id: 'VOL-004', name: 'Kwame Mensah', role: 'Accessibility Escort', status: 'Available', location: { x: 80, y: 55, label: 'East Gate Ramp' }, efficiencyRating: 85, phone: '+1 555-0104' },
    { id: 'VOL-005', name: 'Fatima Al-Sayed', role: 'Crowd Flow Director', status: 'Available', location: { x: 48, y: 85, label: 'South gate concourse' }, efficiencyRating: 90, phone: '+1 555-0105' }
  ];

  const transportRoutes: TransportRoute[] = [
    {
      id: 'TR-001',
      type: 'Metro',
      name: 'Metro Line 1 (Stadium Hub)',
      status: 'Delayed',
      delayMinutes: 12,
      occupancy: 95,
      nextArrival: '8 mins',
      predictedDemand: 'Critical',
      aiSuggestion: 'Increase Train frequency on loop lines and display detour options for fans to use Metro Line 2.'
    },
    {
      id: 'TR-002',
      type: 'Metro',
      name: 'Metro Line 2 (West Station)',
      status: 'On Time',
      delayMinutes: 0,
      occupancy: 45,
      nextArrival: '3 mins',
      predictedDemand: 'Medium',
      aiSuggestion: 'Direct walking fans exiting the West gates towards Metro Line 2 to ease crowding on Line 1.'
    },
    {
      id: 'TR-003',
      type: 'Bus',
      name: 'Express Shuttle Downtown',
      status: 'On Time',
      delayMinutes: 0,
      occupancy: 70,
      nextArrival: '5 mins',
      predictedDemand: 'High',
      aiSuggestion: 'Maintain standard 5-minute dispatch. No immediate bottlenecks detected.'
    },
    {
      id: 'TR-004',
      type: 'Taxi',
      name: 'Ride-Share Hub East',
      status: 'Delayed',
      delayMinutes: 18,
      occupancy: 85,
      nextArrival: '15 mins waiting',
      predictedDemand: 'Critical',
      aiSuggestion: 'Activate overflow pick-up zone in Sector C parking to increase vehicle loading throughput.'
    }
  ];

  const parkingZones: ParkingZone[] = [
    { id: 'PK-001', name: 'Reserved Lot A (VIP/Press)', totalSpaces: 450, occupiedSpaces: 420, occupancyRate: 93, status: 'Filling Fast' },
    { id: 'PK-002', name: 'Public Lot B (North)', totalSpaces: 2500, occupiedSpaces: 2480, occupancyRate: 99, status: 'Full' },
    { id: 'PK-003', name: 'Public Lot C (East Overflow)', totalSpaces: 3500, occupiedSpaces: 1820, occupancyRate: 52, status: 'Normal' },
    { id: 'PK-004', name: 'Shuttle Lot D (South)', totalSpaces: 1200, occupiedSpaces: 960, occupancyRate: 80, status: 'Normal' }
  ];

  const medicalResponders: MedicalResponder[] = [
    { id: 'MED-001', name: 'Dr. Sarah Connor', role: 'Doctor', status: 'Ready', location: { x: 50, y: 10, label: 'North First Aid Station' } },
    { id: 'MED-002', name: 'Paramedic Team Alpha', role: 'Paramedic', status: 'Ready', location: { x: 80, y: 40, label: 'East Medical Depot' } },
    { id: 'MED-003', name: 'Paramedic Team Beta', role: 'Paramedic', status: 'Responding', location: { x: 62, y: 48, label: 'Section 104 Row M' }, assignedIncidentId: 'INC-002' },
    { id: 'MED-004', name: 'First Aid Squad 5', role: 'First Aider', status: 'Ready', location: { x: 20, y: 70, label: 'Southwest First Aid Station' } }
  ];

  const sustainability: SustainabilityMetrics = {
    energyUsageKwh: 4850,
    solarGenerationKwh: 1250, // 25% of load
    waterUsageLiters: 85000,
    wasteCollectedKg: 2450,
    wasteRecycledPercent: 68,
    foodWasteKg: 340,
    carbonOffsetKg: 980,
    aiOptimizations: [
      'Solar panels outputting maximum. Offset ratio at 25.7%.',
      'HVAC in unoccupied VIP box zones adjusted to eco-mode (+2°C), saving 180 kWh.',
      'Water pressure throttled to 85% in non-public service blocks to prevent pipeline stresses.'
    ]
  };

  const alerts: Alert[] = [
    {
      id: 'ALT-001',
      type: 'Security',
      severity: 'Critical',
      message: 'Suspicious unattended package reported at East Plaza. Security sweeps active.',
      timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
      acknowledged: false
    },
    {
      id: 'ALT-002',
      type: 'Operations',
      severity: 'Warning',
      message: 'Gate B Entrance backlog forming due to scanner network outage. Divert flow now.',
      timestamp: new Date(Date.now() - 14 * 60 * 1000).toISOString(),
      acknowledged: false
    },
    {
      id: 'ALT-003',
      type: 'Weather',
      severity: 'Info',
      message: 'Approaching cloud front. Rain possibility 20% in the next hour. Wind steady at 12 knots.',
      timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
      acknowledged: true,
      acknowledgedBy: 'Operations Command'
    }
  ];

  const gateFlowRates: Record<string, number> = {
    'Gate A': 320, // people per min
    'Gate B': 110, // bottleneck
    'Gate C': 290,
    'Gate D': 270
  };

  const foodQueueTimes: Record<string, number> = {
    'Bratwurst & Beer (Stand 1)': 18,
    'Taco Arena (Stand 2)': 22,
    'World Burgers (Stand 3)': 8,
    'Beverage Corner (Stand 4)': 4
  };

  return {
    attendance: 64200,
    maxCapacity: 75000,
    activeVolunteers: 180,
    activeResponders: 48,
    incidents,
    volunteers,
    transportRoutes,
    parkingZones,
    medicalResponders,
    sustainability,
    alerts,
    gateFlowRates,
    foodQueueTimes
  };
};

export const runSimulationStep = (state: StadiumState): StadiumState => {
  // Deep clone state
  const newState = JSON.parse(JSON.stringify(state)) as StadiumState;

  // 1. Simulate minor attendance changes (people entering/exiting)
  if (newState.attendance < newState.maxCapacity - 200) {
    newState.attendance += Math.floor(Math.random() * 50) - 10;
  }

  // 2. Jiggle volunteer coordinates slightly for realistic dashboard movement
  newState.volunteers.forEach(v => {
    if (v.status === 'Available') {
      v.location.x = Math.max(5, Math.min(95, v.location.x + (Math.random() * 2 - 1)));
      v.location.y = Math.max(5, Math.min(95, v.location.y + (Math.random() * 2 - 1)));
    }
  });

  // 3. Jiggle gate flows slightly
  Object.keys(newState.gateFlowRates).forEach(gate => {
    if (gate === 'Gate B') {
      // bottleneck remains bad unless resolved
      newState.gateFlowRates[gate] = Math.max(80, Math.min(130, newState.gateFlowRates[gate] + Math.floor(Math.random() * 10 - 5)));
    } else {
      newState.gateFlowRates[gate] = Math.max(200, Math.min(400, newState.gateFlowRates[gate] + Math.floor(Math.random() * 20 - 10)));
    }
  });

  // 4. Update food queues
  Object.keys(newState.foodQueueTimes).forEach(stand => {
    newState.foodQueueTimes[stand] = Math.max(2, Math.min(45, newState.foodQueueTimes[stand] + Math.floor(Math.random() * 4 - 2)));
  });

  // 5. sustainability fluctuates
  newState.sustainability.energyUsageKwh += Math.floor(Math.random() * 10 - 4);
  newState.sustainability.solarGenerationKwh = Math.round(newState.sustainability.energyUsageKwh * (0.24 + Math.random() * 0.03));
  newState.sustainability.waterUsageLiters += Math.floor(Math.random() * 50);

  return newState;
};
