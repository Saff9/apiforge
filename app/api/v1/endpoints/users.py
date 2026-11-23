from fastapi import APIRouter, Depends, HTTPException, status
from app.services.rate_limiter import rate_limit
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.api.deps import get_db
from app.models.user import User
from app.schemas.user import UserCreate, UserLogin, UserResponse, Token, TokenRefresh
from app.core.security import get_password_hash, verify_password, create_access_token, create_refresh_token, decode_access_token
from app.api.deps import get_current_user



router = APIRouter()
@router.post("/register", response_model=UserResponse)
async def register_user(user_in : UserCreate, db : AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.email == user_in.email ))
    user_exist = result.scalar_one_or_none()

    if user_exist:
        raise HTTPException(status_code=400, detail="Email already registered.")

    hashed_password = get_password_hash(user_in.password)

    user = User(
        email=user_in.email,
        hashed_password=hashed_password
    )

    db.add(user)
    await db.commit()
    await db.refresh(user)
    return user

@router.post("/login", dependencies=[Depends(rate_limit(limit=5, window=60))])
async def login_user(user_in: UserLogin, db: AsyncSession = Depends(get_db)):

    result = await db.execute(select(User).where(User.email == user_in.email))
    user = result.scalar_one_or_none()

    if not user:
        raise HTTPException(status_code=401, detail="Incorrect email or password")

    if not verify_password(user_in.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Incorrect email or password")

    access_token = create_access_token(data={"sub": user.email})
    refresh_token = create_refresh_token(data={"sub": user.email})


    return {
    "access_token": access_token,
    "refresh_token": refresh_token,
    "token_type": "bearer"
    }



@router.get("/me", response_model=UserResponse)
async def read_users_me(current_user: User = Depends(get_current_user)):

    return current_user

@router.post("/refresh", response_model=Token)
async def refresh_access_token(token_data: TokenRefresh, db: AsyncSession = Depends(get_db)):

    payload = decode_access_token(token_data.refresh_token)

    if payload is None or payload.get("type") != "refresh":
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token",
            headers={"WWW-Authenticate": "Bearer"},
        )

    email = payload.get("sub")
    if not email:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token payload",
            headers={"WWW-Authenticate": "Bearer"},
        )

    result = await db.execute(select(User).where(User.email == email))
    user = result.scalar_one_or_none()

    if user is None or not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found or inactive",
            headers={"WWW-Authenticate": "Bearer"},
        )

    new_access_token = create_access_token(data={"sub": user.email})
    new_refresh_token = create_refresh_token(data={"sub": user.email})

    return {
        "access_token": new_access_token,
        "refresh_token": new_refresh_token,
        "token_type": "bearer"
    }
