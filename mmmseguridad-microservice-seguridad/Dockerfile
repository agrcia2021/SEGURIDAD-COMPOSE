# Build stage
FROM maven:3.9.6-eclipse-temurin-17 AS build
WORKDIR /workspace/app

#copia archivos fuente de libreria
COPY mmmseguridad-beans mmmseguridad-beans

#nstalar la librería en el repo local del contenedor
RUN mvn -q -DskipTests -f mmmseguridad-beans/pom.xml clean install

# Copy only the POM file first to leverage Docker cache
COPY pom.xml .

# Download dependencies (this step is cached unless POM changes)
RUN mvn dependency:go-offline -B

# Copy source code
COPY src src

# Build the application
RUN mvn package -DskipTests

# Runtime stage
FROM eclipse-temurin:17-jre-alpine

# Create logs directory with appropriate permissions
RUN mkdir -p /opt/logs && \
    chmod -R 755 /opt/logs && \
    addgroup -S spring && adduser -S agarcia -G spring && \
    chown -R agarcia:spring /opt/logs

# Set working directory
WORKDIR /app

# Switch to non-root user
USER agarcia

# Copy the JAR file from the build stage
COPY --from=build /workspace/app/target/mmmseguridad-microservices-seguridad-1.0.0.jar app.jar

# Expose the port your app runs on (update if different)
EXPOSE 8077

# Set environment variables
ENV SPRING_PROFILES_ACTIVE=dev
ENV JAVA_OPTS="-Xms256m -Xmx512m -XX:+UseG1GC -XX:+HeapDumpOnOutOfMemoryError -Djava.security.egd=file:/dev/./urandom"

# Run the application
ENTRYPOINT ["sh", "-c", "java $JAVA_OPTS -jar /app/app.jar"]
