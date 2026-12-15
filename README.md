# Hotel Room Booking System

A web app for booking hotel rooms. Guests search for free rooms, book them and
manage their reservations. Admins add, edit and delete rooms and see all
bookings.

VAMK DevOps course project.

## Tech

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS v4
- **Backend:** Node.js, Express
- **Database:** MariaDB
- **DevOps:** Git/GitHub, Docker, Docker Compose, Docker Swarm,
  GitHub Actions, Jenkins

## Features

- Register and log in (hashed passwords, user and admin roles)
- Search rooms by dates, guests and room type
- Book a room with dates, guests and a special request, see the total price,
  pay now (demo) or at the hotel
- See and cancel your own reservations
- Admin: add, edit and delete rooms, set availability dates, see and cancel
  all bookings
- Double bookings are prevented
- Dark mode

## Run with Docker Compose

Docker Desktop is needed. In the project folder:

```bash
docker compose up --build -d
```

Open http://localhost:3000. Compose starts the app and MariaDB, creates the
tables and adds example rooms.

Stop it:

```bash
docker compose down
```

To start again with an empty database (deletes all data):

```bash
docker compose down -v
```

## Demo admin

| Email              | Password    |
|--------------------|-------------|
| `admin@hotel.test` | `Admin1234` |

New users who register are normal users. To make a user an admin:

```bash
docker compose exec db mariadb -u hotel -photel-password hotel -e "UPDATE users SET role = 'admin' WHERE email = 'name@example.com';"
```

## Run without Docker (development)

Node.js 22 and a MariaDB database are needed. Create the tables with
`backend/schema.sql`.

Backend (http://localhost:3000):

```bash
cd backend
npm install
```

```bash
node --env-file=.env server.js
```

The `.env` file:

```text
DB_HOST=localhost
DB_PORT=3306
DB_USER=hotel
DB_PASSWORD=hotel-password
DB_NAME=hotel
JWT_SECRET=change-me
```

Frontend (http://localhost:5173, sends `/api` requests to the backend):

```bash
cd frontend
npm install
npm run dev
```

## Tests

```bash
cd backend
npm test
```

## Docker Hub

https://hub.docker.com/r/treduchan/hotel-app

```bash
docker pull treduchan/hotel-app:latest
```

## Assignments

- [Assignment II: Project](docs/assingment2.md)
- [Assignment III: Docker](docs/assingment3.md)
- [Assignment IV: Docker Compose](docs/assingment4.md)
- [Assignment IV: Jenkins](docs/assingment5.md)

## Note

The passwords and the JWT secret in `compose.yaml`, `docker-stack.yml` and the
demo admin are for a school project only. Change them before using the app for
real.
