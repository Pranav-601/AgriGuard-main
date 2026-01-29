# 🌾 Complete Recommendation System Architecture

## 📊 System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         USER UPLOADS IMAGE                          │
│                              (Plant)                                │
└────────────────────────────────┬────────────────────────────────────┘
                                 │
                                 ▼
┌─────────────────────────────────────────────────────────────────────┐
│                    FLASK API (integrated_flask_app.py)              │
│                          /analyze endpoint                          │
└────────────────────────────────┬────────────────────────────────────┘
                                 │
                    ┌────────────┴────────────┐
                    │                         │
                    ▼                         ▼
        ┌───────────────────────┐  ┌──────────────────────┐
        │   CNN MODEL           │  │  [Your Future]       │
        │   (ResNet50)          │  │  Grad-CAM Module     │
        │                       │  │  Severity Scorer     │
        │  Input: 224x224 image │  └──────────────────────┘
        │  Output: Class + Conf │            │
        └───────────┬───────────┘            │
                    │                        │
                    │        ┌───────────────┘
                    │        │
                    ▼        ▼
        ┌─────────────────────────────────┐
        │  create_contextualized_prompt() │
        │                                 │
        │  Constructs query like:         │
        │  "Plant: Tomato"                │
        │  "Disease: Early Blight"        │
        │  "Confidence: 94.7%"            │
        │  + [Severity: Moderate 35%]     │◄─── WHERE TO ADD SEVERITY
        │  + [Grad-CAM visualization]     │◄─── WHERE TO ADD GRADCAM
        │                                 │
        └────────────┬────────────────────┘
                     │
                     ▼
        ┌──────────────────────────────────────┐
        │  RAG CHATBOT (IndianFarmingChatbot)  │
        │  (backend/rag_bot/src/chatbot/)      │
        └────────────┬─────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
        ▼                         ▼
┌────────────────┐      ┌──────────────────────┐
│ RETRIEVER      │      │  GEMINI LLM          │
│ (ChromaDB)     │      │  (gemini-2.0-flash)  │
│                │      │                      │
│ Searches:      │      │  Receives:           │
│ - Farming docs │      │  1. Context (docs)   │
│ - Disease info │      │  2. Question         │
│ - Treatment    │      │                      │
│                │      │  Generates:          │
│ Returns top 5  │      │  Treatment advice    │
│ relevant docs  │────► │  based on docs       │
└────────────────┘      └──────────┬───────────┘
                                   │
                                   ▼
                        ┌────────────────────┐
                        │  FINAL RESPONSE    │
                        │                    │
                        │  - Classification  │
                        │  - Confidence      │
                        │  - RAG Answer      │
                        │  - Sources         │
                        └────────────────────┘
```

---

## 🔍 Detailed Data Flow

### **Step 1: Image Upload**
```
Location: Flask endpoint /analyze
File: backend/model/integrated_flask_app.py (Line ~415)

Input:
- image: Binary image file or base64 encoded
- question: Optional user question (currently unused)

Processing:
image → Image.open() → PIL Image object
```

### **Step 2: CNN Prediction**
```
Location: predict_plant_disease()
File: backend/model/integrated_flask_app.py (Line ~169)

Flow:
PIL Image 
  → preprocess_image() 
  → Tensor (1, 3, 224, 224)
  → ResNet50 model
  → Softmax probabilities
  → argmax → predicted_class_index
  → class_names[index] → "Tomato___Early_blight"
  
Output:
- predicted_class: "Tomato___Early_blight"
- confidence: 0.947 (94.7%)
- top_predictions: List of top 5 predictions
```

### **Step 3: Parse Classification**
```
Location: /analyze endpoint
File: backend/model/integrated_flask_app.py (Line ~467)

Processing:
"Tomato___Early_blight" 
  → split('___')
  → plant_name = "Tomato"
  → disease_status = "Early blight"
```

### **Step 4: Create Contextualized Prompt** ⚠️ KEY INTEGRATION POINT
```
Location: create_contextualized_prompt()
File: backend/model/integrated_flask_app.py (Line ~206)

Current Input:
- predicted_class: "Tomato___Early_blight"
- confidence_score: 0.947
- user_question: Optional

Current Prompt Generated:
┌─────────────────────────────────────────────────────────────┐
│ Based on the plant disease classification analysis:         │
│                                                             │
│ Plant Type: Tomato                                          │
│ Disease/Condition: Early blight                             │
│ Confidence Level: 94.70%                                    │
│                                                             │
│ The Tomato plant shows signs of Early blight. Please       │
│ provide detailed information about this condition,          │
│ including causes, treatment options, prevention strategies, │
│ and management practices for Indian farmers.                │
└─────────────────────────────────────────────────────────────┘

🎯 WHERE TO ADD SEVERITY & GRAD-CAM:
┌─────────────────────────────────────────────────────────────┐
│ Based on the plant disease classification analysis:         │
│                                                             │
│ Plant Type: Tomato                                          │
│ Disease/Condition: Early blight                             │
│ Confidence Level: 94.70%                                    │
│ ► Severity Level: Moderate (35.2% leaf area affected)      │◄─ ADD THIS
│ ► Disease Intensity: High activation in leaf margins       │◄─ ADD THIS
│ ► Urgency: Treat within 1-2 days                          │◄─ ADD THIS
│                                                             │
│ [Grad-CAM visualization data available]                    │◄─ ADD THIS
│                                                             │
│ The Tomato plant shows signs of Early blight at moderate   │
│ severity. Please provide detailed treatment steps,          │
│ fungicides suitable for this severity level, and           │
│ management practices for Indian farmers.                    │
└─────────────────────────────────────────────────────────────┘
```

### **Step 5: RAG Query Execution**
```
Location: chatbot_instance.ask()
File: backend/rag_bot/src/chatbot/chatbot.py (Line ~338)

Flow:
context_prompt 
  → self.qa_chain.invoke(question)
  → PARALLEL:
      1. Retriever searches ChromaDB
         → Returns top 5 relevant documents
         → format_docs() → Combined context string
      
      2. Prompt Template fills in:
         - {context}: Retrieved farming documents
         - {question}: Your contextualized prompt
      
      3. Gemini LLM receives:
         ┌────────────────────────────────────────┐
         │ System Prompt (Line ~236-258):        │
         │ "You are an expert agricultural        │
         │ advisor for farmers across India..."   │
         │                                        │
         │ Context Information:                   │
         │ [Retrieved farming documents about     │
         │  tomato early blight treatment,        │
         │  fungicides, prevention, etc.]         │
         │                                        │
         │ Human Question:                        │
         │ [Your contextualized prompt with       │
         │  disease + severity + urgency]         │
         └────────────────────────────────────────┘
      
      4. Gemini generates response based on:
         - Retrieved context (farming knowledge)
         - Disease specifics (name, severity)
         - Indian farming context

Output:
{
  "question": "...",
  "answer": "For Tomato Early Blight at moderate severity...",
  "model_info": {"type": "gemini", "model": "gemini-2.0-flash"},
  "sources": [...]
}
```

### **Step 6: Return Complete Response**
```
Location: /analyze endpoint
File: backend/model/integrated_flask_app.py (Line ~485)

Response Structure:
{
  "success": true,
  "classification": {
    "plant_type": "Tomato",
    "disease_condition": "Early blight",
    "predicted_class": "Tomato___Early_blight",
    "confidence": 0.947,
    "is_healthy": false,
    "top_predictions": [...]
  },
  "contextualized_response": {
    "question": "Based on the plant disease...",
    "answer": "For Tomato Early Blight at moderate severity...",
    "sources": [...]
  },
  "user_question": "",
  "models": {
    "classification": "ResNet50",
    "rag": "gemini-2.0-flash"
  }
}

🎯 WHERE TO ADD SEVERITY & GRAD-CAM IN RESPONSE:
{
  "success": true,
  "classification": { ... },
  ► "explainability": {                      ◄─ ADD THIS SECTION
      "gradcam_overlay": "base64_image...",
      "severity": {
        "level": "Moderate",
        "affected_area_percentage": 35.2,
        "urgency": "Medium to High",
        "action_timeframe": "Treat within 1-2 days"
      }
    },
  "contextualized_response": { ... }
}
```

---

## 📂 Key Files and Their Roles

### **1. integrated_flask_app.py** (Main API)
```python
Location: backend/model/integrated_flask_app.py

Key Functions:
├─ initialize_cnn_model() (Line ~90)
│  └─ Loads ResNet50 model from best_plant_model.pth
│
├─ initialize_chatbot() (Line ~138)
│  └─ Initializes IndianFarmingChatbot with ChromaDB
│
├─ preprocess_image() (Line ~151)
│  └─ Transforms image to 224x224 tensor
│
├─ predict_plant_disease() (Line ~169)
│  └─ CNN forward pass → class prediction
│
├─ create_contextualized_prompt() (Line ~206) ◄─ MODIFY THIS
│  └─ Creates prompt for RAG chatbot
│     └─ 🎯 ADD: Severity level, affected area, urgency
│     └─ 🎯 ADD: Grad-CAM interpretation
│
└─ /analyze endpoint (Line ~415) ◄─ MODIFY THIS
   ├─ Step 1: Get image
   ├─ Step 2: CNN prediction
   ├─ 🎯 Step 2.5: Generate Grad-CAM heatmap (ADD THIS)
   ├─ 🎯 Step 2.6: Calculate severity (ADD THIS)
   ├─ Step 3: Create contextualized prompt (with severity)
   ├─ Step 4: RAG chatbot query
   └─ Step 5: Return response (with Grad-CAM overlay)
```

### **2. IndianFarmingChatbot** (RAG System)
```python
Location: backend/rag_bot/src/chatbot/chatbot.py

Components:
├─ __init__() (Line ~47)
│  └─ Sets up vector DB retriever + Gemini LLM
│
├─ _create_prompt_template() (Line ~236)
│  └─ System prompt for agricultural advisor
│     └─ Tells Gemini to act as Indian farming expert
│
├─ _create_qa_chain() (Line ~262)
│  └─ Creates RAG pipeline:
│     1. Question → Retriever → Top 5 docs
│     2. Docs + Question → Prompt Template
│     3. Filled Prompt → Gemini LLM
│     4. LLM Output → String Parser
│
└─ ask() (Line ~338) ◄─ CALLED BY FLASK
   ├─ Input: question (your contextualized prompt)
   └─ Output: {question, answer, model_info, sources}
```

### **3. ChromaDB Vector Store** (Knowledge Base)
```python
Location: backend/model/chroma_db/ (directory)

Contents:
- Embedded farming documents
- Disease treatment information
- Best practices for Indian farming
- Regional farming knowledge

How It Works:
Question → Embedding → Vector search → Top 5 similar docs
```

### **4. Gemini-2.0-Flash** (LLM)
```python
Location: Google's API (cloud)

Configuration:
- Temperature: 0.1 (low randomness)
- Model: gemini-2.0-flash-exp
- API Key: From .env file

Role:
Receives: System prompt + Retrieved docs + Question
Generates: Natural language farming advice
```

---

## 🎯 Integration Points for Grad-CAM & Severity

### **Integration Point 1: After CNN Prediction**
```python
File: integrated_flask_app.py
Location: /analyze endpoint (after Line ~467)

Current Code:
```python
# Step 1: Classify image
print("🔍 Classifying image...")
image_tensor = preprocess_image(image)
predicted_class, confidence, top_predictions = predict_plant_disease(image_tensor)
```

**ADD HERE:**
```python
# Step 2: Generate Grad-CAM heatmap
from gradcam_module import GradCAM, overlay_heatmap, numpy_to_base64
gradcam = GradCAM(cnn_model, cnn_model.layer4[-1])
heatmap = gradcam.generate_heatmap(image_tensor)
overlayed_img, _ = overlay_heatmap(np.array(image), heatmap)
gradcam_base64 = numpy_to_base64(overlayed_img)

# Step 3: Calculate severity
from severity_module import SeverityScorer
scorer = SeverityScorer()
severity_info = scorer.calculate_from_heatmap(heatmap)
urgency_info = scorer.get_urgency_level(severity_info['severity_level'])
```
```

### **Integration Point 2: Modify Prompt Creation**
```python
File: integrated_flask_app.py
Function: create_contextualized_prompt() (Line ~206)

Current Function Signature:
def create_contextualized_prompt(predicted_class, confidence_score, user_question=None):

**CHANGE TO:**
def create_contextualized_prompt(predicted_class, confidence_score, 
                                 severity_info=None, urgency_info=None, 
                                 user_question=None):

**ADD IN PROMPT:**
```python
if severity_info:
    context_prompt += f"Severity Level: {severity_info['severity_level']} "
    context_prompt += f"({severity_info['affected_area_percentage']}% leaf area affected)\n"
    context_prompt += f"Urgency: {urgency_info['urgency']}\n"
    context_prompt += f"Action Timeframe: {urgency_info['action_timeframe']}\n\n"
```
```

### **Integration Point 3: Update Response**
```python
File: integrated_flask_app.py
Location: /analyze endpoint return statement (Line ~485)

**ADD TO RESPONSE:**
```python
return jsonify({
    "success": True,
    "classification": { ... },
    "explainability": {                    # NEW SECTION
        "method": "Grad-CAM",
        "gradcam_overlay": gradcam_base64,
        "heatmap_interpretation": "Red regions show high disease activation",
        "severity": {
            "level": severity_info['severity_level'],
            "affected_area_percentage": severity_info['affected_area_percentage'],
            "mean_intensity": severity_info['mean_activation_intensity'],
            "severity_score": severity_info['severity_score']
        },
        "urgency": {
            "level": urgency_info['urgency'],
            "priority": urgency_info['priority'],
            "action_timeframe": urgency_info['action_timeframe']
        }
    },
    "contextualized_response": { ... }
})
```
```

---

## 🔄 Complete Modified Flow

```
Image Upload
    ↓
Flask /analyze
    ↓
CNN Prediction → "Tomato___Early_blight" (94.7%)
    ↓
[NEW] Grad-CAM Generation → Heatmap + Overlay Image
    ↓
[NEW] Severity Calculation → Moderate (35.2% affected)
    ↓
Create Contextualized Prompt:
    "Plant: Tomato, Disease: Early blight, Confidence: 94.7%
     Severity: Moderate (35.2% affected), Urgency: High
     Provide treatment for this severity level..."
    ↓
RAG Chatbot.ask()
    ↓
    ├─ Retriever → Search ChromaDB
    │   └─ Find: Tomato early blight docs, severity-based treatments
    │
    └─ Gemini LLM
        ├─ Context: Retrieved farming documents
        ├─ Question: Your prompt with severity info
        └─ Generate: Severity-aware treatment advice
            "For Moderate Early Blight (35% affected):
             - Immediate: Remove infected leaves
             - Apply copper fungicide within 1-2 days
             - For this severity, use X concentration..."
    ↓
Return Response:
    - Classification: Tomato Early Blight (94.7%)
    - Grad-CAM: Base64 overlay image
    - Severity: Moderate (35.2%), Urgency: High
    - RAG Answer: Contextual treatment advice
```

---

## 📝 Summary: Where Things Are

| Component | Current Location | What It Does | Where Severity Goes |
|-----------|-----------------|--------------|---------------------|
| **Image Input** | `/analyze` endpoint | Receives image | - |
| **CNN Model** | `integrated_flask_app.py` Line ~169 | Predicts disease class | - |
| **Grad-CAM** | ❌ Not integrated yet | Generate heatmap | After CNN prediction |
| **Severity Scorer** | ❌ Not integrated yet | Calculate affected area | After Grad-CAM |
| **Prompt Builder** | Line ~206 | Creates RAG query | Add severity to prompt |
| **RAG Chatbot** | `chatbot.py` Line ~338 | Gets recommendations | Receives severity in prompt |
| **ChromaDB** | `chroma_db/` folder | Stores farming docs | Retrieves relevant info |
| **Gemini LLM** | Cloud API | Generates advice | Uses severity context |
| **Response** | Line ~485 | Returns to user | Include Grad-CAM + severity |

---

## 🚀 Next Step: Implementation Order

1. ✅ Create `gradcam_module.py` (already exists in cam.ipynb)
2. ✅ Create `severity_module.py` (refactored version exists)
3. 🔧 Modify `create_contextualized_prompt()` to accept severity
4. 🔧 Modify `/analyze` endpoint to generate Grad-CAM + severity
5. 🔧 Update response JSON to include explainability section
6. 🧪 Test with real plant images

Would you like me to implement these modifications now?
