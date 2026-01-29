# Geometry API Module

This module provides API endpoints for geometric calculations, specifically polygon area calculations using latitude-longitude coordinates.

## Features

- Calculate area of polygons on Earth's surface using spherical geometry
- Proper validation of input coordinates
- Returns results in both square meters and acres
- CORS support for frontend integration
- Comprehensive error handling

## API Endpoints

### Calculate Polygon Area

**Endpoint:** `POST /geometry/polygon-area`

**Description:** Calculate the area of a polygon formed by latitude-longitude points.

**Request Body:**
```json
{
    "points": [
        {"lat": 40.7589, "lng": -73.9851},
        {"lat": 40.7614, "lng": -73.9776},
        {"lat": 40.7505, "lng": -73.9760},
        {"lat": 40.7480, "lng": -73.9834}
    ]
}
```

**Response:**
```json
{
    "area_sq_m": 123456.78,
    "area_acres": 30.493621
}
```

**Validation Rules:**
- Minimum 3 points required
- Each point must have `lat` and `lng` properties
- Latitude must be between -90 and 90 degrees
- Longitude must be between -180 and 180 degrees
- All coordinates must be valid numbers

**Error Response:**
```json
{
    "error": "Error description"
}
```

### Health Check

**Endpoint:** `GET /geometry/health`

**Description:** Health check endpoint for the geometry service.

**Response:**
```json
{
    "status": "healthy",
    "service": "geometry"
}
```

## Algorithm

The polygon area calculation uses the **spherical excess method** which accounts for the Earth's curvature. This is more accurate than planar calculations for large polygons or polygons at high latitudes.

### Key Features:
- Uses Earth radius of 6,371,000 meters
- Handles longitude wraparound (crossing 180°/-180° meridian)
- Converts degrees to radians for calculations
- Returns absolute area (handles both clockwise and counterclockwise point ordering)

### Conversion:
- 1 acre = 4,046.86 square meters

## Testing

Run the test suite to verify functionality:

```bash
cd backend/geometry
python test_geometry_api.py
```

Make sure the Flask server is running before running tests:

```bash
cd backend
python app.py
```

## Usage Examples

### cURL Example

```bash
curl -X POST http://127.0.0.1:5000/geometry/polygon-area \
  -H "Content-Type: application/json" \
  -d '{
    "points": [
      {"lat": 40.7589, "lng": -73.9851},
      {"lat": 40.7614, "lng": -73.9776},
      {"lat": 40.7505, "lng": -73.9760},
      {"lat": 40.7480, "lng": -73.9834}
    ]
  }'
```

### JavaScript Example

```javascript
const response = await fetch('http://127.0.0.1:5000/geometry/polygon-area', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    points: [
      {lat: 40.7589, lng: -73.9851},
      {lat: 40.7614, lng: -73.9776},
      {lat: 40.7505, lng: -73.9760},
      {lat: 40.7480, lng: -73.9834}
    ]
  })
});

const data = await response.json();
console.log(`Area: ${data.area_acres} acres`);
```

### Python Example

```python
import requests

url = "http://127.0.0.1:5000/geometry/polygon-area"
data = {
    "points": [
        {"lat": 40.7589, "lng": -73.9851},
        {"lat": 40.7614, "lng": -73.9776},
        {"lat": 40.7505, "lng": -73.9760},
        {"lat": 40.7480, "lng": -73.9834}
    ]
}

response = requests.post(url, json=data)
result = response.json()
print(f"Area: {result['area_acres']} acres")
```

## Error Handling

The API provides detailed error messages for various validation failures:

- Missing or invalid JSON data
- Insufficient number of points (< 3)
- Missing lat/lng properties
- Invalid coordinate values
- Out-of-range latitude/longitude values

All errors return appropriate HTTP status codes (400 for validation errors, 500 for server errors).

## Integration

The geometry module is automatically registered in the main Flask application (`app.py`) under the `/geometry` URL prefix. CORS is configured to allow requests from the frontend application.