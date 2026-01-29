"""
Geometry utility functions for geographic calculations.

This module contains helper functions for various geometric calculations
on Earth's surface using spherical geometry.
"""

import math

# Earth's radius in meters (mean radius)
EARTH_RADIUS_M = 6371000

# Conversion constants
ACRES_PER_SQ_METER = 1 / 4046.86
SQ_FEET_PER_SQ_METER = 10.7639
SQ_KM_PER_SQ_METER = 1e-6

def degrees_to_radians(degrees):
    """Convert degrees to radians."""
    return math.radians(degrees)

def radians_to_degrees(radians):
    """Convert radians to degrees."""
    return math.degrees(radians)

def haversine_distance(lat1, lng1, lat2, lng2):
    """
    Calculate the great circle distance between two points on Earth.
    
    Args:
        lat1, lng1: Latitude and longitude of first point (in degrees)
        lat2, lng2: Latitude and longitude of second point (in degrees)
        
    Returns:
        float: Distance in meters
    """
    # Convert to radians
    lat1_rad = degrees_to_radians(lat1)
    lng1_rad = degrees_to_radians(lng1)
    lat2_rad = degrees_to_radians(lat2)
    lng2_rad = degrees_to_radians(lng2)
    
    # Haversine formula
    dlat = lat2_rad - lat1_rad
    dlng = lng2_rad - lng1_rad
    
    a = (math.sin(dlat / 2) ** 2 + 
         math.cos(lat1_rad) * math.cos(lat2_rad) * math.sin(dlng / 2) ** 2)
    c = 2 * math.asin(math.sqrt(a))
    
    return EARTH_RADIUS_M * c

def bearing_between_points(lat1, lng1, lat2, lng2):
    """
    Calculate the bearing (direction) from point 1 to point 2.
    
    Args:
        lat1, lng1: Latitude and longitude of first point (in degrees)
        lat2, lng2: Latitude and longitude of second point (in degrees)
        
    Returns:
        float: Bearing in degrees (0-360, where 0 is North)
    """
    lat1_rad = degrees_to_radians(lat1)
    lng1_rad = degrees_to_radians(lng1)
    lat2_rad = degrees_to_radians(lat2)
    lng2_rad = degrees_to_radians(lng2)
    
    dlng = lng2_rad - lng1_rad
    
    y = math.sin(dlng) * math.cos(lat2_rad)
    x = (math.cos(lat1_rad) * math.sin(lat2_rad) - 
         math.sin(lat1_rad) * math.cos(lat2_rad) * math.cos(dlng))
    
    bearing_rad = math.atan2(y, x)
    bearing_deg = radians_to_degrees(bearing_rad)
    
    # Normalize to 0-360 degrees
    return (bearing_deg + 360) % 360

def polygon_centroid(points):
    """
    Calculate the centroid (center point) of a polygon.
    
    Args:
        points: List of dictionaries with 'lat' and 'lng' keys
        
    Returns:
        dict: Dictionary with 'lat' and 'lng' keys for centroid
    """
    if not points:
        return None
    
    lat_sum = sum(float(point['lat']) for point in points)
    lng_sum = sum(float(point['lng']) for point in points)
    count = len(points)
    
    return {
        'lat': lat_sum / count,
        'lng': lng_sum / count
    }

def area_conversions(area_sq_m):
    """
    Convert area from square meters to various units.
    
    Args:
        area_sq_m: Area in square meters
        
    Returns:
        dict: Dictionary with area in different units
    """
    return {
        'sq_meters': area_sq_m,
        'acres': area_sq_m * ACRES_PER_SQ_METER,
        'sq_feet': area_sq_m * SQ_FEET_PER_SQ_METER,
        'sq_kilometers': area_sq_m * SQ_KM_PER_SQ_METER,
        'hectares': area_sq_m / 10000
    }

def validate_coordinate(lat, lng):
    """
    Validate latitude and longitude coordinates.
    
    Args:
        lat: Latitude in degrees
        lng: Longitude in degrees
        
    Returns:
        tuple: (is_valid: bool, error_message: str or None)
    """
    try:
        lat_float = float(lat)
        lng_float = float(lng)
    except (ValueError, TypeError):
        return False, "Coordinates must be valid numbers"
    
    if not (-90 <= lat_float <= 90):
        return False, f"Latitude must be between -90 and 90 degrees, got {lat_float}"
    
    if not (-180 <= lng_float <= 180):
        return False, f"Longitude must be between -180 and 180 degrees, got {lng_float}"
    
    return True, None

def normalize_longitude(lng):
    """
    Normalize longitude to be within -180 to 180 degrees.
    
    Args:
        lng: Longitude in degrees
        
    Returns:
        float: Normalized longitude
    """
    while lng > 180:
        lng -= 360
    while lng < -180:
        lng += 360
    return lng