"""
Test script for the polygon area calculation API.

This script demonstrates how to use the /geometry/polygon-area endpoint
to calculate the area of a polygon formed by latitude-longitude coordinates.
"""

import requests
import json

def test_polygon_area_api():
    """Test the polygon area calculation API with sample data."""
    
    # API endpoint
    url = "http://127.0.0.1:5000/geometry/polygon-area"
    
    # Sample polygon (roughly a square in New York City)
    test_data = {
        "points": [
            {"lat": 40.7589, "lng": -73.9851},  # Times Square area
            {"lat": 40.7614, "lng": -73.9776},  # East
            {"lat": 40.7505, "lng": -73.9760},  # Southeast
            {"lat": 40.7480, "lng": -73.9834}   # Southwest
        ]
    }
    
    headers = {
        "Content-Type": "application/json"
    }
    
    try:
        print("Testing polygon area calculation...")
        print(f"Input data: {json.dumps(test_data, indent=2)}")
        
        response = requests.post(url, json=test_data, headers=headers)
        
        print(f"\nResponse status: {response.status_code}")
        print(f"Response data: {json.dumps(response.json(), indent=2)}")
        
        if response.status_code == 200:
            data = response.json()
            print(f"\n✅ Success!")
            print(f"Area: {data['area_sq_m']:,.2f} square meters")
            print(f"Area: {data['area_acres']:.6f} acres")
        else:
            print(f"\n❌ Error: {response.json().get('error', 'Unknown error')}")
            
    except requests.exceptions.ConnectionError:
        print("❌ Error: Could not connect to the server.")
        print("Make sure the Flask app is running on http://127.0.0.1:5000")
    except Exception as e:
        print(f"❌ Unexpected error: {str(e)}")

def test_validation_errors():
    """Test various validation scenarios."""
    
    url = "http://127.0.0.1:5000/geometry/polygon-area"
    headers = {"Content-Type": "application/json"}
    
    test_cases = [
        {
            "name": "Missing points field",
            "data": {"invalid": "data"}
        },
        {
            "name": "Less than 3 points",
            "data": {
                "points": [
                    {"lat": 40.7589, "lng": -73.9851},
                    {"lat": 40.7614, "lng": -73.9776}
                ]
            }
        },
        {
            "name": "Invalid latitude",
            "data": {
                "points": [
                    {"lat": 91.0, "lng": -73.9851},  # Invalid latitude > 90
                    {"lat": 40.7614, "lng": -73.9776},
                    {"lat": 40.7505, "lng": -73.9760}
                ]
            }
        },
        {
            "name": "Missing lng field",
            "data": {
                "points": [
                    {"lat": 40.7589, "lng": -73.9851},
                    {"lat": 40.7614},  # Missing lng
                    {"lat": 40.7505, "lng": -73.9760}
                ]
            }
        }
    ]
    
    print("\n" + "="*50)
    print("Testing validation scenarios...")
    print("="*50)
    
    for test_case in test_cases:
        try:
            print(f"\nTest: {test_case['name']}")
            response = requests.post(url, json=test_case['data'], headers=headers)
            
            if response.status_code == 400:
                error_msg = response.json().get('error', 'Unknown error')
                print(f"✅ Validation working: {error_msg}")
            else:
                print(f"❌ Expected 400 error, got {response.status_code}")
                
        except requests.exceptions.ConnectionError:
            print("❌ Server not running")
            break
        except Exception as e:
            print(f"❌ Error: {str(e)}")

def test_health_endpoint():
    """Test the health check endpoint."""
    
    url = "http://127.0.0.1:5000/geometry/health"
    
    try:
        print("\n" + "="*50)
        print("Testing health endpoint...")
        print("="*50)
        
        response = requests.get(url)
        print(f"Status: {response.status_code}")
        print(f"Response: {json.dumps(response.json(), indent=2)}")
        
    except Exception as e:
        print(f"❌ Error: {str(e)}")

if __name__ == "__main__":
    print("🧪 Polygon Area API Test Suite")
    print("="*50)
    
    # Test main functionality
    test_polygon_area_api()
    
    # Test validation
    test_validation_errors()
    
    # Test health endpoint
    test_health_endpoint()
    
    print("\n" + "="*50)
    print("Tests completed!")