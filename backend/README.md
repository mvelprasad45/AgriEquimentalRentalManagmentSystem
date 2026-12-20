# AgriRent Backend

## Requirements

- Java 17+
- Maven 3.9+
- PostgreSQL

## Run locally (PowerShell)

Create the database once:

```powershell
psql -U postgres -c "CREATE DATABASE agrirent;"
```

Set the connection and signing secret, then start Spring Boot:

```powershell
$env:DATABASE_USERNAME = "postgres"
$env:DATABASE_PASSWORD = "your-postgres-password"
$env:JWT_SECRET = "replace-with-a-random-secret-at-least-32-bytes-long"
Set-Location .\backend
mvn spring-boot:run
```

The API listens on `http://localhost:8080`. Hibernate updates the schema on startup.
Swagger UI is at `http://localhost:8080/swagger-ui.html`; use the **Authorize** button
with a login token for protected endpoints.

The seeder creates demo data only when the users table is empty:

| Role | Identifier | Password |
|---|---|---|
| Farmer | `9876543210` | `farmer123` |
| Admin | `admin@agrirent.com` | `admin123` |
| Operator | `9123456780` | `operator123` |

## API workflow examples

Base URL: `http://localhost:8080`. Use `Content-Type: application/json` for JSON
requests and `Authorization: Bearer <token>` for protected endpoints. IDs are
generated at startup; retrieve them from `/api/farmer/fields` and equipment lists.

### Login

```http
POST /api/auth/login
```

```json
{"identifier":"9876543210","password":"farmer123","role":"FARMER"}
```

The response contains a `token` and user summary. Keep separate tokens for farmer,
admin, and operator requests.

### Farmer creates a booking

```http
POST /api/farmer/bookings
Authorization: Bearer <farmer-token>
```

```json
{
  "fieldId": 1,
  "equipmentId": 1,
  "bookingDate": "2030-01-15",
  "timeSlot": "08:00 AM",
  "declaredAcres": 3,
  "notes": "Prepare the east field"
}
```

Save the returned booking `id` and `confirmationCode`.

### Admin approves and assigns

```http
PUT /api/admin/bookings/{bookingId}/approve
PUT /api/admin/bookings/{bookingId}/assign
Authorization: Bearer <admin-token>
```

```json
{"equipmentId":1,"operatorId":1}
```

### Operator starts and completes work

```http
POST /api/operator/jobs/{bookingId}/start
Authorization: Bearer <operator-token>
```

```json
{"startEngineHour":1248.6}
```

```http
POST /api/operator/jobs/{bookingId}/complete
Authorization: Bearer <operator-token>
```

```json
{"endEngineHour":1251.1,"actualAcres":3,"farmerConfirmationCode":"<confirmationCode>"}
```

The completion response contains the generated bill and an acreage-variance warning.

### Farmer confirms and pays

```http
POST /api/farmer/bills/{billId}/confirm-work
Authorization: Bearer <farmer-token>
```

```http
POST /api/farmer/bills/{billId}/pay
Authorization: Bearer <farmer-token>
```

```json
{"amount":1000,"method":"UPI"}
```

Payments are recorded in the database; no external payment gateway is connected.
