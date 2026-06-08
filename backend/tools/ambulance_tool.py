from backend.models.state import state, log_event

def assign_ambulance(req_id: str, responder_id: str):
    """
    Assigns a responder unit to a specific emergency and sets it as Busy.
    Parameters:
    - req_id: The ID of the emergency request.
    - responder_id: The ID of the responder unit in state.
    Returns: Status message.
    """
    if req_id not in state["emergencies"]:
        return f"Error: Request {req_id} not found."
    if responder_id not in state["responders"]:
        return f"Error: Responder {responder_id} not found."
    
    state["emergencies"][req_id]["assigned_to"] = responder_id
    state["emergencies"][req_id]["status"] = "Ambulance assigned"
    state["responders"][responder_id]["status"] = "Busy"
    log_event(f"Assigned {responder_id} to {req_id}.")
    
    return f"Success: {responder_id} has been assigned to request {req_id}."

def get_available_units():
    """
    Returns a list of units currently available for dispatch.
    """
    return [uid for uid, info in state["responders"].items() if info["status"] == "Available"]
