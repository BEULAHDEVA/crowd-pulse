// =============================================================
// CrowdPulse AI Agent Simulation Layer
// Multi-Agent Decision System
// =============================================================

import { HOSPITALS, AMBULANCES, EMERGENCY_TYPES } from './mockData';

// --- Utility: Haversine Distance (km) ---
function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

// =============================================================
// AGENT 1: Priority Agent
// Analyzes emergency severity and assigns priority level
// =============================================================
export class PriorityAgent {
  static analyze(emergency) {
    const typeInfo = EMERGENCY_TYPES.find((t) => t.id === emergency.type);
    let score = 5.0; // Base score

    // Type severity multiplier
    if (typeInfo?.severity === 'critical') score += 3.0;
    else if (typeInfo?.severity === 'high') score += 2.0;
    else score += 1.0;

    // Description keyword analysis
    const criticalKeywords = ['unconscious', 'not breathing', 'cardiac arrest', 'severe bleeding', 'trapped', 'blue', 'cyanosis', 'chest pain', 'stroke'];
    const highKeywords = ['breathing difficulty', 'fracture', 'burn', 'multiple', 'child', 'elderly', 'pregnant', 'head injury'];
    
    const desc = emergency.description?.toLowerCase() || '';
    criticalKeywords.forEach((k) => { if (desc.includes(k)) score += 0.5; });
    highKeywords.forEach((k) => { if (desc.includes(k)) score += 0.3; });

    // Cap at 10
    score = Math.min(10, Math.round(score * 10) / 10);

    let priorityLevel = 'P3';
    let urgency = 'Standard';
    if (score >= 8) { priorityLevel = 'P1'; urgency = 'Immediate'; }
    else if (score >= 6) { priorityLevel = 'P2'; urgency = 'Urgent'; }

    const riskFactors = [];
    if (desc.includes('child') || desc.includes('pediatric')) riskFactors.push('Pediatric Patient');
    if (desc.includes('elderly') || desc.includes('67') || desc.includes('age')) riskFactors.push('Age Factor');
    if (desc.includes('cardiac') || desc.includes('chest pain') || desc.includes('heart')) riskFactors.push('Cardiac History');
    if (desc.includes('trapped') || desc.includes('entrapped')) riskFactors.push('Entrapped Patient');
    if (desc.includes('multiple') || desc.includes('collision')) riskFactors.push('Multiple Casualties');
    if (desc.includes('bleeding') || desc.includes('blood')) riskFactors.push('Active Bleeding');
    if (desc.includes('unconscious') || desc.includes('not responding')) riskFactors.push('Loss of Consciousness');
    if (desc.includes('blue') || desc.includes('cyanosis')) riskFactors.push('Cyanosis');
    if (riskFactors.length === 0) riskFactors.push('Standard Assessment');

    return {
      severityScore: score,
      priorityLevel,
      urgency,
      riskFactors,
      recommendedAction: PriorityAgent._getRecommendation(emergency.type, score),
      timestamp: new Date().toISOString(),
      agentId: 'PRIORITY-AGENT-v2',
    };
  }

  static _getRecommendation(type, score) {
    const recommendations = {
      cardiac: 'Immediate ALS dispatch with cardiac protocol. Prepare defibrillator.',
      accident: 'Deploy ALS unit. Alert trauma center. Consider fire rescue if entrapment.',
      fire: 'Coordinate with fire department. Deploy MICU for potential burn victims.',
      breathing: 'BLS dispatch with respiratory equipment. Prepare nebulizer and oxygen.',
      stroke: 'Immediate ALS dispatch. Alert stroke center. Time-critical intervention.',
      trauma: 'ALS dispatch with trauma protocol. Prepare blood products at hospital.',
      poisoning: 'BLS dispatch with antidote kit. Contact poison control center.',
      burn: 'ALS dispatch. Alert burn unit. Prepare for fluid resuscitation.',
      fall: 'BLS dispatch. Immobilize spine if head/neck involved.',
      other: 'BLS dispatch for assessment. Upgrade if needed on-site.',
    };
    let rec = recommendations[type] || recommendations.other;
    if (score >= 9) rec = '🔴 CRITICAL: ' + rec;
    return rec;
  }
}

// =============================================================
// AGENT 2: Dispatch Agent
// Selects nearest available ambulance based on type & distance
// =============================================================
export class DispatchAgent {
  static findBestAmbulance(emergency, allAmbulances = AMBULANCES) {
    const analysis = PriorityAgent.analyze(emergency);
    const available = allAmbulances.filter((a) => a.status === 'available');

    if (available.length === 0) {
      return {
        success: false,
        message: 'No ambulances currently available. Escalating to control room.',
        agentId: 'DISPATCH-AGENT-v2',
      };
    }

    // Score each ambulance
    const scored = available.map((amb) => {
      const distance = haversineDistance(
        emergency.lat, emergency.lng, amb.lat, amb.lng
      );
      let score = 100;

      // Distance penalty (lower = better)
      score -= distance * 10;

      // Type bonus
      if (analysis.severityScore >= 8) {
        if (amb.type === 'MICU') score += 30;
        else if (amb.type === 'ALS') score += 20;
      } else if (analysis.severityScore >= 6) {
        if (amb.type === 'ALS') score += 15;
        else if (amb.type === 'BLS') score += 10;
      } else {
        if (amb.type === 'BLS') score += 10;
      }

      // Fuel bonus
      score += (amb.fuelLevel / 100) * 5;

      // Equipment match
      if (emergency.type === 'cardiac' && amb.equipment.includes('Defibrillator')) score += 10;
      if (emergency.type === 'breathing' && amb.equipment.includes('Ventilator')) score += 10;

      const eta = Math.round((distance / 40) * 60); // 40 km/h city speed

      return { ...amb, score, distance: Math.round(distance * 10) / 10, eta };
    });

    scored.sort((a, b) => b.score - a.score);
    const best = scored[0];

    return {
      success: true,
      ambulance: best,
      eta: `${best.eta} min`,
      distance: `${best.distance} km`,
      reasoning: `Selected ${best.vehicleNumber} (${best.type}) — ${best.distance}km away, ETA ${best.eta} min. Fuel: ${best.fuelLevel}%.`,
      alternatives: scored.slice(1, 3),
      agentId: 'DISPATCH-AGENT-v2',
    };
  }
}

// =============================================================
// AGENT 3: Hospital Agent
// Finds best hospital based on specialty, availability, distance
// =============================================================
export class HospitalAgent {
  static findBestHospital(emergency, allHospitals = HOSPITALS) {
    const analysis = PriorityAgent.analyze(emergency);

    const specialtyMap = {
      cardiac: ['Cardiology', 'Cardiac Surgery', 'Emergency'],
      accident: ['Trauma', 'Orthopedics', 'Emergency'],
      fire: ['Burns', 'Emergency', 'Surgery'],
      breathing: ['Emergency', 'Pediatrics'],
      stroke: ['Neurology', 'Neurosurgery', 'Emergency'],
      trauma: ['Trauma', 'Surgery', 'Emergency'],
      poisoning: ['Toxicology', 'Emergency'],
      burn: ['Burns', 'Surgery', 'Emergency'],
      fall: ['Orthopedics', 'Emergency'],
      other: ['Emergency', 'General'],
    };

    const neededSpecialties = specialtyMap[emergency.type] || specialtyMap.other;

    const scored = allHospitals
      .filter((h) => h.status === 'operational' && h.availableBeds > 0)
      .map((hosp) => {
        const distance = haversineDistance(
          emergency.lat, emergency.lng, hosp.lat, hosp.lng
        );
        let score = 100;

        // Distance penalty
        score -= distance * 8;

        // Specialty match bonus
        const matchedSpecialties = hosp.specialties.filter((s) =>
          neededSpecialties.includes(s)
        );
        score += matchedSpecialties.length * 15;

        // Availability bonus
        score += (hosp.availableBeds / hosp.totalBeds) * 20;

        // ICU availability (critical cases)
        if (analysis.severityScore >= 8 && hosp.icuAvailable > 0) score += 25;
        if (analysis.severityScore >= 8 && hosp.icuAvailable === 0) score -= 30;

        // Ventilator availability
        if (hosp.ventilatorsAvailable > 0) score += 5;

        // Rating bonus
        score += hosp.rating * 3;

        return { ...hosp, score, distance: Math.round(distance * 10) / 10, matchedSpecialties };
      });

    scored.sort((a, b) => b.score - a.score);
    const best = scored[0];

    if (!best) {
      return {
        success: false,
        message: 'No suitable hospital found. Escalating to regional network.',
        agentId: 'HOSPITAL-AGENT-v2',
      };
    }

    return {
      success: true,
      hospital: best,
      distance: `${best.distance} km`,
      reasoning: `Selected ${best.name} — ${best.distance}km away. Specialties: ${best.matchedSpecialties.join(', ')}. Beds: ${best.availableBeds}/${best.totalBeds}. ICU: ${best.icuAvailable}/${best.icuBeds}.`,
      matchedSpecialties: best.matchedSpecialties,
      alternatives: scored.slice(1, 3),
      agentId: 'HOSPITAL-AGENT-v2',
    };
  }
}

// =============================================================
// AGENT 4: Alert Agent
// Generates notifications and escalation triggers
// =============================================================
export class AlertAgent {
  static generateAlerts(emergency, dispatch, hospital) {
    const analysis = PriorityAgent.analyze(emergency);
    const alerts = [];

    // Driver alert
    if (dispatch.success) {
      alerts.push({
        id: `alert-driver-${Date.now()}`,
        type: 'driver',
        target: dispatch.ambulance.driverName,
        message: `🚨 EMERGENCY DISPATCH: ${EMERGENCY_TYPES.find(t => t.id === emergency.type)?.label}. Location: ${emergency.address}. ETA: ${dispatch.eta}.`,
        priority: analysis.priorityLevel,
        timestamp: new Date().toISOString(),
        channel: 'push_notification',
      });
    }

    // Hospital alert
    if (hospital.success) {
      alerts.push({
        id: `alert-hospital-${Date.now()}`,
        type: 'hospital',
        target: hospital.hospital.name,
        message: `🏥 INCOMING PATIENT: ${EMERGENCY_TYPES.find(t => t.id === emergency.type)?.label}. Severity: ${analysis.severityScore}/10. Prepare: ${analysis.recommendedAction}`,
        priority: analysis.priorityLevel,
        timestamp: new Date().toISOString(),
        channel: 'system_alert',
      });
    }

    // Control room alert
    alerts.push({
      id: `alert-control-${Date.now()}`,
      type: 'control_room',
      target: 'Central Command',
      message: `📡 New ${analysis.priorityLevel} incident: ${emergency.id}. ${analysis.urgency} response required.`,
      priority: analysis.priorityLevel,
      timestamp: new Date().toISOString(),
      channel: 'dashboard',
    });

    // Critical escalation
    if (analysis.severityScore >= 9) {
      alerts.push({
        id: `alert-escalation-${Date.now()}`,
        type: 'escalation',
        target: 'Emergency Director',
        message: `⚠️ CRITICAL ESCALATION: Severity ${analysis.severityScore}/10. Automated backup protocol initiated.`,
        priority: 'P0',
        timestamp: new Date().toISOString(),
        channel: 'auto_call',
      });
    }

    return {
      alerts,
      totalSent: alerts.length,
      agentId: 'ALERT-AGENT-v2',
    };
  }
}

// =============================================================
// Orchestrator: Runs all agents in sequence
// =============================================================
export function processEmergency(emergencyData) {
  const analysis = PriorityAgent.analyze(emergencyData);
  const dispatch = DispatchAgent.findBestAmbulance(emergencyData);
  const hospital = HospitalAgent.findBestHospital(emergencyData);
  const alerts = AlertAgent.generateAlerts(emergencyData, dispatch, hospital);

  return {
    emergencyId: emergencyData.id || `EM-${Date.now()}`,
    analysis,
    dispatch,
    hospital,
    alerts,
    processedAt: new Date().toISOString(),
    responseTimeSec: Math.round(Math.random() * 3 + 1),
  };
}
