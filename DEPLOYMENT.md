# WasteWise Deployment Guide

## 1. Environment Variables (Backend)
Configure the following environment variables in production (never hardcode secrets):

| Variable | Description | Default |
| :--- | :--- | :--- |
| `SERVER_PORT` | Backend HTTP port | `8080` |
| `DB_HOST` | MySQL 8 host | `localhost` |
| `DB_PORT` | MySQL 8 port | `3306` |
| `DB_NAME` | Database schema name | `wastewise_db` |
| `DB_USER` | MySQL username | `root` |
| `DB_PASSWORD` | MySQL password | `root` |
| `JWT_SECRET` | Base64/256-bit HMAC secret | *(dev default)* |
| `JWT_EXPIRATION_MS` | Token TTL in ms | `86400000` (24h) |
| `UPLOAD_DIR` | Persistent volume path for photos | `./uploads` |
| `CORS_ORIGINS` | Allowed frontend origin(s) | `http://localhost:4200` |

## 2. Build Production Artifacts

### Backend JAR
```powershell
cd d:\anu\wastewise-backend
mvn clean package -DskipTests
java -jar target\wastewise-backend-1.0.0.jar
```

### Frontend Static Bundle
Update `src/environments/environment.ts` with your production API URL, then run:
```powershell
cd d:\anu\wastewise-frontend
npx ng build --configuration=production
```
Serve `dist/wastewise-frontend/browser/` behind Nginx or Apache, proxying `/api/**` to the Spring Boot service on port `8080`.
