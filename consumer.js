const amqp = require("amqplib");

const queue = "hello";

async function startConsumer() {
  try {
    const connection = await amqp.connect("amqp://localhost");
    const channel = await connection.createChannel();
    await channel.assertQueue(queue, { durable: true });

    console.log("Consumer waiting for messages...");

    channel.consume(queue, (msg) => {
      if (msg !== null) {
        console.log("Received:", msg.content.toString());
        channel.ack(msg); // acknowledge so message is removed from queue
      }
    });
  } catch (err) {
    console.error("Consumer error:", err);
  }
}

startConsumer();
