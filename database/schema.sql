-- PostgreSQL schema reference. Spring Boot Hibernate applies the same model with ddl-auto=update.
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY, name VARCHAR(120) NOT NULL, phone VARCHAR(20) UNIQUE,
  email VARCHAR(180) UNIQUE, password_hash VARCHAR(255) NOT NULL, role VARCHAR(20) NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS farmer (
  id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL UNIQUE REFERENCES users(id),
  village VARCHAR(100) NOT NULL, preferred_language VARCHAR(2) NOT NULL
);
CREATE TABLE IF NOT EXISTS equipment (
  id BIGSERIAL PRIMARY KEY, name VARCHAR(140) NOT NULL, type VARCHAR(24) NOT NULL,
  rate_per_hour NUMERIC(12,2) NOT NULL DEFAULT 0, rate_per_acre NUMERIC(12,2) NOT NULL DEFAULT 0,
  status VARCHAR(24) NOT NULL, current_engine_hours DOUBLE PRECISION NOT NULL DEFAULT 0,
  service_interval_hours DOUBLE PRECISION NOT NULL, last_service_hours DOUBLE PRECISION NOT NULL DEFAULT 0,
  next_available_date DATE, security_deposit NUMERIC(12,2), diesel_billed_to_farmer BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE TABLE IF NOT EXISTS operators (
  id BIGSERIAL PRIMARY KEY, user_id BIGINT NOT NULL UNIQUE REFERENCES users(id),
  assigned_equipment_id BIGINT REFERENCES equipment(id), hourly_rate NUMERIC(10,2) NOT NULL DEFAULT 0,
  available BOOLEAN NOT NULL DEFAULT TRUE
);
CREATE TABLE IF NOT EXISTS fields (
  id BIGSERIAL PRIMARY KEY, farmer_id BIGINT NOT NULL REFERENCES farmer(id), plot_name VARCHAR(120) NOT NULL,
  area_acres DOUBLE PRECISION NOT NULL CHECK (area_acres > 0), crop_type VARCHAR(100) NOT NULL, notes VARCHAR(500)
);
CREATE TABLE IF NOT EXISTS booking (
  id BIGSERIAL PRIMARY KEY, farmer_id BIGINT NOT NULL REFERENCES farmer(id), field_id BIGINT NOT NULL REFERENCES fields(id),
  equipment_id BIGINT NOT NULL REFERENCES equipment(id), operator_id BIGINT REFERENCES operators(id),
  booking_date DATE NOT NULL, time_slot VARCHAR(50) NOT NULL, declared_acres DOUBLE PRECISION NOT NULL,
  status VARCHAR(24) NOT NULL, notes VARCHAR(500), confirmation_code VARCHAR(8), created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS booking_status_history (
  id BIGSERIAL PRIMARY KEY, booking_id BIGINT NOT NULL REFERENCES booking(id),
  status VARCHAR(24) NOT NULL, note VARCHAR(300), changed_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS schedule (
  id BIGSERIAL PRIMARY KEY, booking_id BIGINT NOT NULL UNIQUE REFERENCES booking(id),
  equipment_id BIGINT NOT NULL REFERENCES equipment(id), operator_id BIGINT NOT NULL REFERENCES operators(id),
  start_date_time TIMESTAMP NOT NULL, end_date_time TIMESTAMP NOT NULL
);
CREATE TABLE IF NOT EXISTS work_record (
  id BIGSERIAL PRIMARY KEY, booking_id BIGINT NOT NULL UNIQUE REFERENCES booking(id),
  start_engine_hour DOUBLE PRECISION NOT NULL, end_engine_hour DOUBLE PRECISION NOT NULL,
  hours_worked DOUBLE PRECISION NOT NULL, actual_acres DOUBLE PRECISION NOT NULL, photo_path VARCHAR(500),
  farmer_confirmed BOOLEAN NOT NULL DEFAULT FALSE, confirmation_code VARCHAR(16),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS diesel_record (
  id BIGSERIAL PRIMARY KEY, equipment_id BIGINT NOT NULL REFERENCES equipment(id),
  booking_id BIGINT REFERENCES booking(id), litres NUMERIC(10,2) NOT NULL,
  cost_per_litre NUMERIC(10,2) NOT NULL, total NUMERIC(12,2) NOT NULL,
  date DATE NOT NULL, billed_to_farmer BOOLEAN NOT NULL DEFAULT FALSE
);
CREATE TABLE IF NOT EXISTS bill (
  id BIGSERIAL PRIMARY KEY, booking_id BIGINT NOT NULL UNIQUE REFERENCES booking(id),
  work_record_id BIGINT NOT NULL UNIQUE REFERENCES work_record(id), rental_amount NUMERIC(12,2) NOT NULL,
  diesel_amount NUMERIC(12,2) NOT NULL, total_amount NUMERIC(12,2) NOT NULL,
  status VARCHAR(12) NOT NULL, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS payment (
  id BIGSERIAL PRIMARY KEY, bill_id BIGINT NOT NULL REFERENCES bill(id),
  amount NUMERIC(12,2) NOT NULL CHECK(amount > 0), method VARCHAR(12) NOT NULL,
  paid_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS tool_rental (
  id BIGSERIAL PRIMARY KEY, farmer_id BIGINT NOT NULL REFERENCES farmer(id),
  equipment_id BIGINT NOT NULL REFERENCES equipment(id), rented_date DATE NOT NULL, due_date DATE NOT NULL,
  returned_date DATE, deposit_amount NUMERIC(12,2) NOT NULL, late_fee NUMERIC(12,2) NOT NULL DEFAULT 0,
  damage_charge NUMERIC(12,2) NOT NULL DEFAULT 0, refund_amount NUMERIC(12,2), status VARCHAR(12) NOT NULL
);
CREATE TABLE IF NOT EXISTS maintenance (
  id BIGSERIAL PRIMARY KEY, equipment_id BIGINT NOT NULL REFERENCES equipment(id), type VARCHAR(16) NOT NULL,
  description VARCHAR(1000) NOT NULL, urgency VARCHAR(12) NOT NULL, status VARCHAR(16) NOT NULL,
  reported_by BIGINT REFERENCES users(id), reported_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  resolved_at TIMESTAMPTZ, cost NUMERIC(12,2) NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS inventory (
  id BIGSERIAL PRIMARY KEY, part_name VARCHAR(140) NOT NULL, quantity INTEGER NOT NULL,
  min_quantity INTEGER NOT NULL, unit_price NUMERIC(12,2) NOT NULL
);
CREATE TABLE IF NOT EXISTS operator_payment (
  id BIGSERIAL PRIMARY KEY, operator_id BIGINT NOT NULL REFERENCES operators(id),
  period_start DATE NOT NULL, period_end DATE NOT NULL, total_hours DOUBLE PRECISION NOT NULL,
  amount NUMERIC(12,2) NOT NULL, status VARCHAR(12) NOT NULL
);
