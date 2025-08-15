# Credit Card Statement Analyzer

This project provides an API to upload credit card statements, extract and categorize transaction data using Gemini Flash, store the results in PostgreSQL, and save the original files to AWS S3.

## Features
- Upload credit card statements (PDF, image, etc.)
- Store files securely in AWS S3
- Extract and categorize data using Gemini Flash
- Store categorized data in PostgreSQL
- Retrieve and analyze categorized data via API

## Tech Stack
- FastAPI
- PostgreSQL (via SQLAlchemy)
- AWS S3 (via boto3)
- Gemini Flash API

## Setup
1. Clone the repo
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Set up environment variables (see `.env.example`):
   - AWS credentials and S3 bucket
   - PostgreSQL connection string
   - Gemini Flash API key
   - STORAGE_BACKEND (s3 or local)
   - LOCAL_STORAGE_PATH (if using local storage)
4. Run the API:
   ```bash
   uvicorn main:app --reload
   ```

## Usage
- Use the `/upload-statement` endpoint to upload a credit card statement.
- The API will process the file, extract and categorize transactions, and store everything in the database.
- Use other endpoints to retrieve and analyze your data. 

- DB password QJY4O6WW40RI2NeL
-Auth0 recovery code YZA54LWNPVN8VCK5G1L292GT
- Auth0 clientid ZYbP9WAuCySzcJRwGSWGayhSeRbIzrPt
-Auth0 clientsecret Vb8ZeW7deWjRPZYL_DLCsGq-vBWiD_UWeMMfOxl5Bb2eRBO3MXkh4KPKGM9DfNdY
- Auth0 domain dev-vilws38dlp1h0s0k.us.auth0.com