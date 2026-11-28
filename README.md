# SkillBridge

SkillBridge is a student-to-student skill exchange platform. This repository keeps the React + Vite frontend at the root and the Spring Boot API in `Bridge/`.

## Run the frontend

Requirements: Node.js and the backend available at `http://localhost:8080`.

```sh
npm install
Copy-Item .env.example .env
npm run dev
```

In PowerShell, use `Copy-Item`; in other shells, copy `.env.example` to `.env`. Set `VITE_API_BASE_URL` in `.env` if the backend runs at a different origin. The local backend profile also permits Vite origins on private LAN addresses at port 5173; for other origins, configure the backend CORS allowlist explicitly.

## Run the backend

The root `.env` belongs to Vite. Spring Boot loads `Bridge/.env` whether Maven is started from the repository root or `Bridge/`. Copy `Bridge/.env.example` to `Bridge/.env`, fill in `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_FULL_NAME`, and do not commit that file. For local development, the VS Code `SkillBridge Backend` launch configuration uses a persistent H2 database and does not require MySQL credentials. MySQL remains available for deployment when the `local` profile is not active. MySQL listens on `3306`; Spring Boot listens on `8080`. See [Bridge/README.md](Bridge/README.md) for setup details and the health endpoint.

From the repository root:

```powershell
.\Bridge\mvnw.cmd -f Bridge\pom.xml -Dspring-boot.run.profiles=local spring-boot:run
```

In VS Code, run the `SkillBridge Backend (local H2)` task to start the API with the persistent local database.

Or, from `Bridge/`:

```powershell
.\mvnw.cmd -Dspring-boot.run.profiles=local spring-boot:run
```

Production checks:

```sh
npm run lint
npm run build
```

## Frontend workflows

- Public landing page, student registration, and shared student/admin sign-in.
- Student dashboard, mutual skill-match search, teach/learn skill management, exchange requests, notifications, profile editing, and connections.
- Admin metrics and paginated student, skill, request, and connection views. Student account enable/disable uses the admin endpoint.
- Authenticated requests attach the JWT returned by the real login API. Registration does not auto-sign-in because the backend registration endpoint does not issue a token.

## API contract

The UI uses the endpoints implemented in `Bridge/src/main/java/com/skillbridge/controller`. In development, Vite proxies `/api` to `VITE_API_BASE_URL`. In production, the browser calls the configured API origin directly, so the backend CORS allowlist must include the deployed frontend origin. `GET /api/students` is authenticated and returns a paginated directory without student email addresses. Match discovery is limited to mutual matches; the backend supports filtering these by skill name, college, and department. Admin routes require an `ADMIN` JWT, as enforced by Spring Security.

Use the backend's `Bridge/src/main/resources/application-example.properties` as the reference for local database, JWT, admin, and CORS configuration. Do not commit credentials or runtime secrets.
