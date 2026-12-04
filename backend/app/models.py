from datetime import date, datetime
from typing import List, Optional

from sqlmodel import Field, Relationship, SQLModel


class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(index=True, unique=True)
    password_hash: str
    created_at: datetime = Field(default_factory=datetime.utcnow)
    dogs: List["Dog"] = Relationship(back_populates="owner")


class Dog(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id", index=True)
    name: str
    breed: Optional[str] = None
    dob: Optional[date] = None
    sex: Optional[str] = None
    avatar_url: Optional[str] = None
    notes: Optional[str] = None
    owner: Optional[User] = Relationship(back_populates="dogs")


class CareLog(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    dog_id: int = Field(foreign_key="dog.id", index=True)
    kind: str
    note: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)