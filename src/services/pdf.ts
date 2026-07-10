import { jsPDF } from 'jspdf';
import { DecisionEngineResult, Incident } from '../types';

export const exportAnalysisToPDF = (result: DecisionEngineResult) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const margin = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - 2 * margin;
  let cursorY = 20;

  // 1. Header Block
  doc.setFillColor(8, 10, 15); // Dark blue header background
  doc.rect(0, 0, pageWidth, 40, 'F');

  doc.setTextColor(41, 121, 255); // Electric Blue
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('STADIUMMIND AI OPERATIONS OS', margin, 18);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.text('FIFA WORLD CUP 2026 COMMAND REPORT', margin, 26);

  doc.setFontSize(9);
  doc.setFont('Helvetica', 'normal');
  doc.text(`Generated: ${new Date(result.timestamp).toLocaleString()}`, pageWidth - margin - 60, 26);

  cursorY = 50;

  // Helper to add sections with safe Y height calculations
  const addParagraph = (title: string, text: string) => {
    if (cursorY > 260) {
      doc.addPage();
      cursorY = 20;
    }

    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(41, 121, 255);
    doc.text(title.toUpperCase(), margin, cursorY);
    cursorY += 6;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(40, 40, 40);
    
    const lines = doc.splitTextToSize(text, contentWidth);
    doc.text(lines, margin, cursorY);
    cursorY += (lines.length * 5) + 8;
  };

  // 2. Scenario Title
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(0, 0, 0);
  doc.text(`SCENARIO: ${result.scenarioName}`, margin, cursorY);
  cursorY += 10;

  // Metadata Table
  doc.setDrawColor(200, 200, 200);
  doc.setFillColor(245, 245, 245);
  doc.rect(margin, cursorY, contentWidth, 16, 'FD');
  
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.text('ASSESSMENT PRIORITY:', margin + 4, cursorY + 6);
  doc.text('CONFIDENCE SCORE:', margin + (contentWidth / 2) + 4, cursorY + 6);

  // Priority color
  if (result.priority === 'Critical' || result.priority === 'High') {
    doc.setTextColor(220, 20, 60);
  } else {
    doc.setTextColor(0, 150, 80);
  }
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(10);
  doc.text(result.priority.toUpperCase(), margin + 45, cursorY + 6);

  doc.setTextColor(0, 0, 0);
  doc.text(`${result.confidence}%`, margin + (contentWidth / 2) + 45, cursorY + 6);

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(120, 120, 120);
  doc.text(`Impact Scope: ${result.expectedImpact}`, margin + 4, cursorY + 12);
  
  cursorY += 24;

  // 3. Narrative Blocks
  addParagraph('Situation Summary', result.situationSummary);
  addParagraph('Risk Assessment & Threat Vectors', result.riskAssessment);
  addParagraph('Technical AI Reasoning', result.reasoning);

  // 4. Action Recommendations (Numbered)
  if (cursorY > 250) {
    doc.addPage();
    cursorY = 20;
  }
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(41, 121, 255);
  doc.text('RECOMMENDED ACTION PROTOCOLS', margin, cursorY);
  cursorY += 6;

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(40, 40, 40);
  result.recommendations.forEach((rec, idx) => {
    const lines = doc.splitTextToSize(`${idx + 1}. ${rec}`, contentWidth);
    doc.text(lines, margin, cursorY);
    cursorY += (lines.length * 5) + 3;
  });
  cursorY += 6;

  // 5. Timeline Execution Steps
  if (cursorY > 250) {
    doc.addPage();
    cursorY = 20;
  }
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(41, 121, 255);
  doc.text('STABILIZATION EXECUTION TIMELINE', margin, cursorY);
  cursorY += 6;

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(40, 40, 40);
  result.timeline.forEach(step => {
    const lines = doc.splitTextToSize(`- ${step}`, contentWidth);
    doc.text(lines, margin, cursorY);
    cursorY += (lines.length * 5) + 3;
  });
  cursorY += 6;

  // 6. Alternative Options
  if (cursorY > 255) {
    doc.addPage();
    cursorY = 20;
  }
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(41, 121, 255);
  doc.text('ALTERNATIVE REASONING PATHS', margin, cursorY);
  cursorY += 6;

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(40, 40, 40);
  result.alternativeActions.forEach(alt => {
    const lines = doc.splitTextToSize(`* ${alt}`, contentWidth);
    doc.text(lines, margin, cursorY);
    cursorY += (lines.length * 5) + 3;
  });

  // Footer on all pages
  const pageCount = (doc.internal as any).pages.length - 1;
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150, 150, 150);
    doc.text(
      `CONFIDENTIAL - FIFA WC 2026 STADIUM OPERATIONS SYSTEM - PAGE ${i} OF ${pageCount}`,
      margin,
      doc.internal.pageSize.getHeight() - 10
    );
  }

  // Download PDF
  const cleanName = result.scenarioName.toLowerCase().replace(/[^a-z0-9]/g, '_');
  doc.save(`stadiummind_analysis_${cleanName}.pdf`);
};

export const exportIncidentToPDF = (incident: Incident) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const margin = 20;
  const pageWidth = doc.internal.pageSize.getWidth();
  const contentWidth = pageWidth - 2 * margin;
  let cursorY = 50;

  // Header Banner
  doc.setFillColor(255, 23, 68); // Crimson Red for incident logs
  doc.rect(0, 0, pageWidth, 40, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(15);
  doc.text('INCIDENT DEPLOYMENT RECORD', margin, 18);
  
  doc.setFontSize(11);
  doc.text(`INCIDENT ID: ${incident.id}`, margin, 26);
  
  doc.setFontSize(9);
  doc.setFont('Helvetica', 'normal');
  doc.text(`Logged: ${new Date(incident.timestamp).toLocaleString()}`, pageWidth - margin - 60, 26);

  // Status and Severity Cards
  doc.setFillColor(245, 245, 245);
  doc.setDrawColor(200, 200, 200);
  doc.rect(margin, cursorY, contentWidth, 20, 'FD');

  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(80, 80, 80);
  doc.text('INCIDENT CATEGORY:', margin + 4, cursorY + 6);
  doc.text('SEVERITY ASSESSMENT:', margin + 4, cursorY + 14);
  doc.text('RESOLUTION STATUS:', margin + (contentWidth / 2) + 4, cursorY + 6);
  doc.text('ASSIGNED RESPONDER ID:', margin + (contentWidth / 2) + 4, cursorY + 14);

  doc.setTextColor(0, 0, 0);
  doc.text(incident.type, margin + 48, cursorY + 6);
  doc.text(incident.status, margin + (contentWidth / 2) + 48, cursorY + 6);
  doc.text(incident.assignedResponderId || 'NONE DISPATCHED', margin + (contentWidth / 2) + 48, cursorY + 14);

  if (incident.severity === 'Critical' || incident.severity === 'High') {
    doc.setTextColor(220, 20, 60);
  } else {
    doc.setTextColor(255, 165, 0);
  }
  doc.text(incident.severity, margin + 48, cursorY + 14);

  cursorY += 30;

  // Narratives helper
  const addSection = (title: string, content: string) => {
    doc.setFont('Helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(255, 23, 68);
    doc.text(title.toUpperCase(), margin, cursorY);
    cursorY += 6;

    doc.setFont('Helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(40, 40, 40);
    const lines = doc.splitTextToSize(content, contentWidth);
    doc.text(lines, margin, cursorY);
    cursorY += (lines.length * 5) + 8;
  };

  addSection('Incident Location Summary', `Zone Sector: ${incident.location.label} (Coordinates: X-${incident.location.x}%, Y-${incident.location.y}%)`);
  addSection('AI Incident Summary & Telemetry', incident.aiSummary);
  addSection('AI Recommended Action Steps', incident.suggestedAction);

  // Response History Log
  doc.setFont('Helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(255, 23, 68);
  doc.text('DEPLOYMENT AUDIT HISTORY LOG', margin, cursorY);
  cursorY += 6;

  doc.setFont('Helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(40, 40, 40);
  incident.responseHistory.forEach(log => {
    const lines = doc.splitTextToSize(`- ${log}`, contentWidth);
    doc.text(lines, margin, cursorY);
    cursorY += (lines.length * 5) + 3;
  });

  // Footer
  doc.setFontSize(8);
  doc.setTextColor(150, 150, 150);
  doc.text(
    `CONFIDENTIAL RECORD - FIFA WORLD CUP 2026 VENUE SECURITY COMMAND`,
    margin,
    doc.internal.pageSize.getHeight() - 10
  );

  doc.save(`incident_report_${incident.id}.pdf`);
};
