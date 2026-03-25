import asyncio
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from fastapi import HTTPException, status
from app.models.scan import Scan, ScanStatus
from app.schemas.scan import ScanCreate
from app.services.scanner import run_scan
from app.db.session import AsyncSessionLocal


async def create_scan(db: AsyncSession, data: ScanCreate, user_id: int) -> Scan:
    scan = Scan(
        target=data.target,
        scan_type=data.scan_type,
        status=ScanStatus.PENDING,
        owner_id=user_id,
    )
    db.add(scan)
    await db.commit()
    await db.refresh(scan)

    # Kick off background scan without blocking the response
    asyncio.create_task(_execute_scan(scan.id, data.target, data.scan_type))
    return scan


async def _execute_scan(scan_id: int, target: str, scan_type: str) -> None:
    """Run the scan in background and persist results to DB."""
    async with AsyncSessionLocal() as db:
        # Mark as running
        result = await db.execute(select(Scan).where(Scan.id == scan_id))
        scan = result.scalar_one_or_none()
        if not scan:
            return

        scan.status = ScanStatus.RUNNING
        await db.commit()

        # Execute scan
        scan_result = await run_scan(target, scan_type)

        # Persist results
        result = await db.execute(select(Scan).where(Scan.id == scan_id))
        scan = result.scalar_one_or_none()
        if not scan:
            return

        scan.status = scan_result["status"]
        scan.results = scan_result["results"]
        scan.summary = scan_result["summary"]
        scan.error_message = scan_result["error_message"]
        scan.completed_at = scan_result["completed_at"]
        await db.commit()


async def get_scan(db: AsyncSession, scan_id: int, user_id: int) -> Scan:
    result = await db.execute(
        select(Scan).where(Scan.id == scan_id, Scan.owner_id == user_id)
    )
    scan = result.scalar_one_or_none()
    if not scan:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Scan not found")
    return scan


async def list_scans(db: AsyncSession, user_id: int, skip: int = 0, limit: int = 50) -> list[Scan]:
    result = await db.execute(
        select(Scan)
        .where(Scan.owner_id == user_id)
        .order_by(desc(Scan.created_at))
        .offset(skip)
        .limit(limit)
    )
    return list(result.scalars().all())
