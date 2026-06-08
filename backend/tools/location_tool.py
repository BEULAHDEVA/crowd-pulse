from backend.models.state import state

def update_unit_coordinates(uid: str, lat: float, lng: float):
    """
    Updates the live GPS coordinates of a specific responder unit.
    Parameters:
    - uid: The ID of the unit.
    - lat: Latitude coordinate.
    - lng: Longitude coordinate.
    Returns: Updated coordinate data.
    """
    if uid in state["responders"]:
        state["responders"][uid]["lat"] = lat
        state["responders"][uid]["lng"] = lng
        return {"status": "Updated", "id": uid, "coords": [lat, lng]}
    return f"Error: Unit {uid} not found."

def track_case_location(cid: str):
    """
    Retrieves the current coordinates for a specific emergency case.
    """
    if cid in state["emergencies"]:
        return {
            "id": cid, 
            "lat": state["emergencies"][cid].get("lat"), 
            "lng": state["emergencies"][cid].get("lng")
        }
    return f"Error: Case {cid} not found."
