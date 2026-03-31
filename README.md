# LimitlessAPI: Rate Limiter & Analytics System

LimitlessAPI is a full-stack system designed to provide request rate limiting and usage analytics for developers. It features a high-performance Spring Boot backend with PostgreSQL persistence and a premium Next.js dashboard with glassmorphism aesthetics.

---

## 🚀 Features

- **Dynamic Rate Limiting**: Define custom request limits (fixed-window) per endpoint in real-time.
- **Analytics Dashboard**: Monitor traffic volume, successful requests, and rate-limited blocks.
- **API Key Management**: Create and manage secret keys for secure API access.
- **Request Logging**: Detailed audit logs of all incoming requests, including HTTP method, path, and status code.

---

## 🛠️ Tech Stack

- **Frontend**: Next.js 15, TypeScript, Vanilla CSS (Premium Glassmorphism)
- **Backend**: Spring Boot 3.4+, Java 21, Spring Security (JWT)
- **Database**: PostgreSQL (Data persistence)
- **Auth**: JSON Web Tokens (JWT) for the dashboard & API Keys for the Rate Limiter.

---

## 🏁 Getting Started

### 1. Prerequisites
Ensure you have the following installed:
- [Java 21](https://www.oracle.com/java/technologies/downloads/)
- [Node.js 18+](https://nodejs.org/)
- [PostgreSQL](https://www.postgresql.org/download/)
- [Maven](https://maven.apache.org/download.cgi) (Optional, `mvnw` included)

### 2. Clone the Repository
```bash
git clone https://github.com/ArjunDivraniya/SpringBoot.git
cd SpringBoot
```

### 3. Database Setup (PostgreSQL)
1. Open **pgAdmin** or your preferred SQL tool.
2. Create a new database named `applimit_db` (or `API-Limmiter`).
3. Open the **Query Tool** and run the contents of [**`database_schema.sql`**](file:///C:/Users/arjun/.gemini/antigravity/brain/ef5fcb64-1c53-4e12-9365-6c17e89f93dd/database_schema.sql) found in this repository.

### 4. Backend Setup (Spring Boot)
1. Navigate to the `applimit` directory:
   ```bash
   cd applimit
   ```
2. Update database credentials in `src/main/resources/application.properties`:
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5432/YOUR_DB_NAME
   spring.datasource.username=YOUR_USERNAME
   spring.datasource.password=YOUR_PASSWORD
   ```
3. Run the application:
   ```bash
   ./mvnw spring-boot:run
   ```
   *The backend will be available at `http://localhost:8080`.*

### 5. Frontend Setup (Next.js)
1. Navigate to the `springboot-ui` directory:
   ```bash
   cd ../springboot-ui
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *Open [http://localhost:3000](http://localhost:3000) to see the dashboard.*

---

## 🧪 Testing the Rate Limiter

Once both systems are running:
1. **Register** a user and log in to the dashboard.
2. Visit the **API Key** page and copy your key.
3. Configure a rule (e.g., 3 requests per 60 seconds) in the **Rate Limits** page.
4. Open a terminal and run the following command **4 times**:

**Using Curl:**
```bash
curl.exe -H "X-API-KEY: YOUR_KEY" http://localhost:8080/api/data
```

**Using PowerShell:**
```powershell
Invoke-RestMethod -Uri "http://localhost:8080/api/data" -Headers @{"X-API-KEY"="YOUR_KEY"}
```

---

## 📂 Project Structure

```text
SpringBoot/
├── applimit/             # Spring Boot Backend
│   ├── src/              # Java source & resources
│   └── pom.xml           # Maven Dependencies
├── springboot-ui/        # Next.js Frontend
│   ├── app/              # Next.js Pages & Components
│   └── public/           # Static assets
└── .gitignore            # Git exclusion rules
```

## 🔒 Security Note
Never share your `application.properties` or `.env` files on public repositories if they contain real passwords. Use environment variables in production.
