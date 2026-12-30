#!/usr/bin/env bash
# Start the full Spring Boot backend locally: AuthService first (creates schema
# + seeds demo data), then the remaining microservices and the API gateway.
set -u
cd "$(dirname "$0")/.."

# Load .env if present (DB_*, JWT_SECRET, FINE_PER_DAY, service URLs)
if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  . ./.env
  set +a
fi

# Build jars if they do not exist yet
if [ ! -f auth-service/target/auth-service.jar ]; then
  echo "Building backend with Maven (first run)..."
  mvn -DskipTests package || exit 1
fi

PIDS=()
cleanup() {
  echo ""
  echo "Stopping all services..."
  for pid in "${PIDS[@]}"; do kill "$pid" 2>/dev/null || true; done
  wait 2>/dev/null || true
}
trap cleanup INT TERM EXIT

start_service() {
  local name="$1" jar="$2"
  echo "Starting $name..."
  java -jar "$jar" > "logs-$name.log" 2>&1 &
  PIDS+=($!)
}

wait_for_health() {
  local name="$1" port="$2"
  for i in $(seq 1 60); do
    if curl -sf "http://localhost:$port/health" > /dev/null 2>&1; then
      echo "$name is up on port $port"
      return 0
    fi
    sleep 2
  done
  echo "ERROR: $name did not start. Check logs-$name.log"
  return 1
}

start_service auth-service auth-service/target/auth-service.jar
wait_for_health auth-service 4001 || exit 1

start_service user-service user-service/target/user-service.jar
start_service book-service book-service/target/book-service.jar
start_service issue-service issue-service/target/issue-service.jar
start_service fine-service fine-service/target/fine-service.jar
start_service reservation-service reservation-service/target/reservation-service.jar
start_service api-gateway api-gateway/target/api-gateway.jar

wait_for_health api-gateway 4000 || exit 1
echo ""
echo "Backend ready: http://localhost:4000/api  (health: http://localhost:4000/health)"
echo "Demo logins: admin@library.com/Admin@123 | student@library.com/Student@123"
echo "Press Ctrl+C to stop all services."
wait
