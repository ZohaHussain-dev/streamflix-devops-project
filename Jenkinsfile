// Runs for every push to main and dev (Jenkins checks GitHub every 2 minutes)
pipeline {
  agent any
  options {
    timeout(time: 45, unit: 'MINUTES')
    disableConcurrentBuilds()
    buildDiscarder(logRotator(numToKeepStr: '15'))
    timestamps()
  }
  environment {
    IMAGE_TAG = "jenkins-${env.BUILD_NUMBER}-${env.GIT_COMMIT.take(7)}"
  }
  stages {
    stage('Checkout')          { steps { sh 'rm -rf reports && git log -1 --oneline' } }
    stage('API tests')         { steps { sh 'scripts/ci/api-tests.sh' } }
    stage('SonarQube scan') {
      steps { withCredentials([string(credentialsId: 'sonar-token', variable: 'SONAR_TOKEN')]) { sh 'scripts/ci/sonar.sh' } }
    }
    stage('Build images')      { steps { sh 'scripts/ci/build.sh' } }
    stage('Trivy scan')        { steps { sh 'scripts/ci/trivy.sh' } }
    stage('UI tests')          { steps { sh 'scripts/ci/ui-tests.sh' } }
    stage('Push to ECR') {
      when { branch 'main' }
      steps { sh 'scripts/ci/push.sh' }
    }
    stage('Deploy to Kubernetes') {
      when { branch 'main' }
      steps { withCredentials([file(credentialsId: 'kubeconfig', variable: 'KUBECONFIG')]) { sh 'scripts/deploy.sh "$REGISTRY" "$IMAGE_TAG"' } }
    }
  }
  post {
    always {
      junit allowEmptyResults: true, testResults: 'reports/ui-tests.xml'
      archiveArtifacts allowEmptyArchive: true, artifacts: 'reports/**'
      sh 'docker image prune -af --filter "until=48h" || true'
    }
  }
}
