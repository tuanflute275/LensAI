from pydantic import BaseModel
from typing import Optional


class AnalyzePhotoRequest(BaseModel):
    imageBase64: str
    mimeType: str = "image/jpeg"


class ChatRequest(BaseModel):
    message: str
    conversationId: Optional[str] = None
    imageBase64: Optional[str] = None


class ChatResponse(BaseModel):
    reply: str
    conversationId: str


class PoseRecommendationRequest(BaseModel):
    imageBase64: str
    context: str = ""  # e.g. "cafe", "outdoor", "portrait"


class PoseRecommendationResponse(BaseModel):
    poseIds: list[str]
    reasons: list[str]


class CompositionAnalysisRequest(BaseModel):
    imageBase64: str
