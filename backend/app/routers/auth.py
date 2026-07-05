from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.database.database import get_db
from app.database.model import User
from app.schema.user_schema import UserCreate, UserLogin
from app.services.security import hash_password, verify_password

router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)

@router.post("/signup")
def signup(
    user: UserCreate,
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(User.email == user.email).first()
    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    # Automatically grant admin privileges if signing up with the chosen domain suffix
    user_role = "admin" if user.email.endswith("@admin.com") else "client"

    new_user = User(
        name=user.name,
        email=user.email,
        password=hash_password(user.password),
        role=user_role
    )

    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    return {
        "message": "User Registered Successfully",
        "role": user_role
    }


@router.post("/login")
def login(
    user: UserLogin,
    request: Request,
    db: Session = Depends(get_db)
):
    db_user = db.query(User).filter(User.email == user.email).first()

    if not db_user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if not verify_password(user.password, db_user.password):
        raise HTTPException(
            status_code=401,
            detail="Invalid password"
        )

    # Session management persistence 
    request.session["user_id"] = db_user.id
    request.session["email"] = db_user.email
    request.session["role"] = db_user.role

    return {
        "message": "Login Successful",
        "role": db_user.role
    }


@router.get("/me")
def get_current_user(
    request: Request,
    db: Session = Depends(get_db)
):
    user_id = request.session.get("user_id")

    if not user_id:
        raise HTTPException(
            status_code=401,
            detail="Not Logged In"
        )

    user = db.query(User).filter(User.id == user_id).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    return {
        "id": user.id,
        "name": user.name,
        "email": user.email,
        "role": user.role
    }


@router.post("/logout")
def logout(request: Request):
    request.session.clear()
    return {
        "message": "Logged Out"
    }