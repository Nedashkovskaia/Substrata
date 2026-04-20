from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import PipelineSnapshot, PipelineStage
from ..schemas import PipelineOut, PipelineStageOut

router = APIRouter(prefix="/api/pipeline", tags=["pipeline"])


@router.get("", response_model=PipelineOut)
def get_pipeline(db: Session = Depends(get_db)):
    snapshot = (
        db.query(PipelineSnapshot)
        .order_by(PipelineSnapshot.id.desc())
        .first()
    )
    if not snapshot:
        return PipelineOut(
            total_value="$0", total_deals=0, wow_change="0%",
            win_rate=0.0, win_rate_delta="", win_rate_period="",
            avg_deal_cycle_days=0, avg_deal_cycle_delta=0,
            deals_at_risk=0, stages=[],
        )

    stages = [
        PipelineStageOut(
            stage_id=s.stage_id, label=s.label, count=s.count,
            value=s.value, wow=s.wow, trend=s.trend,
        )
        for s in snapshot.stages
    ]

    return PipelineOut(
        total_value=snapshot.total_value,
        total_deals=snapshot.total_deals,
        wow_change=snapshot.wow_change,
        win_rate=snapshot.win_rate,
        win_rate_delta=snapshot.win_rate_delta,
        win_rate_period=snapshot.win_rate_period,
        avg_deal_cycle_days=snapshot.avg_deal_cycle_days,
        avg_deal_cycle_delta=snapshot.avg_deal_cycle_delta,
        deals_at_risk=snapshot.deals_at_risk,
        stages=stages,
    )
