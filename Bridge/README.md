# SkillBridge – Student Skill Exchange Platform (Backend)

Complete Spring Boot 3.4 / Java 21 REST API backend with MySQL persistence, JWT authentication, mutual skill matching, exchange request workflow, connections, notifications, and admin controls.

## Technology Stack
- **Java 21** & **Spring Boot 3.4.3**
- **Spring Web**, **Spring Data JPA**, **Spring Security**, **Spring Validation**
- **MySQL 8+** (`skillsbridge_db`) & **Hibernate**
- **JWT Authentication (`jjwt 0.12.6`)** & **BCrypt**
- **Swagger / OpenAPI 3 (`springdoc-openapi`)**
- **JUnit 5** & **Mockito**

## Setup & Running in IntelliJ IDEA

The project intentionally keeps `application.properties` out of version control. If it is missing, copy `src/main/resources/application-example.properties` to `src/main/resources/application.properties`; keep that local file uncommitted. Spring loads `Bridge/.env` whether Maven is started from the repository root or `Bridge/`; process environment variables override file values. The root `.env` is for Vite only.

For local development without a configured MySQL account, use the `local` profile. It stores data in a persistent H2 database under the current user's home directory. MySQL remains the default database for deployments.

1. **Configure Backend Settings** by copying `Bridge/.env.example` to `Bridge/.env` and filling in every value:
   - `DB_HOST=localhost`
   - `DB_PORT=3306`
   - `DB_NAME=skillsbridge_db`
   - `DB_USERNAME` and `DB_PASSWORD` for a MySQL user with access to the database
   - `JWT_SECRET` (a private Base64-encoded signing secret containing at least 256 bits)
   - `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_FULL_NAME` for the administrator created at startup
   - Keep `Bridge/.env` private and uncommitted; never use the database port as the Spring Boot server port.

2. **Ports and Database:**
   - MySQL uses `localhost:3306`; Spring Boot listens on `8080`. Do not configure the web server to use the MySQL port.
   - Ensure MySQL is running and the configured credentials can access the database.
   - `skillsbridge_db` is created automatically (`createDatabaseIfNotExist=true`), and Hibernate `ddl-auto=update` creates/updates all tables on startup.

3. **Run the Application:**
   - In VS Code, run the `SkillBridge Backend (local H2)` task or use the `SkillBridge Backend` launch configuration.
   - From the repository root, run `.\Bridge\mvnw.cmd -f Bridge\pom.xml -Dspring-boot.run.profiles=local spring-boot:run` for local development.
   - To use MySQL instead, omit `-Dspring-boot.run.profiles=local`.
   - Check backend and database health at: `http://localhost:8080/actuator/health`
   - Access Swagger UI at: `http://localhost:8080/swagger-ui.html`
   - Run end-to-end HTTP tests directly inside IntelliJ using `api-tests.http`.
