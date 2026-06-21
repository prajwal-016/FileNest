# FileNest 📁

FileNest is a full-stack cloud file management application built using React, Spring Boot, MySQL, and JWT Authentication.

## Features

- JWT Authentication
- Role Based Access
- File Upload
- File Download
- File Delete
- Folder Management
- File Sharing
- Shared With Me
- Shared By Me
- Revoke Access
- Expiring Share Links
- Storage Quota
- Admin Dashboard
- Audit Logs

## Tech Stack

Frontend:
- React
- Bootstrap
- Axios

Backend:
- Spring Boot
- Spring Security
- JPA/Hibernate

Database:
- MySQL

## Run Project

Before running the application, make sure you have MySQL installed and a database named `filenest` created. Configure your database credentials in [application.properties](file:///d:/My%20Gravity/FileNest/FileNest/filenest-backend/src/main/resources/application.properties).

### Backend

Navigate to the `filenest-backend` directory and run:

```bash
cd filenest-backend
mvn spring-boot:run
```

### Frontend

Navigate to the `filenest-frontend` directory and run:

```bash
cd filenest-frontend
npm install
npm run dev
```
