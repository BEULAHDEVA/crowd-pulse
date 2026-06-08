"""
CrowdPulse AI Dispatch Agent
Uses Google ADK LlmAgent when GOOGLE_API_KEY is available,
otherwise uses an intelligent local dispatcher.
"""
import os
import asyncio
from dotenv import load_dotenv

load_dotenv()

# ===================== SHARED STATE =====================
emergencies = []
ambulances = [
    {"id": 1, "driver": "Ravi", "vehicle": "KA-01-AB-1234", "available": True},
    {"id": 2, "driver": "Arjun", "vehicle": "KA-01-CD-5678", "available": True},
]

# ===================== TOOL FUNCTIONS =====================

def get_available_ambulances() -> list:
    """Returns a list of all currently available ambulances."""
    return [a for a in ambulances if a["available"]]

def get_all_cases() -> list:
    """Returns all stored emergency cases sorted by severity priority: Critical > Mid > Low."""
    severity_rank = {"Critical": 0, "Mid": 1, "Low": 2}
    return sorted(emergencies, key=lambda x: severity_rank.get(x.get("severity", "Low"), 3))

def assign_ambulance(case_id: str) -> str:
    """
    Assigns the first available ambulance to the specified case.
    Marks the ambulance as unavailable and updates case status.
    """
    case = next((e for e in emergencies if e["id"] == case_id), None)
    if not case:
        return f"Error: Case {case_id} not found."
    if case.get("assigned_to"):
        return f"Case {case_id} already has an assigned unit."

    avail = get_available_ambulances()
    if not avail:
        return "No available ambulances for dispatch."

    unit = avail[0]
    unit["available"] = False
    case["assigned_to"] = unit["id"]
    case["status"] = f"Ambulance Dispatched ({unit['driver']})"
    return f"SUCCESS: {unit['driver']} (Unit {unit['id']}) assigned to {case_id}."

def add_ambulance(driver: str, vehicle: str) -> str:
    """Adds a new ambulance to the fleet."""
    new_id = max((a["id"] for a in ambulances), default=0) + 1
    ambulances.append({"id": new_id, "driver": driver, "vehicle": vehicle, "available": True})
    return f"Ambulance {new_id} ({driver}) added successfully."

def delete_ambulance(ambulance_id: int) -> str:
    """Removes an ambulance from the fleet by ID."""
    global ambulances
    before = len(ambulances)
    ambulances[:] = [a for a in ambulances if a["id"] != ambulance_id]
    if len(ambulances) < before:
        return f"Ambulance {ambulance_id} removed."
    return f"Ambulance {ambulance_id} not found."

# ===================== SMART LOCAL DISPATCHER =====================

def _local_dispatch(query: str) -> str:
    """Intelligent local dispatcher that handles commands without LLM."""
    q = query.lower().strip()

    # Greeting
    if any(w in q for w in ["hi", "hello", "hey", "help"]):
        avail = get_available_ambulances()
        cases = get_all_cases()
        pending = [c for c in cases if not c.get("assigned_to")]
        return (
            f"Hello! CrowdPulse AI Dispatcher online.\n"
            f"📊 Status: {len(avail)} ambulances available, "
            f"{len(cases)} total cases ({len(pending)} pending).\n"
            f"Commands: 'assign ambulance', 'status', 'list cases'"
        )

    # Assign logic
    if "assign" in q:
        cases = get_all_cases()
        pending = [c for c in cases if not c.get("assigned_to")]
        if not pending:
            return "No pending cases to assign."
        avail = get_available_ambulances()
        if not avail:
            return "No available ambulances. All units are dispatched."
        
        results = []
        for case in pending:
            if not get_available_ambulances():
                break
            result = assign_ambulance(case["id"])
            results.append(result)
        return "\n".join(results) if results else "No assignments could be made."

    # Status
    if "status" in q or "report" in q:
        avail = get_available_ambulances()
        cases = get_all_cases()
        pending = [c for c in cases if not c.get("assigned_to")]
        assigned = [c for c in cases if c.get("assigned_to")]
        return (
            f"📊 SYSTEM STATUS:\n"
            f"🚑 Ambulances: {len(avail)} available / {len(ambulances)} total\n"
            f"🚨 Cases: {len(cases)} total\n"
            f"⏳ Pending: {len(pending)}\n"
            f"✅ Assigned: {len(assigned)}"
        )

    # List cases
    if "case" in q or "list" in q or "emergency" in q:
        cases = get_all_cases()
        if not cases:
            return "No emergency cases recorded."
        lines = ["📋 ALL CASES (Priority Order):"]
        for c in cases:
            status = "✅" if c.get("assigned_to") else "⏳"
            lines.append(f"  {status} {c['id']} | {c['severity']} | {c.get('message', 'N/A')[:40]}")
        return "\n".join(lines)

    # Ambulance status
    if "ambulance" in q or "fleet" in q:
        lines = ["🚑 FLEET STATUS:"]
        for a in ambulances:
            s = "🟢 Available" if a["available"] else "🔴 Busy"
            lines.append(f"  Unit {a['id']}: {a['driver']} ({a['vehicle']}) - {s}")
        return "\n".join(lines)

    # SYSTEM auto-trigger (from backend on new case)
    if "system" in q and "case" in q:
        cases = get_all_cases()
        pending = [c for c in cases if not c.get("assigned_to")]
        if pending and get_available_ambulances():
            # Auto-assign highest priority
            result = assign_ambulance(pending[0]["id"])
            return f"🤖 AUTO-DISPATCH: {result}"
        return "Case logged. Awaiting available units."

    # Default
    return (
        f"CrowdPulse AI ready. I can help with:\n"
        f"• 'assign ambulance' - dispatch units to pending cases\n"
        f"• 'status' - system overview\n"
        f"• 'list cases' - show all emergencies\n"
        f"• 'fleet' - ambulance status"
    )

# ===================== ADK AGENT (when Google API available) =====================

_adk_agent = None
_runner = None
_session_service = None

def _init_adk_agent():
    """Initialize ADK agent if Google API key is available."""
    global _adk_agent, _runner, _session_service
    if _adk_agent is not None:
        return True

    google_key = os.environ.get("GOOGLE_API_KEY")
    if not google_key:
        return False

    try:
        from google.adk.agents import LlmAgent
        from google.adk.runners import Runner
        from google.adk.sessions import InMemorySessionService

        _adk_agent = LlmAgent(
            name="CrowdPulseDispatcher",
            model="gemini-1.5-pro",
            instruction="""
            YOU ARE THE CROWDPULSE AI DISPATCH COORDINATOR.

            RULES:
            1. When greeting, respond warmly and show system status.
            2. When asked to assign: call get_all_cases, find unassigned cases, 
               sort by severity (Critical > Mid > Low), then call assign_ambulance for each.
            3. Always prefer TOOL CALLS over text-only responses.
            4. If no cases or no ambulances, tell the user clearly.
            5. Be concise but informative.
            """,
            tools=[get_available_ambulances, assign_ambulance, get_all_cases],
        )
        _session_service = InMemorySessionService()
        _runner = Runner(
            agent=_adk_agent,
            app_name="crowdpulse",
            session_service=_session_service,
        )
        return True
    except Exception as e:
        print(f"ADK init failed: {e}")
        return False

async def _run_adk(query: str) -> str:
    """Run query through ADK agent."""
    from google.genai import types

    session = await _session_service.create_session(
        app_name="crowdpulse",
        user_id="control_room"
    )

    content = types.Content(
        role="user",
        parts=[types.Part.from_text(text=query)]
    )

    final_response = ""
    async for event in _runner.run_async(
        user_id="control_room",
        session_id=session.id,
        new_message=content,
    ):
        if event.content and event.content.parts:
            for part in event.content.parts:
                if hasattr(part, "text") and part.text:
                    final_response = part.text

    return final_response if final_response else "Action completed."


# ===================== PUBLIC API =====================

def run_chat(query: str) -> str:
    """Main entry point for the AI agent. Uses ADK if available, else local dispatcher."""
    # Try ADK first
    if _init_adk_agent():
        try:
            loop = asyncio.get_event_loop()
            if loop.is_running():
                import concurrent.futures
                with concurrent.futures.ThreadPoolExecutor() as pool:
                    result = pool.submit(asyncio.run, _run_adk(query)).result(timeout=30)
                return result
            else:
                return asyncio.run(_run_adk(query))
        except Exception as e:
            print(f"ADK execution failed, falling back to local: {e}")

    # Fallback: intelligent local dispatcher
    return _local_dispatch(query)
