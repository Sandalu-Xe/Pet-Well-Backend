const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');

const getAllFeedbacks = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('feedback')
    .select('*, users(full_name, email)')
    .order('created_at', { ascending: false });

  if (error) throw error;
  res.json(data);
});

const getFeedbackById = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('feedback')
    .select('*, users(full_name, email)')
    .eq('id', req.params.id)
    .single();

  if (error) return res.status(404).json({ error: 'Feedback not found' });
  res.json(data);
});

const createFeedback = asyncHandler(async (req, res) => {
  const user_id = req.body.user_id || req.user?.id;
  const rating = req.body.rating;
  const comment = req.body.comment;
  const feedback_date = req.body.feedback_date || new Date().toISOString().split('T')[0];

  if (!user_id || !rating || !comment) {
    return res.status(400).json({ error: 'Missing required fields: user_id, rating, or comment' });
  }

  const { data, error } = await supabaseAdmin
    .from('feedback')
    .insert({ user_id, rating, comment, feedback_date })
    .select()
    .single();

  if (error) throw error;
  res.status(201).json(data);
});

const updateFeedback = asyncHandler(async (req, res) => {
  const { status } = req.body; 

  const { data, error } = await supabaseAdmin
    .from('feedback')
    .update({ status })
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) throw error;
  res.json(data);
});

const deleteFeedback = asyncHandler(async (req, res) => {
  const { error } = await supabaseAdmin
    .from('feedback')
    .delete()
    .eq('id', req.params.id);

  if (error) throw error;
  res.json({ message: 'Feedback deleted successfully' });
});

module.exports = { getAllFeedbacks, getFeedbackById, createFeedback, updateFeedback, deleteFeedback };
