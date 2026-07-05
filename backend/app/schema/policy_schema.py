from pydantic import BaseModel

class PolicyPurchase(BaseModel):
    plan_id: int
    vehicle_number: str
    vehicle_make: str
    vehicle_price: int
    vehicle_age: int
    driver_sex: str            # e.g., "Male" or "Female"
    driver_marital_status: str # e.g., "Single" or "Married"
    driver_age: int