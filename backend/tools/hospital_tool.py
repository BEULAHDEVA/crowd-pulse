from backend.models.state import state

def lookup_hospitals():
    """
    Retrieves current bed availability and contact details for nearby hospital nodes.
    Returns: List of hospitals.
    """
    return [
        {"name": "Fortis Hospital", "beds": 12, "coordinates": [12.89, 77.60]},
        {"name": "Apollo Hospital", "beds": 4, "coordinates": [12.92, 77.59]},
        {"name": "Victoria Hospital", "beds": 0, "coordinates": [12.96, 77.57]},
        {"name": "Manipal Hospital", "beds": 21, "coordinates": [12.96, 77.64]}
    ]
