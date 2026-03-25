from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from app.db.session import get_db
from app.schemas.scan import ScanCreate, ScanOut, ScanListItem
from app.services.scan import create_scan, get_scan, list_scans
from app.core.deps import get_current_user
from app.models.user import User

router = APIRouter(prefix="/scans", tags=["scans"])


@router.post("", response_model=ScanOut, status_code=201)
async def submit_scan(
    data: ScanCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    scan = await create_scan(db, data, current_user.id)
    return ScanOut.model_validate(scan)


@router.get("", response_model=list[ScanListItem])
async def get_scans(
    skip: int = 0,
    limit: int = 50,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    scans = await list_scans(db, current_user.id, skip=skip, limit=limit)
    return [ScanListItem.model_validate(s) for s in scans]


@router.get("/{scan_id}", response_model=ScanOut)
async def get_scan_detail(
    scan_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    scan = await get_scan(db, scan_id, current_user.id)
    return ScanOut.model_validate(scan)
