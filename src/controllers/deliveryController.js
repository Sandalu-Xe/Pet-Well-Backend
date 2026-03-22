const { supabaseAdmin } = require('../config/supabase');

const getAllDeliveries = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('deliveries')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch deliveries' });
  }
};

const getDeliveryById = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('deliveries')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) return res.status(404).json({ error: 'Delivery not found' });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch delivery' });
  }
};

const createDelivery = async (req, res) => {
  try {
    const { delivery_agent, customer_name, pet_name, status, eta, delivery_priority, delivery_address, agency_id } = req.body;

    const { data, error } = await supabaseAdmin
      .from('deliveries')
      .insert({ delivery_agent, customer_name, pet_name, status, eta, delivery_priority, delivery_address, agency_id })
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create delivery' });
  }
};

const updateDelivery = async (req, res) => {
  try {
    const { delivery_agent, customer_name, pet_name, status, eta, delivery_priority, delivery_address } = req.body;

    const { data, error } = await supabaseAdmin
      .from('deliveries')
      .update({ delivery_agent, customer_name, pet_name, status, eta, delivery_priority, delivery_address })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update delivery' });
  }
};

const deleteDelivery = async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('deliveries')
      .delete()
      .eq('id', req.params.id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Delivery deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete delivery' });
  }
};

module.exports = { getAllDeliveries, getDeliveryById, createDelivery, updateDelivery, deleteDelivery };
