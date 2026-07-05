from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.model import Claim, Policy
from app.schema.claim_schems import ClaimCreate
from app.services.fraud_service import predict_claim

router = APIRouter(
    prefix="/claim",
    tags=["Claims"]
)


# =====================================
# CLIENT RAISES CLAIM
# =====================================
@router.post("/raise")
def raise_claim(
    claim: ClaimCreate,
    request: Request,
    db: Session = Depends(get_db)
):
    user_id = request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="Please Login First"
        )

    policy = db.query(Policy).filter(
        Policy.id == claim.policy_id,
        Policy.user_id == user_id
    ).first()

    if not policy:
        raise HTTPException(
            status_code=404,
            detail="Policy not found"
        )

    # Prevent duplicate pending claims
    existing_claim = db.query(Claim).filter(
        Claim.policy_id == claim.policy_id,
        Claim.status == "Pending"
    ).first()

    if existing_claim:
        raise HTTPException(
            status_code=400,
            detail="A pending claim already exists for this policy."
        )

    new_claim = Claim(
        policy_id=claim.policy_id,
        accident_area=claim.accident_area,
        fault=claim.fault,
        police_report_filed=claim.police_report_filed,
        witness_present=claim.witness_present,
        number_of_suppliments=claim.number_of_suppliments,
        days_policy_claim=claim.days_policy_claim,
        claim_amount=claim.claim_amount,
        description=claim.description,

        status="Pending",

        # ML WILL RUN LATER
        ml_prediction="Not Assessed",
        fraud_probability="N/A"
    )

    db.add(new_claim)
    db.commit()
    db.refresh(new_claim)

    return {
        "message": "Claim Raised Successfully",
        "claim_id": new_claim.id,
        "ml_fraud_assessment": new_claim.ml_prediction,
        "fraud_risk_probability": new_claim.fraud_probability,
        "assigned_status": new_claim.status
    }


# =====================================
# CLIENT VIEW THEIR CLAIMS
# =====================================
@router.get("/my-claims")
def my_claims(
    request: Request,
    db: Session = Depends(get_db)
):
    user_id = request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="Please Login First"
        )

    return db.query(Claim).join(
        Policy,
        Claim.policy_id == Policy.id
    ).filter(
        Policy.user_id == user_id
    ).all()


# =====================================a
# ADMIN VIEW ALL CLAIMS
# =====================================
@router.get("/all")
def get_all_claims(
    request: Request,
    db: Session = Depends(get_db)
):
    if request.session.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin Only"
        )

    return db.query(Claim).all()


# =====================================
# ADMIN GET SINGLE CLAIM
# =====================================
@router.get("/{claim_id}")
def get_claim(
    claim_id: int,
    request: Request,
    db: Session = Depends(get_db)
):
    if request.session.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin Only"
        )

    claim = db.query(Claim).filter(
        Claim.id == claim_id
    ).first()

    if not claim:
        raise HTTPException(
            status_code=404,
            detail="Claim not found"
        )

    return claim

# =====================================
# ADMIN RUN FRAUD DETECTION
# =====================================
@router.post("/admin/fraud-check/{claim_id}")
def run_fraud_check(
    claim_id: int,
    request: Request,
    db: Session = Depends(get_db)
):
    if request.session.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin Only"
        )

    claim = db.query(Claim).filter(
        Claim.id == claim_id
    ).first()

    if not claim:
        raise HTTPException(
            status_code=404,
            detail="Claim not found"
        )

    # Prevent duplicate ML assessments
    if claim.ml_prediction != "Not Assessed":
        return {
            "message": "Fraud Assessment Already Completed",
            "prediction": claim.ml_prediction,
            "fraud_probability": claim.fraud_probability
        }

    policy = claim.policy

    if not policy:
        raise HTTPException(
            status_code=404,
            detail="Policy not found"
        )

    plan = policy.plan

    if not plan:
        raise HTTPException(
            status_code=404,
            detail="Insurance plan not found"
        )

    try:
        result = predict_claim(
            claim=claim,
            policy=policy,
            plan=plan
        )

        # Save prediction
        claim.ml_prediction = result["prediction"]

        # Save nicely formatted probability
        claim.fraud_probability = (
            f"{result['probability_percentage']:.2f}%"
        )

        db.commit()
        db.refresh(claim)

        return {
            "message": "Fraud Detection Completed",
            "prediction": claim.ml_prediction,
            "fraud_probability": claim.fraud_probability,
            "explanations": result["explanations"]
        }

    except Exception as e:
        print("Fraud Detection Error:", str(e))

        raise HTTPException(
            status_code=500,
            detail="Fraud Detection Failed"
        )
# =====================================
# ADMIN UPDATE CLAIM STATUS
# =====================================
@router.put("/{claim_id}/status")
def update_claim_status(
    claim_id: int,
    status: str,
    request: Request,
    db: Session = Depends(get_db)
):
    if request.session.get("role") != "admin":
        raise HTTPException(
            status_code=403,
            detail="Admin Only"
        )

    claim = db.query(Claim).filter(
        Claim.id == claim_id
    ).first()

    if not claim:
        raise HTTPException(
            status_code=404,
            detail="Claim not found"
        )

    claim.status = status

    db.commit()

    return {
        "message": "Status Updated"
    }