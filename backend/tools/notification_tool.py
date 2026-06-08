from backend.models.state import log_event

def send_alert_notification(uid: str, msg: str):
    """
    Sends a simulated critical alert notification to the responder's terminal.
    Parameters:
    - uid: The responder unit ID.
    - msg: The text message for the alert.
    Returns: Status message.
    """
    # Simply log it into state for simulation purposes
    log_event(f"ALERT SEND to {uid}: {msg}")
    return f"Success: Notification sent to {uid}."
