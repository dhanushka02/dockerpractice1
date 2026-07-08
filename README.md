# Library Manager

A simple no-login library management web app built with HTML, CSS, JavaScript, Node.js, Express, PostgreSQL, Docker, Docker Compose, GitHub Container Registry, and GitHub Actions.

The app allows users to add, edit, delete, issue, and return books. Book records are stored persistently in a PostgreSQL database.

## Features

- Add, edit, and delete books
- Search books by title, author, or ISBN
- Filter books by status and category
- Issue and return books
- Store book records in PostgreSQL
- Run the full stack with Docker Compose
- Manage the database using Adminer
- Build and push Docker images to GitHub Container Registry
- Automate Docker image publishing with GitHub Actions

## Architecture

```text
Frontend JavaScript
   ↓ fetch()
Node.js / Express API
   ↓ pg
PostgreSQL database
```

## Project Structure

```text
.
├── .github/
│   └── workflows/
│       └── docker-publish.yml
├── app.js
├── compose.yml
├── Dockerfile
├── index.html
├── package.json
├── package-lock.json
├── README.md
├── server.js
└── styles.css
```

## API Endpoints

```text
GET    /api/books
POST   /api/books
PUT    /api/books/:id
DELETE /api/books/:id
```

## Requirements

For local development:

- Node.js
- npm
- PostgreSQL database

For Docker development:

- Docker Desktop
- Docker Compose

## Environment Variables

When running with Docker Compose, the database connection is provided through `compose.yml`.

```text
DATABASE_URL=postgresql://library_user:library_pass@postgres:5432/library_db
```

Connection string breakdown:

```text
library_user  = PostgreSQL username
library_pass  = PostgreSQL password
postgres      = Docker Compose service name / hostname
5432          = PostgreSQL port
library_db    = database name
```

## Run Locally Without Docker

Install dependencies:

```bash
npm install
```

Start the app:

```bash
npm start
```

Then open:

```text
http://localhost:3000
```

When running without Docker, make sure a PostgreSQL database is running and a valid `DATABASE_URL` is available.

Example:

```bash
DATABASE_URL=postgresql://library_user:library_pass@localhost:5432/library_db npm start
```

## Run with Docker Compose

Start the full stack:

```bash
docker compose up --build
```

This starts three services:

```text
app       = Node.js / Express application
postgres  = PostgreSQL database
adminer   = database management UI
```

Open the app:

```text
http://localhost:3000
```

Open Adminer:

```text
http://localhost:8081
```

Adminer login details:

```text
System: PostgreSQL
Server: postgres
Username: library_user
Password: library_pass
Database: library_db
```

Stop the containers:

```bash
docker compose down
```

Stop the containers and delete the database volume:

```bash
docker compose down -v
```

Warning: `docker compose down -v` deletes the PostgreSQL data.

## Docker Image

Build the Docker image manually:

```bash
docker build -t library-manager .
```

Run the image manually:

```bash
docker run -p 3000:3000 library-manager
```

Open:

```text
http://localhost:3000
```

If port `3000` is already in use:

```bash
docker run -p 8080:3000 library-manager
```

Then open:

```text
http://localhost:8080
```

## Docker Compose Services

The `compose.yml` file defines three services:

```text
app       = builds the local Node.js app from the Dockerfile
postgres  = runs PostgreSQL using the official postgres image
adminer   = provides a web UI for managing the database
```

Inside Docker Compose, containers communicate using service names as hostnames.

The app connects to PostgreSQL using:

```text
postgres
```

The database connection string is:

```text
postgresql://library_user:library_pass@postgres:5432/library_db
```

## Database Persistence

PostgreSQL stores its data inside the container at:

```text
/var/lib/postgresql/data
```

In this project, that folder is connected to a Docker named volume:

```text
postgres-data
```

This means the database data remains available after:

```bash
docker compose down
docker compose up --build
```

The data is deleted only when the volume is removed:

```bash
docker compose down -v
```

List Docker volumes:

```bash
docker volume ls
```

## GitHub Container Registry

This project’s Docker image can be pushed to GitHub Container Registry.

Tag the image:

```bash
docker tag library-manager ghcr.io/dhanushka02/library-manager:1.0
```

Push the image:

```bash
docker push ghcr.io/dhanushka02/library-manager:1.0
```

Pull the image:

```bash
docker pull ghcr.io/dhanushka02/library-manager:1.0
```

Run the pulled image:

```bash
docker run -p 8080:3000 ghcr.io/dhanushka02/library-manager:1.0
```

Open:

```text
http://localhost:8080
```

## CI/CD with GitHub Actions

This project uses GitHub Actions to automatically build and push the Docker image to GitHub Container Registry when changes are pushed to the `main` branch.

Published image tags:

```text
ghcr.io/dhanushka02/library-manager:latest
ghcr.io/dhanushka02/library-manager:<commit-sha>
```

The `latest` tag points to the most recent build.

The commit SHA tag points to the exact Git commit used to build the image.

The workflow file is located at:

```text
.github/workflows/docker-publish.yml
```

The workflow performs these steps:

```text
1. Checks out the repository
2. Logs in to GitHub Container Registry
3. Builds the Docker image
4. Tags the image as latest and commit SHA
5. Pushes both tags to GitHub Container Registry
```

## Useful API Test Commands

Add a book:

```bash
curl -X POST http://localhost:3000/api/books \
  -H "Content-Type: application/json" \
  -d '{"title":"Clean Code","author":"Robert C. Martin","isbn":"9780132350884","category":"Programming","borrower":""}'
```

Get all books:

```bash
curl http://localhost:3000/api/books
```

Update a book:

```bash
curl -X PUT http://localhost:3000/api/books/1 \
  -H "Content-Type: application/json" \
  -d '{"title":"Clean Code","author":"Robert C. Martin","isbn":"9780132350884","category":"Programming","borrower":"Dan"}'
```

Delete a book:

```bash
curl -X DELETE http://localhost:3000/api/books/1
```

## Adminer Database Access

Open Adminer:

```text
http://localhost:8081
```

Login details:

```text
System: PostgreSQL
Server: postgres
Username: library_user
Password: library_pass
Database: library_db
```

Example SQL query:

```sql
SELECT * FROM books;
```

## Docker Concepts Practised

- Writing a Dockerfile for a Node.js app
- Using `.dockerignore`
- Building Docker images
- Running containers
- Port mapping
- Docker Compose
- Multi-container applications
- Service-to-service networking
- Environment variables
- PostgreSQL containerisation
- Named volumes
- Adminer database management
- GitHub Container Registry
- GitHub Actions CI/CD
- Image tagging with `latest` and commit SHA

## What I Learned

This project demonstrates how a simple frontend app can be upgraded into a containerised full-stack application.

Key learning outcomes:

- How to build and run a Node.js app inside Docker
- How Docker Compose manages multiple services
- How containers communicate using service names such as `postgres`
- How PostgreSQL data persists using named volumes
- How to expose services using port mapping
- How to push Docker images to GitHub Container Registry
- How to automate Docker image builds and pushes using GitHub Actions
- How to connect a frontend JavaScript app to an Express API
- How to store application data in PostgreSQL instead of browser localStorage