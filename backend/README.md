# TrueHand Backend API

Spring Boot REST & WebSocket API for the TrueHand marketplace, backed by PostgreSQL and Flyway migrations.

## Stack & Requirements

- **Java:** 25 LTS (compile target & Docker runtime `eclipse-temurin:25-jre`)
- **Framework:** Spring Boot 4.2.1 (Spring Framework 7, Spring Security 7.2.1, Hibernate ORM 7.4.18, Tomcat 11.0.30, Jackson 3.1.10)
- **Database:** PostgreSQL (`postgresql` 42.7.15) with Flyway 12.11.0 (`spring.jpa.hibernate.ddl-auto=validate`)
- **Integrations:** Stripe Java 35.0.0, Firebase Admin 9.12.0, Cloudinary 1.39.0, TwelveMonkeys WebP 3.15.3, Spring Mail, Commons CSV 1.14.1
- **Build tool:** Apache Maven 3.9+

## Local Development

```bash
cp .env.example .env
# Populate DATABASE_URL, credentials, DATA_ENCRYPTION_KEY (32 random bytes, base64), Firebase, Stripe, Cloudinary, SMTP
SPRING_PROFILES_ACTIVE=local mvn spring-boot:run
```

Build the executable JAR:

```bash
mvn -DskipTests package
```

## Production Deployment

Render should build `backend/Dockerfile` and inject all required environment variables. Set `SPRING_PROFILES_ACTIVE=prod` and use `/actuator/health/readiness` as the health check path. The server reads Render's `PORT` automatically.

`ProductionConfig` enforces at startup that the following are present and valid when `prod` is active:

- `DATABASE_URL`, `DATABASE_USERNAME`, `DATABASE_PASSWORD`
- `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`
- `CLOUDINARY_URL`
- `CORS_ALLOWED_ORIGINS` (explicit HTTPS origins only)
- `FRONTEND_BASE_URL` (HTTPS)
- `MAIL_HOST`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM`
- `DATA_ENCRYPTION_KEY` (base64-encoded 32-byte key for encrypting bank/PAN records)
- Firebase Auth enabled (emulator forbidden) and API rate limiting enabled

Stripe webhooks must be directed to `POST /api/payment/webhook` with the signing secret configured in `STRIPE_WEBHOOK_SECRET`.

### Security & Role Model

- Authentication is strictly via Firebase ID tokens (`POST /api/auth/firebase-login` and `FirebaseAuthenticationFilter`). Legacy `/api/auth/register` and `/api/auth/login` endpoints are explicitly denied in `SecurityConfig`.
- Roles are `USER`, `SELLER`, `DELIVERY`, and `ADMIN`.
- Rate limiting is persisted in PostgreSQL (`api.rate-limit.*`).
- Readiness probes check application state and database connectivity without hitting SMTP on every probe (`MAIL_HEALTH_CHECK_ENABLED=false`).

## Adopting the Existing Hibernate Database

`Found non-empty schema(s) "public" but no schema history table` means Flyway connected successfully, but the database was created before Flyway was added. The resulting Firebase repository and Tomcat startup errors are downstream failures.

The legacy database has the 33 original entity tables, but lacks 20 columns from `V1__entity_baseline.sql`. `V1_1__reconcile_legacy_entity_schema.sql` adds those nullable columns before V2 adds constraints and indexes. It preserves existing rows; V1 itself remains unchanged. New databases run V1 normally, then V1.1 and the remaining migrations.

For this legacy schema, after taking a Neon backup or branch and reviewing the schema and existing data against V1 and V2:

1. Deploy the code containing V1.1.
2. Set these Render environment variables for the first successful deployment:

   ```text
   SPRING_FLYWAY_BASELINE_ON_MIGRATE=true
   SPRING_FLYWAY_BASELINE_VERSION=1
   ```

3. Redeploy. Flyway records baseline version 1, skips the table creation in V1, and runs V1.1 followed by V2 through V22. Confirm startup completes and `/actuator/health/readiness` returns HTTP 200.
4. Remove `SPRING_FLYWAY_BASELINE_ON_MIGRATE` or set it back to `false`, then redeploy. The recorded history is retained and later startups use it normally.

Do not baseline at 22: that would skip the required migrations. For a database with a different schema or existing Flyway history, review its migration state separately. V2 intentionally rejects duplicate emails, invalid amounts, and other invalid legacy data; resolve any reported violations before retrying. Keep `spring.jpa.hibernate.ddl-auto=validate` and Flyway enabled so startup continues to check that the database matches the application.
