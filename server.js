const express = require('express');
const { knex, init } = require('./db');
const multer = require('multer');
const bcrypt = require('bcrypt');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 4000;

init().then(() => console.log("Database ready"));

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, './uploads'),
  filename: (_, file, cb) => {
    const unique = Date.now() + '_' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// ---------------- REGISTER ----------------
app.post('/api/register', async (req, res) => {
  const { name, phone, location, password } = req.body;
  if (!name || !phone || !location || !password)
    return res.status(400).json({ error: "Missing fields" });

  const exists = await knex('users').where({ phone }).first();
  if (exists) return res.status(400).json({ error: "User already exists" });

  const hashed = await bcrypt.hash(password, 10);
  const [id] = await knex('users').insert({ name, phone, location, password: hashed });

  const user = await knex('users').where({ id }).first();
  delete user.password;

  res.json({ user });
});

// ---------------- LOGIN ----------------
app.post('/api/login', async (req, res) => {
  const { phone, password } = req.body;

  const user = await knex('users').where({ phone }).first();
  if (!user) return res.status(400).json({ error: "Invalid phone" });

  const ok = await bcrypt.compare(password, user.password);
  if (!ok) return res.status(400).json({ error: "Wrong password" });

  delete user.password;
  res.json({ user });
});

// ---------------- ADD EQUIPMENT ----------------
app.post('/api/equipment', upload.single('photo'), async (req, res) => {
  const { owner_id, name, description, location, price } = req.body;

  if (!owner_id || !name || !location || !price)
    return res.status(400).json({ error: "Missing fields" });

  const photo_path = req.file ? `/uploads/${req.file.filename}` : null;

  const [id] = await knex('equipment').insert({
    owner_id, name, description, location, price, photo_path
  });

  const item = await knex('equipment').where({ id }).first();
  res.json({ equipment: item });
});

// ---------------- LIST EQUIPMENT ----------------
app.get('/api/equipment', async (req, res) => {
  const q = (req.query.q || "").toLowerCase();
  let query = knex('equipment');

  if (q) {
    query = query.where(function() {
      this.whereRaw("lower(name) like ?", [`%${q}%`])
          .orWhereRaw("lower(description) like ?", [`%${q}%`])
          .orWhereRaw("lower(location) like ?", [`%${q}%`]);
    });
  }

  const list = await query.orderBy("id", "desc");
  res.json({ equipment: list });
});

// ---------------- BOOK ----------------
app.post('/api/bookings', async (req, res) => {
  const { equip_id, user_id, days } = req.body;

  if (!equip_id || !user_id || !days)
    return res.status(400).json({ error: "Missing fields" });

  const eq = await knex('equipment').where({ id: equip_id }).first();
  const total = eq.price * days;

  const [id] = await knex('bookings').insert({
    equip_id, user_id, days, total
  });

  res.json({ booking_id: id, total });
});

app.listen(PORT, () => console.log(`Backend running at http://localhost:${PORT}`));
