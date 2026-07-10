'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useStadium } from '../contexts/StadiumContext';
import { cn } from '../utils/cn';
import { ASSISTANT_ROLES } from '../utils/mockDataGenerator';
import {
  Send,
  Shield,
  HeartHandshake,
  HeartPulse,
  Smile,
  Cpu,
  Bus,
  ChevronDown,
  ChevronUp,
  BrainCircuit,
  Award,
  AlertOctagon,
  ArrowRight
} from 'lucide-react';

export const Assistants = () => {
  const { chatHistory, sendChatMessage, state } = useStadium();
  const [selectedRole, setSelectedRole] = useState(ASSISTANT_ROLES[0].id);
  const [inputMessage, setInputMessage] = useState('');
  const [expandedReasoning, setExpandedReasoning] = useState<Record<string, boolean>>({});
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeRole = ASSISTANT_ROLES.find(r => r.id === selectedRole) || ASSISTANT_ROLES[0];
  const activeMessages = chatHistory[selectedRole] || [];

  const getRoleIcon = (id: string, size = 18) => {
    switch (id) {
      case 'security': return <Shield size={size} />;
      case 'volunteer': return <HeartHandshake size={size} />;
      case 'medical': return <HeartPulse size={size} />;
      case 'fan': return <Smile size={size} />;
      case 'operations': return <Cpu size={size} />;
      case 'transport': return <Bus size={size} />;
      default: return <Cpu size={size} />;
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim()) return;

    const text = inputMessage;
    setInputMessage('');
    await sendChatMessage(selectedRole, text);
  };

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages.length]);

  const toggleReasoning = (msgId: string) => {
    setExpandedReasoning(prev => ({
      ...prev,
      [msgId]: !prev[msgId]
    }));
  };

  return (
    <div className="dashboard-grid animate-fade-in" style={{ width: '100%', height: 'calc(100vh - var(--header-height) - 10px)', gridTemplateRows: '1fr', gap: '20px', paddingBottom: '12px' }}>
      
      {/* Left panel: List of assistants */}
      <div className="panel" style={{ gridColumn: 'span 4', display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto' }}>
        <div className="panel-title">
          <BrainCircuit size={16} style={{ color: 'var(--accent-secondary)' }} />
          <span>Operations Agents</span>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {ASSISTANT_ROLES.map(role => {
            const isSelected = role.id === selectedRole;
            const history = chatHistory[role.id] || [];
            const lastMsg = history[history.length - 1];

            return (
              <button
                key={role.id}
                onClick={() => setSelectedRole(role.id)}
                className="btn btn-secondary"
                style={{
                  justifyContent: 'flex-start',
                  textAlign: 'left',
                  padding: '14px',
                  borderRadius: '12px',
                  borderColor: isSelected ? 'var(--accent-secondary)' : 'var(--panel-border)',
                  background: isSelected ? 'rgba(41, 121, 255, 0.05)' : 'transparent',
                  color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)'
                }}
              >
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', width: '100%' }}>
                  <div
                    style={{
                      width: '40px',
                      height: '40px',
                      borderRadius: '10px',
                      background: isSelected ? activeRole.avatarColor : 'rgba(255,255,255,0.04)',
                      color: isSelected ? '#000000' : 'var(--text-secondary)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center'
                    }}
                  >
                    {getRoleIcon(role.id, 20)}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontWeight: '600', fontSize: '0.88rem', color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)' }}>
                      {role.name}
                    </p>
                    <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                      {lastMsg ? lastMsg.content : role.description}
                    </p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right panel: Active Chat Window */}
      <div className="panel" style={{ gridColumn: 'span 8', display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
        
        {/* Chat Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', paddingBottom: '16px', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: '16px' }}>
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: activeRole.avatarColor,
              color: '#000000',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            {getRoleIcon(activeRole.id, 22)}
          </div>
          <div>
            <h3 style={{ fontSize: '1rem', fontWeight: 'bold' }}>{activeRole.name}</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{activeRole.description}</p>
          </div>
        </div>

        {/* Chat Message List */}
        <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', paddingRight: '6px', marginBottom: '16px' }}>
          {activeMessages.map((msg) => {
            const isUser = msg.role === 'user';
            const showReasoning = msg.reasoning && expandedReasoning[msg.id];
            
            return (
              <div
                key={msg.id}
                style={{
                  display: 'flex',
                  justifyContent: isUser ? 'flex-end' : 'flex-start',
                  width: '100%',
                  animation: 'fadeIn 0.2s ease-out'
                }}
              >
                <div
                  style={{
                    maxWidth: '85%',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '6px'
                  }}
                >
                  {/* Message Bubble */}
                  <div
                    style={{
                      background: isUser ? 'linear-gradient(135deg, var(--accent-secondary), rgba(41, 121, 255, 0.7))' : 'rgba(255, 255, 255, 0.03)',
                      border: `1px solid ${isUser ? 'transparent' : 'var(--panel-border)'}`,
                      padding: '12px 16px',
                      borderRadius: isUser ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                      color: 'var(--text-primary)',
                      fontSize: '0.88rem',
                      lineHeight: '1.4'
                    }}
                  >
                    {msg.content}
                  </div>

                  {/* AI Metadata & Collapsible Reasoning (Only for assistant messages with reasoning) */}
                  {!isUser && msg.reasoning && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      <button
                        onClick={() => toggleReasoning(msg.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--text-secondary)',
                          fontSize: '0.75rem',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer',
                          alignSelf: 'flex-start',
                          padding: '2px 6px',
                          borderRadius: '4px'
                        }}
                      >
                        {showReasoning ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                        <span>{showReasoning ? 'Hide AI Thought Process' : 'Show AI Thought Process & Telemetry'}</span>
                      </button>

                      {showReasoning && (
                        <div
                          style={{
                            background: 'rgba(0,0,0,0.2)',
                            border: '1px dashed var(--panel-border)',
                            borderRadius: '8px',
                            padding: '12px',
                            display: 'flex',
                            flexDirection: 'column',
                            gap: '10px',
                            animation: 'fadeIn 0.25s ease-out',
                            fontSize: '0.8rem'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.04)', paddingBottom: '6px' }}>
                            <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <Award size={12} /> Confidence: {msg.confidence}%
                            </span>
                            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                              <AlertOctagon size={12} style={{ color: 'var(--accent-danger)' }} /> Priority: {msg.priority}
                            </span>
                          </div>
                          
                          <div>
                            <p style={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 'bold' }}>Reasoning Logic</p>
                            <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic' }}>{msg.reasoning}</p>
                          </div>

                          <div>
                            <p style={{ color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.65rem', fontWeight: 'bold' }}>Expected Impact</p>
                            <p style={{ color: 'var(--text-secondary)' }}>{msg.expectedImpact}</p>
                          </div>

                          <div style={{ background: 'rgba(0, 230, 118, 0.04)', border: '1px solid rgba(0, 230, 118, 0.15)', padding: '6px 10px', borderRadius: '6px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <ArrowRight size={12} style={{ color: 'var(--accent-primary)' }} />
                            <span style={{ color: 'var(--accent-primary)', fontWeight: 'bold', fontSize: '0.75rem' }}>NEXT ACTION:</span>
                            <span style={{ color: 'var(--text-primary)' }}>{msg.nextAction}</span>
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', alignSelf: isUser ? 'flex-end' : 'flex-start' }}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input Console */}
        <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '10px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '14px' }}>
          <input
            type="text"
            className="form-input"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={`Ask the ${activeRole.name}...`}
            style={{ borderRadius: '10px', height: '44px', background: 'rgba(255,255,255,0.03)' }}
          />
          <button
            type="submit"
            disabled={!inputMessage.trim()}
            className="btn btn-primary"
            style={{ width: '44px', height: '44px', padding: '0', borderRadius: '10px' }}
            title="Send Message"
            aria-label="Send Message"
          >
            <Send size={16} />
          </button>
        </form>

      </div>

    </div>
  );
};
export default Assistants;
