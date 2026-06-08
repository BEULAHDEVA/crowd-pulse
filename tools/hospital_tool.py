from models.state import state

def get_hospitals(city: str):
    """
    Returns a list of local hospitals and their bed availability.
    """
    return [
        {"name": "General Medical Center", "beds": 42, "coordinates": [12.89, 77.60]},
        {"name": "Apollo Emergency Care", "beds": 14, "coordinates": [12.92, 77.59]},
        {"name": "Victoria Public Hospital", "beds": 0, "coordinates": [12.96, 77.57]},
        {"name": "Manipal Heart Center", "beds": 21, "coordinates": [12.96, 77.64]}
    ]
