from datetime import date
from typing import Literal, Optional

from pydantic import BaseModel, Field


class UserCreate(BaseModel):
    email: str
    password: str = Field(min_length=8)


class DogCreate(BaseModel):
    name: str
    breed: Optional[str] = None
    sex: Optional[str] = None
    dob: Optional[date] = None
    notes: Optional[str] = None


class DogUpdate(BaseModel):
    name: Optional[str] = None
    breed: Optional[str] = None
    sex: Optional[str] = None
    dob: Optional[date] = None
    notes: Optional[str] = None


class LogCreate(BaseModel):
    kind: Literal["food", "water", "walk", "potty", "sleep", "meds", "symptom"]
    note: Optional[str] = None