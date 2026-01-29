import os
import pathlib
from flask import Blueprint, redirect, request, jsonify, make_response
from google_auth_oauthlib.flow import Flow
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token
from flask_jwt_extended import create_access_token, jwt_required, get_jwt_identity
import jwt
import datetime
from dotenv import load_dotenv
from db import users_col

load_dotenv()

GOOGLE_CLIENT_ID = os.getenv("GOOGLE_CLIENT_ID")
os.environ["OAUTHLIB_INSECURE_TRANSPORT"] = "1"

### CHANGE: updated redirect URI to hit frontend callback instead of backend
REDIRECT_URI = "http://127.0.0.1:5000/auth/callback"
  # <-- Frontend will handle

auth_bp = Blueprint("auth", __name__)

client_secrets_file = os.path.join(
    pathlib.Path(__file__).parent.parent, "client-secrets.json"
)

@auth_bp.route("/login")
def login():
    flow = Flow.from_client_secrets_file(
        client_secrets_file=client_secrets_file,
        scopes=[
            "openid",
            "https://www.googleapis.com/auth/userinfo.email",
            "https://www.googleapis.com/auth/userinfo.profile"
        ],
        redirect_uri=REDIRECT_URI
    )

    ### CHANGE: added prompt, offline access, include granted scopes
    authorization_url, _ = flow.authorization_url(
        access_type="offline",
        include_granted_scopes="true",
        prompt="select_account"
    )

    return jsonify({"auth_url": authorization_url})   ### CHANGE: Instead of redirect, send URL to frontend


@auth_bp.route("/callback")
def callback():
    flow = Flow.from_client_secrets_file(
        client_secrets_file,
        scopes=[
            "openid",
            "https://www.googleapis.com/auth/userinfo.email",
            "https://www.googleapis.com/auth/userinfo.profile"
        ],
        redirect_uri=REDIRECT_URI
    )
    flow.fetch_token(authorization_response=request.url)
    credentials = flow.credentials

    user_info = id_token.verify_oauth2_token(
        credentials._id_token,
        google_requests.Request(),
        os.getenv("GOOGLE_CLIENT_ID")
    )

    email = user_info["email"]
    name = user_info.get("name", "")
    picture = user_info.get("picture", "")

    # Store or update user
    users_col.update_one(
        {"email": email},
        {"$set": {"name": name, "picture": picture}},
        upsert=True
    )

    # Generate JWT using Flask-JWT-Extended
    access_token = create_access_token(
        identity=email,
        expires_delta=datetime.timedelta(days=7)
    )

    # Set HTTP-only cookie (SECURE)
    response = make_response(redirect("http://127.0.0.1:3000/login/success"))
    response.set_cookie(
        "token",
        access_token,
        httponly=True,
        secure=False,       # Must be False for local HTTP
        samesite="Lax",     # Lax works locally for top-level navigation
        max_age=7 * 24 * 60 * 60
    )

    return response


@auth_bp.route("/me")
@jwt_required()
def me():
    try:
        current_user_email = get_jwt_identity()
        user = users_col.find_one({"email": current_user_email})
        if not user:
            return jsonify({"error": "User not found"}), 404

        return jsonify({
            "email": user["email"],
            "name": user.get("name", ""),
            "picture": user.get("picture", "")
        })
    except Exception as e:
        return jsonify({"error": "Invalid token"}), 401

# @auth_bp.route("/protected")
# @jwt_required()
# def protected_route():
#     user_id = get_jwt_identity()
#     return jsonify({"message": "Access granted", "user_id": user_id})

# @auth_bp.route("/logout")
# def logout():
#     return "Logout handled by frontend (delete JWT token)."
