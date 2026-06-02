// =============================================================
// CrowdPulse Emergency State Store
// Lightweight reactive store using React context
// =============================================================

import { createContext, useContext, useReducer, useCallback } from 'react';
import { INITIAL_EMERGENCIES, AMBULANCES, HOSPITALS, DASHBOARD_STATS, ACTIVITY_LOG } from './mockData';
import { processEmergency } from './aiAgents';

const EmergencyContext = createContext(null);

const initialState = {
  emergencies: INITIAL_EMERGENCIES,
  ambulances: AMBULANCES,
  hospitals: HOSPITALS,
  stats: DASHBOARD_STATS,
  activityLog: ACTIVITY_LOG,
  notifications: [],
  selectedEmergency: null,
  aiProcessing: false,
  lastAIResult: null,
};

function emergencyReducer(state, action) {
  switch (action.type) {
    case 'ADD_EMERGENCY': {
      const newEmergency = {
        ...action.payload,
        id: `EM-${Date.now().toString(36).toUpperCase()}`,
        status: 'pending',
        reportedAt: new Date().toISOString(),
        assignedAmbulance: null,
        assignedHospital: null,
        eta: null,
      };
      return {
        ...state,
        emergencies: [newEmergency, ...state.emergencies],
        stats: {
          ...state.stats,
          totalEmergencies: state.stats.totalEmergencies + 1,
          activeNow: state.stats.activeNow + 1,
        },
        activityLog: [
          {
            id: Date.now(),
            time: 'Just now',
            event: `New emergency reported: ${action.payload.type}`,
            type: 'emergency',
            severity: action.payload.severity || 'high',
            icon: '🆘',
          },
          ...state.activityLog,
        ],
      };
    }

    case 'PROCESS_EMERGENCY': {
      const { emergencyId, result } = action.payload;
      const updatedEmergencies = state.emergencies.map((em) => {
        if (em.id === emergencyId) {
          return {
            ...em,
            status: 'dispatched',
            aiAnalysis: result.analysis,
            assignedAmbulance: result.dispatch.success ? result.dispatch.ambulance.id : null,
            assignedHospital: result.hospital.success ? result.hospital.hospital.id : null,
            eta: result.dispatch.success ? result.dispatch.eta : null,
            severity: result.analysis.severityScore >= 8 ? 'critical' : result.analysis.severityScore >= 6 ? 'high' : 'medium',
          };
        }
        return em;
      });

      // Update ambulance status
      const updatedAmbulances = state.ambulances.map((amb) => {
        if (result.dispatch.success && amb.id === result.dispatch.ambulance.id) {
          return { ...amb, status: 'en-route' };
        }
        return amb;
      });

      // Update hospital beds
      const updatedHospitals = state.hospitals.map((hosp) => {
        if (result.hospital.success && hosp.id === result.hospital.hospital.id) {
          return {
            ...hosp,
            availableBeds: Math.max(0, hosp.availableBeds - 1),
            icuAvailable:
              result.analysis.severityScore >= 8
                ? Math.max(0, hosp.icuAvailable - 1)
                : hosp.icuAvailable,
          };
        }
        return hosp;
      });

      const newLogs = [];
      if (result.dispatch.success) {
        newLogs.push({
          id: Date.now() + 1,
          time: 'Just now',
          event: `Ambulance ${result.dispatch.ambulance.vehicleNumber} dispatched`,
          type: 'dispatch',
          severity: 'info',
          icon: '🚑',
        });
      }
      if (result.hospital.success) {
        newLogs.push({
          id: Date.now() + 2,
          time: 'Just now',
          event: `${result.hospital.hospital.name} alerted for incoming patient`,
          type: 'hospital',
          severity: 'info',
          icon: '🏥',
        });
      }

      return {
        ...state,
        emergencies: updatedEmergencies,
        ambulances: updatedAmbulances,
        hospitals: updatedHospitals,
        lastAIResult: result,
        stats: {
          ...state.stats,
          ambulancesActive: updatedAmbulances.filter(
            (a) => a.status === 'en-route'
          ).length + updatedAmbulances.filter((a) => a.status === 'available').length,
        },
        activityLog: [...newLogs, ...state.activityLog],
      };
    }

    case 'SET_AI_PROCESSING':
      return { ...state, aiProcessing: action.payload };

    case 'SELECT_EMERGENCY':
      return { ...state, selectedEmergency: action.payload };

    case 'ADD_NOTIFICATION':
      return {
        ...state,
        notifications: [action.payload, ...state.notifications].slice(0, 20),
      };

    case 'DISMISS_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter((n) => n.id !== action.payload),
      };

    case 'UPDATE_EMERGENCY_STATUS': {
      const { id, status } = action.payload;
      return {
        ...state,
        emergencies: state.emergencies.map((em) =>
          em.id === id ? { ...em, status } : em
        ),
        activityLog: [
          {
            id: Date.now(),
            time: 'Just now',
            event: `Emergency ${id} status → ${status}`,
            type: 'status',
            severity: status === 'resolved' ? 'success' : 'info',
            icon: status === 'resolved' ? '✅' : '🔄',
          },
          ...state.activityLog,
        ],
        stats: {
          ...state.stats,
          activeNow:
            status === 'resolved'
              ? Math.max(0, state.stats.activeNow - 1)
              : state.stats.activeNow,
          resolvedToday:
            status === 'resolved'
              ? state.stats.resolvedToday + 1
              : state.stats.resolvedToday,
        },
      };
    }

    case 'ACCEPT_DRIVER_REQUEST': {
      const { ambulanceId, emergencyId } = action.payload;
      return {
        ...state,
        ambulances: state.ambulances.map((a) =>
          a.id === ambulanceId ? { ...a, status: 'en-route' } : a
        ),
        emergencies: state.emergencies.map((em) =>
          em.id === emergencyId ? { ...em, status: 'en-route' } : em
        ),
        activityLog: [
          {
            id: Date.now(),
            time: 'Just now',
            event: `Driver accepted emergency ${emergencyId}`,
            type: 'driver',
            severity: 'success',
            icon: '✅',
          },
          ...state.activityLog,
        ],
      };
    }

    default:
      return state;
  }
}

export function EmergencyProvider({ children }) {
  const [state, dispatch] = useReducer(emergencyReducer, initialState);

  const submitEmergency = useCallback(
    (emergencyData) => {
      // Add the emergency
      dispatch({ type: 'ADD_EMERGENCY', payload: emergencyData });

      // Simulate AI processing
      dispatch({ type: 'SET_AI_PROCESSING', payload: true });

      const newId = `EM-${Date.now().toString(36).toUpperCase()}`;
      const fullEmergency = {
        ...emergencyData,
        id: newId,
      };

      // Process through AI agents with simulated delay
      setTimeout(() => {
        const result = processEmergency(fullEmergency);
        dispatch({
          type: 'PROCESS_EMERGENCY',
          payload: { emergencyId: newId, result },
        });
        dispatch({ type: 'SET_AI_PROCESSING', payload: false });

        // Generate UI notifications
        result.alerts.alerts.forEach((alert, i) => {
          setTimeout(() => {
            dispatch({
              type: 'ADD_NOTIFICATION',
              payload: {
                id: alert.id,
                title: alert.type === 'escalation' ? '⚠️ Critical Escalation' : `📡 ${alert.target}`,
                message: alert.message,
                type:
                  alert.priority === 'P0' || alert.priority === 'P1'
                    ? 'danger'
                    : 'info',
                timestamp: new Date(),
              },
            });
          }, (i + 1) * 800);
        });
      }, 2000 + Math.random() * 1500);
    },
    []
  );

  return (
    <EmergencyContext.Provider value={{ state, dispatch, submitEmergency }}>
      {children}
    </EmergencyContext.Provider>
  );
}

export function useEmergency() {
  const ctx = useContext(EmergencyContext);
  if (!ctx) throw new Error('useEmergency must be inside EmergencyProvider');
  return ctx;
}
