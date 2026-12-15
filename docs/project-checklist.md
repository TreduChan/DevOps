# Project checklist

What is still missing or should be fixed before the project is finished.
Checked on 15 Dec 2026 against `main` (commit `caf8251`).

## Already done

- [x] Register and login (hashed passwords, user and admin roles)
- [x] Admin: add, edit and delete rooms, availability dates, all bookings
- [x] Guests: search rooms, book with dates, guests and special request,
      total price, pay now or at the hotel, cancel reservations
- [x] Double bookings are prevented
- [x] Dark mode, navbar, home page picture
- [x] Dockerfile, `compose.yaml`, `docker-stack.yml`, Jenkinsfile
- [x] GitHub Actions CI and Jenkins pipeline
- [x] Frontend builds, 12 backend tests pass

## Must fix

- [x] **Home page picture is 19.7 MB** (`frontend/src/assets/Hotel_Continental.jpg`).
      Done: now 1600 px wide, 339 KB.
      The page loads slowly, and the Docker image and repo get bigger. Make
      it smaller than 500 KB (resize to about 1600 px wide, save as JPG or WebP).
- [x] **Check the picture's licence.** Done: the photo was replaced with drawn room
      pictures in the visual overhaul, so there is no licence to check.
- [x] **No way to make an admin in the app.** Done: demo admin in
      `schema.sql`, login and SQL command in the README. Every new user is a normal
      user. Add an admin user to `schema.sql`, or write in the README how to
      do it:
      `UPDATE users SET role = 'admin' WHERE email = '...';`
- [x] **The app starts with no rooms.** Done: 5 example rooms in `schema.sql`. Add a few example rooms to
      `schema.sql`, so the booking page is not empty in a demo.
- [x] **README is out of date.** Done: rewritten. It says the frontend runs at
      `localhost:xxxx`, the `.env` file is "Super secret", and it has nothing
      about Docker, Compose or Jenkins. Rewrite it: what the app is, how to run
      it with `docker compose up --build`, how to log in as admin, and links
      to the assignment docs.
- [x] **`docs/mariadb.vamk.fi.txt` is a database dump** (removed) with user names,
      emails and password hashes from the school database. Remove it from the
      repo, or keep only the room rows as example data.

## Should fix

- [x] **"My reservations" is on two pages** (Book a Room and User). Keep it on
      one page.
- [ ] **Cancelling deletes the booking**, but the database has a `cancelled`
      status that is never used. Either mark bookings as cancelled (admin can
      still see them) or remove the status from `schema.sql`.
- [x] **Home page text** "Welcome to VAMK 🐕" looks like a placeholder.
- [ ] **4 lint warnings** in the frontend (`npm run lint`), down from 6.
- [ ] **Tests only cover helper functions.** Add a few API tests (register,
      login, booking, double booking).
- [ ] **GitHub Actions has a "Deployment placeholder" job.** Jenkins does the
      deploying now, so remove it or explain it in the README.

## Clean-up

- [ ] Leftover comment `// Register a new user!!!!!!...` in `backend/server.js`.
- [x] Unused files: `frontend/src/assets/hero.png`, `react.svg`, `vite.svg`.
- [ ] `frontend/README.md` is the default Vite template text. Delete it or
      replace it.
- [x] Passwords, the JWT secret and the admin come from `.env` (see
      `.env.example`); demo values are only used without it. Login rate
      limits and security headers added.

## Final report

- [ ] One final report: what the app does, team members and roles,
      architecture (React → Express → MariaDB), DevOps tools (Git, Docker,
      Compose, Swarm, GitHub Actions, Jenkins), and links to the assignment docs.
- [ ] Screenshots of the working app and the pipeline.
