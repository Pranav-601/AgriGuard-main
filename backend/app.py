from flask import Flask, jsonify
from flask_jwt_extended import JWTManager
from flask_cors import CORS
from dotenv import load_dotenv
import os

# Import Blueprints
from auth.routes import auth_bp
from weather.routes import weather_bp
from rag_bot.flask_app import chatbot_bp, init_chatbot_app
from model.integrated_flask_app import image_bp, init_image_app
from voice.voice_rag_api import voice_bp, init_voice_app
from geometry.routes import geometry_bp
from crop_recommendation.routes import crop_recommendation_bp
from schemes.routes import schemes_bp
load_dotenv()       

app = Flask(__name__)
app.config["JWT_SECRET_KEY"] = os.getenv("JWT_SECRET")

# Configure JWT to accept tokens from cookies
app.config["JWT_TOKEN_LOCATION"] = ["headers", "cookies"]
app.config["JWT_COOKIE_CSRF_PROTECT"] = False  # Disable CSRF for now, enable in production
app.config["JWT_ACCESS_COOKIE_NAME"] = "token"
app.config["JWT_COOKIE_SECURE"] = False  # Set to True in production with HTTPS

CORS(app,
    resources={r"/*": {"origins": ["http://127.0.0.1:3000"]}},
    supports_credentials=True)
jwt = JWTManager(app)

# Custom JWT decoder to handle tokens created with standard jwt library
@jwt.token_in_blocklist_loader
def check_if_token_revoked(jwt_header, jwt_payload):
    return False

@jwt.user_identity_loader
def user_identity_lookup(user):
    return user

@jwt.user_lookup_loader
def user_lookup_callback(_jwt_header, jwt_data):
    identity = jwt_data["sub"] if "sub" in jwt_data else jwt_data.get("email")
    return identity

# Custom additional claims loader to handle legacy tokens
@jwt.additional_claims_loader
def add_claims_to_access_token(identity):
    return {"email": identity}

# Custom JWT token verification for tokens with email claim
@jwt.expired_token_loader
def expired_token_callback(jwt_header, jwt_payload):
    return jsonify({"error": "Token has expired"}), 401

@jwt.invalid_token_loader
def invalid_token_callback(error):
    return jsonify({"error": "Invalid token"}), 401

@jwt.unauthorized_loader
def missing_token_callback(error):
    return jsonify({"error": "Authorization token is required"}), 401

# Register Blueprints
app.register_blueprint(auth_bp, url_prefix="/auth")
app.register_blueprint(weather_bp, url_prefix="/weather")
app.register_blueprint(chatbot_bp, url_prefix="/chatbot")
app.register_blueprint(image_bp, url_prefix="/image")
app.register_blueprint(voice_bp, url_prefix="/voice")
app.register_blueprint(geometry_bp, url_prefix="/geometry")
app.register_blueprint(crop_recommendation_bp, url_prefix="/crop-recommendation")
app.register_blueprint(schemes_bp, url_prefix="/schemes")

init_chatbot_app(kb_dir="rag_bot/data/kb", db_path="rag_bot/chroma_db")
init_image_app(model_path="model/best_plant_model.pth", db_path="model/chroma_db")
init_voice_app(kb_dir="voice/data/kb", db_path="voice/chroma_db")

@app.route("/")
def home():
    return """
        <h1>Flask Backend API Server</h1>
        <h2>Available Services:</h2>
        <ul>
            <li><a href='/auth/login'>Authentication (Google OAuth)</a></li>
            <li>Weather API - /weather/*</li>
            <li>Chatbot (RAG) - /chatbot/*</li>
            <li>Image Processing - /image/*</li>
            <li>Voice Processing - /voice/*</li>
            <li>Geometry (Polygon Area) - /geometry/*</li>
        </ul>
        <h3>Geometry API Usage:</h3>
        <p>POST /geometry/polygon-area</p>
        <p>Calculate area of polygon from lat/lng coordinates</p>
        <p>GET /geometry/health - Health check</p>
    """

if __name__ == "__main__":
    app.run(debug=True)
