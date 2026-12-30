# WasteWise – Smart Waste Collection & Management System

Enterprise-grade municipal waste management platform connecting **Citizens**, **Municipal Administrators**, and **Field Workers**.

## Technology Stack
- **Frontend**: Angular 22, TypeScript, Angular Material, Tailwind CSS v4, Leaflet + OpenStreetMap, Chart.js
- **Backend**: Java 21, Spring Boot 3.3.5, Spring Security (JWT + BCrypt), Spring Data JPA, Hibernate, Maven
- **Database**: MySQL 8
- **Reporting & Docs**: Apache Commons CSV, OpenPDF, Springdoc OpenAPI (Swagger UI)

## Project Structure
- `wastewise-backend/` — Layered Spring Boot REST API (`com.wastewise.*`)
- `wastewise-frontend/` — Feature-modular Angular SPA (`auth`, `citizen`, `admin`, `worker`)
- `wastewise-postman-collection.json` — Importable Postman API collection
- `DEPLOYMENT.md` — Production & local deployment instructions

## Quick Start (Windows PowerShell)

### 1. Start Backend (`wastewise-backend`)
Requires JDK 21, Maven, and MySQL 8 running on `localhost:3306`.
```powershell
cd d:\anu\wastewise-backend
$env:DB_PASSWORD="your_mysql_root_password"
mvn spring-boot:run
```
- Swagger UI: `http://localhost:8080/swagger-ui.html`
- Default Seeded Admin: `admin@wastewise.gov` / `Admin@123`

### 2. Start Frontend (`wastewise-frontend`)
```powershell
cd d:\anu\wastewise-frontend
npm install
npx ng serve --open
```
- App URL: `http://localhost:4200`

## Running Tests
```powershell
# Backend (uses H2 in-memory MySQL mode via application-test.yml)
cd d:\anu\wastewise-backend
mvn test

# Frontend
cd d:\anu\wastewise-frontend
npx ng test --watch=false
```
