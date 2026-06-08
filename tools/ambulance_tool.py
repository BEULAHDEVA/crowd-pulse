from models.state import state, log_event

def assign_ambulance(case_id: str, responder_id: str):
    """
    Specifically assigns an ambulance unit to a case.
    """
    if case_id not in state["emergencies"]:
        return f"Error: Request {case_id} not found."
    if responder_id not in state["responders"]:
        return f"Error: Responder {responder_id} not found."
    
    state["emergencies"][case_id]["assigned_to"] = responder_id
    state["emergencies"][case_id]["status"] = "Ambulance assigned"
    state["responders"][responder_id]["status"] = "Busy"
    log_event(f"Assigned {responder_id} to {case_id}.")
    
    return f"Success: {responder_id} has been dispatched to SOS {case_id}."

def get_available_units():
    """Returns a list of available units."""
    return [uid for uid, info in state["responders"].items() if info["status"] == "Available"]
