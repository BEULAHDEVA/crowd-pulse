from models.state import log_event

def send_notification(uid: str, msg: str):
    """Sends a critical alert notification."""
    log_event(f"NOTIFICATION to {uid}: {msg}")
    return f"Success: Alert delivered to {uid} terminal."
