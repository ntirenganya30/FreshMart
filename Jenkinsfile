
pipeline {
    agent any

    stages {
        stage('Checkout') {
            steps {
                echo 'FreshMart source code checked out'
            }
        }

        stage('Install Dependencies') {
            steps {
                dir('backend') {
                    bat 'npm ci'
                }
            }
        }

        stage('Syntax Check') {
            steps {
                dir('backend') {
                    bat 'node --check server.js'
                    bat 'node --check config/database.js'
                }
            }
        }

        stage('Automated Tests') {
            steps {
                dir('backend') {
                    bat 'npm test'
                }
            }
        }

        stage('Build Docker Image') {
            steps {
                bat 'docker build -t freshmart-backend:jenkins ./backend'
            }
        }

        stage('Check Docker Compose') {
            steps {
                bat 'where.exe docker-compose'
                bat 'docker-compose version'
            }
        }

        stage('Deploy FreshMart') {
            steps {
               bat 'docker-compose -p freshmart up -d --build'
bat 'docker-compose -p freshmart ps'
            }
        }
    }

    post {
        success {
            echo 'FreshMart Pipeline and Deployment completed successfully!'
        }
        failure {
            echo 'FreshMart Pipeline failed. Check the logs.'
        }
    }
}
