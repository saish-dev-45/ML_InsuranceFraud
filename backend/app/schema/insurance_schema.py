from pydantic import BaseModel

class InsurancePlanCreate(BaseModel):
    plan_name: str
    vehicle_category: str
    premium_amount: int
    coverage_amount: int
    deductible: int
    policy_type: str
    description: str