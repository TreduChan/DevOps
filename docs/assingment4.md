# Assignment IV (Docker Compose)

Repository: https://github.com/TreduChan/DevOps

Docker Hub image: https://hub.docker.com/r/treduchan/hotel-app

## How we worked

- **Rio** wrote the Dockerfile and `compose.yaml`, ran the composed containers
  **Ahti** tested the app and the database together.
  **Joni** tested the app and database with visual updates
## Starting Docker Compose

Start Docker Desktop, then open a terminal in the `DevOps` folder.

1. Build the image and start the app and the database:

```bash
docker compose up --build -d
```

2. Check that both containers are running:

```bash
docker compose ps
```

## Testing the containers together

**1. The app in the browser.** 

Open http://localhost:3000

**2. Backend tests.**

```bash
cd backend
npm install
npm test

## Stopping

```bash
docker compose down
```
