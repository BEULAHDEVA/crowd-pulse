import streamlit as st
import pandas as pd
import time
from backend.state_manager import get_state, initialize_state, assign_responder, update_emergency, release_responder, add_log
from agent import run_coordinator_agent, intake_emergency

# Initialize shared state
initialize_state()

# Page configuration
st.set_page_config(
    page_title="Control Room | CrowdPulse",
    page_icon="🎧",
    layout="wide",
    initial_sidebar_state="collapsed"
)

# Custom Premium UI Design System
st.markdown("""
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Montserrat:wght@400;700;800&display=swap');

        /* 1. Global Styles & Background */
        .stApp {
            background: linear-gradient(135deg, #0B0B0B 0%, #121212 100%);
            color: #FFFFFF;
            font-family: 'Montserrat', sans-serif !important;
        }

        /* 2. Glassmorphism Navbar */
        .nav-bar {
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            height: 70px;
            background: rgba(255, 255, 255, 0.03);
            backdrop-filter: blur(20px);
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            z-index: 9999;
            display: flex;
            align-items: center;
            justify-content: space-between;
            padding: 0 40px;
        }
        .logo {
            font-weight: 800;
            font-size: 24px;
            letter-spacing: 2px;
            background: linear-gradient(90deg, #FF6B00 0%, #FF2E2E 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
        }
        .status-header {
            color: #2ecc71;
            font-size: 12px;
            text-transform: uppercase;
            letter-spacing: 2px;
            font-weight: 700;
        }

        /* 3. Containers */
        .block-container {
            padding-top: 6rem !important;
            padding-bottom: 2rem !important;
        }

        /* 4. Glass Cards */
        .glass-card {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(14px);
            border-radius: 20px;
            padding: 24px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            margin-bottom: 20px;
        }

        .emergency-item {
            background: rgba(255, 46, 46, 0.05);
            border-left: 4px solid #FF2E2E;
            padding: 15px;
            border-radius: 8px;
            margin-bottom: 10px;
            transition: all 0.3s ease;
        }
        .emergency-item:hover {
            background: rgba(255, 46, 46, 0.1);
            transform: translateX(5px);
        }

        /* 5. Typography */
        h1, h2, h3 {
            font-weight: 800 !important;
            letter-spacing: -1px !important;
        }
        .section-title {
            font-size: 20px;
            font-weight: 700;
            margin-bottom: 20px;
            color: rgba(255, 255, 255, 0.9);
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
            padding-bottom: 10px;
        }

        /* 6. Buttons */
        div.stButton > button {
            border-radius: 10px !important;
            font-weight: 700 !important;
            transition: all 0.3s ease !important;
            text-transform: uppercase !important;
            font-size: 12px !important;
        }
        .ai-btn > div.stButton > button {
            background: linear-gradient(90deg, #FF6B00 0%, #FF2E2E 100%) !important;
            color: white !important;
            border: none !important;
        }
        .resolve-btn > div.stButton > button {
            background: #2ecc71 !important;
            color: white !important;
            border: none !important;
        }

        /* 7. Chat Styling */
        .stChatInput {
            border-radius: 15px !important;
            background: rgba(255, 255, 255, 0.05) !important;
            border: 1px solid rgba(255, 255, 255, 0.1) !important;
        }

        /* Hide Streamlit components */
        #MainMenu {visibility: hidden;}
        footer {visibility: hidden;}
        header {visibility: hidden;}
    </style>

    <div class="nav-bar">
        <div class="logo">CROWDPULSE</div>
        <div class="status-header">● COMMAND CENTER OPERATIONAL</div>
    </div>
""", unsafe_allow_html=True)

# Main Dashboard Layout
state = get_state()
col_queue, col_intel = st.columns([3, 2])

# --- Column 1: Mission Control (Emergency Queue) ---
with col_queue:
    st.markdown('<div class="glass-card">', unsafe_allow_html=True)
    st.markdown('<div class="section-title">🚨 ACTIVE EMERGENCY QUEUE</div>', unsafe_allow_html=True)
    
    emergencies = state.get("emergencies", {})
    if not emergencies:
        st.info("No active incidents. Scanning frequencies...")
    else:
        for rid, req in reversed(list(emergencies.items())):
            if req["status"] == "Case Closed": continue
            
            with st.container():
                st.markdown(f"""
                <div class="emergency-item">
                    <div style="display:flex; justify-content:space-between; align-items:center;">
                        <span style="font-weight:800; color:#FF2E2E;">{rid}</span>
                        <span style="font-size:12px; color:rgba(255,255,255,0.5);">{req['timestamp']}</span>
                    </div>
                    <div style="font-size:16px; margin: 10px 0;">{req['description']}</div>
                    <div style="font-size:13px; color:rgba(255,255,255,0.7);">📍 {req['location']} | Status: <b>{req['status']}</b></div>
                </div>
                """, unsafe_allow_html=True)
                
                # Contextual Actions
                act_c1, act_c2, act_c3 = st.columns([1, 1.5, 1])
                
                if not req["assigned_to"]:
                    with act_c1:
                        st.markdown('<div class="ai-btn">', unsafe_allow_html=True)
                        if st.button(f"🤖 AI DISPATCH", key=f"ai_{rid}"):
                            intel = intake_emergency(req["user_id"], req["description"], req["location"])
                            update_emergency(rid, severity=intel["severity"])
                            dispatch_query = f"Auto-assign units for {rid} at {req['location']}"
                            st.toast(run_coordinator_agent(dispatch_query, rid))
                            st.rerun()
                        st.markdown('</div>', unsafe_allow_html=True)
                    
                    with act_c2:
                        avail_units = [uid for uid, u in state["responders"].items() if u["status"] == "Available"]
                        selected_unit = st.selectbox(f"Assign Unit ({rid})", ["Select Unit"] + avail_units, key=f"sel_{rid}", label_visibility="collapsed")
                    
                    with act_c3:
                        if st.button("MANUAL", key=f"man_{rid}"):
                            if selected_unit != "Select Unit":
                                assign_responder(rid, selected_unit)
                                st.success(f"Assigned {selected_unit}")
                                st.rerun()
                else:
                    with act_c1:
                        st.markdown('<div class="resolve-btn">', unsafe_allow_html=True)
                        if st.button(f"FINISH", key=f"res_{rid}"):
                            assigned_id = req.get("assigned_to")
                            if assigned_id: release_responder(assigned_id)
                            update_emergency(rid, status="Case Closed")
                            st.rerun()
                        st.markdown('</div>', unsafe_allow_html=True)
                    st.caption(f"Assigned to: {req['assigned_to']}")

    st.markdown('</div>', unsafe_allow_html=True)

# --- Column 2: Intelligence & Comms ---
with col_intel:
    # Metrics
    m1, m2 = st.columns(2)
    with m1:
        st.markdown('<div class="glass-card" style="text-align:center;">', unsafe_allow_html=True)
        st.metric("ACTIVE CASES", len([e for e in emergencies.values() if e["status"] != "Case Closed"]))
        st.markdown('</div>', unsafe_allow_html=True)
    with m2:
        st.markdown('<div class="glass-card" style="text-align:center;">', unsafe_allow_html=True)
        avail = len([r for r in state["responders"].values() if r["status"] == "Available"])
        st.metric("UNITS READY", avail)
        st.markdown('</div>', unsafe_allow_html=True)

    # AI Coordinator Chat
    st.markdown('<div class="glass-card">', unsafe_allow_html=True)
    st.markdown('<div class="section-title">🕵️ COORDINATOR COMMS</div>', unsafe_allow_html=True)
    
    if "chat_msgs" not in st.session_state:
        st.session_state.chat_msgs = []

    for m in st.session_state.chat_msgs[-5:]:
        with st.chat_message(m["role"]):
            st.write(m["content"])

    query = st.chat_input("Query Multi-Agent Core...")
    if query:
        st.session_state.chat_msgs.append({"role": "user", "content": query})
        ans = run_coordinator_agent(query)
        st.session_state.chat_msgs.append({"role": "assistant", "content": ans})
        st.rerun()
    st.markdown('</div>', unsafe_allow_html=True)

    # Unit Status Table
    st.markdown('<div class="glass-card">', unsafe_allow_html=True)
    st.markdown('<div class="section-title">🚒 UNIT LOGISTICS</div>', unsafe_allow_html=True)
    df = pd.DataFrame.from_dict(state["responders"], orient='index')
    st.dataframe(df, use_container_width=True)
    st.markdown('</div>', unsafe_allow_html=True)

# Auto-refresh tracking
time.sleep(5)
st.rerun()
