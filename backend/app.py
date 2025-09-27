import json
from pathlib import Path
from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import google.generativeai as genai
import os

# ✅ 1. Configure Gemini API
genai.configure(api_key="AIzaSyBjOR_Ph4gU7sLkRbiBx191PJNvt16fit0")  # Replace with your real key

# ✅ 2. Initialize Gemini model
model = genai.GenerativeModel('gemini-1.5-flash')

# ✅ 3. Initialize Flask app
app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app)

# ✅ 4. Ensure chat_history.json file exists
HISTORY_FILE = Path("chat_history.json")
if not HISTORY_FILE.exists():
    HISTORY_FILE.write_text(json.dumps({}))  # Create empty JSON file

# ✅ 5. Serve Login Page
@app.route('/')
def serve_login():
    return send_from_directory(app.static_folder, 'index.html')

# ✅ 6. Serve Chat Page
@app.route('/chat.html')
def serve_chat():
    return send_from_directory(app.static_folder, 'chat.html')

# ✅ 7. Serve Static Files (JS, CSS, etc.)
@app.route('/<path:path>')
def serve_static_files(path):
    return send_from_directory(app.static_folder, path)

# ✅ 8. Chat API Endpoint (POST)
@app.route('/chat', methods=['POST'])
def chat():
    try:
        data = request.get_json(force=True)
        user_msg = data.get('message')
        user_email = data.get('email')

        print("📩 Message received from:", user_email)
        print("📨 Message:", user_msg)

        if not user_msg or not user_email:
            return jsonify({'reply': "Missing message or email."}), 400

        # ✅ Generate Gemini reply
        gemini_response = model.generate_content(user_msg)
        bot_reply = gemini_response.text.strip()

        # ✅ Load or reset history file
        try:
            with open(HISTORY_FILE, 'r') as f:
                history = json.load(f)
        except (json.JSONDecodeError, FileNotFoundError):
            history = {}

        # ✅ Save chat to user history
        history.setdefault(user_email, []).append({
            "user": user_msg,
            "bot": bot_reply
        })

        with open(HISTORY_FILE, 'w') as f:
            json.dump(history, f, indent=2)

        return jsonify({'reply': bot_reply})

    except Exception as e:
        print("❌ Server error:", str(e))
        return jsonify({'reply': f"Server Error: {str(e)}"}), 500

# ✅ 9. Endpoint to fetch chat history for user
@app.route('/history', methods=['GET'])
def get_history():
    user_email = request.args.get('email')

    if not user_email:
        return jsonify({'history': []}), 400

    try:
        with open(HISTORY_FILE, 'r') as f:
            history = json.load(f)
    except (json.JSONDecodeError, FileNotFoundError):
        history = {}

    user_history = history.get(user_email, [])
    return jsonify({'history': user_history})

# ✅ 10. Run the Flask app
if __name__ == '__main__':
    app.run(debug=True)



