from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from typing import List, Optional
from ..database import get_db
from ..models import Company, Meeting
from ..schemas import CompanySummaryOut, CompanyDetailOut, MeetingSummaryOut

router = APIRouter(prefix="/api/companies", tags=["companies"])


def _owner_name(company) -> Optional[str]:
    return company.owner.name if company.owner else None


@router.get("", response_model=List[CompanySummaryOut])
def list_companies(
    stage: Optional[str] = Query(None),
    risk_level: Optional[str] = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(Company).options(joinedload(Company.owner))
    if stage:
        q = q.filter(Company.stage == stage)
    if risk_level:
        q = q.filter(Company.risk_level == risk_level)

    companies = q.order_by(Company.id).all()
    return [
        CompanySummaryOut(
            id=c.id, name=c.name, industry=c.industry, logo=c.logo,
            stage=c.stage, deal_value=c.deal_value,
            deal_value_display=c.deal_value_display,
            owner_id=c.owner_id, owner_name=_owner_name(c),
            risk_level=c.risk_level,
            days_since_contact=c.days_since_contact,
            last_contact=c.last_contact,
        )
        for c in companies
    ]


@router.get("/{company_id}", response_model=CompanyDetailOut)
def get_company(company_id: str, db: Session = Depends(get_db)):
    company = (
        db.query(Company)
        .options(
            joinedload(Company.owner),
            joinedload(Company.contacts),
            joinedload(Company.emails).joinedload("messages"),
            joinedload(Company.meetings),
        )
        .filter(Company.id == company_id)
        .first()
    )
    if not company:
        raise HTTPException(status_code=404, detail="Company not found")

    meeting_summaries = [
        MeetingSummaryOut(
            id=m.id, title=m.title, meeting_date=m.meeting_date,
            meeting_time=m.meeting_time, platform=m.platform,
            duration_mins=m.duration_mins,
            participant_count=len(m.participants),
        )
        for m in company.meetings
    ]

    return CompanyDetailOut(
        id=company.id, name=company.name, industry=company.industry,
        logo=company.logo, stage=company.stage,
        deal_value=company.deal_value,
        deal_value_display=company.deal_value_display,
        owner_id=company.owner_id, owner_name=_owner_name(company),
        risk_level=company.risk_level,
        days_since_contact=company.days_since_contact,
        last_contact=company.last_contact,
        contacts=company.contacts,
        emails=company.emails,
        meetings=meeting_summaries,
    )
