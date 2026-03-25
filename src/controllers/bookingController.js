const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/bookings
const getAllBookings = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('bookings')
    .select('*, pets(name), users(full_name), doctors(name)')
    .order('created_at', { ascending: false });

  if (error) throw error;
  res.json(data);
});

// GET /api/bookings/:id
const getBookingById = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('bookings')
    .select('*, pets(name), users(full_name), doctors(name)')
    .eq('id', req.params.id)
    .single();

  if (error) return res.status(404).json({ error: 'Booking not found' });
  res.json(data);
});

// POST /api/bookings
const createBooking = asyncHandler(async (req, res) => {
  const pet_id = req.body.pet_id;
  const owner_id = req.body.owner_id || req.user?.id;
  const service = req.body.service;
  const appointment_date = req.body.appointment_date;
  const appointment_time = req.body.appointment_time;
  const assigned_doctor_id = req.body.assigned_doctor_id; 
  const reason_for_visit = req.body.reason_for_visit;
  const price = req.body.price || 0;

  const { data, error } = await supabaseAdmin
    .from('bookings')
    .insert({ pet_id, owner_id, service, appointment_date, appointment_time, assigned_doctor_id, reason_for_visit, price })
    .select()
    .single();

  if (error) throw error;
  res.status(201).json(data);
});

// PUT /api/bookings/:id
const updateBooking = asyncHandler(async (req, res) => {
  const updatePayload = {};
  if (req.body.pet_id !== undefined) updatePayload.pet_id = req.body.pet_id;
  if (req.body.owner_id !== undefined) updatePayload.owner_id = req.body.owner_id;
  if (req.body.service !== undefined) updatePayload.service = req.body.service;
  if (req.body.appointment_date !== undefined) updatePayload.appointment_date = req.body.appointment_date;
  if (req.body.appointment_time !== undefined) updatePayload.appointment_time = req.body.appointment_time;
  if (req.body.assigned_doctor_id !== undefined) updatePayload.assigned_doctor_id = req.body.assigned_doctor_id;
  if (req.body.reason_for_visit !== undefined) updatePayload.reason_for_visit = req.body.reason_for_visit;
  if (req.body.status !== undefined) updatePayload.status = req.body.status;
  if (req.body.price !== undefined) updatePayload.price = req.body.price;

  const { data, error } = await supabaseAdmin
    .from('bookings')
    .update(updatePayload)
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) throw error;
  res.json(data);
});

// DELETE /api/bookings/:id
const deleteBooking = asyncHandler(async (req, res) => {
  const { error } = await supabaseAdmin
    .from('bookings')
    .delete()
    .eq('id', req.params.id);

  if (error) throw error;
  res.json({ message: 'Booking deleted successfully' });
});

module.exports = { getAllBookings, getBookingById, createBooking, updateBooking, deleteBooking };
