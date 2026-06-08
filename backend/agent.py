from google.adk.agents import LlmAgent
from backend.utils.config import GOOGLE_API_KEY
from backend.prompt import ROOT_AGENT_PROMPT
from backend.tools.hospital_tool import lookup_hospitals
from backend.tools.ambulance_tool import assign_ambulance, get_available_units
from backend.tools.location_tool import update_unit_coordinates, track_case_location
from backend.tools.notification_tool import send_alert_notification

# Defining the Coordinator Agent using Google ADK
agent = LlmAgent(
    name="CrowdPulse Coordinator",
    model="gemini-1.5-pro",
    instruction=ROOT_AGENT_PROMPT,
    tools=[
        lookup_hospitals, 
        assign_ambulance, 
        get_available_units, 
        update_unit_coordinates, 
        track_case_location, 
        send_alert_notification
    ]
)

def analyze_and_dispatch(description: str, location: str, id: str):
    """
    Analyzes an incoming emergency case and automatically coordinates responders.
    """
    msg = f"New Emergency Report - ID: {id}. Location: {location}. Details: {description}. Take appropriate and decisive action using the available tools."
    # The LlmAgent naturally handles tool execution if required based on instructions
    return agent.run(msg)

def run_chat(query: str):
    """
    Handles conversational intelligence queries for the control room.
    """
    return agent.run(query)
