### filename: citizen_app.py

import streamlit as st
import time
from backend.state_manager import add_emergency, get_state, initialize_state

# Initialize shared state
initialize_state()

# Page configuration
st.set_page_config(
    page_title="Citizen App | CrowdPulse",
    page_icon="🚨",
    layout="centered",
    initial_sidebar_state="collapsed"
)

# Custom Premium UI Design System
st.markdown("""
    <style>
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;700&display=swap');

        /* 1. Global Styles & Background */
        .stApp {
            background: linear-gradient(135deg, #0B0B0B 0%, #121212 100%);
            color: #FFFFFF;
            font-family: "Arial MT Pro", Arial, sans-serif !important;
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
        .nav-right {
            color: rgba(255, 255, 255, 0.5);
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }

        /* 3. Main Glassmorphism Card */
        .main-card {
            background: rgba(255, 255, 255, 0.05);
            backdrop-filter: blur(14px);
            border-radius: 24px;
            padding: 40px;
            border: 1px solid rgba(255, 255, 255, 0.1);
            box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5);
            margin-top: 100px;
            margin-bottom: 40px;
            animation: fadeInPage 0.8s ease-out;
        }

        /* 4. Typography Upgrade */
        .main-title {
            font-size: 42px;
            font-weight: 800;
            text-align: center;
            margin-bottom: 10px;
            background: linear-gradient(90deg, #FF6B00 0%, #FF2E2E 100%);
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            letter-spacing: -1px;
        }
        .sub-title {
            color: rgba(255, 255, 255, 0.6);
            text-align: center;
            margin-bottom: 40px;
            font-size: 16px;
        }

        /* 5. Input Field Styling */
        div[data-baseweb="input"], div[data-baseweb="textarea"], div[data-baseweb="select"] {
            background-color: rgba(255, 255, 255, 0.03) !important;
            border-radius: 12px !important;
            border: 1px solid rgba(255, 255, 255, 0.1) !important;
            color: white !important;
            transition: all 0.3s ease;
        }
        div[data-baseweb="input"]:focus-within {
            border-color: #FF6B00 !important;
            box-shadow: 0 0 0 1px #FF6B00 !important;
        }
        label p {
            font-weight: 600 !important;
            color: rgba(255, 255, 255, 0.9) !important;
            margin-bottom: 8px !important;
            font-size: 14px !important;
        }

        /* 6. Premium Button */
        div.stButton > button {
            width: 100%;
            background: linear-gradient(90deg, #FF6B00 0%, #FF2E2E 100%) !important;
            color: white !important;
            font-weight: 700 !important;
            font-size: 18px !important;
            padding: 14px !important;
            border-radius: 14px !important;
            border: none !important;
            cursor: pointer;
            transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) !important;
            text-transform: uppercase;
            letter-spacing: 1px;
            margin-top: 20px;
            box-shadow: 0 10px 20px -5px rgba(255, 107, 0, 0.3) !important;
        }
        div.stButton > button:hover {
            transform: translateY(-3px) scale(1.02) !important;
            box-shadow: 0 20px 30px -5px rgba(255, 107, 0, 0.5) !important;
        }
        div.stButton > button:active {
            transform: translateY(0) scale(0.98) !important;
        }

        /* 7. Status Feedback */
        .status-container {
            margin-top: 30px;
            padding: 20px;
            border-radius: 16px;
            background: rgba(255, 255, 255, 0.02);
            border: 1px solid rgba(255, 255, 255, 0.05);
        }
        .status-header {
            font-size: 14px;
            text-transform: uppercase;
            color: rgba(255, 255, 255, 0.4);
            letter-spacing: 1.5px;
            margin-bottom: 15px;
        }
        .status-badge {
            display: inline-block;
            padding: 6px 16px;
            border-radius: 20px;
            font-size: 13px;
            font-weight: 700;
            text-transform: uppercase;
        }
        .status-received { background: rgba(243, 156, 18, 0.2); color: #f39c12; border: 1px solid #f39c12; }
        .status-assigned { background: rgba(52, 152, 219, 0.2); color: #3498db; border: 1px solid #3498db; }
        .status-onway { background: rgba(46, 204, 113, 0.2); color: #2ecc71; border: 1px solid #2ecc71; }

        /* Animations */
        @keyframes fadeInPage {
            0% { opacity: 0; transform: translateY(20px); }
            100% { opacity: 1; transform: translateY(0); }
        }

        /* Hide Streamlit elements */
        #MainMenu {visibility: hidden;}
        footer {visibility: hidden;}
        header {visibility: hidden;}
        .block-container { padding-top: 0 !important; }
    </style>

    <div class="nav-bar">
        <div class="logo">CROWDPULSE</div>
        <div class="nav-right">System v2.4 Active</div>
    </div>
""", unsafe_allow_html=True)

# Main Form Implementation
st.markdown('<div class="main-card">', unsafe_allow_html=True)
st.markdown('<div class="main-title">REQUEST ASSISTANCE</div>', unsafe_allow_html=True)
st.markdown('<div class="sub-title">Automated AI emergency dispatch system</div>', unsafe_allow_html=True)

with st.container():
    citizen_name = st.text_input("👤 CITIZEN NAME", placeholder="Enter your full name", key="uid_input")
    
    emergency_desc = st.text_area("🚨 EMERGENCY DETAILS", placeholder="Describe what is happening (e.g., Medical Emergency, Fire, Accident)", height=120, key="desc_input")
    
    locations = ["Bengaluru Central", "Bengaluru East", "Bengaluru West", "Bengaluru North", "Bengaluru South", "Marathahalli", "Whitefield", "Indiranagar", "Jayanagar", "HSR Layout"]
    location_val = st.selectbox("📍 INCIDENT LOCATION", locations, key="loc_input")

    if st.button("🚀 BROADCAST EMERGENCY"):
        if citizen_name and emergency_desc:
            with st.spinner("Dispatching Coordination Agents..."):
                # Simulation delay for a premium feel
                time.sleep(1.5)
                request_id = add_emergency(citizen_name, emergency_desc, location_val)
                st.session_state["active_req_id"] = request_id
                st.success("🚑 Emergency request sent successfully. Stay on the line.")
        else:
            st.error("Missing critical information. Please fill all fields.")

st.markdown('</div>', unsafe_allow_html=True)

# Live Status Tracking Logic
if "active_req_id" in st.session_state:
    st.markdown('<div class="status-container">', unsafe_allow_html=True)
    st.markdown('<div class="status-header">📡 LIVE DISPATCH STATUS</div>', unsafe_allow_html=True)
    
    current_state = get_state()
    req_details = current_state["emergencies"].get(st.session_state["active_req_id"])
    
    if req_details:
        current_status = req_details["status"]
        
        # Determine badge style
        badge_style = "status-received"
        if "assigned" in current_status.lower(): badge_style = "status-assigned"
        if "way" in current_status.lower() or "arrived" in current_status.lower(): badge_style = "status-onway"
        
        col_st1, col_st2 = st.columns([2, 1])
        with col_st1:
            st.markdown(f"**ID:** {req_details['id']} | **Location:** {req_details['location']}")
            st.markdown(f"**Status:** <span class='status-badge {badge_style}'>{current_status}</span>", unsafe_allow_html=True)
        
        with col_st2:
            if req_details['assigned_to']:
                st.caption("UNIT ASSIGNED")
                st.code(req_details['assigned_to'])
        
        # Show recent logs
        st.divider()
        st.caption("TIMELINE")
        for log_entry in req_details.get("history", [])[-2:]:
            st.caption(f"• {log_entry}")

    st.markdown('</div>', unsafe_allow_html=True)
    
    # Auto-refresh tracking
    time.sleep(4)
    st.rerun()
