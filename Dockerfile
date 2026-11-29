# Etapa 1: Compilación del artefacto Spring Boot con Maven y Java 21
FROM maven:3.9.11-eclipse-temurin-21-alpine AS build
WORKDIR /app

# Copiar descriptor Maven primero para aprovechar la caché de dependencias
COPY pom.xml .
RUN mvn -B dependency:go-offline

# Copiar código fuente y empaquetar el JAR ejecutable sin ejecutar pruebas
COPY src ./src
RUN mvn -B clean package -DskipTests && cp target/hotel-*.jar target/app.jar

# Etapa 2: Imagen final ligera con JRE 21, zona horaria de México y usuario sin privilegios
FROM eclipse-temurin:21-jre-alpine
RUN apk add --no-cache tzdata \
    && addgroup -S appgroup \
    && adduser -S appuser -G appgroup

ENV TZ=America/Mexico_City
WORKDIR /app

COPY --from=build /app/target/app.jar /app/app.jar
RUN chown -R appuser:appgroup /app

USER appuser
EXPOSE 8080

ENTRYPOINT ["java", "-XX:MaxRAMPercentage=75.0", "-Duser.timezone=America/Mexico_City", "-jar", "/app/app.jar"]
