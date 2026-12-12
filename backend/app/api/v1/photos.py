import base64
import uuid
from io import BytesIO
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from PIL import Image
from ...core.database import get_db
from ...models.user import User
from ...models.photo import Photo, PhotoAnalysis
from ...schemas.ai import AnalyzePhotoRequest
from ..deps import get_current_user
from ...services.ai_service import analyze_photo_with_ai

router = APIRouter(prefix="/photos", tags=["photos"])

MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10 MB


@router.post("/analyze")
async def analyze_photo(
    body: AnalyzePhotoRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    # Validate image size
    image_bytes = base64.b64decode(body.imageBase64)
    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Ảnh quá lớn, tối đa 10MB")

    # Verify it's a real image
    try:
        img = Image.open(BytesIO(image_bytes))
        width, height = img.size
    except Exception:
        raise HTTPException(status_code=400, detail="Định dạng ảnh không hợp lệ")

    # Store photo record
    photo = Photo(
        user_id=current_user.id,
        uri=f"uploads/{current_user.id}/{uuid.uuid4()}.jpg",
        width=width,
        height=height,
        source="library",
        status="analyzing",
    )
    db.add(photo)
    await db.flush()

    # Run AI analysis
    analysis_result = await analyze_photo_with_ai(body.imageBase64, width, height)

    # Store analysis
    photo_analysis = PhotoAnalysis(
        photo_id=photo.id,
        overall_score=analysis_result["overallScore"],
        composition_score=analysis_result["composition"]["overall"],
        lighting_score=analysis_result["lighting"]["overall"],
        quality_score=analysis_result["quality"]["overall"],
        analysis_data=analysis_result,
    )
    photo.status = "analyzed"
    db.add(photo_analysis)
    await db.commit()

    return analysis_result


@router.get("/history")
async def get_history(
    page: int = 1,
    limit: int = 20,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    offset = (page - 1) * limit
    result = await db.execute(
        select(Photo)
        .where(Photo.user_id == current_user.id)
        .order_by(desc(Photo.created_at))
        .offset(offset)
        .limit(limit)
    )
    photos = result.scalars().all()
    return {"photos": photos, "page": page, "limit": limit}


@router.get("/{photo_id}")
async def get_photo(
    photo_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Photo).where(Photo.id == photo_id, Photo.user_id == current_user.id)
    )
    photo = result.scalar_one_or_none()
    if not photo:
        raise HTTPException(status_code=404, detail="Không tìm thấy ảnh")
    return photo


@router.delete("/{photo_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_photo(
    photo_id: str,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Photo).where(Photo.id == photo_id, Photo.user_id == current_user.id)
    )
    photo = result.scalar_one_or_none()
    if not photo:
        raise HTTPException(status_code=404, detail="Không tìm thấy ảnh")
    await db.delete(photo)
    await db.commit()
