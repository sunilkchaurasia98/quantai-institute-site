# Start here

1. Open this extracted folder in IntelliJ IDEA; Maven is the root `pom.xml`.
2. Use JDK 17 in Project Structure.
3. Start MySQL 8 with Docker Compose (`docker compose up -d --wait mysql`) or create the project database/user in MySQL Workbench using the SQL in `README.md`.
4. Run the **QuantAI Backend** IntelliJ configuration.
5. Install Node.js 22.22.3+ or 24.15.0+ with npm. In `frontend`, run `npm install`, then `npm start`.
6. Open `http://localhost:4200`; use `/admin` for the local Admin demo.

Local Admin login: `admin@quantai.in` / `ChangeMe123!`. Change credentials and the JWT secret before any shared use. The payment UI is informational and does not accept payments.
