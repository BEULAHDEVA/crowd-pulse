import streamlit as st
import time
from backend.state_manager import get_state, initialize_state, update_emergency, release_responder

# Initialize shared state
initialize_state()

# Page configuration
st.set_page_config(
    page_title="Responder Terminal | CrowdPulse",
    page_icon="🚑",
    layout="centered",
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
        .unit-id {
            color: #FF6B00;
            font-size: 14px;
            font-weight: 700;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        /* 3. Containers */
        .block-container {
            padding-top: 6rem !important;
            padding-bottom: 2rem !important;
        }

        /* 4. Glass Cards */
        .task-card {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(14px);
            border-radius: 20px;
            padding: 40px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            margin-bottom: 20px;
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            animation: fadeInPage 0.8s ease-out;
        }

        .alert-item {
            background: rgba(255, 46, 46, 0.1);
            border-left: 5px solid #FF2E2E;
            padding: 20px;
            border-radius: 12px;
            margin-bottom: 25px;
        }

        /* 5. Buttons */
        div.stButton > button {
            width: 100%;
            height: 55px;
            border-radius: 15px !important;
            font-weight: 800 !important;
            font-size: 16px !important;
            transition: all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
            text-transform: uppercase !important;
            margin-top: 15px;
        }
        .accept-btn div.stButton > button {
            background: linear-gradient(90deg, #00FF94 0%, #00C3FF 100%) !important;
            color: #000 !important;
            border: none !important;
        }
        .reject-btn div.stButton > button {
            background: rgba(255, 255, 255, 0.05) !important;
            color: white !important;
            border: 1px solid rgba(255, 255, 255, 0.2) !important;
        }
        .action-btn div.stButton > button {
            background: #FF6B00 !important;
            color: white !important;
            border: none !important;
        }

        /* 6. Typography */
        h2 { font-weight: 800 !important; color: #FF2E2E; }
        .detail-label { color: rgba(255, 255, 255, 0.4); font-size: 13px; margin-top: 10px; text-transform: uppercase; letter-spacing: 1px; }
        .detail-value { font-size: 18px; font-weight: 700; margin-bottom: 15px; }

        @keyframes fadeInPage {
            0% { opacity: 0; transform: translateY(20px); }
            100% { opacity: 1; transform: translateY(0); }
        }

        /* Hide Streamlit components */
        #MainMenu {visibility: hidden;}
        footer {visibility: hidden;}
        header {visibility: hidden;}
    </style>

    <div class="nav-bar">
        <div class="logo">CROWDPULSE</div>
        <div class="unit-id">RESPONDER DISPATCH HUB</div>
    </div>
""", unsafe_allow_html=True)

# Sidebar for unit identification
res_id = st.sidebar.selectbox("Unit ID", ["amb_01", "amb_02", "fire_01"])
unit_data = get_state()["responders"].get(res_id, {})
st.sidebar.markdown(f"**Unit Type:** {unit_data.get('type', 'N/A')}")
st.sidebar.markdown(f"**Status:** {unit_data.get('status', 'N/A')}")

# Main view logic
state = get_state()
emergencies = state.get("emergencies", {})

# Filter tasks for this specific unit
assigned_task = None
for rid, req in emergencies.items():
    if req["assigned_to"] == res_id and req["status"] not in ["Request received", "Case Closed"]:
        assigned_task = req
        break

st.markdown('<div class="task-card">', unsafe_allow_html=True)

if not assigned_task:
    st.markdown("""
    <div style="text-align:center; padding: 40px;">
        <h1 style="font-size: 80px;">⏳</h1>
        <h3 style="font-weight: 800;">READY FOR ASSIGNMENT</h3>
        <p style="color:rgba(255,255,255,0.5);">Scanning frequency for incoming emergency broadcasts...</p>
    </div>
    """, unsafe_allow_html=True)
else:
    st.markdown('<div class="alert-item">🔔 NEW EMERGENCY ASSIGNMENT</div>', unsafe_allow_html=True)
    
    st.markdown('<h2>INCIDENT #' + assigned_task['id'] + '</h2>', unsafe_allow_html=True)
    
    st.markdown('<div class="detail-label">DESCRIPTION</div>', unsafe_allow_html=True)
    st.markdown('<div class="detail-value">' + assigned_task['description'] + '</div>', unsafe_allow_html=True)
    
    st.markdown('<div class="detail-label">LOCATION</div>', unsafe_allow_html=True)
    st.markdown('<div class="detail-value">' + assigned_task['location'] + '</div>', unsafe_allow_html=True)
    
    st.markdown('<div class="detail-label">SEVERITY</div>', unsafe_allow_html=True)
    st.markdown('<div class="detail-value">' + assigned_task.get('severity', 'Unknown') + '</div>', unsafe_allow_html=True)
    
    st.divider()
    
    status = assigned_task["status"]
    st.markdown(f'<div style="text-align:center; font-weight:800; font-size:14px; color:#2ecc71;">● MISSION STATUS: {status.upper()}</div>', unsafe_allow_html=True)

    # Contextual controls based on status
    if status == "Ambulance assigned":
        c1, c2 = st.columns(2)
        with c1:
            st.markdown('<div class="accept-btn">', unsafe_allow_html=True)
            if st.button("ACCEPT MISSION"):
                update_emergency(assigned_task["id"], status="On the way")
                st.rerun()
            st.markdown('</div>', unsafe_allow_html=True)
        with c2:
            st.markdown('<div class="reject-btn">', unsafe_allow_html=True)
            if st.button("REJECT MISSION"):
                update_emergency(assigned_task["id"], assigned_to=None, status="Request received")
                release_responder(res_id)
                st.rerun()
            st.markdown('</div>', unsafe_allow_html=True)
            
    elif status == "On the way":
        st.markdown('<div class="action-btn">', unsafe_allow_html=True)
        if st.button("🚨 ARRIVE AT SITE"):
            update_emergency(assigned_task["id"], status="Arrived")
            st.rerun()
        st.markdown('</div>', unsafe_allow_html=True)
        
    elif status == "Arrived":
        st.markdown('<div class="action-btn">', unsafe_allow_html=True)
        if st.button("🏁 RESOLVE & RETURN"):
            update_emergency(assigned_task["id"], status="Case Closed")
            release_responder(res_id)
            st.rerun()
        st.markdown('</div>', unsafe_allow_html=True)

st.markdown('</div>', unsafe_allow_html=True)

# Auto-refresh tracking
time.sleep(5)
st.rerun()
