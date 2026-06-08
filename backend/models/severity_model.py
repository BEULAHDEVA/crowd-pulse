from pydantic import BaseModel

class EmergencyRequest(BaseModel):
    user_id: str
    description: str
    location: str
