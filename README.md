# ATMate — Smart ATM with AI Banking Assistant 

**Smarter Banking. Simpler Experiences.**

ATMate is a smart ATM web application that combines traditional banking operations with an AI-powered banking assistant. It allows users to securely log in, manage banking transactions, monitor their account activity, and interact with an AI assistant for personalized banking guidance.

Built using **Java Spring Boot, React, Python FastAPI, and Google Gemini**, ATMate brings banking operations and conversational AI together in one application.

---

## Features

### User Authentication
- Login using User ID and PIN.
- Session-based authentication.
- Account lockout after three failed login attempts.
- Logout functionality.

### Banking Operations
- Check available account balance.
- Deposit money.
- Withdraw money.
- Transfer money between ATMate accounts.
- Validate transaction amounts and available balance.

### 📊 Interactive Dashboard
- View account information and balance.
- Monitor recent transactions.
- View income and expense analytics.
- Track total transaction volume.
- Refresh account information.

### 🤖 AI Banking Assistant
- Powered by Google Gemini.
- Understands natural-language banking questions.
- Provides account balance information.
- Summarizes recent transactions.
- Offers guidance on everyday banking operations.
- Uses authenticated account information provided by the Java backend.

### 🛡️ Security
- Server-side session verification.
- Account-specific information retrieval.
- API keys stored in environment variables.
- Sensitive environment files excluded using `.gitignore`.
- AI assistant does not execute financial transactions.

---

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| Java 21 | Core banking logic |
| Spring Boot | Backend and REST APIs |
| React.js | Frontend user interface |
| Vite | Frontend development server |
| Python | AI assistant service |
| FastAPI | Python REST API |
| Google Gemini | AI-powered responses |
| Axios | Frontend API communication |
| Maven | Java dependency management |
| Git & GitHub | Version control |

---

## 🏗️ System Architecture

ATMate uses a three-part architecture:

```text
                 USER
                  |
                  v
          REACT FRONTEND
          (ATM Dashboard)
                  |
                  v
          JAVA SPRING BOOT
          (Backend & APIs)
                  |
           Authenticated Session
                  |
                  v
           PYTHON FASTAPI
           (AI Assistant)
                  |
                  v
             GOOGLE GEMINI
                  |
                  v
          AI Generated Response
                  |
                  v
           REACT FRONTEND
```

**How the AI integration works:**

1. The user submits a question through the React chatbot.
2. Java verifies the user's authenticated session.
3. Java retrieves the logged-in user's account information and recent transactions.
4. Java sends the question and account context to the Python service.
5. Python communicates with Google Gemini and generates a response.
6. The response is returned to React and displayed in the chatbot.

---

## 📁 Project Structure

```text
ATMate/
│
├── src/
│   └── main/
│       ├── java/com/mahek/atmate/
│       │   ├── Main.java
│       │   ├── Account.java
│       │   ├── ATM.java
│       │   ├── Bank.java
│       │   ├── Transaction.java
│       │   └── controller/
│       │       ├── AuthController.java
│       │       ├── ATMController.java
│       │       └── ChatController.java
│       │
│       └── resources/
│           └── application.properties
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── Dashboard.jsx
│   │   ├── AssistantChat.jsx
│   │   ├── AssistantChat.css
│   │   ├── Dashboard.css
│   │   └── index.css
│   ├── package.json
│   └── index.html
│
├── ai-assistant/
│   ├── main.py
│   └── .env                 # Local API key; not committed
│
├── .gitignore
├── pom.xml
└── README.md
```

---

## ⚙️ Getting Started

### 1. Prerequisites

Install the following:

- Java Development Kit (JDK 21)
- Maven
- Node.js and npm
- Python 3
- Google Gemini API key

### 2. Clone the Repository

```bash
git clone https://github.com/maheksingh16/Task-2.git
```

Navigate into the project:

```bash
cd Task-2
```

### 3. Run the Java Backend

From the root project directory:

```bash
mvn spring-boot:run
```

Alternatively, open the project in IntelliJ IDEA and run `Main.java`.

Backend URL:

```text
http://localhost:8080
```

### 4. Set Up the Python AI Assistant

Navigate to the Python service:

```bash
cd ai-assistant
```

Install the required packages:

```bash
py -m pip install fastapi uvicorn python-dotenv google-genai
```

Create a `.env` file inside the `ai-assistant` folder:

```env
GEMINI_API_KEY=your_gemini_api_key
```

Replace the placeholder with your own Google Gemini API key.

Start the Python service:

```bash
py -m uvicorn main:app --host 127.0.0.1 --port 8001 --reload
```

Python service URL:

```text
http://127.0.0.1:8001
```

API documentation:

```text
http://127.0.0.1:8001/docs
```

### 5. Run the React Frontend

Open another terminal and navigate to the frontend:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

### 6. Start All Three Services

Keep these three services running simultaneously:

| Service | Port |
|---|---|
| React Frontend | 5173 |
| Java Spring Boot | 8080 |
| Python FastAPI | 8001 |

---

## 🧪 Demo Login Credentials

The application includes sample accounts for testing:

| User ID | PIN | Account Holder | Initial Balance |
|---|---|---|---|
| USER101 | 1234 | Mahek | ₹10,000 |
| USER102 | 5678 | Aarav | ₹5,000 |

**Note:** These are demonstration credentials, not real banking accounts.

---

## 🔗 API Endpoints

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/login` | Authenticate user |
| GET | `/api/auth/me` | Get logged-in user |
| POST | `/api/auth/logout` | End session |

### Banking Operations

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/atm/balance` | Fetch account balance |
| GET | `/api/atm/transactions` | Fetch transaction history |
| POST | `/api/atm/deposit` | Deposit money |
| POST | `/api/atm/withdraw` | Withdraw money |
| POST | `/api/atm/transfer` | Transfer money |

### AI Assistant

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/chat/message` | Send a question to the AI assistant |

Python service endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Check Python service status |
| POST | `/chat` | Generate an AI response |

---

## 🔒 Important Security Notes

- Never upload `.env` files or API keys to GitHub.
- Keep your Gemini API key in local environment configuration.
- The AI assistant is designed for banking guidance and account-related queries, not direct transaction execution.
- Banking operations must go through the Java backend.
- This project uses in-memory demonstration account and transaction data. Data resets when the backend restarts.
- This application is an educational project and is not intended for real-world financial transactions.

---

## 🚀 Future Enhancements

- Database integration using PostgreSQL or MySQL.
- Persistent transaction history.
- Enhanced AI conversational memory.
- Advanced spending analytics and financial insights.
- Improved authentication and authorization.
- Real-time notifications for banking activities.

---

## 👩‍💻 Developer

**Mahek Singh**

B.Tech Computer Science Engineering Student

- GitHub: [@maheksingh16](https://github.com/maheksingh16)
- Project Repository: [ATMate — Task-2](https://github.com/maheksingh16/Task-2)

---

⭐ **If you find this project interesting, consider giving the repository a star!**

*ATMate — Making everyday banking smarter through technology.*
