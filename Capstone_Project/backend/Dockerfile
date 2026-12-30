# Multi-stage build: compile all Maven modules, then run any single service jar.
FROM maven:3.9-eclipse-temurin-17 AS build
WORKDIR /app
COPY pom.xml .
COPY common/pom.xml common/pom.xml
COPY api-gateway/pom.xml api-gateway/pom.xml
COPY auth-service/pom.xml auth-service/pom.xml
COPY user-service/pom.xml user-service/pom.xml
COPY book-service/pom.xml book-service/pom.xml
COPY issue-service/pom.xml issue-service/pom.xml
COPY fine-service/pom.xml fine-service/pom.xml
COPY reservation-service/pom.xml reservation-service/pom.xml
RUN mvn -q dependency:go-offline -DskipTests || true
COPY . .
RUN mvn -q -DskipTests package

FROM eclipse-temurin:17-jre-jammy
WORKDIR /app
# Contains every service jar; docker-compose overrides the command per service.
COPY --from=build /app/api-gateway/target/api-gateway.jar api-gateway/target/api-gateway.jar
COPY --from=build /app/auth-service/target/auth-service.jar auth-service/target/auth-service.jar
COPY --from=build /app/user-service/target/user-service.jar user-service/target/user-service.jar
COPY --from=build /app/book-service/target/book-service.jar book-service/target/book-service.jar
COPY --from=build /app/issue-service/target/issue-service.jar issue-service/target/issue-service.jar
COPY --from=build /app/fine-service/target/fine-service.jar fine-service/target/fine-service.jar
COPY --from=build /app/reservation-service/target/reservation-service.jar reservation-service/target/reservation-service.jar
EXPOSE 4000 4001 4002 4003 4004 4005 4006
CMD ["java", "-jar", "api-gateway/target/api-gateway.jar"]
