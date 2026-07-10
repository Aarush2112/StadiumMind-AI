import { NextRequest, NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { StadiumState } from '../../../../types';

export async function POST(req: NextRequest) {
  try {
    const { scenarioName, description, stadiumState } = await req.json() as {
      scenarioName: string;
      description: string;
      stadiumState: StadiumState;
    };

    const apiKey = process.env.GEMINI_API_KEY || '';

    const systemPrompt = `
You are the Lead Operations Director and Chief AI Architect for the FIFA World Cup 2026 Stadium Operations.
Evaluate the following emergency/operational scenario:

SCENARIO: ${scenarioName}
DESCRIPTION: ${description}

CURRENT VENUE STATE:
- Attendance: ${stadiumState.attendance} / ${stadiumState.maxCapacity}
- Active Volunteers: ${stadiumState.activeVolunteers}
- Active Responders: ${stadiumState.activeResponders}
- Active Incidents Count: ${stadiumState.incidents.filter(i => i.status !== 'Resolved').length}
- Delayed Transport Channels: ${stadiumState.transportRoutes.filter(r => r.status === 'Delayed').map(r => r.name).join(', ')}

Perform a thorough risk analysis and return a JSON object exactly matching this schema:
{
  "scenarioName": "${scenarioName}",
  "situationSummary": "A concise summary of what has occurred, how it interacts with current stadium attendance, and the immediate operational threat.",
  "riskAssessment": "Detailed threat analysis, identifying secondary risks (e.g. crowd crush, heat stroke, transport gridlock, evacuation bottlenecks).",
  "recommendations": [
    "First concrete action recommended to stabilize the event.",
    "Second concrete action recommended to support flow/safety.",
    "Third concrete action to coordinate communications."
  ],
  "priority": "High", // Must be 'Low' | 'Medium' | 'High' | 'Critical'
  "expectedImpact": "Detailed description of the expected quantitative outcome of implementing these recommendations.",
  "confidence": 92, // Integer between 0 and 100
  "reasoning": "Technical justification of why this priority was assigned and why these actions will succeed.",
  "timeline": [
    "T-0: Action 1 (e.g. notify security, update signage)",
    "T+5m: Action 2 (e.g. dispatch volunteers)",
    "T+15m: Action 3 (e.g. deploy local transit buses)",
    "T+30m: Action 4 (e.g. confirm full resolution)"
  ],
  "alternativeActions": [
    "First alternative action if resources are constrained.",
    "Second alternative action if scenario escalates."
  ],
  "timestamp": "${new Date().toISOString()}"
}

DO NOT include any markdown blocks (like \`\`\`json) in your response, just return raw JSON text.
`;

    if (apiKey) {
      const ai = new GoogleGenerativeAI(apiKey);
      const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: systemPrompt }] }],
        generationConfig: {
          responseMimeType: 'application/json'
        }
      });

      const responseText = result.response.text();
      const parsed = JSON.parse(responseText);
      return NextResponse.json(parsed);

    } else {
      // High-fidelity fallback logic for scenario analysis
      let situationSummary = '';
      let riskAssessment = '';
      let recommendations: string[] = [];
      let priority: 'Low' | 'Medium' | 'High' | 'Critical' = 'Medium';
      let expectedImpact = '';
      let confidence = 88;
      let reasoning = '';
      let timeline: string[] = [];
      let alternativeActions: string[] = [];

      if (scenarioName.toLowerCase().includes('weather') || scenarioName.toLowerCase().includes('storm') || scenarioName.toLowerCase().includes('lightning')) {
        situationSummary = 'Severe lightning storm cell detected within 5 miles of the stadium perimeter. Stadium attendance is currently at 64,200 fans with open sky concourses exposed.';
        riskAssessment = 'High danger of lightning strike injury on perimeter plazas, crowd stampede risk at gate entries during quick retreats, and electrical power grid surges.';
        recommendations = [
          'Order immediate evacuation of external plazas and direct fans to shelter in the covered concourses.',
          'Pause inbound turnstiles and display emergency safety banners on all big screens.',
          'Deploy volunteer flow directors to guide fans in covered ramps to prevent stairwell bottlenecks.'
        ];
        priority = 'Critical';
        expectedImpact = 'Safe sheltering of 100% of exposed fans in under 8 minutes. Mitigates lighting strikes and crush injuries.';
        reasoning = 'Standard FIFA severe weather procedures require plaza clearance when lightning strikes occur within a 5-mile radius.';
        timeline = [
          'T-0: Sound shelter sirens and broadcast PA warnings.',
          'T+2m: Activate all internal concession area lighting and guide screens.',
          'T+5m: Deploy security blockades on external plaza zones.',
          'T+10m: Complete head count validation in covered sectors.'
        ];
        alternativeActions = [
          'Suspend match kickoff if teams are in active pre-warmups.',
          'Utilize local underground service parking lots as auxiliary shelter zones.'
        ];
      } else if (scenarioName.toLowerCase().includes('transit') || scenarioName.toLowerCase().includes('metro') || scenarioName.toLowerCase().includes('strike') || scenarioName.toLowerCase().includes('shut')) {
        situationSummary = 'Unscheduled technical shutdown of Metro Line 1 (Stadium Hub) immediately following match completion, affecting egress transport for 25,000+ commuters.';
        riskAssessment = 'Extreme transit hub crowding leading to platform edge fall risks, prolonged pedestrian queues, illegal taxi price gouging, and local road congestion.';
        recommendations = [
          'Establish a walking detour channel to Metro Line 2 (West Station), which is fully operational.',
          'Dispatch 15 standby shuttle buses to loop between the East Plaza and downtown hubs.',
          'Broadcast delay updates via PA and mobile apps, encouraging fans to remain in the stadium concession zones post-match.'
        ];
        priority = 'High';
        expectedImpact = 'Reduces egress accumulation at Metro Line 1 gates. Diverts 40% of demand to Line 2 and shuttles, resolving queue backlog in 35 minutes.';
        reasoning = 'Egress modeling shows that spreading the exit rate over multiple modes prevents localized density spikes above 4 persons per square meter.';
        timeline = [
          'T-0: Direct transit security to shut down Metro Line 1 turnstiles.',
          'T+3m: Update digital signs with detour route maps to West Station.',
          'T+5m: Mobilize standby shuttle buses from Lot D.',
          'T+10m: Deploy volunteer line managers along walking detour paths.'
        ];
        alternativeActions = [
          'Negotiate with local transit authorities for extended train service on Line 2.',
          'Open lower concourse stadium seats for post-match entertainment to slow fan egress rates.'
        ];
      } else if (scenarioName.toLowerCase().includes('power') || scenarioName.toLowerCase().includes('grid') || scenarioName.toLowerCase().includes('outage')) {
        situationSummary = 'Partial power grid failure in the West Stand sector, shutting down concession boards, corridor lights, and gate validators.';
        riskAssessment = 'Darkness in stairwells leading to fall accidents, inability of fans to complete purchases, scanner delays causing gate backlogs, and communication drops.';
        recommendations = [
          'Trigger auxiliary backup diesel generators for West Stand emergency lighting immediately.',
          'Switch gate turnstile scanners to offline backup battery mode (operates up to 4 hours).',
          'Deploy volunteer wardens with megaphones and high-power flashlights to stand exits.'
        ];
        priority = 'High';
        expectedImpact = 'Restores essential safety lighting within 30 seconds. Prevents gate flow delays. Maintains 100% security screening compliance.';
        reasoning = 'Redundant generator switching prevents local dark spots. Offline scanner caching guarantees security screening continuity.';
        timeline = [
          'T-0: Automated sensor signals power loss. Alert triggered.',
          'T+30s: Emergency batteries engage for pathway lights and gates.',
          'T+2m: Generators start and stabilize. Emergency power restored.',
          'T+5m: Technical staff dispatched to check main breaker W-3.'
        ];
        alternativeActions = [
          'Manually verify tickets with hand-scanners if battery banks fail.',
          'Move volunteers from other sectors to assist in manual lighting sweeps.'
        ];
      } else {
        situationSummary = `Analysis of scenario: ${scenarioName}. Telemetry checks confirm attendance is at ${stadiumState.attendance} with ${stadiumState.activeVolunteers} volunteers active.`;
        riskAssessment = 'Potential delays in resource allocation, minor crowd flow drops, and coordination lag.';
        recommendations = [
          'Broadcast situational briefing to all active volunteer channels.',
          'Verify standby levels for paramedic units.',
          'Review transport arrival countdown boards.'
        ];
        priority = 'Medium';
        expectedImpact = 'Increases coordination awareness. Resolves minor anomalies within 10 minutes.';
        reasoning = 'Current telemetry displays low general system stress. Standard operating protocols apply.';
        timeline = [
          'T-0: Notify relevant sector supervisors.',
          'T+5m: Review secondary camera feeds.',
          'T+15m: Log resolution details in incident database.'
        ];
        alternativeActions = [
          'Request secondary update from regional transport center.',
          'Redeploy 2 volunteers to info booths.'
        ];
      }

      return NextResponse.json({
        scenarioName,
        situationSummary,
        riskAssessment,
        recommendations,
        priority,
        expectedImpact,
        confidence,
        reasoning,
        timeline,
        alternativeActions,
        timestamp: new Date().toISOString()
      });
    }

  } catch (err: any) {
    console.error('Analyze API Error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
