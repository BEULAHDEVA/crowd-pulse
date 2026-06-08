import streamlit as st

def apply_premium_glassmorphism_ui():
    st.markdown("""
    <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600&display=swap');
    
    html, body, [class*="css"]  {
        font-family: 'Arial MT Pro', Arial, sans-serif !important;
        background-color: #0B0B0B;
        color: #FFFFFF;
    }
    
    .stApp {
        background: #0B0B0B;
        background-image: radial-gradient(circle at 15% 50%, rgba(255, 107, 0, 0.05), transparent 25%),
                          radial-gradient(circle at 85% 30%, rgba(255, 46, 46, 0.05), transparent 25%);
    }

    div[data-testid="stVerticalBlock"] > div > div[data-testid="stVerticalBlock"] > div[data-testid="stVerticalBlock"] {
        background: rgba(255, 255, 255, 0.03) !important;
        backdrop-filter: blur(16px) !important;
        -webkit-backdrop-filter: blur(16px) !important;
        border-radius: 16px !important;
        border: 1px solid rgba(255,255,255,0.08) !important;
        box-shadow: 0 8px 32px rgba(0, 0, 0, 0.5) !important;
        padding: 24px !important;
        transition: transform 0.3s ease, box-shadow 0.3s ease;
    }
    
    div[data-testid="stVerticalBlock"] > div > div[data-testid="stVerticalBlock"] > div[data-testid="stVerticalBlock"]:hover {
        transform: translateY(-2px);
        box-shadow: 0 12px 40px rgba(255, 107, 0, 0.15) !important;
        border: 1px solid rgba(255,107,0,0.3) !important;
    }

    .stButton > button {
        background: linear-gradient(135deg, #FF6B00 0%, #FF2E2E 100%) !important;
        color: white !important;
        border: none !important;
        border-radius: 50px !important;
        padding: 12px 28px !important;
        font-weight: 600 !important;
        letter-spacing: 0.5px !important;
        transition: all 0.3s ease !important;
        box-shadow: 0 4px 15px rgba(255, 107, 0, 0.3) !important;
    }
    
    .stButton > button:hover {
        transform: scale(1.05) !important;
        box-shadow: 0 6px 20px rgba(255, 46, 46, 0.5) !important;
    }

    .stTextInput>div>div>input, .stTextArea>div>div>textarea, .stSelectbox>div>div>div {
        background-color: rgba(255,255,255,0.05) !important;
        color: white !important;
        border: 1px solid rgba(255,255,255,0.1) !important;
        border-radius: 12px !important;
    }
    
    .stTextInput>div>div>input:focus, .stTextArea>div>div>textarea:focus {
        border-color: #FF6B00 !important;
        box-shadow: 0 0 0 1px #FF6B00 !important;
    }
    
    h1, h2, h3 {
        color: transparent !important;
        background: linear-gradient(90deg, #FFFFFF 0%, #CCCCCC 100%) !important;
        -webkit-background-clip: text !important;
        -webkit-text-fill-color: transparent !important;
        font-weight: 700 !important;
    }
    
    .badge {
        padding: 6px 12px;
        border-radius: 20px;
        font-size: 0.85em;
        font-weight: bold;
        display: inline-block;
        margin: 4px 0;
    }
    .badge-available { background: rgba(0,255,0,0.1); color: #00FF55; border: 1px solid #00FF55; }
    .badge-assigned { background: rgba(255,107,0,0.15); color: #FF6B00; border: 1px solid #FF6B00; }
    .badge-critical { background: rgba(255,46,46,0.15); color: #FF2E2E; border: 1px solid #FF2E2E; }
    .badge-high { background: rgba(255,46,46,0.15); color: #FF2E2E; border: 1px solid #FF2E2E; }
    .badge-medium { background: rgba(255,107,0,0.15); color: #FF6B00; border: 1px solid #FF6B00; }
    .badge-low { background: rgba(255,255,255,0.1); color: #AAAAAA; border: 1px solid #AAAAAA; }
    </style>
    """, unsafe_allow_html=True)

def render_badge(text, badge_type):
    class_map = {
        "available": "available",
        "assigned": "assigned",
        "responder assigned": "assigned",
        "ambulance assigned": "assigned",
        "request received": "available",
        "on the way": "assigned",
        "critical": "critical",
        "high": "high",
        "medium": "medium",
        "low": "low"
    }
    cls = class_map.get(str(badge_type).lower(), "low")
    return f"<span class='badge badge-{cls}'>{text}</span>"
