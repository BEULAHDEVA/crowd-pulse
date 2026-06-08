from typing import Dict, Any, List
from datetime import datetime

# Centralized in-memory state
state: Dict[str, Any] = {
    "emergencies": {},
    "responders": {
        "amb_01": {"type": "Ambulance", "status": "Available", "lat": 12.97, "lng": 77.59},
        "amb_02": {"type": "Ambulance", "status": "Available", "lat": 13.01, "lng": 77.62},
        "fire_01": {"type": "Firetruck", "status": "Available", "lat": 12.95, "lng": 77.54}
    },
    "assignments": [],
    "logs": []
}

def log_event(message: str):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    state["logs"].append(f"[{timestamp}] {message}")
