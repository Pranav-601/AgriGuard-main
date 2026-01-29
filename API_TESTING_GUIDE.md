# 🧪 API Testing Guide for Plant Disease Chatbot

## 📋 Quick Start

### Step 1: Start the API Server
```powershell
cd backend\model
python integrated_flask_app.py
```

Server will start on: `http://localhost:5001`

---

## 🔧 Testing Methods

### Method 1: Use Existing Test Script (Easiest)
```powershell
cd backend\model
python test_integrated_api.py
```

This will test all endpoints automatically!

---

### Method 2: PowerShell/curl Commands

#### Test 1: Health Check
```powershell
curl http://localhost:5001/
```

Expected Response:
```json
{
  "status": "healthy",
  "systems": {
    "cnn_model": "healthy",
    "rag_chatbot": "healthy"
  },
  "endpoints": {
    "/": "Health check",
    "/classify": "Classify plant disease from image",
    "/ask": "Ask agriculture questions",
    "/analyze": "Full pipeline: Image + RAG"
  }
}
```

#### Test 2: Ask RAG Chatbot (No Image)
```powershell
# Create test.json file first:
@"
{
  "question": "What are the best practices for tomato cultivation in India?",
  "include_sources": true
}
"@ | Out-File -Encoding utf8 test.json

# Then test:
curl -X POST http://localhost:5001/ask -H "Content-Type: application/json" -d "@test.json"
```

#### Test 3: Classify Image Only
```powershell
# With image file:
curl -X POST http://localhost:5001/classify -F "image=@path\to\plant_image.jpg"

# Or with base64 in JSON (create image_test.json):
@"
{
  "image_base64": "<base64_encoded_image_here>"
}
"@ | Out-File -Encoding utf8 image_test.json

curl -X POST http://localhost:5001/classify -H "Content-Type: application/json" -d "@image_test.json"
```

#### Test 4: Full Pipeline (Image + RAG)
```powershell
# With multipart form data:
curl -X POST http://localhost:5001/analyze -F "image=@path\to\plant_image.jpg" -F "question=How to treat this?"

# Or with JSON:
curl -X POST http://localhost:5001/analyze -H "Content-Type: application/json" -d "@full_test.json"
```

---

### Method 3: Python Script (Custom Tests)

Create `my_test.py`:
```python
import requests
import json

API_URL = "http://localhost:5001"

# Test 1: Health Check
response = requests.get(f"{API_URL}/")
print(json.dumps(response.json(), indent=2))

# Test 2: Ask RAG Chatbot
response = requests.post(
    f"{API_URL}/ask",
    json={
        "question": "What are the symptoms of tomato early blight?",
        "include_sources": True
    }
)
print("\nRAG Answer:")
print(response.json()["answer"])

# Test 3: Classify Image
with open("plant_image.jpg", "rb") as f:
    response = requests.post(
        f"{API_URL}/classify",
        files={"image": f}
    )
print("\nClassification:")
print(json.dumps(response.json(), indent=2))

# Test 4: Full Pipeline
with open("plant_image.jpg", "rb") as f:
    response = requests.post(
        f"{API_URL}/analyze",
        files={"image": f},
        data={"question": "How to treat this disease?"}
    )
print("\nFull Analysis:")
result = response.json()
print(f"Disease: {result['classification']['disease_condition']}")
print(f"Confidence: {result['classification']['confidence']:.2%}")
print(f"Treatment: {result['contextualized_response']['answer'][:200]}...")
```

Run it:
```powershell
python my_test.py
```

---

### Method 4: Postman (GUI Testing)

1. **Import Collection:**
   - Open Postman
   - Import → Raw Text → Paste the collection below

2. **Postman Collection:**
```json
{
  "info": {
    "name": "Plant Disease Chatbot API",
    "description": "Test collection for integrated API"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "header": [],
        "url": "http://localhost:5001/"
      }
    },
    {
      "name": "Ask RAG Chatbot",
      "request": {
        "method": "POST",
        "header": [{"key": "Content-Type", "value": "application/json"}],
        "body": {
          "mode": "raw",
          "raw": "{\n  \"question\": \"What are the best practices for tomato cultivation in India?\",\n  \"include_sources\": true\n}"
        },
        "url": "http://localhost:5001/ask"
      }
    },
    {
      "name": "Classify Image",
      "request": {
        "method": "POST",
        "header": [],
        "body": {
          "mode": "formdata",
          "formdata": [
            {
              "key": "image",
              "type": "file",
              "src": "path/to/image.jpg"
            }
          ]
        },
        "url": "http://localhost:5001/classify"
      }
    },
    {
      "name": "Full Analysis",
      "request": {
        "method": "POST",
        "header": [],
        "body": {
          "mode": "formdata",
          "formdata": [
            {
              "key": "image",
              "type": "file",
              "src": "path/to/image.jpg"
            },
            {
              "key": "question",
              "value": "How to treat this disease?",
              "type": "text"
            }
          ]
        },
        "url": "http://localhost:5001/analyze"
      }
    }
  ]
}
```

---

## 📊 Available Endpoints

| Endpoint | Method | Purpose | Input | Output |
|----------|--------|---------|-------|--------|
| `/` | GET | Health check | None | System status |
| `/model-info` | GET | Model details | None | Model information |
| `/ask` | POST | RAG chatbot only | JSON: `{"question": "..."}` | RAG answer |
| `/classify` | POST | Image classification only | Image file or base64 | Disease prediction |
| `/analyze` | POST | Full pipeline | Image + optional question | Classification + RAG |

---

## 🎯 Example Test Scenarios

### Scenario 1: Test RAG Chatbot Knowledge
```python
questions = [
    "What are the symptoms of tomato early blight?",
    "How to prevent potato late blight in monsoon season?",
    "Which fertilizer is best for apple orchards in Kashmir?",
    "What is integrated pest management for Indian farmers?",
    "How to treat bacterial spot on pepper plants?"
]

for question in questions:
    response = requests.post(
        "http://localhost:5001/ask",
        json={"question": question}
    )
    print(f"Q: {question}")
    print(f"A: {response.json()['answer'][:150]}...\n")
```

### Scenario 2: Test with Sample Images
```python
import os

# Test with multiple images from dataset
image_dir = "C:/plants/New Plant Diseases Dataset(Augmented)/valid/"
diseases = ["Tomato___Early_blight", "Potato___Late_blight", "Apple___Black_rot"]

for disease in diseases:
    disease_path = os.path.join(image_dir, disease)
    if os.path.exists(disease_path):
        image_file = os.listdir(disease_path)[0]
        image_path = os.path.join(disease_path, image_file)
        
        with open(image_path, "rb") as f:
            response = requests.post(
                "http://localhost:5001/analyze",
                files={"image": f}
            )
        
        result = response.json()
        print(f"Expected: {disease}")
        print(f"Predicted: {result['classification']['predicted_class']}")
        print(f"Confidence: {result['classification']['confidence']:.2%}")
        print(f"Treatment: {result['contextualized_response']['answer'][:100]}...\n")
```

### Scenario 3: Performance Testing
```python
import time

# Test response time
start = time.time()
response = requests.post(
    "http://localhost:5001/ask",
    json={"question": "What is crop rotation?"}
)
duration = time.time() - start

print(f"Response Time: {duration:.2f}s")
print(f"Status: {response.status_code}")
```

---

## 🔍 Debugging Tips

### Check if Server is Running
```powershell
# Test connection
curl http://localhost:5001/

# If error, check if port is in use:
netstat -ano | findstr :5001
```

### Check Logs
Server prints logs to console. Look for:
- ✅ "All systems ready!" - Models loaded
- ❌ "Model initialization failed" - Check model files
- 🔍 Request logs show what's being processed

### Common Issues

**Issue 1: Connection Refused**
```
Solution: Start the Flask server first:
cd backend\model
python integrated_flask_app.py
```

**Issue 2: Model Not Found**
```
Error: "CNN model not initialized"
Solution: Check best_plant_model.pth exists in backend/model/
```

**Issue 3: RAG Chatbot Error**
```
Error: "RAG chatbot not initialized"
Solution: Check chroma_db folder exists and GEMINI_API_KEY in .env
```

---

## 📝 Quick Test Checklist

Run these commands in order:

```powershell
# 1. Start server (in one terminal)
cd backend\model
python integrated_flask_app.py

# 2. In another terminal, run tests
cd backend\model
python test_integrated_api.py

# 3. Or test individually
curl http://localhost:5001/                                    # Health check
curl -X POST http://localhost:5001/ask -H "Content-Type: application/json" -d '{\"question\":\"What is IPM?\"}'"
```

Expected Results:
- ✅ Health check returns "healthy"
- ✅ RAG answers agriculture questions
- ✅ CNN classifies plant images
- ✅ Full pipeline combines both

---

## 🚀 Advanced: Load Testing

Test with multiple concurrent requests:
```python
import concurrent.futures
import requests

def make_request(i):
    response = requests.post(
        "http://localhost:5001/ask",
        json={"question": f"What is crop {i}?"}
    )
    return response.status_code

# Test 10 concurrent requests
with concurrent.futures.ThreadPoolExecutor(max_workers=10) as executor:
    results = list(executor.map(make_request, range(10)))

print(f"Success rate: {results.count(200)}/10")
```

---

## 📞 Testing Summary

**Easiest Way:**
```powershell
python test_integrated_api.py
```

**Manual Testing:**
```powershell
# Terminal 1: Start server
python integrated_flask_app.py

# Terminal 2: Test endpoints
curl http://localhost:5001/
```

**With Real Images:**
```python
import requests

with open("plant_image.jpg", "rb") as f:
    response = requests.post(
        "http://localhost:5001/analyze",
        files={"image": f}
    )

print(response.json()["classification"])
print(response.json()["contextualized_response"]["answer"])
```

That's it! Start with `python test_integrated_api.py` for automated testing of all endpoints.
