from pydantic import BaseModel

class ClaimCreate(BaseModel):
    policy_id: int
    accident_area: str
    fault: str
    police_report_filed: str
    witness_present: str
    number_of_suppliments: str
    days_policy_claim: int
    claim_amount: int
    description: str