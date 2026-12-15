pipeline {
  agent any
  options { disableConcurrentBuilds(); timeout(time: 15, unit: 'MINUTES') }
  parameters { booleanParam(name: 'DOCKER', defaultValue: false, description: 'Build and smoke-test the image') }
  stages {
    stage('Install') { steps { sh 'npm ci' } }
    stage('Verify') { steps { sh 'npm run check && npm audit --audit-level=high' } }
    stage('Browser') { steps { sh 'npm run browser' } }
    stage('Package') { steps { archiveArtifacts artifacts: 'dist/**,server.mjs', fingerprint: true } }
    stage('Container') {
      when { expression { params.DOCKER } }
      steps {
        sh '''
          set -eu
          image="bk-portfolio:$BUILD_NUMBER"
          docker build -t "$image" .
          id=$(docker run -d "$image")
          trap 'docker rm -f "$id"' EXIT
          docker exec "$id" node -e "fetch('http://127.0.0.1:3000/health').then(r=>process.exit(r.ok?0:1))"
        '''
      }
    }
  }
}
