# Dockerfile
# Builds a production-ready Docker image for the Smart City AI microservice.
# Uses python:3.11-slim to minimize image size.
# Installs dependencies first (layer-cached), then copies source code.

FROM python:3.11-slim

# Set working directory inside the container
WORKDIR /app

# Copy and install dependencies before copying source (leverages Docker layer cache)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the full project source
COPY . .

# Expose the default FastAPI port
EXPOSE 8000

# Start the Uvicorn server bound to all interfaces
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
