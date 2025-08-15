from fastapi import FastAPI, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session
from database import SessionLocal, engine, Base
import models, schemas
from s3_utils import save_file
from gemini_flash import analyze_statement_with_gemini
from typing import List
import io
from fastapi.middleware.cors import CORSMiddleware

Base.metadata.create_all(bind=engine)

app = FastAPI()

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
def upload_statement(file: UploadFile = File(...), db: Session = Depends(get_db)):
    # Save file to S3 or local
    file_url = save_file(file.file, file.filename)
    # Create Statement record
    statement = models.Statement(filename=file.filename, s3_url=file_url, team="dhariwalpankaj10@gmail.com")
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
        )
        db.add(transaction)
        transactions.append(transaction)
    db.commit()
    db.refresh(statement)
    statement.transactions = transactions
    return statement


@app.get("/statements", response_model=List[schemas.StatementBase], status_code=200)
def get_statements(db: Session = Depends(get_db)):
    statements = db.query(models.Statement).all()
    return statements

@app.get("/statements/{statement_id}/transactions", response_model=List[schemas.Transaction], status_code=200)
def get_transactions_for_statement(statement_id: int, db: Session = Depends(get_db)):
    transactions = db.query(models.Transaction).filter(models.Transaction.statement_id == statement_id).all()
    if not transactions:
        # Optionally, check if the statement exists and return 404 if not
        statement = db.query(models.Statement).filter(models.Statement.id == statement_id).first()
        if not statement:
            raise HTTPException(status_code=404, detail="Statement not found")
    return transactions 

@app.put("/statements/{statement_id}/transactions", response_model=List[schemas.Transaction], status_code=200)
def update_transactions_for_statement(
    statement_id: int, 
    transactions: List[schemas.TransactionUpdate], 
    db: Session = Depends(get_db)
):
    # Check if statement exists
    statement = db.query(models.Statement).filter(models.Statement.id == statement_id).first()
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
        
        updated_transactions.append(existing_tx)
    
    # Commit all changes
    db.commit()
    
    # Refresh all transactions to get updated data
    for tx in updated_transactions:
        db.refresh(tx)
    
    return updated_transactions 

