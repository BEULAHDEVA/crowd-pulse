import json
import os
import time
from backend.utils.logger import logger

STATE_FILE = "shared_state.json"
DATA_DIR = os.path.join(os.path.dirname(__file__), "..", "data")

def get_state():
    if not os.path.exists(STATE_FILE):
        os.makedirs(DATA_DIR, exist_ok=True)
        amb_path = os.path.join(DATA_DIR, "ambulances.json")
        ambs = json.load(open(amb_path)) if os.path.exists(amb_path) else [
            {"id": "amb_1", "status": "available", "lat": 12.9716, "lng": 77.5946, "current_task": None, "type": "ambulance"}
        ]
        return {"emergencies": {}, "responders": {a["id"]: a for a in ambs}}
    with open(STATE_FILE, "r") as f:
        try:
            return json.load(f)
        except Exception:
            return {"emergencies": {}, "responders": {}}

def save_state(state):
    with open(STATE_FILE, "w") as f:
        json.dump(state, f)

def add_emergency(user_id, description, location):
    state = get_state()
    req_id = f"REQ-{int(time.time()*100)}"
    state["emergencies"][req_id] = {
        "user_id": user_id,
        "description": description,
        "location": location,
        "status": "Request Broadcasting",
        "assigned_to": None,
        "severity": "Pending",
        "type": "Emergency",
        "agent_stage": "Intake",
        "timestamp": time.time(),
        "lat": None,
        "lng": None
    }
    save_state(state)
    logger.info(f"Added new emergency {req_id}")
    return req_id

def update_emergency_stage(req_id, stage, updates=None):
    state = get_state()
    if req_id in state["emergencies"]:
        state["emergencies"][req_id]["agent_stage"] = stage
        if updates:
            state["emergencies"][req_id].update(updates)
        save_state(state)
