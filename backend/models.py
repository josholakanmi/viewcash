from __future__ import annotations
from typing import Any, Dict, Literal, Optional
from pydantic import BaseModel, EmailStr, field_validator
import re


class CreatorRegistration(BaseModel):
    firstName:   str
    middleName:  Optional[str] = None
    lastName:    str
    email:       EmailStr
    phone:       str
    dob:         str  # YYYY-MM-DD
    state:       str
    verifMethod:   Optional[Literal["bvn", "nin"]] = None
    bvn:           Optional[str] = None
    nin:           Optional[str] = None
    bankName:      Optional[str] = None
    accountNumber: Optional[str] = None
    niche:         Optional[str] = None
    tiktok:      Optional[str] = None
    instagram:   Optional[str] = None
    facebook:    Optional[str] = None
    youtube:     Optional[str] = None
    twitter:     Optional[str] = None
    social_analytics: Optional[Dict[str, Any]] = None
    # Auth fields
    password:       Optional[str] = None   # required for email signup, null for Google
    auth_method:    Literal["email", "google"] = "email"
    google_picture: Optional[str] = None

    @field_validator("phone")
    @classmethod
    def phone_digits_only(cls, v: str) -> str:
        if not re.fullmatch(r"\d{11}", v):
            raise ValueError("Phone must be exactly 11 digits")
        return v

    @field_validator("accountNumber")
    @classmethod
    def account_digits(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and not re.fullmatch(r"\d{10}", v):
            raise ValueError("Account number must be exactly 10 digits")
        return v

    @field_validator("bvn")
    @classmethod
    def bvn_digits(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and not re.fullmatch(r"\d{1,12}", v):
            raise ValueError("BVN must be up to 12 digits")
        return v

    @field_validator("nin")
    @classmethod
    def nin_digits(cls, v: Optional[str]) -> Optional[str]:
        if v is not None and not re.fullmatch(r"\d{11}", v):
            raise ValueError("NIN must be exactly 11 digits")
        return v


class GoogleLoginRequest(BaseModel):
    email: EmailStr


class SendVerificationRequest(BaseModel):
    email: EmailStr


class VerifyCodeRequest(BaseModel):
    email: EmailStr
    code: str


class SendPhoneOtpRequest(BaseModel):
    phone: str
    email: Optional[EmailStr] = None   # dev-mode fallback: deliver code to email


class VerifyPhoneOtpRequest(BaseModel):
    phone: str
    code: str


class BrandRegistration(BaseModel):
    brandName:    str
    industry:     str
    website:      Optional[str] = None
    socialHandle: Optional[str] = None
    rcNumber:     str
    tin:          str
    address:      str
    companySize:  str
    contactName:  str
    contactEmail: EmailStr
    contactPhone: str
    contactRole:  str
    idType:       str


class CheckEmailRequest(BaseModel):
    email: EmailStr


class CheckPhoneRequest(BaseModel):
    phone: str


class CheckIdentityRequest(BaseModel):
    firstName: str
    lastName:  str
    dob:       str


class LoginRequest(BaseModel):
    email:    EmailStr
    password: str


class VerifyIdentityRequest(BaseModel):
    verifMethod: Literal["bvn", "nin"]
    bvn:         Optional[str] = None
    nin:         Optional[str] = None
    phone:       str


class CheckBankRequest(BaseModel):
    bankName:      str
    accountNumber: str


class StatusUpdateRequest(BaseModel):
    status: Literal["active", "suspended", "pending"]
    reason: Optional[str] = None
