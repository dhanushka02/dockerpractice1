# Library Manager

A simple no-login library management web app served with Node.js.

The app uses plain HTML, CSS, and JavaScript for the frontend. Node.js is used only to serve the web files.

## Features

- Add, edit, and delete books
- Search by title, author, or ISBN
- Filter by status and category
- Issue and return books
- Save data in browser `localStorage`

## Project Structure

```text
.
├── app.js
├── index.html
├── package.json
├── README.md
├── server.js
└── styles.css
```

## Requirements

- Node.js installed on your computer
- npm installed with Node.js

## Run Locally

Install dependencies:

```bash
npm install
```

Start the app:

```bash
npm start
```

Then open `http://localhost:3000`.

## Development

You can also run:

```bash
npm run dev
```

This starts the same Node.js server.

## Data Storage

Book records are saved in your browser's `localStorage`, so there is no database yet. If you open the app in another browser or clear browser data, the saved books will not carry over.

## Docker

Build and run with Docker Compose:

```bash
docker compose up --build

## Docker Registry

This image was tagged and pushed to GitHub Container Registry.

```bash
docker tag dockerpractice1-app ghcr.io/YOUR_USERNAME/library-manager:1.0
docker push ghcr.io/YOUR_USERNAME/library-manager:1.0
docker pull ghcr.io/YOUR_USERNAME/library-manager:1.0
docker run -p 8080:3000 ghcr.io/YOUR_USERNAME/library-manager:1.0
