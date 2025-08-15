import boto3
import os
from dotenv import load_dotenv
from uuid import uuid4

load_dotenv()

AWS_ACCESS_KEY_ID = os.getenv("AWS_ACCESS_KEY_ID")
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")
AWS_REGION = os.getenv("AWS_REGION")
S3_BUCKET_NAME = os.getenv("S3_BUCKET_NAME")

# s3_client = boto3.client(
#     "s3",
#     aws_access_key_id=AWS_ACCESS_KEY_ID,
#     aws_secret_access_key=AWS_SECRET_ACCESS_KEY,
#     region_name=AWS_REGION,
# )
s3_client = None

STORAGE_BACKEND = os.getenv("STORAGE_BACKEND", "s3")
LOCAL_STORAGE_PATH = os.getenv("LOCAL_STORAGE_PATH", "./uploaded_statements")

# Ensure local storage path exists if using local
if STORAGE_BACKEND == "local":
    os.makedirs(LOCAL_STORAGE_PATH, exist_ok=True)

def upload_file_to_s3(file_obj, filename: str) -> str:
    unique_filename = f"statements/{uuid4()}_{filename}"
    s3_client.upload_fileobj(file_obj, S3_BUCKET_NAME, unique_filename)
    s3_url = f"https://{S3_BUCKET_NAME}.s3.{AWS_REGION}.amazonaws.com/{unique_filename}"
    return s3_url

def save_file(file_obj, filename: str) -> str:
    if STORAGE_BACKEND == "s3":
        return upload_file_to_s3(file_obj, filename)
    else:
        # from uuid import uuid4
        # unique_filename = f"{uuid4()}_{filename}"
        unique_filename = f"{filename}"
        file_path = os.path.join(LOCAL_STORAGE_PATH, unique_filename)
        file_obj.seek(0)
        with open(file_path, "wb") as f:
            f.write(file_obj.read())
        # Return a local file URL (could be improved for production)
        return f"{os.path.abspath(file_path)}" 