pipeline {
    agent any

    environment {
        DOCKER_IMAGE = 'hrms-frontend'
        DOCKER_CONTAINER_NAME = 'hrms-frontend-container'
    }

    options {
        skipDefaultCheckout(true)
    }

    stages {

        stage('Clone Repository') {
            steps {
                cleanWs()
                git branch: 'master',
                    url: 'https://github.com/Infyu-Labs/HRMS-PORTAL-Frontened.git',
                    credentialsId: 'github-pat'
            }
        }

        stage('Build Docker Image') {
            steps {
                script {
                    docker.build(DOCKER_IMAGE, '.')
                }
            }
        }

        stage('Run Docker Container') {
            steps {
                script {
                    sh '''
                        docker stop ${DOCKER_CONTAINER_NAME} || true
                        docker rm ${DOCKER_CONTAINER_NAME} || true
                    '''

                    sh '''
                        docker run --restart always -d -p 3002:3000 \
                        --env-file /home/azureuser/ENV_FILES/HRMS/frontend/.env \
                        --name ${DOCKER_CONTAINER_NAME} ${DOCKER_IMAGE}
                    '''
                }
            }
        }

        stage('Clean Up') {
            steps {
                sh 'docker system prune -f'
            }
        }
    }
}
