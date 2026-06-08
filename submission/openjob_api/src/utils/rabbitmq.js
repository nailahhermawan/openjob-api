const amqplib = require('amqplib');

const QUEUE_NAME = 'application_notifications';
let connection = null;
let channel = null;

const getChannel = async () => {
  if (channel) return channel;

  const url = process.env.AMQP_URL ||
    `amqp://${process.env.RABBITMQ_USER || 'guest'}:${process.env.RABBITMQ_PASSWORD || 'guest'}@${process.env.RABBITMQ_HOST || 'localhost'}:${process.env.RABBITMQ_PORT || 5672}`;

  connection = await amqplib.connect(url);
  channel = await connection.createChannel();
  await channel.assertQueue(QUEUE_NAME, { durable: true });
  console.log('RabbitMQ connected');
  return channel;
};

const publishApplicationNotification = async (payload) => {
  const ch = await getChannel();
  ch.sendToQueue(
    QUEUE_NAME,
    Buffer.from(JSON.stringify(payload)),
    { persistent: true }
  );
};

module.exports = { publishApplicationNotification, getChannel, QUEUE_NAME };
