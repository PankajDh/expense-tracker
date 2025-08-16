from fastapi import FastAPI, UploadFile, File, HTTPException, Depends, Body, Request
from sqlalchemy.orm import Session
from database import SessionLocal, engine, Base
import models, schemas
from s3_utils import save_file
from gemini_flash import analyze_statement_with_gemini
from typing import List
import io
import os
import subprocess
from fastapi.middleware.cors import CORSMiddleware
from auth_middleware import Auth0Middleware, get_current_user_email

# Run database migrations on startup
def run_migrations():
    """Run alembic migrations on startup"""
    try:
        result = subprocess.run(["alembic", "upgrade", "head"], capture_output=True, text=True)
        if result.returncode == 0:
            print("✅ Database migrations completed successfully")
        else:
            print(f"❌ Migration failed: {result.stderr}")
            print(f"Migration output: {result.stdout}")
    except Exception as e:
        print(f"❌ Error running migrations: {e}")

# Run migrations before creating tables
run_migrations()

# Fallback: create tables if migrations didn't work
Base.metadata.create_all(bind=engine)

app = FastAPI()

# Add Auth0 middleware
AUTH0_DOMAIN = os.getenv("AUTH0_DOMAIN")
AUTH0_AUDIENCE = os.getenv("AUTH0_AUDIENCE")

if AUTH0_DOMAIN and AUTH0_AUDIENCE:
    app.add_middleware(Auth0Middleware, domain=AUTH0_DOMAIN, audience=AUTH0_AUDIENCE)

# Add CORS middleware to allow all traffic
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@app.get("/health", status_code=200)
def health():
    return {"status": "ok"}

@app.get("/", status_code=200)
def health():
    return {"status": "ok"}

@app.post("/statements", status_code=201)
def upload_statement(request: Request, file: UploadFile = File(...), db: Session = Depends(get_db)):
    user_email = get_current_user_email(request)
    # Save file to S3 or local
    file_url = save_file(file.file, file.filename)
    # Create Statement record
    statement = models.Statement(filename=file.filename, s3_url=file_url, team=user_email)
    db.add(statement)
    db.commit()
    db.refresh(statement)
    # Analyze with Gemini Flash
    try:
        gemini_data = analyze_statement_with_gemini(file_url)
    except Exception as e:
        db.delete(statement)
        db.commit()
        raise HTTPException(status_code=500, detail=f"Gemini Flash error: {str(e)}")
    # Parse and store transactions
    transactions = []
    for tx in gemini_data.get("expenses", []):
        transaction = models.Transaction(
            statement_id=statement.id,
            date=tx.get("date"),
            description=tx.get("description"),
            amount=tx.get("amount"),
            category=tx.get("category"),
            merchant=tx.get("merchant"),
            transaction_type=tx.get("transaction_type"),
        )
        db.add(transaction)
        transactions.append(transaction)
    db.commit()
    db.refresh(statement)
    statement.transactions = transactions
    return statement


@app.get("/statements", response_model=List[schemas.StatementBase], status_code=200)
def get_statements(request: Request, db: Session = Depends(get_db)):
    user_email = get_current_user_email(request)
    statements = db.query(models.Statement).filter(models.Statement.team == user_email).all()
    return statements

@app.get("/statements/{statement_id}/transactions", response_model=List[schemas.Transaction], status_code=200)
def get_transactions_for_statement(request: Request, statement_id: int, db: Session = Depends(get_db)):
    user_email = get_current_user_email(request)
    # First verify the statement belongs to the user
    statement = db.query(models.Statement).filter(
        models.Statement.id == statement_id,
        models.Statement.team == user_email
    ).first()
    if not statement:
        raise HTTPException(status_code=404, detail="Statement not found")
    
    transactions = db.query(models.Transaction).filter(models.Transaction.statement_id == statement_id).all()
    return transactions 

@app.put("/statements/{statement_id}/transactions", response_model=List[schemas.Transaction], status_code=200)
def update_transactions_for_statement(
    request: Request,
    statement_id: int, 
    transactions: List[schemas.TransactionUpdate] = Body(..., embed=True), 
    db: Session = Depends(get_db)
):
    user_email = get_current_user_email(request)
    # Check if statement exists and belongs to user
    statement = db.query(models.Statement).filter(
        models.Statement.id == statement_id,
        models.Statement.team == user_email
    ).first()
    if not statement:
        raise HTTPException(status_code=404, detail="Statement not found")
    
    # Get existing transactions for this statement
    existing_transactions = db.query(models.Transaction).filter(models.Transaction.statement_id == statement_id).all()
    
    if len(transactions) != len(existing_transactions):
        raise HTTPException(status_code=400, detail="Number of transactions must match existing transactions")
    
    # Update each transaction
    updated_transactions = []
    for i, tx_update in enumerate(transactions):
        existing_tx = existing_transactions[i]
        
        # Update only the fields that are provided (not None)
        if tx_update.date is not None:
            existing_tx.date = tx_update.date
        if tx_update.description is not None:
            existing_tx.description = tx_update.description
        if tx_update.merchant is not None:
            existing_tx.merchant = tx_update.merchant
        if tx_update.amount is not None:
            existing_tx.amount = tx_update.amount
        if tx_update.category is not None:
            existing_tx.category = tx_update.category
        if tx_update.transaction_type is not None:
            existing_tx.transaction_type = tx_update.transaction_type
        
        updated_transactions.append(existing_tx)
    
    # Commit all changes
    db.commit()
    
    # Refresh all transactions to get updated data
    for tx in updated_transactions:
        db.refresh(tx)
    
    return updated_transactions 

