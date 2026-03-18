import random
import time
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI(title="TruthLens AI Backend")

# Allow CORS for the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for local dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class AnalyzeRequest(BaseModel):
    statement: str

class AnalyzeResponse(BaseModel):
    verdict: str
    confidence: int
    explanation: str

def mock_llm_analysis(statement: str) -> dict:
    # Simulate network delay for AI processing
    time.sleep(1.5)
    
    statement_lower = statement.lower()
    
    # Simple keyword-based mock logic
    if "earth is flat" in statement_lower or "fake news" in statement_lower or "hoax" in statement_lower:
        return {
            "verdict": "Fake",
            "confidence": random.randint(85, 99),
            "explanation": "Scientific consensus and satellite imagery confirm the Earth is a sphere, not flat."
        }
    elif "water is h2o" in statement_lower or "sun rises" in statement_lower or "moon" in statement_lower or "real" in statement_lower:
         return {
            "verdict": "Real",
            "confidence": random.randint(90, 100),
            "explanation": "This is a well-established scientific fact confirmed by observations."
        }
    elif "vaccines cause autism" in statement_lower:
        return {
            "verdict": "Fake",
            "confidence": random.randint(95, 99),
            "explanation": "Extensive medical studies have repeatedly shown no link between vaccines and autism."
        }
    elif "ai will take all jobs" in statement_lower:
        return {
            "verdict": "Misleading",
            "confidence": random.randint(70, 85),
            "explanation": "While AI will automate some tasks, it is also expected to create new jobs and change existing ones rather than just eliminating all jobs."
        }
    else:
        # Default random response for other queries to simulate an LLM
        outcomes = [
            ("Real", random.randint(70, 95), "The claim broadly aligns with credible reports and known facts."),
            ("Fake", random.randint(70, 95), "There is no credible evidence supporting this claim. It contradicts established facts."),
            ("Misleading", random.randint(60, 85), "The statement contains elements of truth but lacks crucial context or exaggerates.")
        ]
        choice = random.choice(outcomes)
        return {
            "verdict": choice[0],
            "confidence": choice[1],
            "explanation": choice[2]
        }

@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze_claim(req: AnalyzeRequest):
    if not req.statement or not req.statement.strip():
        raise HTTPException(status_code=400, detail="Statement cannot be empty.")
        
    try:
        # Here we would normally call an LLM API (OpenAI, Anthropic, etc.)
        # using the prompt: "Classify the following statement as Real, Fake, or Misleading. Also provide a confidence score and explanation."
        result = mock_llm_analysis(req.statement)
        return AnalyzeResponse(**result)
    except Exception as e:
        raise HTTPException(status_code=500, detail="An error occurred during verification.")
