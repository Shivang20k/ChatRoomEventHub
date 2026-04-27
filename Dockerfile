# ── Stage 1: Build ──
FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app

# Copy Maven wrapper + pom first (cache dependencies)
COPY .mvn/ .mvn/
COPY pom.xml .
RUN apk add --no-cache dos2unix

# Copy source & frontend
COPY src/ src/
COPY frontend/ frontend/

# Download Maven and build the JAR
RUN .mvn/apache-maven-3.9.6/bin/mvn clean package -DskipTests 2>/dev/null || \
    (wget -q https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.6/apache-maven-3.9.6-bin.tar.gz && \
     tar -xzf apache-maven-3.9.6-bin.tar.gz && \
     ./apache-maven-3.9.6/bin/mvn clean package -DskipTests)

# ── Stage 2: Run ──
FROM eclipse-temurin:21-jre-alpine
WORKDIR /app

# Copy the built JAR
COPY --from=build /app/target/*.jar app.jar

# Copy frontend files (served via file: static-locations)
COPY --from=build /app/frontend/ frontend/

# Create data directory for H2 file-based persistence
RUN mkdir -p /app/data

EXPOSE 8080

ENTRYPOINT ["java", "-jar", "app.jar"]
