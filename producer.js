const express = require("express");
const bodyParser = require("body-parser");
const amqp = require("amqplib");

const app = express();
app.use(bodyParser.json());

let channel, connection;
const queue = "hello";

async function connectRabbitMQ() {
  try {
    connection = await amqp.connect("amqp://localhost");
    channel = await connection.createChannel();
    await channel.assertQueue(queue, { durable: true });
    console.log("Producer connected to RabbitMQ");
  } catch (err) {
    console.error("RabbitMQ connection error:", err);
  }
}
connectRabbitMQ();

app.post("/send", async (req, res) => {
  const { message } = req.body;
  if (!message) return res.status(400).send({ error: "Message is required" });

  try {
    channel.sendToQueue(queue, Buffer.from(message), { persistent: true });
    console.log("📤 Sent:", message);
    res.send({ status: "Message sent", message });
  } catch (err) {
    res.status(500).send({ error: err.message });
  }
});

app.listen(3000, () =>
  console.log("Producer API running on http://localhost:3000")
);
