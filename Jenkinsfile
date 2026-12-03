pipeline {
    agent any
    tools {
        nodejs 'Node22'
    }
    environment {
        DOCKER_REGISTRY = 'treduchan'
        IMAGE_NAME = "${DOCKER_REGISTRY}/hotel-app"
        IMAGE_TAG = "latest"
        SWARM_STACK_NAME = 'hotel'
    }
    stages {
        stage('Checkout') {
            steps {
                git branch: 'main', url: 'https://github.com/TreduChan/DevOps.git'
            }
        }
        stage('Build') {
            steps {
                dir('backend') {
                    sh 'npm ci'
                    sh 'npm test'
                }
                dir('frontend') {
                    sh 'npm ci'
                    sh 'npm run build'
                }
            }
        }
        stage('Build Docker Image') {
            steps {
                sh "docker build -t ${IMAGE_NAME}:${IMAGE_TAG} ."
            }
        }
        stage('Push Docker Image') {
            steps {
                withCredentials([usernamePassword(credentialsId: 'dockerhub', usernameVariable: 'DOCKER_USER', passwordVariable: 'DOCKER_PASS')]) {
                    sh 'echo $DOCKER_PASS | docker login -u $DOCKER_USER --password-stdin'
                    sh "docker push ${IMAGE_NAME}:${IMAGE_TAG}"
                }
            }
        }
        stage('Deploy to Swarm') {
            steps {
                sh "docker stack deploy -c docker-stack.yml ${SWARM_STACK_NAME}"
            }
        }
    }
    post {
        success { echo 'Deployment successful!' }
        failure { echo 'Pipeline failed!' }
    }
}
