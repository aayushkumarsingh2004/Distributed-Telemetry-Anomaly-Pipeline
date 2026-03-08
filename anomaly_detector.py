import time
from influxdb_client import InfluxDBClient
from sklearn.ensemble import IsolationForest

# 1. Database Credentials (these match our Node.js bridge exactly)
url = "http://localhost:8086"
token = "my-super-secret-auth-token"
org = "telemetry_org"
bucket = "telemetry_bucket"

# Connect to the Database
client = InfluxDBClient(url=url, token=token, org=org)
query_api = client.query_api()

# 2. Set up the AI Model (Isolation Forest)
# 'contamination=0.05' tells the AI that we expect about 5% of our data to be anomalies
model = IsolationForest(contamination=0.05, random_state=42)

def check_for_anomalies():
    print("\n[AI] Fetching recent data to scan...")
    
    # 3. Ask InfluxDB for the last 1 minute of CPU data
    query = f'''
        from(bucket: "{bucket}")
        |> range(start: -1m)
        |> filter(fn: (r) => r._measurement == "device_health")
        |> filter(fn: (r) => r._field == "cpu_percentage")
    '''
    
    # Run the query
    result = query_api.query(org=org, query=query)
    
    cpu_data = []
    device_ids = []
    
    # 4. Unpack the data from the database into simple Python lists
    for table in result:
        for record in table.records:
            cpu_data.append([record.get_value()]) # AI needs lists inside a list: [[45.2], [12.1], [99.9]]
            device_ids.append(record.values.get("device_id"))
            
    if len(cpu_data) < 10:
        print("[AI] Not enough data yet. Waiting for devices...")
        return

    # 5. Train the AI and make it predict immediately!
    # It looks at the batch of data and returns '1' for normal, and '-1' for ANOMALY
    predictions = model.fit_predict(cpu_data)
    
    # 6. Read the AI's predictions and sound the alarm if needed
    anomalies_found = 0
    for i in range(len(predictions)):
        if predictions[i] == -1: # -1 means the AI isolated this point!
            anomalies_found += 1
            bad_cpu = cpu_data[i][0]
            bad_device = device_ids[i]
            
            # Since our simulator is purely random, let's only print the most extreme anomalies (above 95% or below 5%)
            if bad_cpu > 95 or bad_cpu < 5:
                print(f"🚨 AI ALERT: {bad_device} is acting weird! CPU at {bad_cpu}%")
    
    if anomalies_found == 0:
        print("✅ System is healthy. No anomalies detected.")
    else:
        print(f"Total suspicious events found in this batch: {anomalies_found}")

# 7. Keep the script running forever, checking every 10 seconds
try:
    print("Starting AI Anomaly Detector... (Press Ctrl+C to stop)")
    while True:
        check_for_anomalies()
        time.sleep(10) # Pause for 10 seconds before checking again
except KeyboardInterrupt:
    print("\nShutting down AI Detective.")