# Assignment III (Docker)

Docker Hub image: https://hub.docker.com/r/treduchan/hotel-app

## How we worked

- **Rio** made the Docker image and pushed it to Docker Hub.
- **Ahti** pulled the image, edited it and pushed it back to Docker Hub.
- **Joni** pulled the updated image, tested it.

## Make and Push

```bash
docker build -t treduchan/hotel-app:latest .

docker push treduchan/hotel-app:latest
```

## Pull, Edit and Push Back

1. Pull the image and run it, then open http://localhost:5173

```bash
docker pull treduchan/hotel-frontend:latest

docker run -d --name frontend_demo -p 5173:5173 treduchan/hotel-frontend:latest
```

2. Copy the view files out

```bash
docker cp frontend_demo:/app/frontend/src/views ./views
```

3. Edit a file, for example change a heading in `views/HomeView.tsx`

4. Put the change back into the container and save it as the image

```bash
docker cp ./views/. frontend_demo:/app/frontend/src/views

docker commit frontend_demo treduchan/hotel-frontend:latest
```

5. Push it back to Docker Hub

```bash
docker push treduchan/hotel-frontend:latest
```

