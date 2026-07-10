'useContext';
'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { StadiumState, Incident, Volunteer, MedicalResponder, Alert, AccessibilitySettings, ChatMessage, DecisionEngineResult } from '../types';
import { generateInitialStadiumState, runSimulationStep, ASSISTANT_ROLES } from '../utils/mockDataGenerator';

interface StadiumContextType {
  state: StadiumState;
  accessibility: AccessibilitySettings;
  activeTab: string;
  chatHistory: Record<string, ChatMessage[]>;
  isVoiceActive: boolean;
  activeAnalysis: DecisionEngineResult | null;
  isAnalyzing: boolean;
  activeNotification: Alert | null;
  setActiveTab: (tab: string) => void;
  updateAccessibility: (settings: Partial<AccessibilitySettings>) => void;
  deployVolunteer: (volunteerId: string, incidentId: string) => void;
  deployMedical: (responderId: string, incidentId: string) => void;
  resolveIncident: (incidentId: string) => void;
  escalateIncident: (incidentId: string) => void;
  acknowledgeAlert: (alertId: string) => void;
  triggerCriticalAlert: (message: string, type: Alert['type']) => void;
  sendChatMessage: (roleId: string, message: string) => Promise<void>;
  runScenarioAnalysis: (scenarioName: string, description: string) => Promise<void>;
  clearAnalysis: () => void;
  dismissNotification: () => void;
  speakText: (text: string) => void;
}

const StadiumContext = createContext<StadiumContextType | undefined>(undefined);

export const StadiumProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<StadiumState>(() => generateInitialStadiumState());
  const [accessibility, setAccessibility] = useState<AccessibilitySettings>({
    voiceMode: false,
    highContrast: false,
    textSize: 'medium',
    simpleLanguage: false
  });
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [chatHistory, setChatHistory] = useState<Record<string, ChatMessage[]>>(() => {
    const initialHistories: Record<string, ChatMessage[]> = {};
    ASSISTANT_ROLES.forEach(r => {
      initialHistories[r.id] = [
        {
          id: `msg-welcome-${r.id}`,
          role: 'assistant',
          content: `Welcome to FIFA 2026 Stadium Operations. I am your specialized ${r.name}. How can I assist you in securing, coordinating, or optimizing our stadium operations today?`,
          timestamp: new Date().toISOString()
        }
      ];
    });
    return initialHistories;
  });
  const [isVoiceActive, setIsVoiceActive] = useState<boolean>(false);
  const [activeAnalysis, setActiveAnalysis] = useState<DecisionEngineResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [activeNotification, setActiveNotification] = useState<Alert | null>(null);

  // Speech synthesis helper
  const speakText = (text: string) => {
    if (!accessibility.voiceMode || typeof window === 'undefined' || !window.speechSynthesis) return;
    window.speechSynthesis.cancel(); // Stop any currently speaking speech
    
    // Clean text from markdown patterns
    const cleanText = text.replace(/[*#_`~]/g, '');
    
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.05;
    window.speechSynthesis.speak(utterance);
  };

  // 1. Simulation loop (Ticking every 6 seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      setState(prev => runSimulationStep(prev));
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  // 2. Alert listener to show toast notifications
  useEffect(() => {
    const unacknowledged = state.alerts.filter(a => !a.acknowledged && a.severity !== 'Info');
    if (unacknowledged.length > 0) {
      // Find the most recent unacknowledged warning/critical alert
      const sorted = [...unacknowledged].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
      setActiveNotification(sorted[0]);
      
      // Auto-speak critical alerts if voiceMode is on
      if (accessibility.voiceMode) {
        speakText(`Attention: ${sorted[0].message}`);
      }
    }
  }, [state.alerts]);

  // Accessibility update
  const updateAccessibility = (newSettings: Partial<AccessibilitySettings>) => {
    setAccessibility(prev => {
      const updated = { ...prev, ...newSettings };
      
      // Handle speech cancellation when voiceMode is toggled off
      if (prev.voiceMode && !updated.voiceMode && typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      
      return updated;
    });
  };

  // Dispatch volunteer
  const deployVolunteer = (volunteerId: string, incidentId: string) => {
    setState(prev => {
      const incident = prev.incidents.find(i => i.id === incidentId);
      const updatedVolunteers = prev.volunteers.map(v => {
        if (v.id === volunteerId) {
          return {
            ...v,
            status: 'On Mission' as const,
            assignedIncidentId: incidentId
          };
        }
        return v;
      });

      const updatedIncidents = prev.incidents.map(i => {
        if (i.id === incidentId) {
          return {
            ...i,
            status: 'Dispatched' as const,
            assignedResponderId: volunteerId,
            responseHistory: [...i.responseHistory, `Volunteer ${volunteerId} dispatched to ${incident?.location.label}.`]
          };
        }
        return i;
      });

      return {
        ...prev,
        volunteers: updatedVolunteers,
        incidents: updatedIncidents
      };
    });

    speakText(`Volunteer assigned and dispatched to incident location.`);
  };

  // Dispatch Medical responder
  const deployMedical = (responderId: string, incidentId: string) => {
    setState(prev => {
      const incident = prev.incidents.find(i => i.id === incidentId);
      const updatedMedics = prev.medicalResponders.map(m => {
        if (m.id === responderId) {
          return {
            ...m,
            status: 'Responding' as const,
            assignedIncidentId: incidentId
          };
        }
        return m;
      });

      const updatedIncidents = prev.incidents.map(i => {
        if (i.id === incidentId) {
          return {
            ...i,
            status: 'Dispatched' as const,
            assignedResponderId: responderId,
            responseHistory: [...i.responseHistory, `Medical Unit ${responderId} dispatched to ${incident?.location.label}.`]
          };
        }
        return i;
      });

      return {
        ...prev,
        medicalResponders: updatedMedics,
        incidents: updatedIncidents
      };
    });

    speakText(`Medical response unit dispatched.`);
  };

  // Resolve incident
  const resolveIncident = (incidentId: string) => {
    setState(prev => {
      const updatedIncidents = prev.incidents.map(i => {
        if (i.id === incidentId) {
          return {
            ...i,
            status: 'Resolved' as const,
            responseHistory: [...i.responseHistory, `Incident marked as RESOLVED by Operations Command.`]
          };
        }
        return i;
      });

      // Free up any volunteers/medics assigned
      const updatedVolunteers = prev.volunteers.map(v => {
        if (v.assignedIncidentId === incidentId) {
          return { ...v, status: 'Available' as const, assignedIncidentId: undefined };
        }
        return v;
      });

      const updatedMedics = prev.medicalResponders.map(m => {
        if (m.assignedIncidentId === incidentId) {
          return { ...m, status: 'Ready' as const, assignedIncidentId: undefined };
        }
        return m;
      });

      return {
        ...prev,
        incidents: updatedIncidents,
        volunteers: updatedVolunteers,
        medicalResponders: updatedMedics
      };
    });

    speakText(`Incident resolved and responder units returned to standby.`);
  };

  // Escalate incident
  const escalateIncident = (incidentId: string) => {
    setState(prev => {
      const updatedIncidents = prev.incidents.map(i => {
        if (i.id === incidentId) {
          return {
            ...i,
            status: 'Escalated' as const,
            severity: 'Critical' as const,
            responseHistory: [...i.responseHistory, `Incident ESCALATED to Local Emergency Authorities.`]
          };
        }
        return i;
      });
      return { ...prev, incidents: updatedIncidents };
    });

    speakText(`Incident escalated to local authorities.`);
  };

  // Acknowledge alert
  const acknowledgeAlert = (alertId: string) => {
    setState(prev => {
      const updatedAlerts = prev.alerts.map(a => {
        if (a.id === alertId) {
          return {
            ...a,
            acknowledged: true,
            acknowledgedBy: 'Operations Command'
          };
        }
        return a;
      });
      return { ...prev, alerts: updatedAlerts };
    });

    if (activeNotification?.id === alertId) {
      setActiveNotification(null);
    }
  };

  // Trigger custom critical alert
  const triggerCriticalAlert = (message: string, type: Alert['type']) => {
    const newAlert: Alert = {
      id: `ALT-${Date.now()}`,
      type,
      severity: 'Critical',
      message,
      timestamp: new Date().toISOString(),
      acknowledged: false
    };

    setState(prev => ({
      ...prev,
      alerts: [newAlert, ...prev.alerts]
    }));
  };

  // Send message to Gemini proxy
  const sendChatMessage = async (roleId: string, messageText: string) => {
    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}-user`,
      role: 'user',
      content: messageText,
      timestamp: new Date().toISOString()
    };

    // Optimistically update chat history
    setChatHistory(prev => ({
      ...prev,
      [roleId]: [...(prev[roleId] || []), userMsg]
    }));

    // Generate loading assistant message
    const assistantLoadingMsgId = `msg-${Date.now()}-assistant-loading`;
    const loadingMsg: ChatMessage = {
      id: assistantLoadingMsgId,
      role: 'assistant',
      content: 'Thinking...',
      timestamp: new Date().toISOString()
    };

    setChatHistory(prev => ({
      ...prev,
      [roleId]: [...(prev[roleId] || []), loadingMsg]
    }));

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          roleId,
          message: messageText,
          stadiumState: state,
          chatHistory: chatHistory[roleId] || []
        })
      });

      if (!response.ok) {
        throw new Error('API server error');
      }

      const data = await response.json();
      
      // Update loading message with official Gemini response
      setChatHistory(prev => {
        const list = [...(prev[roleId] || [])];
        const idx = list.findIndex(m => m.id === assistantLoadingMsgId);
        if (idx !== -1) {
          list[idx] = {
            id: `msg-${Date.now()}-assistant`,
            role: 'assistant',
            content: data.content,
            timestamp: new Date().toISOString(),
            reasoning: data.reasoning,
            confidence: data.confidence,
            priority: data.priority,
            expectedImpact: data.expectedImpact,
            nextAction: data.nextAction
          };
        }
        return { ...prev, [roleId]: list };
      });

      speakText(data.content);

    } catch (err) {
      console.error('Gemini chat error', err);
      // Fallback response if API fails
      setChatHistory(prev => {
        const list = [...(prev[roleId] || [])];
        const idx = list.findIndex(m => m.id === assistantLoadingMsgId);
        if (idx !== -1) {
          list[idx] = {
            id: `msg-${Date.now()}-assistant-err`,
            role: 'assistant',
            content: `I received your request: "${messageText}". However, the central Gemini secure API is currently unreachable. Based on direct telemetry: Attendance is at ${state.attendance} and there are ${state.incidents.filter(i => i.status !== 'Resolved').length} active incidents. Please resolve standard alerts.`,
            timestamp: new Date().toISOString(),
            reasoning: 'API failover mode triggered. Reading static local dashboard state values directly.',
            confidence: 100,
            priority: 'Medium',
            expectedImpact: 'Temporary offline reasoning capabilities.',
            nextAction: 'Check local dashboard metrics or retry server link.'
          };
        }
        return { ...prev, [roleId]: list };
      });
      speakText("Connection failed. Operating in offline local reasoning mode.");
    }
  };

  // Run scenario analysis
  const runScenarioAnalysis = async (scenarioName: string, description: string) => {
    setIsAnalyzing(true);
    setActiveAnalysis(null);

    try {
      const response = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          scenarioName,
          description,
          stadiumState: state
        })
      });

      if (!response.ok) {
        throw new Error('API server error');
      }

      const data = await response.json();
      setActiveAnalysis(data);

      if (accessibility.voiceMode) {
        speakText(`Analysis complete for scenario ${scenarioName}. Priority assessed as ${data.priority}. Recommended action: ${data.recommendations[0]}`);
      }

    } catch (err) {
      console.error('Scenario analysis error', err);
      // Fallback mock structured analysis
      const fallbackResult: DecisionEngineResult = {
        scenarioName,
        situationSummary: `Simulated Analysis for: ${scenarioName}. Description: ${description}. Central AI module reported communication error. Fallback parser active.`,
        riskAssessment: 'High risk of traffic congestion and gate queues. Secondary risks: Volunteer fatigue and response delay.',
        recommendations: [
          'Direct overflow crowds to adjacent public walkways.',
          'Display real-time traffic notices on highway signs 2 miles out.',
          'Deploy secondary volunteer squad for direct signage coordination.'
        ],
        priority: 'High',
        expectedImpact: 'Resolve parking congestion in 15 minutes, reduce gate line hold times by 30%.',
        confidence: 85,
        reasoning: 'Calculated using current parking lot rates (VIP: 93%, Lot B: 99%) and active scanner outages.',
        timeline: [
          'T-0: Direct signage update on Metro platform boards.',
          'T+5m: Reroute buses via East Sector.',
          'T+15m: Open auxiliary parking zone C.'
        ],
        alternativeActions: [
          'Delay match kickoff by 10 minutes (Extreme fallback).',
          'Deploy transit buses on stadium peripheral loop.'
        ],
        timestamp: new Date().toISOString()
      };

      setActiveAnalysis(fallbackResult);
      speakText(`Analysis compiled using local rule-based intelligence.`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const clearAnalysis = () => {
    setActiveAnalysis(null);
  };

  const dismissNotification = () => {
    if (activeNotification) {
      acknowledgeAlert(activeNotification.id);
    }
    setActiveNotification(null);
  };

  return (
    <StadiumContext.Provider value={{
      state,
      accessibility,
      activeTab,
      chatHistory,
      isVoiceActive,
      activeAnalysis,
      isAnalyzing,
      activeNotification,
      setActiveTab,
      updateAccessibility,
      deployVolunteer,
      deployMedical,
      resolveIncident,
      escalateIncident,
      acknowledgeAlert,
      triggerCriticalAlert,
      sendChatMessage,
      runScenarioAnalysis,
      clearAnalysis,
      dismissNotification,
      speakText
    }}>
      {children}
    </StadiumContext.Provider>
  );
};

export const useStadium = () => {
  const context = useContext(StadiumContext);
  if (context === undefined) {
    throw new Error('useStadium must be used within a StadiumProvider');
  }
  return context;
};
