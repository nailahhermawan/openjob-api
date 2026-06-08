require('dotenv').config();
const { run } = require('node-pg-migrate');

const direction = process.argv[2] || 'up';
const name = process.argv[3];

const options = {
  databaseUrl: `postgres://${process.env.PGUSER}:${process.env.PGPASSWORD}@${process.env.PGHOST}:${process.env.PGPORT}/${process.env.PGDATABASE}`,
  migrationsTable: 'pgmigrations',
  dir: 'migrations',
  direction,
  ...(name && { name }),
};

run(options).catch((err) => {
  console.error(err);
  process.exit(1);
});
