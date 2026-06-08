import os
import uuid
import json
import math
import time
from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Dict, Optional
import uvicorn

# Mocking/Importing Google ADK Agent
try:
    from google.adk.agents import LlmAgent
except ImportError:
    class LlmAgent:
        def __init__(self, name, tools, description):
            self.name = name
            self.tools = tools
            self.description = description
        def run(self, query):
            return f"Dispatcher AI: Processing '{query}'. Resources are being coordinated."

app = FastAPI(title="CrowdPulse API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# Shared State
state = {
    "emergencies": [], # List to store history
    "responders": {
        "RES_1": {"id": "RES_1", "name": "Unit 01 - John", "status": "Available", "lat": 12.9716, "lng": 77.5946},
        "RES_2": {"id": "RES_2", "name": "Unit 02 - Mike", "status": "Available", "lat": 12.9300, "lng": 77.6100},
    },
    "ambulances": [
        {"id": 1, "vehicle": "KA-01-AB-1234", "driver": "Ravi", "available": True},
        {"id": 2, "vehicle": "KA-01-CD-5678", "driver": "Suresh", "available": True},
        {"id": 3, "vehicle": "KA-01-EF-9012", "driver": "Anil", "available": False},
    ],
    "hospitals": [
        {"name": "City General Hospital", "lat": 12.9750, "lng": 77.5900, "capacity": "High"},
        {"name": "St. Marys Emergency", "lat": 12.9600, "lng": 77.6000, "capacity": "Medium"},
        {"name": "Metro Health Center", "lat": 12.9800, "lng": 77.6100, "capacity": "Low"},
        {"name": "LifeCare Hospital", "lat": 12.9500, "lng": 77.5800, "capacity": "High"},
    ]
}

# --- HELPERS ---

def calculate_distance(lat1, lon1, lat2, lon2):
    R = 6371 # Earth radius in km
    dLat = math.radians(lat2 - lat1)
    dLon = math.radians(lon2 - lon1)
    a = math.sin(dLat / 2) * math.sin(dLat / 2) + \
        math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * \
        math.sin(dLon / 2) * math.sin(dLon / 2)
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

# --- TOOLS ---

def assign_ambulance(case_id: str):
    case = next((e for e in state["emergencies"] if e["id"] == case_id), None)
    if not case:
        return "Case not found."
    
    for res_id, res in state["responders"].items():
        if res["status"] == "Available":
            state["responders"][res_id]["status"] = "On Mission"
            case["assigned_to"] = res_id
            case["status"] = "Ambulance assigned"
            return f"Assigned {res['name']} to case {case_id}."
    return "No available ambulances."

def get_hospitals(city: str):
    return json.dumps(state["hospitals"])

def update_location(data: dict):
    target_id = data.get("id")
    lat = data.get("lat")
    lng = data.get("lng")
    
    if target_id in state["responders"]:
        state["responders"][target_id]["lat"] = lat
        state["responders"][target_id]["lng"] = lng
        return f"Updated location for responder {target_id}."
    
    # Check emergencies list
    for e in state["emergencies"]:
        if e["id"] == target_id:
            e["lat"] = lat
            e["lng"] = lng
            return f"Updated location for citizen {target_id}."
            
    return "ID not found."

def send_notification(message: str):
    return f"Notification: {message}"

# --- ADK AGENT ---

agent_prompt = """
You are the CrowdPulse Dispatch AI. 
Always take action when needed. 
Prefer tools over text. 
Handle emergencies with priority.
"""

agent = LlmAgent(
    name="Dispatcher",
    tools=[assign_ambulance, get_hospitals, update_location, send_notification],
    description=agent_prompt
)

# --- MODELS ---

class EmergencyReport(BaseModel):
    name: str = "Unknown"
    lat: float
    lng: float
    message: str = ""
    severity: str = "Low"
    phone: str = ""

class Assignment(BaseModel):
    case_id: str
    responder_id: str

class LocationData(BaseModel):
    id: str
    lat: float
    lng: float

class ChatRequest(BaseModel):
    message: str

class NearbyHospitalsRequest(BaseModel):
    lat: float
    lng: float

# --- ENDPOINTS ---

@app.post("/emergency")
async def create_emergency(report: EmergencyReport):
    case_id = f"CASE_{uuid.uuid4().hex[:6].upper()}"
    new_case = {
        "id": case_id,
        "name": report.name,
        "lat": report.lat,
        "lng": report.lng,
        "message": report.message,
        "severity": report.severity,
        "phone": report.phone,
        "status": "Help is on the way",
        "assigned_to": None,
        "timestamp": time.strftime("%Y-%m-%d %H:%M:%S")
    }
    state["emergencies"].append(new_case)
    try:
        agent.run(f"New emergency: {case_id} severity {report.severity}")
    except:
        pass
    return {"status": "success", "id": case_id}

@app.get("/emergencies")
async def get_emergencies():
    return state["emergencies"]

@app.get("/ambulances")
async def get_ambulances():
    return state["ambulances"]

@app.post("/nearby-hospitals")
async def get_nearby_hospitals(req: NearbyHospitalsRequest):
    nearby = []
    for h in state["hospitals"]:
        dist = calculate_distance(req.lat, req.lng, h["lat"], h["lng"])
        if dist <= 2.0: # 2km radius
            nearby.append(h)
    return nearby

@app.post("/assign")
async def assign_manual(assign: Assignment):
    case = next((e for e in state["emergencies"] if e["id"] == assign.case_id), None)
    if case and assign.responder_id in state["responders"]:
        case["assigned_to"] = assign.responder_id
        case["status"] = "Ambulance assigned"
        state["responders"][assign.responder_id]["status"] = "On Mission"
        return {"status": "success"}
    raise HTTPException(status_code=404)

@app.post("/location")
async def update_loc(loc: LocationData):
    if loc.id in state["responders"]:
        state["responders"][loc.id].update({"lat": loc.lat, "lng": loc.lng})
        return {"status": "success"}
    
    for e in state["emergencies"]:
        if e["id"] == loc.id:
            e.update({"lat": loc.lat, "lng": loc.lng})
            return {"status": "success"}
            
    return {"status": "failed", "message": "ID not found"}

@app.get("/responder/{id}")
async def get_responder(id: str):
    active_case = next((c for c in state["emergencies"] if c["assigned_to"] == id), None)
    if id in state["responders"]:
        return {"responder": state["responders"][id], "assigned_case": active_case}
    raise HTTPException(status_code=404)

@app.post("/chat")
async def chat(req: ChatRequest):
    try:
        res = agent.run(req.message)
        return {"response": str(res)}
    except Exception as e:
        return {"response": f"Agent Error: {str(e)}"}

@app.get("/hospitals")
async def list_hospitals():
    return state["hospitals"]

if __name__ == "__main__":
    uvicorn.run(app, host="127.0.0.1", port=8000)
