/* eslint-disable camelcase */
exports.shorthands = undefined;
exports.up = pgm => {
  pgm.createTable('categories', {
    id: { type: 'VARCHAR(50)', notNull: true, primaryKey: true },
    name: { type: 'VARCHAR(100)', notNull: true, unique: true },
    created_at: { type: 'TIMESTAMP', notNull: true, default: pgm.func('current_timestamp') },
    updated_at: { type: 'TIMESTAMP', notNull: true, default: pgm.func('current_timestamp') },
  });
};
exports.down = pgm => { pgm.dropTable('categories'); };
