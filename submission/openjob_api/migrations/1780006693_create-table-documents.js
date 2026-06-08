exports.up = (pgm) => {
  pgm.createTable('documents', {
    id: { type: 'varchar(50)', primaryKey: true },
    user_id: { type: 'varchar(50)', notNull: true, references: '"users"', onDelete: 'CASCADE' },
    title: { type: 'varchar(200)', notNull: true },
    filename: { type: 'varchar(200)', notNull: false },
    url: { type: 'varchar(500)', notNull: true },
    created_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
    updated_at: { type: 'timestamp', default: pgm.func('current_timestamp') },
  });
};

exports.down = (pgm) => {
  pgm.dropTable('documents');
};
