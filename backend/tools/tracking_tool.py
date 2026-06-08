from backend.utils.state_manager import get_state, save_state

def update_tracking(res_id: str, lat: float, lng: float):
    state = get_state()
    if res_id in state["responders"]:
        state["responders"][res_id]["lat"] = lat
        state["responders"][res_id]["lng"] = lng
        save_state(state)
