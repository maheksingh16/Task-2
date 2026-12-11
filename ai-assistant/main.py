import os
import re

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from google import genai

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=api_key) if api_key else None

app = FastAPI(title="ATMate AI Assistant")


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=2000)
    account_context: str = Field(default="No account information provided.")


@app.get("/health")
def health():
    return {"status": "ATMate AI Assistant is running"}


def local_fallback(message: str, account_context: str) -> str:
    """Provide limited account answers when the Gemini provider is unavailable."""
    question = message.lower()

    if any(word in question for word in ("balance", "money do i have", "how much")):
        match = re.search(r"Current balance:\s*([^\n]+)", account_context)
        if match:
            return f"Your current account balance is {match.group(1).strip()}."

    if any(word in question for word in ("recent transaction", "transaction history", "summarise", "summary", "transactions")):
        lines = [line.strip("- ") for line in account_context.splitlines()
                 if line.strip().startswith("-")]
        if lines:
            return "Your recent transactions are:\n" + "\n".join(lines[:10])
        return "You do not have any recorded transactions yet."

    if any(word in question for word in ("transfer", "send money", "pay someone")):
        return ("To transfer money, open your ATMate dashboard and use the Transfer option. "
                "Enter the receiver's account ID and the amount, then confirm the transfer.")

    if any(word in question for word in ("deposit", "withdraw", "atm operation")):
        return ("Use the Deposit or Withdraw option on your ATMate dashboard to manage your "
                "account. I can help explain the process, but I cannot perform transactions.")

    return ("I can help with your current balance, recent transactions, deposits, withdrawals, "
            "and transfers. Please ask a specific account question.")


@app.post("/chat")
def chat(request: ChatRequest):

    prompt = f"""
    You are ATMate, a friendly and helpful AI banking assistant.

    Rules:
    - Answer in simple language.
    - Use only the account information provided.
    - Never ask for or reveal a user's PIN or password.
    - Never claim to have completed a banking transaction.
    - Direct users to the dashboard for actual banking operations.

    Account information:
    {request.account_context}

    User's question:
    {request.message}
    """

    if client is None:
        return {"reply": local_fallback(request.message, request.account_context)}

    try:
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=prompt
        )

        return {"reply": response.text}

    except Exception as error:
        print("\n========== GEMINI ERROR ==========")
        print("Error type:", type(error).__name__)
        print("Error message:", str(error))
        print("==================================\n")

        return {"reply": local_fallback(request.message, request.account_context)}