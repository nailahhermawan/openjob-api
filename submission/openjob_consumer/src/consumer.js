require('dotenv').config();
const amqplib = require('amqplib');
const nodemailer = require('nodemailer');
const { Pool } = require('pg');

const pool = new Pool();
const QUEUE_NAME = 'application_notifications';

const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: parseInt(process.env.MAIL_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASSWORD,
  },
});

const getJobOwnerInfo = async (jobId) => {
  const result = await pool.query(
    `SELECT u.email, u.name AS owner_name, c.name AS company_name
     FROM jobs j
     JOIN companies c ON j.company_id = c.id
     JOIN users u ON c.user_id = u.id
     WHERE j.id = $1`,
    [jobId]
  );
  return result.rows[0] || null;
};

const getApplicationDetails = async (applicationId) => {
  const result = await pool.query(
    `SELECT a.id, a.created_at, u.name AS applicant_name, u.email AS applicant_email,
            j.title AS job_title
     FROM applications a
     JOIN users u ON a.user_id = u.id
     JOIN jobs j ON a.job_id = j.id
     WHERE a.id = $1`,
    [applicationId]
  );
  return result.rows[0] || null;
};

const sendNotificationEmail = async ({ application_id, job_id }) => {
  const owner = await getJobOwnerInfo(job_id);
  if (!owner) {
    console.log('Owner tidak ditemukan untuk job:', job_id);
    return;
  }

  const appDetails = await getApplicationDetails(application_id);
  if (!appDetails) {
    console.log('Lamaran tidak ditemukan:', application_id);
    return;
  }

  const mailOptions = {
    from: `"OpenJob" <${process.env.MAIL_USER}>`,
    to: owner.email,
    subject: `Lamaran Baru untuk Posisi ${appDetails.job_title}`,
    html: `
      <h2>Ada Lamaran Baru! 🎉</h2>
      <p>Halo <strong>${owner.owner_name}</strong>,</p>
      <p>Ada kandidat baru yang melamar posisi di perusahaan <strong>${owner.company_name}</strong>.</p>
      <table border="1" cellpadding="8" cellspacing="0" style="border-collapse:collapse;">
        <tr><td><strong>Email pelamar</strong></td><td>${appDetails.applicant_email}</td></tr>
        <tr><td><strong>Nama pelamar</strong></td><td>${appDetails.applicant_name}</td></tr>
        <tr><td><strong>Tanggal lamaran</strong></td><td>${new Date(appDetails.created_at).toLocaleDateString('id-ID')}</td></tr>
      </table>
      <br/>
      <p>Silakan login ke platform OpenJob untuk meninjau lamaran ini.</p>
    `,
  };

  await transporter.sendMail(mailOptions);
  console.log(`✅ Email notifikasi terkirim ke ${owner.email}`);
};

const startConsumer = async () => {
  const url = process.env.AMQP_URL ||
    `amqp://${process.env.RABBITMQ_USER || 'guest'}:${process.env.RABBITMQ_PASSWORD || 'guest'}@${process.env.RABBITMQ_HOST || 'localhost'}:${process.env.RABBITMQ_PORT || 5672}`;

  const connection = await amqplib.connect(url);
  const channel = await connection.createChannel();

  await channel.assertQueue(QUEUE_NAME, { durable: true });
  channel.prefetch(1);

  console.log(`🚀 Consumer berjalan, menunggu pesan di queue: ${QUEUE_NAME}`);

  channel.consume(QUEUE_NAME, async (msg) => {
    if (!msg) return;

    try {
      const payload = JSON.parse(msg.content.toString());
      console.log('📨 Memproses notifikasi:', payload);

      await sendNotificationEmail(payload);
      channel.ack(msg);
    } catch (err) {
      console.error('❌ Error memproses pesan:', err.message);
      channel.nack(msg, false, false);
    }
  });
};

startConsumer().catch(console.error);
