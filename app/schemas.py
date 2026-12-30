from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class ServiceQuery(StrictModel):
    service_name: str = Field(min_length=1, max_length=100)


class Incident(StrictModel):
    service_id: str = Field(min_length=1, max_length=40)
    summary: str = Field(min_length=5, max_length=500)
    scope: Literal["individual", "department", "company", "unknown"]
    impact: Literal["low", "limited", "significant", "critical", "unknown"]
    workaround: Literal["available", "unavailable", "unknown"]
    security_suspected: bool = False


class Prepare(Incident):
    session: str = Field(min_length=8, max_length=160)


class Confirm(StrictModel):
    draft_id: str = Field(min_length=16, max_length=100)
    session: str = Field(min_length=8, max_length=160)
    confirmed: bool = Field(strict=True)


class TicketQuery(StrictModel):
    protocol: str = Field(min_length=1, max_length=80)
    session: str = Field(min_length=8, max_length=160)


class Escalate(StrictModel):
    reason: str = Field(min_length=3, max_length=300)
