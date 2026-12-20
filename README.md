# Agri Equipment Rental Management System

AgriRent is a full-stack equipment rental platform for a farming equipment company. It manages farmers, machines, operators, bookings, scheduling, field work, billing, payments, diesel records, maintenance and inventory.

## Features

- Role-based login for **Admin**, **Farmer** and **Operator**
- Farmer registration, profile management and land/field tracking
- Equipment browsing and booking with overlap and availability checks
- Admin approval, rejection and assignment of equipment and operators
- Operator job start/completion, engine-hour records, photos and diesel entries
- Automatic bills based on actual work, diesel, acres or hours
- Payment tracking, tool rentals, maintenance alerts and inventory management
- JWT authentication and protected role-specific REST APIs
- Swagger/OpenAPI documentation

## Technology Stack

### Frontend

- React 18
- Vite
- React Router
- Plain CSS
- Lucide React
- Recharts

The frontend is in `frontend/` and runs at `http://localhost:5173`.

### Backend

- Java 17
- Spring Boot 3
- Spring Security and JWT
- Spring Data JPA/Hibernate
- PostgreSQL
- Bean Validation
- Lombok
- Springdoc OpenAPI

The backend is in `backend/` and runs at `http://localhost:8080`.

## Project Structure

```text
.
├── frontend/
│   ├── src/
│   └── package.json
├── backend/
│   ├── src/main/java/com/agrirent/
│   ├── src/main/resources/
│   └── pom.xml
├── database/
│   └── schema.sql
└── README.md
```

## Demo Accounts

| Role | Identifier | Password |
|---|---|---|
| Farmer | `9876543210` | `farmer123` |
| Admin | `admin@agrirent.com` | `admin123` |
| Operator | `9123456780` | `operator123` |

## Run the Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`.

## Run the Backend

1. Install PostgreSQL and create a database named `agrirent`.
2. Set the database credentials and JWT secret.
3. Start the backend.

```powershell
$env:DATABASE_URL = "jdbc:postgresql://localhost:5432/agrirent"
$env:DATABASE_USERNAME = "postgres"
$env:DATABASE_PASSWORD = "your-postgres-password"
$env:JWT_SECRET = "replace-with-a-random-secret-at-least-32-bytes-long"

cd backend
mvn spring-boot:run
```

Swagger UI:

```text
http://localhost:8080/swagger-ui.html
```

## API Groups

- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/auth/me`
- `/api/farmer/**` - Farmer profile, fields, bookings, bills and payments
- `/api/admin/**` - Dashboard, bookings, equipment, operators, maintenance and analytics
- `/api/operator/**` - Jobs, work records, diesel, breakdowns and earnings

Protected APIs require:

```http
Authorization: Bearer <jwt-token>
```

On startup, the backend seeds demo users and sample equipment, bookings, bills, diesel records and spare parts when the database is empty. Hibernate updates the schema using `spring.jpa.hibernate.ddl-auto=update`.