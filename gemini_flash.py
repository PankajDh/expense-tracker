import os
import requests
from dotenv import load_dotenv
import base64
import json
from prompt_helper import get_prompt
load_dotenv()
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
# Placeholder, replace with actual endpoint


def get_prompt_old():
    return """
        You are a helpful financial assistant. Please analyze the provided credit card statement.
        For each transaction, identify the merchant, the amount,date and categorize the expense.
        The possible categories are:
        - Groceries
        - Restaurants & Dining
        - Transportation (e.g., gas, ride-sharing)
        - Shopping (e.g., clothes, electronics)
        - Utilities (e.g., electricity, internet)
        - Health & Wellness (e.g., pharmacy, gym)
        - Entertainment (e.g., movies, subscriptions)
        - Travel (e.g., flights, hotels)
        - Other

        Please return the result as a JSON object with a key "expenses" which is a list of
        dictionaries, where each dictionary represents an expense with the keys "merchant","description",
        "amount", "date"and "category".
    """
def get_file_mime_type(file_path):
    """Determine the MIME type of a file based on its extension."""
    extension = os.path.splitext(file_path)[1].lower()
    if extension == '.pdf':
        return 'application/pdf'
    elif extension in ['.jpg', '.jpeg']:
        return 'image/jpeg'
    elif extension == '.png':
        return 'image/png'
    else:
        # A generic default
        return 'application/octet-stream'
    
def analyze_statement_with_gemini(s3_url: str):
    headers = {
        "X-goog-api-key": GEMINI_API_KEY,
        "Content-Type": "application/json"
    }

    with open(s3_url, "rb") as f:
        file_data = f.read()

    base64_data = base64.b64encode(file_data).decode("utf-8")
    mime_type = get_file_mime_type(s3_url)
    print(f"Detected MIME type: {mime_type}")

    payload = {
        "contents": [
            {
                "parts": [
                    {
                        "text": get_prompt(),
                    },
                    {
                        "inline_data":{
                            "mime_type": mime_type,
                            "data": base64_data
                        }
                    }
                ]
            }
        ],
        "generationConfig": {
            "responseMimeType": "application/json",
        }
    }
    url =f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent"
    response = requests.post(url=url, json=payload, headers=headers)
    response.raise_for_status()
    json_response =response.json()  # Expected to return categorized transaction data 
    final_expenses = json_response.get('candidates', [{}])[0].get('content', {}).get('parts', [{}])[0].get('text')
    if final_expenses:
        return json.loads(final_expenses)
    else:
        raise Exception("No expenses found in the response")