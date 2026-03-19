import os
import json
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI

# -----------------------------
# OpenAI Client Setup
# -----------------------------
client = OpenAI(api_key="YOUR_OPENAI_API_KEY")

app = FastAPI(title="TruthLens AI Backend")

# -----------------------------
# Enable CORS for frontend
# -----------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allow all origins for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------------
# Request / Response Models
# -----------------------------
class AnalyzeRequest(BaseModel):
    statement: str


class AnalyzeResponse(BaseModel):
    verdict: str
    confidence: int
    explanation: str


# -----------------------------
# AI Fact Check Function
# -----------------------------
def ai_fact_check(statement: str):

    prompt = f"""
You are a professional fact-checking AI.

Analyze the following statement and classify it as:

Real
Fake
Misleading

Also provide:
- confidence score (0–100)
- short explanation

Statement:
"{statement}"

Return ONLY valid JSON in this format:

{{
 "verdict": "Real/Fake/Misleading",
 "confidence": number,
 "explanation": "short explanation"
}}
"""

    try:
        response = client.chat.completions.create(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are an expert fact checking AI."},
                {"role": "user", "content": prompt},
            ],
        )

        content = response.choices[0].message.content

        result = json.loads(content)

        return result

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# -----------------------------
# API Endpoint
# -----------------------------
@app.post("/analyze", response_model=AnalyzeResponse)
async def analyze_claim(req: AnalyzeRequest):

    if not req.statement or not req.statement.strip():
        raise HTTPException(status_code=400, detail="Statement cannot be empty")

    result = ai_fact_check(req.statement)

    return AnalyzeResponse(
        verdict=result["verdict"],
        confidence=result["confidence"],
        explanation=result["explanation"],
    )