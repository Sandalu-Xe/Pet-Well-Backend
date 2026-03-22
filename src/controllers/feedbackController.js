const { supabaseAdmin } = require('../config/supabase');

const getAllFeedbacks = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('feedbacks')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch feedbacks' });
  }
};

const getFeedbackById = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('feedbacks')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) return res.status(404).json({ error: 'Feedback not found' });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch feedback' });
  }
};

const createFeedback = async (req, res) => {
  try {
    const { customer_name, email, subject, message, rating, agency_id } = req.body;

    const { data, error } = await supabaseAdmin
      .from('feedbacks')
      .insert({ customer_name, email, subject, message, rating, agency_id })
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create feedback' });
  }
};

const updateFeedback = async (req, res) => {
  try {
    const { status } = req.body; // usually admins only update status (e.g., 'read', 'resolved')

    const { data, error } = await supabaseAdmin
      .from('feedbacks')
      .update({ status })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update feedback' });
  }
};

const deleteFeedback = async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('feedbacks')
      .delete()
      .eq('id', req.params.id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Feedback deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete feedback' });
  }
};

module.exports = { getAllFeedbacks, getFeedbackById, createFeedback, updateFeedback, deleteFeedback };
