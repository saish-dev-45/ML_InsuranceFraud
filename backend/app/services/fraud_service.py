import os
import joblib
import pandas as pd
import shap
import numpy as np

# =====================================
# Load ML Artifacts
# =====================================

# Current directory:
# backend/app/services
CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))

# Backend directory:
# backend
BACKEND_DIR = os.path.dirname(
    os.path.dirname(CURRENT_DIR)
)

MODEL_PATH = os.path.join(
    BACKEND_DIR,
    "ml",
    "fraud_model.pkl"
)

COLUMNS_PATH = os.path.join(
    BACKEND_DIR,
    "ml",
    "model_columns.pkl"
)

THRESHOLD_PATH = os.path.join(
    BACKEND_DIR,
    "ml",
    "threshold.pkl"
)

print("\n========== ML INITIALIZATION ==========")
print("Model Path:", MODEL_PATH)
print("Columns Path:", COLUMNS_PATH)
print("Threshold Path:", THRESHOLD_PATH)

# Load model artifacts
model = joblib.load(MODEL_PATH)
model_columns = joblib.load(COLUMNS_PATH)
threshold = joblib.load(THRESHOLD_PATH)
explainer = shap.TreeExplainer(model)

print("Fraud Model Loaded Successfully")
print("Model Columns:", len(model_columns))
print("Threshold:", threshold)
print(model_columns)
print("=======================================\n")


# =====================================
# Helper Functions
# =====================================

def get_age_group(age):
    """
    Convert driver age to AgeOfPolicyHolder category
    """

    if age <= 25:
        return "18 to 25"
    elif age <= 30:
        return "26 to 30"
    elif age <= 35:
        return "31 to 35"
    elif age <= 40:
        return "36 to 40"
    elif age <= 50:
        return "41 to 50"
    elif age <= 65:
        return "51 to 65"

    return "over 65"


def get_vehicle_age_group(vehicle_age):
    """
    Convert vehicle age to AgeOfVehicle category
    """

    if vehicle_age <= 1:
        return "new"
    elif vehicle_age <= 2:
        return "2 years"
    elif vehicle_age <= 3:
        return "3 years"
    elif vehicle_age <= 4:
        return "4 years"
    elif vehicle_age <= 5:
        return "5 years"
    elif vehicle_age <= 6:
        return "6 years"

    return "more than 7"


FEATURE_LABELS = {
    "Fault_Third Party":
        "Third-party fault influenced the fraud score",

    "AccidentArea_Urban":
        "Urban accident location increased fraud risk",

    "PoliceReportFiled_Yes":
        "Police report information affected the assessment",

    "WitnessPresent_Yes":
        "Witness information influenced the prediction",

    "NumberOfSuppliments_none":
        "No supplementary documents were submitted",

    "VehicleCategory_Sport":
        "Vehicle category contributed to the fraud score",

    "AgeOfVehicle_new":
        "Vehicle age affected the prediction",

    "PolicyType_Sedan - Liability":
        "Policy type influenced the fraud score",

    "VehiclePrice_more than 69000":
        "Vehicle value contributed to the prediction",

    "AgeOfPolicyHolder_18 to 20":
        "Policy holder age group affected the assessment"
}


# =====================================
# Fraud Prediction
# =====================================

def predict_claim(claim, policy, plan):
    """
    Generate fraud prediction
    """

    data = {
        # Claim Details
        "AccidentArea": claim.accident_area,
        "Fault": claim.fault,
        "PoliceReportFiled": claim.police_report_filed,
        "WitnessPresent": claim.witness_present,
        "NumberOfSuppliments": claim.number_of_suppliments,
        "Days_Policy_Claim": claim.days_policy_claim,

        # Policy Details
        "Make": policy.vehicle_make,
        "VehicleCategory": policy.vehicle_category,
        "VehiclePrice": policy.vehicle_price,

        # Insurance Plan Details
        "Deductible": plan.deductible,
        "PolicyType": plan.policy_type,

        # Driver Information
        "Sex": policy.driver_sex,
        "MaritalStatus": policy.driver_marital_status,
        "Age": policy.driver_age,

        # Engineered Features
        "AgeOfPolicyHolder": get_age_group(
            policy.driver_age
        ),

        "AgeOfVehicle": get_vehicle_age_group(
            policy.vehicle_age
        )
    }

    print("\nInput Data:")
    print(data)

    # Convert to DataFrame
    df = pd.DataFrame([data])

    # Apply one-hot encoding
    df = pd.get_dummies(df)

    # Match training columns
    df = df.reindex(
        columns=model_columns,
        fill_value=0
    )

    print("\nProcessed Features:")
    print(df.head())

    # Predict probability
    probability = model.predict_proba(df)[0][1]

    # SHAP explanations
    shap_values = explainer.shap_values(df)

    # XGBoost binary classification
    contributions = shap_values[0]

    importance = pd.DataFrame({
        "feature": df.columns,
        "impact": contributions
    })

    importance["absolute"] = importance["impact"].abs()

    top_features = (
        importance
        .sort_values("absolute", ascending=False)
        .head(5)
    )

    explanations = []

    for feature in top_features["feature"]:
        explanations.append(
            FEATURE_LABELS.get(feature, feature)
        )

    # Final prediction
    if probability >= threshold:
        prediction = "Flagged for Investigation"
    else:
        prediction = "Clean"

    return {
        "prediction": prediction,
        "probability": float(probability),
        "probability_percentage": round(
            probability * 100,
            2
        ),
        "explanations": explanations
    }