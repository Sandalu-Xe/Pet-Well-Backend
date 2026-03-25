const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');

const getAllDeliveries = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('deliveries')
    .select('*, users(full_name), pets(name), delivery_agents(name)')
    .order('created_at', { ascending: false });

  if (error) throw error;
  res.json(data);
});

const getDeliveryById = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('deliveries')
    .select('*, users(full_name), pets(name), delivery_agents(name)')
    .eq('id', req.params.id)
    .single();

  if (error) return res.status(404).json({ error: 'Delivery not found' });
  res.json(data);
});

const createDelivery = asyncHandler(async (req, res) => {
  const agent_id = req.body.agent_id;
  const customer_id = req.body.customer_id; // Mandatory in new schema
  const pet_id = req.body.pet_id;
  const status = req.body.status;
  const eta = req.body.eta;
  const priority = req.body.priority || 'Standard';
  const address = req.body.address;
  const order_id = req.body.order_id;
  const product_name = req.body.product_name;
  const delivery_date = req.body.delivery_date;
  const tracking_number = req.body.tracking_number;
  const image_url = req.body.image_url;

  const { data, error } = await supabaseAdmin
    .from('deliveries')
    .insert({ 
      order_id, product_name, customer_id, pet_id, agent_id, status, 
      delivery_date, address, eta, priority, tracking_number, image_url 
    })
    .select()
    .single();

  if (error) throw error;
  res.status(201).json(data);
});

const updateDelivery = asyncHandler(async (req, res) => {
  const updatePayload = {};
  if (req.body.order_id !== undefined) updatePayload.order_id = req.body.order_id;
  if (req.body.product_name !== undefined) updatePayload.product_name = req.body.product_name;
  if (req.body.customer_id !== undefined) updatePayload.customer_id = req.body.customer_id;
  if (req.body.pet_id !== undefined) updatePayload.pet_id = req.body.pet_id;
  if (req.body.agent_id !== undefined) updatePayload.agent_id = req.body.agent_id;
  if (req.body.status !== undefined) updatePayload.status = req.body.status;
  if (req.body.delivery_date !== undefined) updatePayload.delivery_date = req.body.delivery_date;
  if (req.body.address !== undefined) updatePayload.address = req.body.address;
  if (req.body.eta !== undefined) updatePayload.eta = req.body.eta;
  if (req.body.priority !== undefined) updatePayload.priority = req.body.priority;
  if (req.body.tracking_number !== undefined) updatePayload.tracking_number = req.body.tracking_number;
  if (req.body.image_url !== undefined) updatePayload.image_url = req.body.image_url;

  const { data, error } = await supabaseAdmin
    .from('deliveries')
    .update(updatePayload)
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) throw error;
  res.json(data);
});

const deleteDelivery = asyncHandler(async (req, res) => {
  const { error } = await supabaseAdmin
    .from('deliveries')
    .delete()
    .eq('id', req.params.id);

  if (error) throw error;
  res.json({ message: 'Delivery deleted successfully' });
});

module.exports = { getAllDeliveries, getDeliveryById, createDelivery, updateDelivery, deleteDelivery };
