from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from .database import Base  # Adjust path according to your project setup (e.g., app.database.database)

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String, unique=True)
    password = Column(String)
    role = Column(String, default="client")

    # Relationships
    # Link back to all policies purchased by this specific user
    policies = relationship("Policy", back_populates="user")


class InsurancePlan(Base):
    __tablename__ = "insurance_plans"

    id = Column(Integer, primary_key=True, index=True)
    plan_name = Column(String)
    vehicle_category = Column(String)
    premium_amount = Column(Integer)
    coverage_amount = Column(Integer)
    deductible = Column(Integer)
    policy_type = Column(String)  # Maps to the 'PolicyType' feature in ML
    description = Column(String)

    # Relationships
    # Link back to all active policies mapped out using this plan template
    policies = relationship("Policy", back_populates="plan")


class Policy(Base):
    __tablename__ = "policies"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    plan_id = Column(Integer, ForeignKey("insurance_plans.id"))
    vehicle_number = Column(String)
    vehicle_make = Column(String)       # Maps to the 'Make' feature in ML
    vehicle_category = Column(String)   # Maps to the 'VehicleCategory' feature in ML
    vehicle_price = Column(Integer)     # Maps to the 'VehiclePrice' feature in ML
    vehicle_age = Column(Integer)       # Used to engineer 'AgeOfVehicle' for ML
    status = Column(String, default="Active")

    # 🚨 ADDED DRIVER DEMOGRAPHIC ATTRIBUTES REQUIRED FOR ML ML ASSESSMENT
    driver_sex = Column(String)            # Maps to 'Sex' (e.g., "Male", "Female")
    driver_marital_status = Column(String)  # Maps to 'MaritalStatus' (e.g., "Single", "Married")
    driver_age = Column(Integer)            # Maps to 'Age' and 'AgeOfPolicyHolder'

    # Relationships
    # Bidirectional links to tie nested queries together seamlessly
    user = relationship("User", back_populates="policies")
    plan = relationship("InsurancePlan", back_populates="policies")
    claims = relationship("Claim", back_populates="policy")


class Claim(Base):
    __tablename__ = "claims"

    id = Column(Integer, primary_key=True, index=True)
    policy_id = Column(Integer, ForeignKey("policies.id"))
    
    # Core Incident inputs from the submission web form
    accident_area = Column(String)          # Maps to 'AccidentArea' (e.g., "Urban", "Rural")
    fault = Column(String)                  # Maps to 'Fault' (e.g., "Policy Holder", "Third Party")
    police_report_filed = Column(String)   # Maps to 'PoliceReportFiled' (e.g., "Yes", "No")
    witness_present = Column(String)       # Maps to 'WitnessPresent' (e.g., "Yes", "No")
    number_of_suppliments = Column(String) # Maps to 'NumberOfSuppliments' (e.g., "none", "1 to 2")
    days_policy_claim = Column(Integer)    # Used to engineer 'Days_Policy_Claim' for ML
    claim_amount = Column(Integer)
    description = Column(String)
    status = Column(String, default="Pending") # Operational lifecycle status (e.g., "Under Audit", "Approved")

    # Automated ML Assessment tracking outputs saved by the pipeline endpoint
    ml_prediction = Column(String)         # Stores: "Flagged for Investigation" or "Approved/Clean"
    fraud_probability = Column(String)     # Stores the exact metric string: (e.g., "78.43%")

    # Relationships
    # Link back up to fetch parent structural variables
    policy = relationship("Policy", back_populates="claims")