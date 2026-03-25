const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');

// POST /api/auth/register
const registerAdmin = asyncHandler(async (req, res) => {
  const { email, password, fullName, agencyName } = req.body;

  // 1. Create user in Supabase Auth immediately
  const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName, role: 'admin' }
  });

  if (authError) throw authError;

  // 2. Insert mirrored user into your public.users table 
  // (using 'managed_by_supabase_auth' as fallback since your table requires a password_hash string)
  const { data: user, error: dbError } = await supabaseAdmin
    .from('users')
    .insert({
      id: authData.user.id,
      email: email,
      password_hash: 'managed_by_supabase_auth', 
      full_name: fullName,
      role: 'admin',
      agency_name: agencyName,
      account_status: 'active'
    })
    .select('id, email, full_name, role, agency_name, account_status')
    .single();

  if (dbError) throw dbError;

  res.status(201).json({
    message: 'Admin registered successfully',
    user
  });
});

// POST /api/auth/login
const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const { data, error } = await supabaseAdmin.auth.signInWithPassword({
    email,
    password
  });

  if (error) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  // Fetch extra details from public.users table
  const { data: user } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('id', data.user.id)
    .single();

  res.json({
    message: 'Login successful',
    token: data.session.access_token,
    user: user || { id: data.user.id, email: data.user.email }
  });
});

// POST /api/auth/logout
const logoutAdmin = asyncHandler(async (req, res) => {
  // (Optional logout logic if token is provided)
  res.json({ message: 'Logged out successfully' });
});

// GET /api/auth/me
const getAdminProfile = asyncHandler(async (req, res) => {
  const { data: user, error } = await supabaseAdmin
    .from('users')
    .select('*')
    .eq('id', req.user.id)
    .single();

  if (error) return res.status(404).json({ error: 'User not found' });
  res.json({ user });
});

module.exports = { registerAdmin, loginAdmin, logoutAdmin, getAdminProfile };
