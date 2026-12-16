# Quantum AI Computer Institute

A small full-stack modular monolith based on the supplied reference page. The repository contains one Spring Boot API and an Angular web client. In development, Angular runs on port 4200 and Spring Boot on 8080; both are part of this single project and Angular proxies API calls to Spring Boot.

## Included
- Responsive public site reflecting the reference: about, administration, courses, fees, branches, examination, gallery, admission/contact enquiries, and student/payment information panels.
- Spring Boot API that stores admission/contact enquiries in MySQL using Flyway.
- Admin role with login, protected enquiry inbox, and status updates.
- Local Docker Compose MySQL service and IntelliJ run configuration.

Student authentication, attendance/results, document storage, actual payment processing, course/branch editing, password reset, abuse throttling, and production hardening are not included. The fee payment section is informational; it does not take payment or claim to issue receipts.

## Requirements
- JDK 17 or newer and IntelliJ IDEA with Maven support.
- Node.js 22.22.3+ (or 24.15.0+) with npm for Angular 22; see [Angular compatibility](https://angular.dev/reference/versions).
- Docker Desktop for the bundled local MySQL. Alternatively, configure your own MySQL 8+ in `backend/src/main/resources/application.yml`.

## Run locally
1. Open the extracted project folder or its root `pom.xml` in IntelliJ and set Project SDK to JDK 17.
2. Start the bundled local database from a terminal in the project root: `docker compose up -d --wait mysql`. If using a manually installed MySQL Server, run `database/quantai_mysql_setup.sql` once in Workbench while connected as a MySQL administrator. The app's Flyway migration creates the enquiry table at backend startup.

3. In IntelliJ, run the **QuantAI Backend** configuration. Flyway creates the `quantai_institute` schema.
4. In a terminal in `frontend`, run `npm install`, then `npm start`.
5. Visit `http://localhost:4200`. Check service health at `http://localhost:8080/api/v1/health`, app liveness at `/api/v1/health/live`, and MySQL readiness at `/api/v1/health/ready`.

### If IntelliJ reports JVM target 5
Open **File → Project Structure**. Set **Project SDK** to JDK 17 and **Project language level** to 17. Under **Modules → Sources**, set **Language level** to **Project default** (17). In **Settings → Build, Execution, Deployment → Compiler → Java Compiler**, set the target bytecode version for `quantai-institute` to 17. Then open the Maven tool window and click **Reload All Maven Projects** before running the backend again.

### Local Admin login
- Email: `admin@quantai.in`
- Password: `ChangeMe123!`
- Open `/admin` in the website.

These are local demonstration credentials. Replace them through `ADMIN_USERNAME` and `ADMIN_PASSWORD` before any shared deployment. `JWT_SECRET` must be a random secret of at least 32 bytes outside local development. Never use these defaults with real users.

## APIs
- `GET /api/v1/health`
- `GET /api/v1/health/live` (Spring Boot process)
- `GET /api/v1/health/ready` (Spring Boot plus MySQL)
- `POST /api/v1/public/site-enquiries`
- `POST /api/v1/admin/auth/login`
- `GET /api/v1/admin/site-enquiries`
- `PATCH /api/v1/admin/site-enquiries/{id}/status`

The original reference HTML is preserved in `docs/quantum_ai_institute_reference.html`.
