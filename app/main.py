from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.exc import IntegrityError
from sqlmodel import Session, select

from .auth import create_access_token, get_current_user, hash_password, verify_password
from .database import get_session, init_db
from .models import CareLog, Dog, User
from .schemas import DogCreate, DogUpdate, LogCreate, UserCreate


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Dog Health Tracker", lifespan=lifespan)


def find_own_dog(session: Session, dog_id: int, user: User) -> Dog:
    dog = session.get(Dog, dog_id)
    if dog is None or dog.user_id != user.id:
        raise HTTPException(status_code=404, detail="Dog not found")
    return dog


@app.get("/health")
def health():
    return {"ok": True}


@app.post("/auth/register", status_code=201)
def register(data: UserCreate):
    with get_session() as session:
        user = User(email=data.email, password_hash=hash_password(data.password))
        session.add(user)
        try:
            session.commit()
        except IntegrityError:
            session.rollback()
            raise HTTPException(status_code=400, detail="Email already registered")
        session.refresh(user)
        return {"id": user.id, "email": user.email}


@app.post("/auth/login")
def login(form: OAuth2PasswordRequestForm = Depends()):
    with get_session() as session:
        user = session.exec(select(User).where(User.email == form.username)).first()
    if user is None or not verify_password(form.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    return {"access_token": create_access_token({"sub": user.email}), "token_type": "bearer"}


@app.get("/dogs")
def list_dogs(user: User = Depends(get_current_user)):
    with get_session() as session:
        return session.exec(select(Dog).where(Dog.user_id == user.id)).all()


@app.post("/dogs", status_code=201)
def create_dog(data: DogCreate, user: User = Depends(get_current_user)):
    with get_session() as session:
        dog = Dog(**data.model_dump(), user_id=user.id)
        session.add(dog)
        session.commit()
        session.refresh(dog)
        return dog


@app.get("/dogs/{dog_id}")
def get_dog(dog_id: int, user: User = Depends(get_current_user)):
    with get_session() as session:
        return find_own_dog(session, dog_id, user)


@app.patch("/dogs/{dog_id}")
def update_dog(dog_id: int, data: DogUpdate, user: User = Depends(get_current_user)):
    with get_session() as session:
        dog = find_own_dog(session, dog_id, user)
        dog.sqlmodel_update(data.model_dump(exclude_unset=True, exclude_none=True))
        session.add(dog)
        session.commit()
        session.refresh(dog)
        return dog


@app.delete("/dogs/{dog_id}")
def delete_dog(dog_id: int, user: User = Depends(get_current_user)):
    with get_session() as session:
        dog = find_own_dog(session, dog_id, user)
        for log in session.exec(select(CareLog).where(CareLog.dog_id == dog_id)).all():
            session.delete(log)
        session.delete(dog)
        session.commit()
    return {"message": f"Dog {dog_id} removed"}


@app.post("/dogs/{dog_id}/logs", status_code=201)
def create_log(dog_id: int, data: LogCreate, user: User = Depends(get_current_user)):
    with get_session() as session:
        find_own_dog(session, dog_id, user)
        log = CareLog(**data.model_dump(), dog_id=dog_id)
        session.add(log)
        session.commit()
        session.refresh(log)
        return log


@app.get("/dogs/{dog_id}/logs")
def list_logs(dog_id: int, user: User = Depends(get_current_user)):
    with get_session() as session:
        find_own_dog(session, dog_id, user)
        query = select(CareLog).where(CareLog.dog_id == dog_id).order_by(CareLog.id.desc())
        return session.exec(query).all()


@app.delete("/dogs/{dog_id}/logs/{log_id}")
def delete_log(dog_id: int, log_id: int, user: User = Depends(get_current_user)):
    with get_session() as session:
        find_own_dog(session, dog_id, user)
        log = session.get(CareLog, log_id)
        if log is None or log.dog_id != dog_id:
            raise HTTPException(status_code=404, detail="Log not found")
        session.delete(log)
        session.commit()
    return {"message": "Log removed"}