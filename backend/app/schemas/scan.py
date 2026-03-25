from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional, Any
from app.models.scan import ScanType, ScanStatus


class ScanCreate(BaseModel):
    target: str
    scan_type: ScanType = ScanType.FULL


class ScanOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    target: str
    scan_type: str
    status: str
    summary: Optional[str]
    results: Optional[Any]
    error_message: Optional[str]
    owner_id: int
    created_at: datetime
    completed_at: Optional[datetime]


class ScanListItem(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    target: str
    scan_type: str
    status: str
    summary: Optional[str]
    created_at: datetime
    completed_at: Optional[datetime]
