from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.model import Policy, InsurancePlan
from app.schema.policy_schema import PolicyPurchase

router = APIRouter(
    prefix="/policy",
    tags=["Policy"]
)


@router.post("/purchase")
def purchase_policy(
    policy: PolicyPurchase,
    request: Request,
    db: Session = Depends(get_db)
):
    # 1. Enforce Authentication Check via Session Middleware
    user_id = request.session.get("user_id")
    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="Please Login First"
        )

    # 2. Query the selected Master InsurancePlan record
    plan = db.query(InsurancePlan).filter(
        InsurancePlan.id == policy.plan_id
    ).first()

    if not plan:
        raise HTTPException(
            status_code=404,
            detail="Insurance Plan Not Found"
        )

    # 3. Construct and commit the new Policy entry
    # Note: 'vehicle_category' is pulled safely from the master plan to maintain strict structural data integrity.
    new_policy = Policy(
        user_id=user_id,
        plan_id=policy.plan_id,
        vehicle_number=policy.vehicle_number,
        vehicle_make=policy.vehicle_make,
        vehicle_category=plan.vehicle_category,  # Automated sync from database plan record
        vehicle_price=policy.vehicle_price,
        vehicle_age=policy.vehicle_age,
        driver_sex=policy.driver_sex,            # Persisted baseline for future ML engine analysis
        driver_marital_status=policy.driver_marital_status,  # Persisted baseline for future ML engine analysis
        driver_age=policy.driver_age,            # Persisted baseline for future ML engine analysis
        status="Active"
    )

    db.add(new_policy)
    db.commit()
    db.refresh(new_policy)

    return {
        "message": "Policy Purchased Successfully",
        "policy_id": new_policy.id,
        "assigned_category": new_policy.vehicle_category
    }


@router.get("/my-policies")
def get_my_policies(
    request: Request,
    db: Session = Depends(get_db)
):
    # Enforce Authentication Check via Session Middleware
    user_id = request.session.get("user_id")
    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="Please Login First"
        )

    # Retrieve all insurance policy objects tied back to the logged-in client
    policies = db.query(Policy).filter(
        Policy.user_id == user_id
    ).all()

    return policies