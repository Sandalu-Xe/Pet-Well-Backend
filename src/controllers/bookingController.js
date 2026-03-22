const { supabaseAdmin } = require('../config/supabase');

// GET /api/bookings
const getAllBookings = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('bookings')
      .select('*, pet_profiles(pet_name, owner_name), agencies(name)')
      .order('created_at', { ascending: false });

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch bookings' });
  }
};

// GET /api/bookings/:id
const getBookingById = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('bookings')
      .select('*, pet_profiles(pet_name, owner_name), agencies(name)')
      .eq('id', req.params.id)
      .single();

    if (error) return res.status(404).json({ error: 'Booking not found' });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch booking' });
  }
};

// POST /api/bookings
const createBooking = async (req, res) => {
  try {
    const { pet_id, agency_id, booking_date, time_slot, service_type, assigned_doctor, reason_for_visit } = req.body;

    const { data, error } = await supabaseAdmin
      .from('bookings')
      .insert({ pet_id, agency_id, booking_date, time_slot, service_type, assigned_doctor, reason_for_visit })
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create booking' });
  }
};

// PUT /api/bookings/:id
const updateBooking = async (req, res) => {
  try {
    const { pet_id, agency_id, booking_date, time_slot, service_type, assigned_doctor, reason_for_visit, status } = req.body;

    const { data, error } = await supabaseAdmin
      .from('bookings')
      .update({ pet_id, agency_id, booking_date, time_slot, service_type, assigned_doctor, reason_for_visit, status })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update booking' });
  }
};

// DELETE /api/bookings/:id
const deleteBooking = async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('bookings')
      .delete()
      .eq('id', req.params.id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Booking deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete booking' });
  }
};

module.exports = { getAllBookings, getBookingById, createBooking, updateBooking, deleteBooking };
