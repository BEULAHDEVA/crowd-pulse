import json
import os
import threading
from datetime import datetime

STATE_FILE = "shared_state.json"
_lock = threading.Lock()

def initialize_state():
    if not os.path.exists(STATE_FILE):
        default_state = {
            "emergencies": {},
            "responders": {
                "amb_01": {"type": "Ambulance", "status": "Available", "location": "Bengaluru East", "lat": 12.98, "lng": 77.65},
                "amb_02": {"type": "Ambulance", "status": "Available", "location": "Bengaluru North", "lat": 13.04, "lng": 77.59},
                "fire_01": {"type": "Firetruck", "status": "Available", "location": "Bengaluru West", "lat": 12.94, "lng": 77.53}
            },
            "logs": []
        }
        save_state(default_state)

def get_state():
    with _lock:
        try:
            if not os.path.exists(STATE_FILE):
                initialize_state()
            with open(STATE_FILE, "r") as f:
                return json.load(f)
        except:
            return {"emergencies": {}, "responders": {}, "logs": []}

def save_state(state):
    with _lock:
        with open(STATE_FILE, "w") as f:
            json.dump(state, f, indent=4)

def add_emergency(user_id, description, location, lat=12.97, lng=77.59):
    state = get_state()
    req_id = f"REQ_{len(state['emergencies']) + 1:03d}"
    state["emergencies"][req_id] = {
        "id": req_id,
        "user_id": user_id,
        "description": description,
        "location": location,
        "lat": lat,
        "lng": lng,
        "severity": "Unknown",
        "status": "Request received",
        "assigned_to": None,
        "timestamp": datetime.now().strftime("%H:%M:%S"),
        "history": [f"[{datetime.now().strftime('%H:%M:%S')}] Incident logged."]
    }
    save_state(state)
    return req_id

def update_emergency(req_id, **kwargs):
    state = get_state()
    if req_id in state["emergencies"]:
        state["emergencies"][req_id].update(kwargs)
        if "status" in kwargs:
            state["emergencies"][req_id]["history"].append(f"[{datetime.now().strftime('%H:%M:%S')}] {kwargs['status']}")
        save_state(state)

def update_responder_location(res_id, lat, lng):
    state = get_state()
    if res_id in state["responders"]:
        state["responders"][res_id]["lat"] = lat
        state["responders"][res_id]["lng"] = lng
        save_state(state)

def assign_responder(req_id, responder_id):
    state = get_state()
    if req_id in state["emergencies"] and responder_id in state["responders"]:
        state["emergencies"][req_id]["assigned_to"] = responder_id
        state["emergencies"][req_id]["status"] = "Ambulance assigned"
        state["responders"][responder_id]["status"] = "Busy"
        save_state(state)

def release_responder(responder_id):
    state = get_state()
    if responder_id in state["responders"]:
        state["responders"][responder_id]["status"] = "Available"
        save_state(state)
