from pydantic import BaseModel
from typing import List, Optional
from datetime import date, datetime

class TransactionBase(BaseModel):
    date: Optional[str]
    description: Optional[str]
    merchant: Optional[str]
    amount: str
    category: Optional[str]
    transaction_type: Optional[str]

class TransactionCreate(TransactionBase):
    pass

class TransactionUpdate(BaseModel):
    date: Optional[str] = None
    description: Optional[str] = None
    merchant: Optional[str] = None
    amount: Optional[str] = None
    category: Optional[str] = None
    transaction_type: Optional[str] = None

class Transaction(TransactionBase):
    id: int
    statement_id: int
    class Config:
        orm_mode = True

class StatementBase(BaseModel):
    id: int
    filename: str
    s3_url: str
    team: str
    uploaded_at: Optional[datetime]

class StatementCreate(StatementBase):
    pass

class Statement(StatementBase):
    id: int
    transactions: List[Transaction] = []
    class Config:
        orm_mode = True 