require('dotenv').config();
const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const auth = require('./middlewares/auth');
const fs = require('fs');

const app = express();
app.use(express.json());

// Usuarios en memoria (o leer usuarios.json si lo deseas)
const users = []; // O cargar desde JSON: JSON.parse(fs.readFileSync('usuarios.json'))

// Registro (opcional)
app.post('/auth/register', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) 
    return res.status(400).json({ ok: false, mensaje: 'Email y password son requeridos' });

  if (users.find(u => u.email === email))
    return res.status(409).json({ ok: false, mensaje: 'Email ya registrado' });

  const passwordHash = await bcrypt.hash(password, 10);
  users.push({ email, passwordHash, role: 'user' });

  // Opcional: guardar en archivo
  // fs.writeFileSync('usuarios.json', JSON.stringify(users, null, 2));

  return res.status(201).json({ ok: true });
});

// Login
app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) 
    return res.status(400).json({ ok: false, mensaje: 'Email y password son requeridos' });

  const user = users.find(u => u.email === email);
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    return res.status(401).json({ ok: false, mensaje: 'Credenciales inválidas' });
  }

  const token = jwt.sign(
    { sub: email, email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES || '15m' }
  );

  return res.status(200).json({ ok: true, token });
});

// Ruta protegida
app.get('/api/perfil', auth, (req, res) => {
  res.json({ ok: true, data: { email: req.user.email, role: req.user.role } });
});

// Levantar servidor
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API segura en http://localhost:${PORT}`));  
app.use(express.static('public'));