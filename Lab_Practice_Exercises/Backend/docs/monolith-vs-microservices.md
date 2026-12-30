# Monolith vs Microservices (Lab Exercise)

## Monolith
One deployable application containing every module (students, courses, marks) and one database.
Simple to develop/deploy for small apps, but scaling or changing one part means redeploying
everything, and one bug can bring down the whole system.

## Microservices (this project)
Small independent services, each with its own database, communicating over REST/Kafka:

```mermaid
flowchart LR
    Client --> GW[API Gateway :8080]
    GW -->|lb://student-service| SS[student-service :8081]
    GW -->|lb://course-service| CS[course-service :8082]
    GW -->|lb://marks-service| MS[marks-service :8083]
    SS -->|OpenFeign + LoadBalancer| CS
    SS -->|Kafka student-events| K[(Kafka :9092)]
    K --> MS
    SS --> DB1[(studentdb)]
    CS --> DB2[(coursedb)]
    MS --> DB3[(marksdb)]
    SS -.register.-> EU[Eureka :8761]
    CS -.register.-> EU
    MS -.register.-> EU
    GW -.discover.-> EU
```

| Aspect | Monolith | Microservices |
|---|---|---|
| Deployment | Single unit | Each service separately |
| Database | One shared DB | Database per service |
| Scaling | Whole app | Only busy service |
| Failure impact | Whole app down | Isolated (circuit breaker fallback) |
| Complexity | Low | Higher (discovery, gateway, messaging) |
| Best for | Small/simple apps | Large, evolving systems |

## Module dependencies
- `api-gateway` -> Eureka (discovery), routes to all services
- `student-service` -> Eureka, MySQL studentdb, Kafka producer, Feign -> course-service
- `course-service` -> Eureka, MySQL coursedb
- `marks-service` -> Eureka, MySQL marksdb, Kafka consumer
- `eureka-server` -> standalone registry
