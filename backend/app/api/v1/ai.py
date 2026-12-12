import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from ...core.database import get_db
from ...models.user import User
from ...models.photo import AIConversation, AIMessage
from ...schemas.ai import ChatRequest, ChatResponse, PoseRecommendationRequest, PoseRecommendationResponse
from ..deps import get_current_user
from ...services.ai_service import chat_with_ai, recommend_poses

router = APIRouter(prefix="/ai", tags=["ai"])


@router.post("/chat", response_model=ChatResponse)
async def chat(
    body: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Get or create conversation
    if body.conversationId:
        result = await db.execute(
            select(AIConversation).where(
                AIConversation.id == body.conversationId,
                AIConversation.user_id == current_user.id,
            )
        )
        conversation = result.scalar_one_or_none()
        if not conversation:
            raise HTTPException(status_code=404, detail="Không tìm thấy cuộc hội thoại")
    else:
        conversation = AIConversation(id=str(uuid.uuid4()), user_id=current_user.id)
        db.add(conversation)
        await db.flush()

    # Build history for context (last 10 messages)
    history_result = await db.execute(
        select(AIMessage)
        .where(AIMessage.conversation_id == conversation.id)
        .order_by(AIMessage.created_at.desc())
        .limit(10)
    )
    history = list(reversed(history_result.scalars().all()))

    history_messages = [{"role": m.role, "content": m.content} for m in history]

    # Get AI reply
    reply = await chat_with_ai(body.message, history_messages, body.imageBase64)

    # Store messages
    user_msg = AIMessage(conversation_id=conversation.id, role="user", content=body.message)
    ai_msg = AIMessage(conversation_id=conversation.id, role="assistant", content=reply)
    db.add(user_msg)
    db.add(ai_msg)
    await db.commit()

    return ChatResponse(reply=reply, conversationId=conversation.id)


@router.post("/pose-recommendation", response_model=PoseRecommendationResponse)
async def pose_recommendation(
    body: PoseRecommendationRequest,
    current_user: User = Depends(get_current_user),
):
    result = await recommend_poses(body.imageBase64, body.context)
    return result
