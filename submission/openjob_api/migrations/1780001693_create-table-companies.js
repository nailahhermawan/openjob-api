/* eslint-disable camelcase */
exports.shorthands = undefined;
exports.up = pgm => {
  pgm.createTable('companies', {
    id: { type: 'VARCHAR(50)', notNull: true, primaryKey: true },
    user_id: { type: 'VARCHAR(50)', notNull: true, references: '"users"', onDelete: 'CASCADE' },
    name: { type: 'VARCHAR(150)', notNull: true },
    description: { type: 'TEXT' },
    location: { type: 'VARCHAR(150)' },
    website: { type: 'VARCHAR(200)' },
    created_at: { type: 'TIMESTAMP', notNull: true, default: pgm.func('current_timestamp') },
    updated_at: { type: 'TIMESTAMP', notNull: true, default: pgm.func('current_timestamp') },
  });
};
exports.down = pgm => { pgm.dropTable('companies'); };
