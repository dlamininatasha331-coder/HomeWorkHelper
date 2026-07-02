import os
import re
import html
import streamlit as st
import google.generativeai as genai
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# --- Page Configuration ---
st.set_page_config(
    page_title="HomeworkHelper — Multilingual AI Tutor",
    page_icon="🎓",
    layout="wide",
    initial_sidebar_state="expanded"
)

# --- CSS Styling (Frosted Glass Design Theme) ---
st.markdown("""
<style>
/* Import premium typography */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap');

/* Force dark theme / deep sleek palette for entire app */
.stApp {
    background: radial-gradient(circle at top left, #1e293b, #0a0c14 80%) !important;
    color: #f1f5f9 !important;
    font-family: 'Inter', sans-serif !important;
}

/* Sidebar styling - Frosted Glass background */
section[data-testid="stSidebar"] {
    background: rgba(10, 12, 20, 0.6) !important;
    backdrop-filter: blur(20px) !important;
    -webkit-backdrop-filter: blur(20px) !important;
    border-right: 1px solid rgba(255, 255, 255, 0.05) !important;
}

/* Sidebar Text and Labels */
section[data-testid="stSidebar"] h2, section[data-testid="stSidebar"] p, section[data-testid="stSidebar"] label {
    font-family: 'Space Grotesk', sans-serif !important;
    color: #f1f5f9 !important;
}

section[data-testid="stSidebar"] label {
    text-transform: uppercase !important;
    font-size: 10px !important;
    letter-spacing: 0.1em !important;
    color: #94a3b8 !important;
    font-weight: 600 !important;
}

/* Custom dropdown and elements in sidebar */
div[data-testid="stSelectbox"] > div {
    background-color: rgba(30, 41, 59, 0.4) !important;
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    border-radius: 8px !important;
    color: #f1f5f9 !important;
}

/* Title header gradient styling */
h1 {
    font-family: 'Space Grotesk', sans-serif !important;
    font-weight: 700 !important;
    letter-spacing: -0.02em !important;
    background: linear-gradient(135deg, #60a5fa 0%, #a78bfa 100%) !important;
    -webkit-background-clip: text !important;
    -webkit-text-fill-color: transparent !important;
    font-size: 2.8rem !important;
    text-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

h3 {
    font-family: 'Inter', sans-serif !important;
    font-weight: 300 !important;
    color: #cbd5e1 !important;
}

/* Active explanations headers */
h4, h2, h3 {
    font-family: 'Space Grotesk', sans-serif !important;
}

/* Custom container styling for answer boxes with left borders */
.native-box {
    border-left: 5px solid #3b82f6 !important;
    background: rgba(30, 41, 59, 0.35) !important;
    backdrop-filter: blur(16px) !important;
    -webkit-backdrop-filter: blur(16px) !important;
    padding: 24px !important;
    border-radius: 0px 16px 16px 0px !important;
    border-top: 1px solid rgba(255, 255, 255, 0.06) !important;
    border-right: 1px solid rgba(255, 255, 255, 0.06) !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.06) !important;
    margin: 15px 0px 25px 0px !important;
    font-size: 1.05rem !important;
    line-height: 1.6 !important;
    color: #f1f5f9 !important;
    box-shadow: 0 10px 30px -10px rgba(0, 0, 0, 0.5) !important;
}

.english-box {
    border-left: 5px solid #64748b !important;
    background: rgba(30, 41, 59, 0.18) !important;
    backdrop-filter: blur(12px) !important;
    -webkit-backdrop-filter: blur(12px) !important;
    padding: 24px !important;
    border-radius: 0px 16px 16px 0px !important;
    border-top: 1px solid rgba(255, 255, 255, 0.03) !important;
    border-right: 1px solid rgba(255, 255, 255, 0.03) !important;
    border-bottom: 1px solid rgba(255, 255, 255, 0.03) !important;
    margin: 15px 0px 25px 0px !important;
    font-size: 1.05rem !important;
    line-height: 1.6 !important;
    color: #cbd5e1 !important;
    box-shadow: 0 8px 24px -12px rgba(0, 0, 0, 0.4) !important;
}

/* User's question card style in history/active view */
.user-query-card {
    background: rgba(59, 130, 246, 0.12) !important;
    border: 1px solid rgba(59, 130, 246, 0.2) !important;
    padding: 16px 20px !important;
    border-radius: 16px 16px 0 16px !important;
    font-size: 1.05rem !important;
    line-height: 1.6 !important;
    color: #e2e8f0 !important;
    margin-bottom: 20px !important;
    box-shadow: 0 4px 15px rgba(0,0,0,0.1) !important;
    display: block;
}

/* Pill badge container styling */
.badge-container {
    display: flex !important;
    flex-wrap: wrap !important;
    gap: 10px !important;
    margin-bottom: 24px !important;
    justify-content: center !important;
}

.pill-badge {
    padding: 6px 16px !important;
    border-radius: 9999px !important;
    font-size: 0.8rem !important;
    font-weight: 600 !important;
    text-transform: uppercase !important;
    letter-spacing: 0.05em !important;
    display: inline-block;
}

.badge-subject {
    background-color: rgba(59, 130, 246, 0.12) !important;
    border: 1px solid rgba(59, 130, 246, 0.25) !important;
    color: #60a5fa !important;
}

.badge-grade {
    background-color: rgba(168, 85, 247, 0.12) !important;
    border: 1px solid rgba(168, 85, 247, 0.25) !important;
    color: #c084fc !important;
}

.badge-lang {
    background-color: rgba(245, 158, 11, 0.12) !important;
    border: 1px solid rgba(245, 158, 11, 0.25) !important;
    color: #fbbf24 !important;
}

/* Custom buttons styling */
button, div.stButton button {
    background: linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%) !important;
    color: #ffffff !important;
    border: none !important;
    border-radius: 12px !important;
    padding: 12px 24px !important;
    font-weight: 600 !important;
    font-family: 'Space Grotesk', sans-serif !important;
    transition: all 0.25s ease !important;
    box-shadow: 0 4px 14px 0 rgba(37, 99, 235, 0.3) !important;
    text-transform: none !important;
}

button:hover, div.stButton button:hover {
    background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%) !important;
    box-shadow: 0 6px 20px 0 rgba(37, 99, 235, 0.45) !important;
    transform: translateY(-1px) !important;
}

/* Secondary/Sidebar buttons style */
section[data-testid="stSidebar"] button, section[data-testid="stSidebar"] div.stButton button {
    background: rgba(30, 41, 59, 0.5) !important;
    color: #cbd5e1 !important;
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    box-shadow: none !important;
}

section[data-testid="stSidebar"] button:hover, section[data-testid="stSidebar"] div.stButton button:hover {
    background: rgba(30, 41, 59, 0.8) !important;
    color: #ffffff !important;
    border: 1px solid rgba(255, 255, 255, 0.15) !important;
}

/* Expanders styling */
.stExpander {
    background-color: rgba(30, 41, 59, 0.15) !important;
    border: 1px solid rgba(255, 255, 255, 0.05) !important;
    border-radius: 16px !important;
    margin-bottom: 12px !important;
}

/* Input text area styling */
div[data-testid="stTextArea"] textarea {
    background-color: rgba(15, 23, 42, 0.5) !important;
    border: 1px solid rgba(255, 255, 255, 0.08) !important;
    border-radius: 14px !important;
    color: #f1f5f9 !important;
    padding: 16px !important;
    backdrop-filter: blur(10px) !important;
    -webkit-backdrop-filter: blur(10px) !important;
    font-family: 'Inter', sans-serif !important;
}

div[data-testid="stTextArea"] textarea:focus {
    border-color: #3b82f6 !important;
    box-shadow: 0 0 0 2px rgba(59, 130, 246, 0.2) !important;
}

/* Info notification box */
div[data-testid="stNotification"] {
    background-color: rgba(30, 41, 59, 0.3) !important;
    border: 1px solid rgba(255, 255, 255, 0.05) !important;
    border-radius: 14px !important;
    backdrop-filter: blur(8px) !important;
    -webkit-backdrop-filter: blur(8px) !important;
}

/* Clean Streamlit Header and Footer */
header[data-testid="stHeader"] {
    background-color: transparent !important;
}

footer {
    visibility: hidden !important;
}

/* Responsive adjustments */
@media (max-width: 768px) {
    .native-box, .english-box {
        padding: 18px !important;
        font-size: 0.95rem !important;
    }
}
</style>
""", unsafe_allow_html=True)


# --- Helper Function to Render Markdown to Safe HTML for Bordered Boxes ---
def render_md_to_html(text):
    """
    Renders basic markdown elements (headers, bold, lists, linebreaks)
    to safe HTML so it can be inside styled bordered divs without breaking.
    """
    # Escape existing HTML to prevent injection and raw tag display
    safe_text = html.escape(text.strip())
    
    # 1. Headers: ### Header -> <h4>Header</h4>
    safe_text = re.sub(
        r'###\s*(.*?)(?:\n|$)', 
        r'<h4 style="margin-top: 14px; margin-bottom: 6px; font-weight: 600; color: inherit;">\1</h4>', 
        safe_text
    )
    safe_text = re.sub(
        r'##\s*(.*?)(?:\n|$)', 
        r'<h3 style="margin-top: 18px; margin-bottom: 8px; font-weight: 700; color: inherit;">\1</h3>', 
        safe_text
    )
    safe_text = re.sub(
        r'#\s*(.*?)(?:\n|$)', 
        r'<h2 style="margin-top: 22px; margin-bottom: 10px; font-weight: 800; color: inherit;">\1</h2>', 
        safe_text
    )
    
    # 2. Bold: **text** -> <strong>text</strong>
    safe_text = re.sub(r'\*\*(.*?)\*\*', r'<strong>\1</strong>', safe_text)
    
    # 3. Bullet points: * item -> <li style="...">item</li>
    # First, handle lines starting with * or -
    safe_text = re.sub(
        r'^\s*[\*\-]\s*(.*?)(?:\n|$)', 
        r'<li style="margin-left: 20px; margin-bottom: 6px; list-style-type: square;">\1</li>', 
        safe_text, 
        flags=re.MULTILINE
    )
    
    # 4. New lines to HTML line breaks (ignoring breaks after header or list tags to avoid double spacing)
    safe_text = safe_text.replace('\n', '<br>')
    
    return safe_text


# --- Helper to Split Gemini Response by Separator ---
def split_gemini_response(response_text):
    """
    Splits the response into the target language and English translation parts.
    Uses flexible fallback options if exact ---ENGLISH--- separator is slightly mutated.
    """
    separators = [
        r"---ENGLISH---",
        r"--- ENGLISH ---",
        r"===ENGLISH===",
        r"=== ENGLISH ===",
        r"English Translation:",
        r"\*\*English:\*\*",
        r"## English"
    ]
    
    for sep in separators:
        parts = re.split(sep, response_text, flags=re.IGNORECASE)
        if len(parts) >= 2:
            return parts[0].strip(), parts[1].strip()
            
    # Fallback: if separator is missing completely, return everything as target lang
    return response_text, ""


# --- Example Questions Database ---
EXAMPLES = {
    "Mathematics": {
        "question": "Sipho has 3 bananas and Lerato gives him 4 more. How many bananas does Sipho have in total, and how do we write this as an equation?",
        "lang": "English"
    },
    "Science & Life Sciences": {
        "question": "Kungani amaqabi ezityalo eluhlaza? Cacisa ngemveliso yephotosynthesis.",
        "lang": "isiXhosa"
    },
    "History": {
        "question": "Nelson Mandela o ne a le mang, gape ke ka ntlha yang fa a le botlhokwa mo ditsong tsa Aforika Borwa?",
        "lang": "Setswana"
    },
    "Geography": {
        "question": "Uthini umehluko phakathi kwesimo sezulu (weather) nendlela yezulu (climate) lapha eNingizimu Afrika?",
        "lang": "isiZulu"
    },
    "English": {
        "question": "Explain the difference between 'there', 'their', and 'they're' using simple sentences.",
        "lang": "English"
    },
    "Technology": {
        "question": "Keng phapano gare ga di-input le di-output device tša khomphutha?",
        "lang": "Sepedi"
    },
    "Economics": {
        "question": "Explain why inflation makes the price of a loaf of bread or a taxi fare go up in Rands.",
        "lang": "English"
    },
    "General": {
        "question": "Waarom skyn die son so warm in die somer en hoekom is dit koud in die winter?",
        "lang": "Afrikaans"
    }
}


# --- Initialize Session State ---
if "chat_history" not in st.session_state:
    st.session_state.chat_history = []

if "text_input_value" not in st.session_state:
    st.session_state.text_input_value = ""


# --- Sidebar Setup ---
st.sidebar.markdown("<h2 style='text-align: center; margin-bottom: 0px;'>🎓 Settings</h2>", unsafe_allow_html=True)
st.sidebar.markdown("<p style='text-align: center; color: gray; font-size: 0.9rem;'>Customize your homework tutor</p>", unsafe_allow_html=True)
st.sidebar.divider()

# Language Dropdown
selected_lang = st.sidebar.selectbox(
    "Select Language to explain in:",
    [
        "isiZulu", "isiXhosa", "Sesotho", "Setswana", "Sepedi", "Afrikaans", 
        "Xitsonga", "SiSwati", "Tshivenda", "isiNdebele", "English", "French", "Portuguese"
    ],
    index=10 # Defaults to English
)

# Subject Dropdown
selected_subject = st.sidebar.selectbox(
    "Select Subject:",
    ["Mathematics", "Science & Life Sciences", "History", "Geography", "English", "Technology", "Economics", "General"]
)

# Grade Level Dropdown
selected_grade = st.sidebar.selectbox(
    "Select Grade Level:",
    ["Grade 1–3", "Grade 4–6", "Grade 7–9", "Grade 10–12"]
)

st.sidebar.divider()

# Example Question Widget
example = EXAMPLES.get(selected_subject, {"question": "", "lang": "English"})
st.sidebar.markdown(f"**💡 Example Question ({example['lang']}):**")
st.sidebar.info(f"\"{example['question']}\"")

if st.sidebar.button("📝 Use this example", use_container_width=True):
    st.session_state.text_input_value = example["question"]
    st.rerun()

st.sidebar.divider()

# API Key Troubleshooting or Override
api_key = os.getenv("GEMINI_API_KEY")

# Toggle to Show English
show_english = st.sidebar.toggle("🇬🇧 Show English translation", value=True)

# Clear History Button
if st.sidebar.button("🗑️ Clear Chat History", use_container_width=True):
    st.session_state.chat_history = []
    st.success("Chat history cleared!")
    st.rerun()


# --- Main UI Panel ---
st.markdown("<h1 style='text-align: center; margin-bottom: 10px;'>🎓 HomeworkHelper</h1>", unsafe_allow_html=True)
st.markdown("<h3 style='text-align: center; font-weight: 300; margin-top: 0px;'>Your South African Multilingual AI Tutor</h3>", unsafe_allow_html=True)

# Subject pill badges
st.markdown(f"""
<div class='badge-container'>
    <span class='pill-badge badge-subject'>📚 {selected_subject}</span>
    <span class='pill-badge badge-grade'>🎒 {selected_grade}</span>
    <span class='pill-badge badge-lang'>🗣️ Explanation in {selected_lang}</span>
</div>
""", unsafe_allow_html=True)

# Main Text Area
user_query = st.text_area(
    "Enter your homework question below (you can write in any language!):",
    value=st.session_state.text_input_value,
    placeholder="e.g., Explain the water cycle... / Cacisa ngomjikelo wamanzi...",
    height=120
)

# Button to trigger Gemini API
get_explanation = st.button("🚀 Get Explanation", type="primary", use_container_width=True)


# --- Gemini API Call Action ---
if get_explanation:
    if not user_query.strip():
        st.warning("Please type a homework question first!")
    elif not api_key:
        st.error("""
        🔑 **Gemini API Key Missing!**
        
        To use this app, please add your Gemini API Key.
        1. Create a `.env` file in the root directory.
        2. Put your API key inside: `GEMINI_API_KEY=your_actual_api_key`
        3. Or define it in your Cloud Environment secrets.
        """)
    else:
        with st.spinner("💭 Asking your AI Tutor... Please wait..."):
            try:
                # Configure the API client
                genai.configure(apiKey=api_key)
                
                # Instruction sets based on grade levels
                grade_instructions = {
                    "Grade 1–3": "Use extremely simple vocabulary, very short sentences, a playful, warm tone, and highly visual analogies appropriate for 6 to 9 year olds.",
                    "Grade 4–6": "Use plain, simple sentences, clear steps, clear definitions, and a friendly guidance tone appropriate for 10 to 12 year olds.",
                    "Grade 7–9": "Use clear language, structured explanations, easy-to-follow steps, and an engaging educational tone appropriate for high school beginners.",
                    "Grade 10–12": "Use full, detailed academic explanations, accurate scientific or historical terms, complete reasoning, and a professional supporting tone."
                }
                
                level_detail = grade_instructions.get(selected_grade, "Use clear and accessible language.")
                
                # Constructing the comprehensive system-level prompt
                system_prompt = f"""
                You are HomeworkHelper, a highly skilled, compassionate, and expert multilingual tutor for South African school learners.
                Your job is to answer the following school question clearly, accurately, and encouragingly.
                
                Current Student Session Information:
                - Subject: {selected_subject}
                - Grade Level: {selected_grade}
                - Target Language for first explanation: {selected_lang}
                - Student's Question: "{user_query}"
                
                Follow these strict structural rules:
                1. Detect the language of the question.
                2. You MUST write your first full explanation in the target language: {selected_lang}.
                3. Tailor the language complexity and depth: {level_detail}.
                4. Always use South African-specific examples:
                   - Refer to Rands (R) instead of dollars or cents.
                   - Mention local South African locations (e.g. Durban, Soweto, Kruger National Park, Limpopo, Cape Town, Drakensberg).
                   - Mention local animals (e.g. springboks, lions, kudus, zebras, meerkats, African penguins) and local names (e.g. Sipho, Lerato, Thabo, Chloe, Fatima, Zola, Bandile).
                5. Structure the explanation using these sections (use bold titles):
                   - **Main Answer**: A direct, simple answer to the question.
                   - **Short Explanation**: Break down the concept in step-by-step, simple language.
                   - **Practical South African Example**: A real-world example set in South Africa that makes the concept easy to visualize.
                   - **Encouraging Closing Line**: An uplifting, positive closing line in the native language to motivate the student.
                
                6. After completing the full explanation in the target language ({selected_lang}), you MUST output the exact separator line:
                ---ENGLISH---
                
                7. After the separator, provide the EXACT same explanation structure (Main Answer, Short Explanation, Practical South African Example, Encouraging Closing Line) fully in English. If the target language is already English, you must still provide the separator and the English translation.
                
                Keep your tone warm, encouraging, engaging, and patient, just like a great South African school teacher!
                """
                
                # Initialize Gemini Model (using the requested gemini-2.5-flash)
                model = genai.GenerativeModel('gemini-2.5-flash')
                
                # Generate Content
                response = model.generate_content(system_prompt)
                
                # Save results to session state
                if response and response.text:
                    native_part, english_part = split_gemini_response(response.text)
                    
                    # Store to chat history (newest first)
                    st.session_state.chat_history.insert(0, {
                        "question": user_query,
                        "subject": selected_subject,
                        "grade": selected_grade,
                        "lang": selected_lang,
                        "native": native_part,
                        "english": english_part
                    })
                    
                    # Clear input text field state
                    st.session_state.text_input_value = ""
                    st.rerun()
                else:
                    st.error("No response received from Gemini API. Please try again.")
            except Exception as e:
                st.error(f"Error calling the Gemini API: {str(e)}")


# --- Display Explanations and History ---
if st.session_state.chat_history:
    # Display the latest response at the very top
    latest = st.session_state.chat_history[0]
    
    st.markdown("---")
    st.markdown(f"### 💬 Active Explanation")
    
    st.markdown(f"""
    <div class="user-query-card">
        <strong>Question:</strong> <em>"{latest['question']}"</em>
    </div>
    """, unsafe_allow_html=True)
    
    # 1. Native Language Explanation Box (Blue left border)
    st.markdown(f"🗣️ **Tutor Explanation in {latest['lang']}:**")
    native_html = render_md_to_html(latest['native'])
    st.markdown(f'<div class="native-box">{native_html}</div>', unsafe_allow_html=True)
    
    # 2. English Translation Box (Grey left border) - conditional on toggle
    if show_english and latest['english']:
        st.markdown("🇬🇧 **English Translation:**")
        english_html = render_md_to_html(latest['english'])
        st.markdown(f'<div class="english-box">{english_html}</div>', unsafe_allow_html=True)
        
    # --- Chat / Question History Section ---
    if len(st.session_state.chat_history) > 1:
        st.markdown("---")
        st.markdown("### 📜 Previous Homework Questions")
        
        for idx, item in enumerate(st.session_state.chat_history[1:]):
            with st.expander(f"📚 {item['subject']} ({item['grade']}) — Q: {item['question'][:60]}..."):
                st.markdown(f"""
                <div class="user-query-card">
                    <strong>Original Question:</strong> <em>"{item['question']}"</em>
                </div>
                """, unsafe_allow_html=True)
                st.markdown(f"**Language:** {item['lang']}")
                
                st.markdown(f"🗣️ **Explanation ({item['lang']}):**")
                prev_native_html = render_md_to_html(item['native'])
                st.markdown(f'<div class="native-box">{prev_native_html}</div>', unsafe_allow_html=True)
                
                if show_english and item['english']:
                    st.markdown("🇬🇧 **English Translation:**")
                    prev_english_html = render_md_to_html(item['english'])
                    st.markdown(f'<div class="english-box">{prev_english_html}</div>', unsafe_allow_html=True)

else:
    # Initial state screen instructions
    st.markdown("---")
    st.info("""
    👋 **Welcome to HomeworkHelper!**
    
    To get started:
    1. Select your target **Language**, **Subject**, and **Grade Level** in the left sidebar settings.
    2. Enter your homework question in the main text box. You can ask in your local language or English.
    3. Click **Get Explanation**!
    
    *Hint: You can also use the example questions in the sidebar to try it out instantly!*
    """)


# --- Footer ---
st.markdown("---")
st.markdown(
    "<div style='text-align: center; color: gray; font-size: 0.85rem; padding: 10px 0px;'>"
    "Built with Gemini 2.5 Flash · Google Cloud Run · Google Cloud & Gemini Buildathon 2026"
    "</div>", 
    unsafe_allow_html=True
)
