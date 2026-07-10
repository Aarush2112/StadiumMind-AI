import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { ASSISTANT_ROLES } from '../../../../utils/mockDataGenerator';
import { StadiumState } from '../../../../types';

export async function POST(req: NextRequest) {
  try {
    const { roleId, message, stadiumState, chatHistory } = await req.json() as {
      roleId: string;
      message: string;
      stadiumState: StadiumState;
      chatHistory: Array<{ role: 'user' | 'assistant'; content: string }>;
    };

    const role = ASSISTANT_ROLES.find(r => r.id === roleId);
    if (!role) {
      return NextResponse.json({ error: 'Invalid Assistant Role' }, { status: 400 });
    }

    const apiKey = process.env.GEMINI_API_KEY || '';
    
    // Inject Live Telemetry directly into System Prompt
    const activeIncidents = stadiumState.incidents.filter(i => i.status !== 'Resolved');
    const transportDelays = stadiumState.transportRoutes.filter(r => r.status === 'Delayed');
    
    const telemetryContext = `
CURRENT VENUE TELEMETRY (LIVE DATA):
- Total Attendance: ${stadiumState.attendance} / ${stadiumState.maxCapacity}
- Active Volunteers: ${stadiumState.activeVolunteers} (${stadiumState.volunteers.filter(v => v.status === 'Available').length} available)
- Medical Responders: ${stadiumState.activeResponders} (${stadiumState.medicalResponders.filter(m => m.status === 'Ready').length} ready)
- Active Unresolved Incidents: ${activeIncidents.length}
  ${activeIncidents.map(i => `* [${i.id}] ${i.type} (${i.severity}) at ${i.location.label} - Status: ${i.status}`).join('\n')}
- Delayed Transport Routes: ${transportDelays.length}
  ${transportDelays.map(r => `* ${r.name} is ${r.status} (${r.delayMinutes} mins delay). Suggestion: ${r.aiSuggestion}`).join('\n')}
- Gate Flows (people/min): ${Object.entries(stadiumState.gateFlowRates).map(([k, v]) => `${k}: ${v}`).join(', ')}
- Food Queue wait times (mins): ${Object.entries(stadiumState.foodQueueTimes).map(([k, v]) => `${k}: ${v}`).join(', ')}
`;

    const systemPrompt = `
${role.systemPrompt}

${telemetryContext}

Your response must be a valid JSON object matching this schema:
{
  "content": "Your user-facing response message text. Make this detailed, helpful, and role-appropriate.",
  "reasoning": "Detailed operational logic explaining how you arrived at this recommendation.",
  "confidence": 95, // Integer score between 0 and 100
  "priority": "Medium", // Must be 'Low' | 'Medium' | 'High' | 'Critical'
  "expectedImpact": "Clear statement of the expected impact of taking the recommended action.",
  "nextAction": "Specific, concrete next step for the operator to execute."
}

DO NOT include any markdown block formatting (like \`\`\`json) in your response, just return raw JSON text.
`;

    if (apiKey) {
      // 1. Live Gemini API execution
      const ai = new GoogleGenerativeAI(apiKey);
      const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
      
      // Build session chat history
      const formattedContents = [
        { role: 'user', parts: [{ text: systemPrompt }] },
        ...chatHistory.map(ch => ({
          role: ch.role === 'user' ? 'user' : 'model',
          parts: [{ text: ch.content }]
        })),
        { role: 'user', parts: [{ text: message }] }
      ];

      const result = await model.generateContent({
        contents: formattedContents,
        generationConfig: {
          responseMimeType: 'application/json'
        }
      });

      const responseText = result.response.text();
      const parsed = JSON.parse(responseText);
      return NextResponse.json(parsed);

    } else {
      // 2. High-fidelity Fallback Logic (Mock AI reasoner)
      // Inspects message keywords and responds dynamically based on actual stadiumState
      let content = '';
      let reasoning = '';
      let priority: 'Low' | 'Medium' | 'High' | 'Critical' = 'Low';
      let expectedImpact = '';
      let nextAction = '';
      let confidence = 85;

      const lowerMessage = message.toLowerCase();

      if (lowerMessage.includes('gate') || lowerMessage.includes('congestion') || lowerMessage.includes('crowd')) {
        const gateBFlow = stadiumState.gateFlowRates['Gate B'];
        content = `Analysis of gate checkpoints confirms a major flow discrepancy. While Gate A is moving at 320 people/min, Gate B is severely throttled at ${gateBFlow} people/min. This is due to local turnstile validator software freezes. I recommend notifying the Gate B Supervisor and dispatching Volunteer technicians immediately.`;
        reasoning = `Flow rate ratio Gate A to Gate B is ${320 / gateBFlow}x, indicating structural queue backlog.`;
        priority = 'High';
        expectedImpact = 'Rerouting 30% of Gate B pedestrian queue to Gate A reduces perimeter bottleneck risk.';
        nextAction = 'Deploy volunteer crowd managers to redirect ticket holders at Sector B perimeter.';
      } else if (lowerMessage.includes('medical') || lowerMessage.includes('injury') || lowerMessage.includes('heat') || lowerMessage.includes('exhaustion')) {
        const patient = stadiumState.incidents.find(i => i.type === 'Heat Exhaustion');
        content = `Medical Dispatch log shows an active incident [INC-002] for Heat Exhaustion at Section 104. Paramedic Team Beta is dispatched and traveling. All first aid tents are stocked, and Metropolis General Hospital has 28 general beds available for potential transport.`;
        reasoning = 'Ambient humidity levels indicate elevated wet-bulb globe temperature (WBGT) inside stadium bowl.';
        priority = 'Medium';
        expectedImpact = 'Immediate hydration and cooling prevents heatstroke escalation.';
        nextAction = 'Monitor Paramedic Team Beta arrival status at Section 104 Section Entrance.';
      } else if (lowerMessage.includes('bomb') || lowerMessage.includes('suspicious') || lowerMessage.includes('package') || lowerMessage.includes('security')) {
        content = `Security Ops status confirms active Critical Incident [INC-003] for a suspicious package in the East Plaza. A cordon is established. K9 security units are sweeping the area. All camera feeds in Zone 24-C are being monitored in high resolution.`;
        reasoning = 'Package left unattended for >20 mins violates Tier-1 FIFA Security protocols.';
        priority = 'Critical';
        expectedImpact = 'Isolation of suspicious package mitigates blast threat and crowd panic.';
        nextAction = 'Confirm Local Police Bomb Squad arrival time and status.';
      } else if (lowerMessage.includes('train') || lowerMessage.includes('metro') || lowerMessage.includes('delay') || lowerMessage.includes('transport')) {
        const metroDelay = stadiumState.transportRoutes.find(r => r.type === 'Metro' && r.status === 'Delayed');
        content = `Transit board shows Metro Line 1 is delayed by ${metroDelay?.delayMinutes || 12} minutes. Occupancy has reached ${metroDelay?.occupancy || 95}%. This is causing crowd bottlenecks at the East Transit Hub gates. I suggest updating the digital billboards in the Stadium Concourse to redirect fans to Metro Line 2 (West Station), which is currently operating On Time.`;
        reasoning = 'Directing egress flow to Line 2 reduces transit hub platform overloading.';
        priority = 'High';
        expectedImpact = 'Reduces passenger backlog at East station transit gates by 40%.';
        nextAction = 'Trigger digital signage update message for Metro Line 2 redirection.';
      } else {
        content = `Acknowledged operational query. Regarding stadium state: we currently have ${activeIncidents.length} active incidents, and attendance is at ${stadiumState.attendance} fans. Operations are proceeding within standard tolerances. Let me know if you need specific details on transport, security, or volunteer dispatches.`;
        reasoning = 'No high-risk keywords parsed. Returning generic state update reasoning.';
        priority = 'Low';
        expectedImpact = 'Maintains general situational awareness for command center operators.';
        nextAction = 'No immediate action required. Monitor live dashboard feeds.';
        confidence = 90;
      }

      return NextResponse.json({
        content,
        reasoning,
        confidence,
        priority,
        expectedImpact,
        nextAction
      });
    }

  } catch (err: any) {
    console.error('Chat API Error:', err);
    return NextResponse.json({
      content: 'An error occurred while compiling AI reasoning. Fallback mode failed.',
      reasoning: err.message,
      confidence: 0,
      priority: 'High',
      expectedImpact: 'Degraded situational assistance.',
      nextAction: 'Verify API logs.'
    }, { status: 500 });
  }
}
