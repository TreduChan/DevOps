# Assignment IV (Jenkins)

## Starting Jenkins

1. Build the Jenkins image

```bash
docker build -t hotel-jenkins jenkins

docker run -d --name jenkins -u root -p 9000:8080 -p 50000:50000 -v jenkins_home:/var/jenkins_home -v /var/run/docker.sock:/var/run/docker.sock hotel-jenkins
```

2. Turn on Docker Swarm

```bash
docker swarm init
```

3. Open http://localhost:9000

## Testing Pipeline

1. Run the pipeline

2. Check that it was deployed
```bash
docker service ls
```

3. Open the app at http://localhost:3000

## Testing CI/CD

1. Change something, for example a heading in
   `frontend/src/views/HomeView.tsx`, and push it

```bash
git add .

git commit -m "Update home page heading"

git push origin main
```

2. Click **Build Now** again. The change is visible at http://localhost:3000

## Stopping

```bash
docker stack rm hotel

docker rm -f jenkins
```
