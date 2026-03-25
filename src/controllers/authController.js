const { supabaseAdmin } = require('../config/supabase');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const asyncHandler = require('../utils/asyncHandler');

const JWT_SECRET = process.env.JWT_SECRET || 'supersecret_petwell';

// POST /api/auth/register
const registerAdmin = asyncHandler(async (req, res) => {
  const { email, password, fullName, agencyName } = req.body;

  // Check if user exists
  const { data: existing } = await supabaseAdmin
    .from('users')
    .select('id')
    .eq('email', email)
    .single();

  if (existing) {
    return res.status(400).json({ error: 'User already exists' });
  }

  const salt = await bcrypt.genSalt(10);
  const password_hash = await bcrypt.hash(password, salt);

  // Insert user
  const { data: user, error } = await supabaseAdmin
    .from('users')
    .insert({
      email,
      password_hash,
      full_name: fullName,
      role: 'admin',
      agency_name: agencyName,
      account_status: 'active'
    })
    .select('id, email, full_name, role, agency_name, account_status')
    .single();

  if (error) throw error;

  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });

  res.status(201).json({
    message: 'Admin registered successfully',
    user,
    token
  });
});

// POST /api/auth/login
const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { data: user, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('email', email)
    .single();

  if (error || !user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });

  await supabaseAdmin.from('auth_refresh_tokens').insert({
    user_id: user.id,
    token_hash: token,
    expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
  });

  res.json({
    message: 'Login successful',
    token,
    user: {
      id: user.id,
      email: user.email,
      full_name: user.full_name,
      role: user.role,
      agency_name: user.agency_name
    }
  });
});

// POST /api/auth/logout
const logoutAdmin = asyncHandler(async (req, res) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    await supabaseAdmin.from('auth_refresh_tokens').delete().eq('token_hash', token);
  }
  res.json({ message: 'Logged out successfully' });
});

// GET /api/auth/me
const getAdminProfile = asyncHandler(async (req, res) => {
  const { data: user, error } = await supabaseAdmin
    .from('users')
    .select('id, email, full_name, role, agency_name, account_status, location, contact, avatar_url, primary_pet, created_at')
    .eq('id', req.user.id)
    .single();

  if (error) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
});

module.exports = { registerAdmin, loginAdmin, logoutAdmin, getAdminProfile };
