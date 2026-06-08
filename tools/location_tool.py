from models.state import state

def update_unit_coordinates(uid: str, lat: float, lng: float):
    """Updates the live location of a responder unit."""
    if uid in state["responders"]:
        state["responders"][uid]["lat"] = lat
        state["responders"][uid]["lng"] = lng
        return {"status": "Updated", "id": uid, "coords": [lat, lng]}
    return f"Error: Unit {uid} not found."

def track_case_location(cid: str):
    """Retrieves current coordinates for an emergency case."""
    if cid in state["emergencies"]:
        return {
            "id": cid, 
            "lat": state["emergencies"][cid].get("lat"), 
            "lng": state["emergencies"][cid].get("lng")
        }
    return f"Error: Case {cid} not found."
