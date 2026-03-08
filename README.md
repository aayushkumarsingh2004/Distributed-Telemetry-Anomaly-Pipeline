# Distributed Telemetry & Anomaly Pipeline

An enterprise-grade, real-time telemetry ingestion and anomaly detection pipeline. This project simulates a fleet of distributed devices, streams their health data through a high-throughput message broker, stores the time-series data, and uses an unsupervised Machine Learning model to detect multi-dimensional anomalies in real-time.

## Architecture & Tech Stack

* **Ingestion:** Node.js, Apache Kafka (handles high-cardinality JSON payload events)
* **Storage:** InfluxDB (Time-series database optimized for metrics)
* **Machine Learning:** Python, Scikit-learn (Isolation Forest model for sub-200ms anomaly detection)
* **Visualization:** Grafana (Live root-cause analysis dashboard)
* **Infrastructure:** Docker & Docker Compose

## Prerequisites

To run this project locally, you will need:

* Docker Desktop – https://www.docker.com/products/docker-desktop/
* Node.js – https://nodejs.org/
* Python 3.x – https://www.python.org/

## How to Run

### 1. Start the Infrastructure (Kafka, InfluxDB, Grafana)

docker compose up -d

### 2. Start the Telemetry Pipeline

Open two separate terminals and run:

Terminal 1:
npm install
node simulator.js

Terminal 2:
node consumer.js

### 3. Start the AI Detective

Open a third terminal and run:

pip install scikit-learn influxdb-client
python anomaly_detector.py

### 4. View the Dashboard

Navigate to:

http://localhost:3000

Login to Grafana, connect InfluxDB using the Flux query language, and create live visualizations for telemetry metrics and anomaly detection.
