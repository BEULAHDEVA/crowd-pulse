"""
CrowdPulse Emergency Response System — Backend API
Fully functional FastAPI server with AI agent integration.
"""
import uuid
import time
from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uvicorn

# Import shared state and agent from agent.py
import agent

app = FastAPI(title="CrowdPulse Emergency AI Core")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# ===================== REQUEST MODELS =====================

class SOSReport(BaseModel):
    name: str = "Anonymous"
    lat: float = 12.9716
    lng: float = 77.5946
    message: str = ""
    description: str = ""          # alias used by Citizen form
    location: str = "Unknown"
    severity: str = "Low"
    phone: str = ""
    type: Optional[str] = None

class ManualAssign(BaseModel):
    case_id: str

class ChatRequest(BaseModel):
    message: str

class UpdateStatus(BaseModel):
    req_id: str
    status: str
    release_responder: Optional[str] = None

class AmbulanceAdd(BaseModel):
    driver: str
    vehicle: str = "KA-00-XX-0000"

class AmbulanceDelete(BaseModel):
    ambulance_id: int

# ===================== ENDPOINTS =====================

@app.post("/emergency")
async def report_emergency(report: SOSReport):
    """Citizen SOS report endpoint — stores case and triggers AI dispatch."""
    case_id = f"CASE_{uuid.uuid4().hex[:4].upper()}"
    # Support both 'message' (backend model) and 'description' (Citizen form)
    detail = report.message or report.description or ""
    new_case = {
        "id": case_id,
        "name": report.name,
        "lat": report.lat,
        "lng": report.lng,
        "message": detail,
        "description": detail,
        "location": report.location,
        "severity": report.severity,
        "phone": report.phone,
        "status": "Request received",
        "assigned_to": None,
        "timestamp": time.strftime("%H:%M:%S"),
    }
    agent.emergencies.append(new_case)

    # Auto-AI dispatch trigger
    try:
        ai_result = agent.run_chat(
            f"SYSTEM: New {report.severity} case {case_id} arrived. "
            f"Details: {detail or report.name}. Assign an ambulance if available."
        )
        print(f"[AI] {ai_result}")
    except Exception as e:
        print(f"[AI ERROR] {e}")

    return {"status": "success", "id": case_id}


@app.get("/emergencies")
async def list_emergencies():
    """Returns all cases as a dict keyed by case id, sorted by severity: Critical > Mid > Low."""
    severity_rank = {"Critical": 0, "Mid": 1, "Low": 2}
    sorted_cases = sorted(
        agent.emergencies,
        key=lambda x: severity_rank.get(x.get("severity", "Low"), 3)
    )
    return {c["id"]: c for c in sorted_cases}


@app.get("/emergency/{case_id}")
async def get_emergency(case_id: str):
    """Returns a single emergency case by ID."""
    case = next((e for e in agent.emergencies if e["id"] == case_id), None)
    if not case:
        raise HTTPException(status_code=404, detail=f"Case {case_id} not found")
    return case


@app.get("/ambulances")
async def list_ambulances():
    """Returns the full fleet status as a dict keyed by ambulance id."""
    return {str(a["id"]): {**a, "status": "Available" if a["available"] else "Dispatched"}
            for a in agent.ambulances}


@app.post("/assign")
async def manual_assign(data: ManualAssign):
    """Manual assignment from Control Room UI."""
    result = agent.assign_ambulance(data.case_id)
    if "Error" in result or "not found" in result:
        raise HTTPException(status_code=404, detail=result)
    return {"status": "success", "message": result}


@app.post("/update-status")
async def update_status(data: UpdateStatus):
    """Update the status of an emergency case; optionally release the assigned ambulance."""
    case = next((e for e in agent.emergencies if e["id"] == data.req_id), None)
    if not case:
        raise HTTPException(status_code=404, detail=f"Case {data.req_id} not found")
    case["status"] = data.status
    # If releasing the responder, mark the ambulance available again
    if data.release_responder and case.get("assigned_to") is not None:
        for amb in agent.ambulances:
            if str(amb["id"]) == str(data.release_responder) or str(amb["id"]) == str(case["assigned_to"]):
                amb["available"] = True
        case["assigned_to"] = None
    return {"status": "success", "message": f"Case {data.req_id} updated to '{data.status}'"}


@app.post("/chat")
async def ai_chat(req: ChatRequest):
    """Conversational AI coordinator endpoint for the Control Room."""
    if not req.message or not req.message.strip():
        return {"response": "Please enter a command."}
    try:
        response = agent.run_chat(req.message)
        return {"response": str(response)}
    except Exception as e:
        return {"response": f"AI Error: {str(e)}"}


@app.post("/ambulance/add")
async def add_ambulance(data: AmbulanceAdd):
    """Add a new ambulance to the fleet."""
    result = agent.add_ambulance(data.driver, data.vehicle)
    return {"status": "success", "message": result}


@app.post("/ambulance/delete")
async def delete_ambulance(data: AmbulanceDelete):
    """Remove an ambulance from the fleet."""
    result = agent.delete_ambulance(data.ambulance_id)
    return {"status": "success", "message": result}


@app.get("/responder/{rid}")
async def get_responder(rid: str):
    """Responder app endpoint — returns unit status and active assignment."""
    try:
        rid_int = int(rid)
    except ValueError:
        raise HTTPException(status_code=400, detail="Invalid responder ID")

    unit = next((a for a in agent.ambulances if a["id"] == rid_int), None)
    active_case = next(
        (c for c in agent.emergencies if c.get("assigned_to") == rid_int), None
    )
    return {"responder": unit, "assigned_case": active_case}


@app.get("/hospitals")
async def list_hospitals():
    """Returns a static list of nearby hospitals."""
    return [
        {"name": "City General Hospital", "lat": 12.9750, "lng": 77.5900},
        {"name": "St. Mary's Emergency", "lat": 12.9600, "lng": 77.6000},
        {"name": "Metro Health Center", "lat": 12.9800, "lng": 77.6100},
        {"name": "LifeCare Hospital", "lat": 12.9500, "lng": 77.5800},
    ]


# ===================== SERVER =====================

if __name__ == "__main__":
    print("=" * 50)
    print("CrowdPulse Backend Live")
    print("   http://127.0.0.1:8000")
    print("=" * 50)
    uvicorn.run(app, host="127.0.0.1", port=8000)
