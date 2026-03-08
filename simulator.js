const { Kafka } = require('kafkajs');

// 1. Setup the Kafka Connection
const kafka = new Kafka({
    clientId: 'device-simulator',
    brokers: ['localhost:9092'] // This is the "door" we opened in Docker!
});

// 2. Create a "Producer" (something that produces data)
const producer = kafka.producer();

async function run() {
    // 3. Connect to Kafka before we start sending data
    await producer.connect();
    console.log("Successfully connected to Kafka!");

    // This is our same data generator from before
    function generateTelemetry() {
        const deviceId = `device_${Math.floor(Math.random() * 100)}`; 
        const cpuUsage = (Math.random() * 100).toFixed(2); 
        const memoryUsage = (Math.random() * 100).toFixed(2); 
        const timestamp = new Date().toISOString();

        const payload = {
            device_id: deviceId,
            timestamp: timestamp,
            cpu_percentage: parseFloat(cpuUsage),
            memory_percentage: parseFloat(memoryUsage)
        };

        // 4. Send the data to a Kafka "topic" (a specific queue) named "device-telemetry"
        producer.send({
            topic: 'device-telemetry',
            messages: [
                { value: JSON.stringify(payload) },
            ],
        });

        // Print to the terminal just so we can see it working
        console.log(`Sent to Kafka: ${deviceId}`);
    }

    // Run every 1 second
    setInterval(generateTelemetry, 1000);
}

// Start the whole process
run().catch(console.error);