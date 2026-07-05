from fastapi import APIRouter
from fastapi import Depends
from fastapi import HTTPException
from fastapi import Request
from sqlalchemy.orm import Session
from app.database.database import get_db
from app.database.model import InsurancePlan
from app.schema.insurance_schema import(InsurancePlanCreate)

router = APIRouter(
    prefix="/insurance",
    tags=["Insurance"]
)

@router.post("/create")
def create_plan(plan:InsurancePlanCreate,db:Session=Depends(get_db)):
    new_plan=InsurancePlan(
        plan_name=plan.plan_name,
        vehicle_category=plan.vehicle_category,
        premium_amount=plan.premium_amount,
        coverage_amount=plan.coverage_amount,
        deductible=plan.deductible,
        policy_type=plan.policy_type,
        description=plan.description
    )
    db.add(new_plan)
    db.commit()
    return{"message":"New Plan added Successfully"}

@router.get("/all")
def get_all_plans(db:Session=Depends(get_db)):
    return db.query(InsurancePlan).all()

@router.delete("/{plan_id}")
def delete_plan(plan_id:int,db:Session=Depends(get_db)):
    plan=db.query(InsurancePlan).filter(InsurancePlan.id==plan_id).first()
    if not plan:
        raise HTTPException(status_code=404,detail="Plan Not found")
    db.delete(plan)
    db.commit()
    return{"message":"Plan Deleted successfully"}

