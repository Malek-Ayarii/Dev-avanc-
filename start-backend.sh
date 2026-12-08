#!/usr/bin/env bash
# Starts every microservice from its built jar (run `mvn clean install` in backend/ first).
# Logs go to logs/<service>.log. Ctrl+C stops everything.
cd "$(dirname "$0")"
mkdir -p logs
trap 'kill $(jobs -p) 2>/dev/null' EXIT
java -jar backend/discovery-service/target/discovery-service-1.0.0.jar > logs/discovery.log 2>&1 &
echo "Waiting for Eureka on :8761 ..."
until curl -s -o /dev/null http://localhost:8761; do sleep 2; done
for s in auth doctor appointment notification gateway; do
  java -jar backend/$s-service/target/$s-service-1.0.0.jar > logs/$s.log 2>&1 &
  echo "started $s-service"
done
echo "All services launched. Gateway: http://localhost:8888  Eureka: http://localhost:8761"
wait
