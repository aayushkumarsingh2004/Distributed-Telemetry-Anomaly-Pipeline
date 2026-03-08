const { Kafka } = require('kafkajs');
const { InfluxDB, Point } = require('@influxdata/influxdb-client');

// 1. Set up our InfluxDB Credentials (these match our docker-compose.yml exactly!)
const url = 'http://localhost:8086';
const token = 'my-super-secret-auth-token'; 
const org = 'telemetry_org';
const bucket = 'telemetry_bucket';

// Create the connection tool for InfluxDB
const influxDB = new InfluxDB({ url: url, token: token });
const writeApi = influxDB.getWriteApi(org, bucket);

// 2. Set up our Kafka Connection
const kafka = new Kafka({
    clientId: 'telemetry-consumer',
    brokers: ['localhost:9092']
});

// A consumer needs a "groupId" to keep track of what messages it has already read
const consumer = kafka.consumer({ groupId: 'telemetry-group' });

async function run() {
    // 3. Connect to Kafka
    await consumer.connect();
    console.log("Consumer successfully connected to Kafka!");

    // Tell it which topic (queue) to listen to
    await consumer.subscribe({ topic: 'device-telemetry', fromBeginning: true });

    // 4. Start listening for messages!
    await consumer.run({
        eachMessage: async ({ message }) => {
            // A. Read the message from Kafka and turn it back into a JavaScript object
            const rawData = message.value.toString();
            const data = JSON.parse(rawData);

            // B. Format the data into an InfluxDB "Point"
            const point = new Point('device_health')
                .tag('device_id', data.device_id) // Tags are used for filtering (like looking up a specific device)
                .floatField('cpu_percentage', data.cpu_percentage) // Fields are the actual numbers we want to chart
                .floatField('memory_percentage', data.memory_percentage)
                .timestamp(new Date(data.timestamp)); // Attach the exact time it happened

            // C. Save it to InfluxDB
            writeApi.writePoint(point);
            
            // Print to our terminal so we can watch it work
            console.log(`Saved to Database: ${data.device_id} | CPU: ${data.cpu_percentage}%`);
        },
    });
}

// Start the whole process
run().catch(console.error);