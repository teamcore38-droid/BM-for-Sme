const bcrypt = require('bcryptjs');
const prisma = require('../config/prisma');
const { signToken } = require('../utils/jwt');

function publicUser(u) {
  return { id: u.id, name: u.name, email: u.email, role: u.role, isActive: u.isActive };
}

exports.register = async (req, res, next) => {
  try {
    const { name, email, password, role } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ message: 'Email already registered' });
    const passwordHash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { name, email, passwordHash, role: role || 'STAFF' },
    });
    res.status(201).json(publicUser(user));
  } catch (err) { next(err); }
};

exports.login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !user.isActive) return res.status(401).json({ message: 'Invalid credentials' });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' });
    const token = signToken({ id: user.id, role: user.role, name: user.name, email: user.email });
    res.json({ token, user: publicUser(user) });
  } catch (err) { next(err); }
};

exports.me = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(publicUser(user));
  } catch (err) { next(err); }
};

// ---- User management (admin) ----
exports.listUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({ orderBy: { id: 'asc' } });
    res.json(users.map(publicUser));
  } catch (err) { next(err); }
};

exports.updateUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { name, role, isActive, password } = req.body;
    const data = { name, role, isActive };
    if (password) data.passwordHash = await bcrypt.hash(password, 10);
    Object.keys(data).forEach((k) => data[k] === undefined && delete data[k]);
    const user = await prisma.user.update({ where: { id }, data });
    res.json(publicUser(user));
  } catch (err) { next(err); }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (id === req.user.id) return res.status(400).json({ message: 'You cannot delete your own account' });
    await prisma.user.delete({ where: { id } });
    res.json({ message: 'User deleted' });
  } catch (err) { next(err); }
};
