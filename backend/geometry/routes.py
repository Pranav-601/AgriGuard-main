from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
import math
from datetime import datetime
from typing import List, Dict, Union
import jwt as pyjwt
import os
from db import db

geometry_bp = Blueprint("geometry", __name__)

# Initialize user collection
user_collection = db["users"]

def get_user_from_token():
    """Extract user email from JWT token (handles both cookie and header auth)"""
    token = None
    
    # Try to get token from cookie first
    if 'token' in request.cookies:
        token = request.cookies.get('token')
    
    # Try to get token from Authorization header
    if not token and 'Authorization' in request.headers:
        auth_header = request.headers['Authorization']
        if auth_header.startswith('Bearer '):
            token = auth_header.split(' ')[1]
    
    if not token:
        return None
    
    try:
        # Decode the token
        secret = os.getenv('JWT_SECRET')
        payload = pyjwt.decode(token, secret, algorithms=['HS256'])
        
        # Extract email (your tokens use 'email' field)
        email = payload.get('email')
        return email
    except Exception as e:
        print(f"Token decode error: {e}")
        return None

def validate_polygon_points(points: List[Dict]) -> Union[List[Dict], str]:
    """Validate polygon points input"""
    if not isinstance(points, list):
        return "Points must be a list"
    
    if len(points) < 3:
        return "At least 3 points are required to form a polygon"
    
    for i, point in enumerate(points):
        if not isinstance(point, dict):
            return f"Point {i+1} must be an object"
        
        if "lat" not in point or "lng" not in point:
            return f"Point {i+1} must contain 'lat' and 'lng' fields"
        
        try:
            lat = float(point["lat"])
            lng = float(point["lng"])
            
            if not (-90 <= lat <= 90):
                return f"Point {i+1}: latitude must be between -90 and 90"
            
            if not (-180 <= lng <= 180):
                return f"Point {i+1}: longitude must be between -180 and 180"
                
        except (ValueError, TypeError):
            return f"Point {i+1}: lat and lng must be valid numbers"
    
    return points

def calculate_polygon_area(points: List[Dict]) -> float:
    """
    Calculate the area of a polygon on Earth's surface using spherical geometry.
    Uses the spherical excess method for accurate area calculation.
    
    Args:
        points: List of dictionaries with 'lat' and 'lng' keys
        
    Returns:
        Area in square meters
    """
    if len(points) < 3:
        return 0.0
    
    # Earth's radius in meters
    EARTH_RADIUS = 6371000
    
    # Convert degrees to radians
    def to_radians(deg):
        return deg * math.pi / 180
    
    # Convert coordinates to radians
    coords_rad = [(to_radians(p["lat"]), to_radians(p["lng"])) for p in points]
    
    # Close the polygon if not already closed
    if coords_rad[0] != coords_rad[-1]:
        coords_rad.append(coords_rad[0])
    
    # Calculate area using spherical excess method
    n = len(coords_rad) - 1
    area = 0.0
    
    for i in range(n):
        j = (i + 1) % n
        area += (coords_rad[j][1] - coords_rad[i][1]) * math.sin(coords_rad[i][0])
    
    area = abs(area) * EARTH_RADIUS * EARTH_RADIUS / 2.0
    
    return area

def save_polygon_to_user(user_email: str, polygon_data: Dict) -> bool:
    """Save polygon coordinates to user's saved polygons"""
    try:
        polygon_entry = {
            "polygon_id": str(datetime.utcnow().timestamp()).replace(".", ""),
            "name": polygon_data.get("name", f"Polygon {datetime.utcnow().strftime('%Y-%m-%d %H:%M')}"),
            "coordinates": polygon_data["points"],
            "area_sq_m": polygon_data["area_sq_m"],
            "area_acres": polygon_data["area_acres"],
            "created_at": datetime.utcnow(),
            "description": polygon_data.get("description", "")
        }
        
        result = user_collection.update_one(
            {"email": user_email},
            {
                "$push": {"saved_polygons": polygon_entry},
                "$set": {"updated_at": datetime.utcnow()}
            }
        )
        return result.modified_count > 0
    except Exception as e:
        print(f"Error saving polygon: {e}")
        return False

def get_user_polygons(user_email: str) -> List[Dict]:
    """Get all saved polygons for a user"""
    user = user_collection.find_one({"email": user_email}, {"saved_polygons": 1})
    if user and "saved_polygons" in user:
        return user["saved_polygons"]
    return []

def delete_user_polygon(user_email: str, polygon_id: str) -> bool:
    """Delete a specific polygon from user's saved polygons"""
    try:
        result = user_collection.update_one(
            {"email": user_email},
            {
                "$pull": {"saved_polygons": {"polygon_id": polygon_id}},
                "$set": {"updated_at": datetime.utcnow()}
            }
        )
        return result.modified_count > 0
    except Exception as e:
        print(f"Error deleting polygon: {e}")
        return False

def update_polygon(user_email: str, polygon_id: str, update_data: Dict) -> bool:
    """Update a specific polygon"""
    try:
        set_fields = {}
        for field in ["name", "description", "coordinates"]:
            if field in update_data:
                set_fields[f"saved_polygons.$.{field}"] = update_data[field]
        
        if not set_fields:
            return False
        
        set_fields["updated_at"] = datetime.utcnow()
        
        result = user_collection.update_one(
            {"email": user_email, "saved_polygons.polygon_id": polygon_id},
            {"$set": set_fields}
        )
        return result.modified_count > 0
    except Exception as e:
        print(f"Error updating polygon: {e}")
        return False

@geometry_bp.route("/test-token", methods=["GET"])
def test_token():
    """Test endpoint to debug JWT token"""
    try:
        email = get_user_from_token()
        if not email:
            return jsonify({"error": "No valid token found"}), 401
            
        return jsonify({
            "message": "Token is valid",
            "email": email,
            "type": type(email).__name__
        })
    except Exception as e:
        return jsonify({"error": f"Token error: {str(e)}"}), 500

@geometry_bp.route("/health", methods=["GET"])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "service": "geometry",
        "message": "Geometry calculation service is running"
    })

@geometry_bp.route("/polygon-area", methods=["POST"])
def calculate_area():
    """Calculate area of polygon from latitude-longitude coordinates"""
    try:
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "No JSON data provided"}), 400
        
        if "points" not in data:
            return jsonify({"error": "Missing 'points' field in request"}), 400
        
        # Validate points
        validation_result = validate_polygon_points(data["points"])
        if isinstance(validation_result, str):
            return jsonify({"error": validation_result}), 400
        
        points = validation_result
        
        # Calculate area
        area_sq_m = calculate_polygon_area(points)
        
        # Convert to acres (1 acre = 4046.86 square meters)
        area_acres = area_sq_m / 4046.86
        
        return jsonify({
            "area_sq_m": round(area_sq_m, 2),
            "area_acres": round(area_acres, 4)
        })
        
    except Exception as e:
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500

@geometry_bp.route("/save-polygon", methods=["POST"])
def save_polygon():
    """Save polygon coordinates to user's account"""
    try:
        # Get user email from token
        current_user_email = get_user_from_token()
        if not current_user_email:
            return jsonify({"error": "Authentication required"}), 401
            
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "No JSON data provided"}), 400
        
        if "points" not in data:
            return jsonify({"error": "Missing 'points' field in request"}), 400
        
        # Validate points
        validation_result = validate_polygon_points(data["points"])
        if isinstance(validation_result, str):
            return jsonify({"error": validation_result}), 400
        
        points = validation_result
        
        # Calculate area
        area_sq_m = calculate_polygon_area(points)
        area_acres = area_sq_m / 4046.86
        
        # Prepare polygon data
        polygon_data = {
            "points": points,
            "area_sq_m": round(area_sq_m, 2),
            "area_acres": round(area_acres, 4),
            "name": data.get("name", ""),
            "description": data.get("description", "")
        }
        
        # Save to user account
        success = save_polygon_to_user(current_user_email, polygon_data)
        
        if success:
            return jsonify({
                "message": "Polygon saved successfully",
                "polygon_data": polygon_data
            }), 201
        else:
            return jsonify({"error": "Failed to save polygon"}), 500
            
    except Exception as e:
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500

@geometry_bp.route("/my-polygons", methods=["GET"])
def get_user_polygons_route():
    """Get all saved polygons for the current user"""
    try:
        current_user_email = get_user_from_token()
        if not current_user_email:
            return jsonify({"error": "Authentication required"}), 401
            
        polygons = get_user_polygons(current_user_email)
        
        return jsonify({
            "polygons": polygons,
            "total_count": len(polygons)
        })
        
    except Exception as e:
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500

@geometry_bp.route("/polygon/<polygon_id>", methods=["DELETE"])
def delete_polygon_route(polygon_id):
    """Delete a specific polygon from user's saved polygons"""
    try:
        current_user_email = get_user_from_token()
        if not current_user_email:
            return jsonify({"error": "Authentication required"}), 401
            
        success = delete_user_polygon(current_user_email, polygon_id)
        
        if success:
            return jsonify({"message": "Polygon deleted successfully"})
        else:
            return jsonify({"error": "Polygon not found or deletion failed"}), 404
            
    except Exception as e:
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500

@geometry_bp.route("/polygon/<polygon_id>", methods=["PUT"])
def update_polygon_route(polygon_id):
    """Update a specific polygon"""
    try:
        current_user_email = get_user_from_token()
        if not current_user_email:
            return jsonify({"error": "Authentication required"}), 401
            
        data = request.get_json()
        
        if not data:
            return jsonify({"error": "No JSON data provided"}), 400
        
        # If coordinates are being updated, validate them
        if "coordinates" in data:
            validation_result = validate_polygon_points(data["coordinates"])
            if isinstance(validation_result, str):
                return jsonify({"error": validation_result}), 400
            data["coordinates"] = validation_result
        
        success = update_polygon(current_user_email, polygon_id, data)
        
        if success:
            return jsonify({"message": "Polygon updated successfully"})
        else:
            return jsonify({"error": "Polygon not found or update failed"}), 404
            
    except Exception as e:
        return jsonify({"error": f"Internal server error: {str(e)}"}), 500