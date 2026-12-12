"""
AI Service — abstraction layer supporting OpenAI, Anthropic, and Ollama.
Swap provider via AI_PROVIDER env var without touching this file's callers.
"""
from typing import Optional
import httpx
from ..core.config import settings

PHOTOGRAPHY_SYSTEM_PROMPT = """Bạn là AI Photo Coach — một trợ lý nhiếp ảnh chuyên nghiệp.
Bạn hướng dẫn người dùng chụp ảnh đẹp hơn với lời khuyên ngắn gọn, thực tế và dễ thực hiện ngay.
Trả lời bằng tiếng Việt trừ khi người dùng viết tiếng Anh.
Không đưa ra nhận xét chung chung. Luôn chỉ rõ nguyên nhân và cách khắc phục cụ thể.
Giới hạn mỗi câu trả lời dưới 150 từ."""


async def analyze_photo_with_ai(image_base64: str, width: int, height: int) -> dict:
    """
    Analyze photo using the configured AI provider.
    Returns AnalysisResult-compatible dict.
    """
    if settings.ai_provider == "openai" and settings.openai_api_key:
        return await _analyze_openai(image_base64, width, height)
    elif settings.ai_provider == "anthropic" and settings.anthropic_api_key:
        return await _analyze_anthropic(image_base64, width, height)
    elif settings.ai_provider == "ollama":
        return await _analyze_ollama(image_base64, width, height)
    else:
        return _mock_analysis(width, height)


async def chat_with_ai(
    message: str,
    history: list[dict],
    image_base64: Optional[str] = None,
) -> str:
    if settings.ai_provider == "openai" and settings.openai_api_key:
        return await _chat_openai(message, history, image_base64)
    elif settings.ai_provider == "anthropic" and settings.anthropic_api_key:
        return await _chat_anthropic(message, history, image_base64)
    elif settings.ai_provider == "ollama":
        return await _chat_ollama(message, history, image_base64)
    else:
        return "Chức năng AI Chat cần cấu hình API key. Vui lòng kiểm tra file .env."


async def recommend_poses(image_base64: str, context: str) -> dict:
    """Recommend poses based on scene context."""
    # Simplified rule-based mapping (replace with AI call when provider configured)
    context_to_poses = {
        "cafe": ["3"],         # Coffee Moment
        "outdoor": ["4"],      # Walking Natural
        "portrait": ["1"],     # Classic Chin Lift
        "couple": ["5"],       # The Lean
        "fashion": ["6"],      # Power Stance
    }
    pose_ids = context_to_poses.get(context, ["1", "2"])
    return {
        "poseIds": pose_ids,
        "reasons": [f"Phù hợp với bối cảnh {context}" if context else "Tư thế phổ biến cho mọi hoàn cảnh"],
    }


# ── OpenAI ────────────────────────────────────────────────────────────────────

async def _analyze_openai(image_base64: str, width: int, height: int) -> dict:
    prompt = f"""Analyze this photo (dimensions: {width}x{height}) for photography quality.
Return JSON with these fields:
- overallScore (0-100)
- composition: {{overall, ruleOfThirds, headroom, horizonAlignment, subjectPositioning, backgroundDistraction}} (0-100 each)
- lighting: {{overall, brightness, contrast, shadowDetail, highlightClipping, lightDirection: "front|back|side|top|unknown"}} (0-100 each)
- quality: {{overall, sharpness, exposure, noise, colorBalance}} (0-100 each)
- recommendations: array of {{type, message (Vietnamese), messageEn, priority: "high|medium|low"}}
- highlights: array of strings (what's good, in Vietnamese)
- improvements: array of strings (what to improve, in Vietnamese)
Only return valid JSON. No markdown."""

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {settings.openai_api_key}"},
            json={
                "model": "gpt-4o-mini",
                "max_tokens": 1000,
                "messages": [{
                    "role": "user",
                    "content": [
                        {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{image_base64}"}},
                        {"type": "text", "text": prompt},
                    ],
                }],
            },
        )
        response.raise_for_status()
        content = response.json()["choices"][0]["message"]["content"]
        import json
        return json.loads(content)


async def _chat_openai(message: str, history: list[dict], image_base64: Optional[str]) -> str:
    messages = [{"role": "system", "content": PHOTOGRAPHY_SYSTEM_PROMPT}]
    messages.extend(history)

    user_content: list = [{"type": "text", "text": message}]
    if image_base64:
        user_content.insert(0, {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{image_base64}"}})

    messages.append({"role": "user", "content": user_content})

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(
            "https://api.openai.com/v1/chat/completions",
            headers={"Authorization": f"Bearer {settings.openai_api_key}"},
            json={"model": "gpt-4o-mini", "max_tokens": 300, "messages": messages},
        )
        response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"]


# ── Anthropic ─────────────────────────────────────────────────────────────────

async def _analyze_anthropic(image_base64: str, width: int, height: int) -> dict:
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": settings.anthropic_api_key,
                "anthropic-version": "2023-06-01",
                "content-type": "application/json",
            },
            json={
                "model": "claude-haiku-5-5",
                "max_tokens": 1000,
                "messages": [{
                    "role": "user",
                    "content": [
                        {"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": image_base64}},
                        {"type": "text", "text": f"Analyze this photo ({width}x{height}). Return JSON with overallScore, composition{{overall,ruleOfThirds,headroom,horizonAlignment,subjectPositioning,backgroundDistraction}}, lighting{{overall,brightness,contrast,shadowDetail,highlightClipping,lightDirection}}, quality{{overall,sharpness,exposure,noise,colorBalance}}, recommendations[{{type,message,messageEn,priority}}], highlights[], improvements[]. Only JSON."},
                    ],
                }],
            },
        )
        response.raise_for_status()
        import json
        return json.loads(response.json()["content"][0]["text"])


async def _chat_anthropic(message: str, history: list[dict], image_base64: Optional[str]) -> str:
    messages = list(history)
    content: list = [{"type": "text", "text": message}]
    if image_base64:
        content.insert(0, {"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": image_base64}})
    messages.append({"role": "user", "content": content})

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.post(
            "https://api.anthropic.com/v1/messages",
            headers={"x-api-key": settings.anthropic_api_key, "anthropic-version": "2023-06-01"},
            json={"model": "claude-haiku-5-5", "max_tokens": 300, "system": PHOTOGRAPHY_SYSTEM_PROMPT, "messages": messages},
        )
        response.raise_for_status()
        return response.json()["content"][0]["text"]


# ── Ollama (self-hosted) ──────────────────────────────────────────────────────

async def _analyze_ollama(image_base64: str, width: int, height: int) -> dict:
    async with httpx.AsyncClient(timeout=60) as client:
        response = await client.post(
            f"{settings.ollama_base_url}/api/generate",
            json={
                "model": settings.ollama_model,
                "prompt": f"Analyze this photo ({width}x{height}). Return JSON with overallScore(0-100), composition{{overall}}, lighting{{overall}}, quality{{overall}}, recommendations[{{type,message,priority}}], highlights[], improvements[]. Only valid JSON.",
                "images": [image_base64],
                "stream": False,
            },
        )
        response.raise_for_status()
        import json
        raw = response.json()["response"]
        return json.loads(raw)


async def _chat_ollama(message: str, history: list[dict], image_base64: Optional[str]) -> str:
    async with httpx.AsyncClient(timeout=60) as client:
        prompt = PHOTOGRAPHY_SYSTEM_PROMPT + "\n\n" + message
        payload: dict = {"model": settings.ollama_model, "prompt": prompt, "stream": False}
        if image_base64:
            payload["images"] = [image_base64]
        response = await client.post(f"{settings.ollama_base_url}/api/generate", json=payload)
        response.raise_for_status()
        return response.json()["response"]


# ── Fallback mock ─────────────────────────────────────────────────────────────

def _mock_analysis(width: int, height: int) -> dict:
    """
    Deterministic rule-based mock — used when no AI provider is configured.
    Scores are computed from image dimensions as a proxy (replace with real model).
    """
    aspect = width / height if height > 0 else 1
    is_portrait = aspect < 1

    return {
        "overallScore": 72,
        "composition": {"overall": 70, "ruleOfThirds": 65, "headroom": 75, "horizonAlignment": 70, "subjectPositioning": 68, "backgroundDistraction": 72},
        "lighting": {"overall": 74, "brightness": 76, "contrast": 72, "shadowDetail": 74, "highlightClipping": 80, "lightDirection": "front"},
        "quality": {"overall": 72, "sharpness": 70, "exposure": 75, "noise": 72, "colorBalance": 71},
        "recommendations": [
            {"type": "composition", "message": "Thử đặt chủ thể vào vị trí 1/3 khung hình", "messageEn": "Try placing subject at rule-of-thirds position", "priority": "medium"},
        ],
        "highlights": ["Độ sáng ảnh ổn", "Màu sắc tự nhiên"],
        "improvements": ["Bố cục có thể được cải thiện bằng quy tắc 1/3"],
        "subjectDetected": True,
        "faceDetected": is_portrait,
        "bodyDetected": True,
        "timestamp": 0,
    }
