"""
Standalone test for the polygon area calculation logic.

This script tests the core calculation functions without requiring Flask to be running.
"""

import sys
import math

def validate_polygon_points(points):
    """
    Validate polygon points for area calculation.
    """
    if not isinstance(points, list):
        return False, "Points must be provided as a list"
    
    if len(points) < 3:
        return False, "At least 3 points are required to form a polygon"
    
    for i, point in enumerate(points):
        if not isinstance(point, dict):
            return False, f"Point {i + 1} must be an object"
        
        if 'lat' not in point or 'lng' not in point:
            return False, f"Point {i + 1} must include 'lat' and 'lng' properties"
        
        try:
            lat = float(point['lat'])
            lng = float(point['lng'])
        except (ValueError, TypeError):
            return False, f"Point {i + 1}: 'lat' and 'lng' must be valid numbers"
        
        if not (-90 <= lat <= 90):
            return False, f"Point {i + 1}: latitude must be between -90 and 90 degrees"
        
        if not (-180 <= lng <= 180):
            return False, f"Point {i + 1}: longitude must be between -180 and 180 degrees"
    
    return True, None

def calculate_polygon_area(points):
    """
    Calculate the area of a polygon on Earth's surface using spherical geometry.
    """
    EARTH_RADIUS = 6371000  # Earth radius in meters
    
    # Convert degrees to radians
    coords = []
    for point in points:
        lat_rad = math.radians(float(point['lat']))
        lng_rad = math.radians(float(point['lng']))
        coords.append((lat_rad, lng_rad))
    
    # Ensure the polygon is closed
    if coords[0] != coords[-1]:
        coords.append(coords[0])
    
    # Calculate area using spherical excess method
    area = 0.0
    n = len(coords)
    
    for i in range(n - 1):
        lat1, lng1 = coords[i]
        lat2, lng2 = coords[i + 1]
        
        dLng = lng2 - lng1
        
        # Adjust for longitude wraparound
        if abs(dLng) > math.pi:
            if dLng > 0:
                dLng = dLng - 2 * math.pi
            else:
                dLng = dLng + 2 * math.pi
        
        area += dLng * (2 + math.sin(lat1) + math.sin(lat2))
    
    area = abs(area * EARTH_RADIUS * EARTH_RADIUS / 2.0)
    
    return area

def convert_to_acres(area_sq_m):
    """Convert square meters to acres."""
    ACRES_PER_SQ_METER = 1 / 4046.86
    return area_sq_m * ACRES_PER_SQ_METER

def test_calculation():
    """Test the calculation with sample data."""
    
    print("🧪 Testing Polygon Area Calculation Logic")
    print("=" * 50)
    
    # Test case 1: Small square in NYC
    test_points = [
        {"lat": 40.7589, "lng": -73.9851},  # Times Square area
        {"lat": 40.7614, "lng": -73.9776},  # East
        {"lat": 40.7505, "lng": -73.9760},  # Southeast
        {"lat": 40.7480, "lng": -73.9834}   # Southwest
    ]
    
    print("Test Case 1: Small area in NYC")
    print(f"Points: {test_points}")
    
    # Validate points
    is_valid, error = validate_polygon_points(test_points)
    if not is_valid:
        print(f"❌ Validation failed: {error}")
        return
    
    print("✅ Validation passed")
    
    # Calculate area
    area_sq_m = calculate_polygon_area(test_points)
    area_acres = convert_to_acres(area_sq_m)
    
    print(f"✅ Area calculated: {area_sq_m:,.2f} square meters")
    print(f"✅ Area calculated: {area_acres:.6f} acres")
    
    # Test case 2: Validation errors
    print("\n" + "=" * 50)
    print("Test Case 2: Validation Errors")
    
    invalid_cases = [
        ([], "Empty points list"),
        ([{"lat": 1, "lng": 1}, {"lat": 2, "lng": 2}], "Too few points"),
        ([{"lat": 91, "lng": 0}, {"lat": 0, "lng": 0}, {"lat": 1, "lng": 1}], "Invalid latitude"),
        ([{"lat": 0, "lng": 181}, {"lat": 0, "lng": 0}, {"lat": 1, "lng": 1}], "Invalid longitude"),
        ([{"lat": 0}, {"lng": 0}, {"lat": 1, "lng": 1}], "Missing coordinates"),
    ]
    
    for points, description in invalid_cases:
        is_valid, error = validate_polygon_points(points)
        if not is_valid:
            print(f"✅ {description}: {error}")
        else:
            print(f"❌ {description}: Should have failed validation")
    
    # Test case 3: Larger area
    print("\n" + "=" * 50)
    print("Test Case 3: Larger Area (Central Park)")
    
    central_park_points = [
        {"lat": 40.7829, "lng": -73.9654},  # Northeast
        {"lat": 40.7829, "lng": -73.9794},  # Northwest  
        {"lat": 40.7648, "lng": -73.9794},  # Southwest
        {"lat": 40.7648, "lng": -73.9654}   # Southeast
    ]
    
    area_sq_m = calculate_polygon_area(central_park_points)
    area_acres = convert_to_acres(area_sq_m)
    
    print(f"Central Park approximate area: {area_sq_m:,.2f} square meters")
    print(f"Central Park approximate area: {area_acres:.2f} acres")
    print("(Note: Real Central Park is about 843 acres, this is just a rectangular approximation)")
    
    print("\n" + "=" * 50)
    print("✅ All tests completed successfully!")
    
if __name__ == "__main__":
    test_calculation()