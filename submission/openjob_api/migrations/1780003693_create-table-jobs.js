/* eslint-disable camelcase */
exports.shorthands = undefined;
exports.up = pgm => {
  pgm.createTable('jobs', {
    id: { type: 'VARCHAR(50)', notNull: true, primaryKey: true },
    company_id: { type: 'VARCHAR(50)', notNull: true, references: '"companies"', onDelete: 'CASCADE' },
    category_id: { type: 'VARCHAR(50)', notNull: true, references: '"categories"', onDelete: 'CASCADE' },
    title: { type: 'VARCHAR(200)', notNull: true },
    description: { type: 'TEXT', notNull: true },
    location: { type: 'VARCHAR(150)' },
    location_city: { type: 'VARCHAR(150)' },
    location_type: { type: 'VARCHAR(50)' },
    job_type: { type: 'VARCHAR(50)' },
    experience_level: { type: 'VARCHAR(50)' },
    salary_min: { type: 'INTEGER' },
    salary_max: { type: 'INTEGER' },
    is_salary_visible: { type: 'BOOLEAN', default: true },
    status: { type: 'VARCHAR(50)', default: 'open' },
    type: { type: 'VARCHAR(50)' },
    created_at: { type: 'TIMESTAMP', notNull: true, default: pgm.func('current_timestamp') },
    updated_at: { type: 'TIMESTAMP', notNull: true, default: pgm.func('current_timestamp') },
  });
};
exports.down = pgm => { pgm.dropTable('jobs'); };
