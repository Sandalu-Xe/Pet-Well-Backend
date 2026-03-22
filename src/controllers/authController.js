const { supabaseAdmin } = require('../config/supabase');

// POST /api/auth/register
const registerAdmin = async (req, res) => {
  try {
    const { email, password, fullName, agencyName } = req.body;

    // 1. Create user in Supabase Auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true, // auto-confirm email
      user_metadata: { full_name: fullName, role: 'admin' }
    });

    if (authError) {
      return res.status(400).json({ error: authError.message });
    }

    // 2. Create agency record
    const { data: agency, error: agencyError } = await supabaseAdmin
      .from('agencies')
      .insert({
        name: agencyName,
        admin_full_name: fullName,
        admin_email: email,
        admin_user_id: authData.user.id
      })
      .select()
      .single();

    if (agencyError) {
      return res.status(400).json({ error: agencyError.message });
    }

    res.status(201).json({
      message: 'Admin registered successfully',
      user: authData.user,
      agency
    });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
};

// POST /api/auth/login
const loginAdmin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const { data, error } = await supabaseAdmin.auth.signInWithPassword({
      email,
      password
    });

    if (error) {
      return res.status(401).json({ error: error.message });
    }

    // Fetch agency info
    const { data: agency } = await supabaseAdmin
      .from('agencies')
      .select('*')
      .eq('admin_user_id', data.user.id)
      .single();

    res.json({
      message: 'Login successful',
      session: data.session,
      user: data.user,
      agency
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
};

// POST /api/auth/logout
const logoutAdmin = async (req, res) => {
  try {
    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Logout failed' });
  }
};

// GET /api/auth/me
const getAdminProfile = async (req, res) => {
  try {
    const { data: agency } = await supabaseAdmin
      .from('agencies')
      .select('*')
      .eq('admin_user_id', req.user.id)
      .single();

    res.json({ user: req.user, agency });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

module.exports = { registerAdmin, loginAdmin, logoutAdmin, getAdminProfile };
