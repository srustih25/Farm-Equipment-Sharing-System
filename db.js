const knex = require('knex')({
  client: 'sqlite3',
  connection: { filename: './data.sqlite' },
  useNullAsDefault: true
});

async function init() {
  if (!(await knex.schema.hasTable('users'))) {
    await knex.schema.createTable('users', t => {
      t.increments('id').primary();
      t.string('name');
      t.string('phone').unique();
      t.string('location');
      t.string('password');
      t.timestamps(true, true);
    });
  }

  if (!(await knex.schema.hasTable('equipment'))) {
    await knex.schema.createTable('equipment', t => {
      t.increments('id').primary();
      t.integer('owner_id');
      t.string('name');
      t.text('description');
      t.string('location');
      t.decimal('price');
      t.string('photo_path');
      t.timestamps(true, true);
    });
  }

  if (!(await knex.schema.hasTable('bookings'))) {
    await knex.schema.createTable('bookings', t => {
      t.increments('id').primary();
      t.integer('equip_id');
      t.integer('user_id');
      t.integer('days');
      t.decimal('total');
      t.timestamp('created_at').defaultTo(knex.fn.now());
    });
  }
}

module.exports = { knex, init };
