const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/pets — List all pets
const getAllPets = asyncHandler(async (req, res) => {
  const { search, type } = req.query; // Removed fallback logic for species_breed

  let query = supabaseAdmin.from('pets').select('*, users(full_name)');

  if (search) {
    query = query.or(`name.ilike.%${search}%,type.ilike.%${search}%,breed.ilike.%${search}%`);
  }

  if (type) {
    query = query.ilike('type', `%${type}%`);
  }

  query = query.order('created_at', { ascending: false });

  const { data, error } = await query;
  if (error) throw error;

  res.json(data);
});

// GET /api/pets/:id — Get single pet
const getPetById = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('pets')
    .select('*, users(full_name)')
    .eq('id', req.params.id)
    .single();

  if (error) return res.status(404).json({ error: 'Pet not found' });
  res.json(data);
});

// POST /api/pets — Create new pet
const createPet = asyncHandler(async (req, res) => {
  // Purely expecting new schema fields, removed fallback variables
  const { name, type, breed, age, owner_id, medical_notes, image_url } = req.body;

  const { data, error } = await supabaseAdmin
    .from('pets')
    .insert({ name, type, breed, age, owner_id, medical_notes, image_url })
    .select()
    .single();

  if (error) throw error;
  res.status(201).json(data);
});

// PUT /api/pets/:id — Update pet
const updatePet = asyncHandler(async (req, res) => {
  const { name, type, breed, age, medical_notes, image_url } = req.body;

  // Filter undefined out
  const updatePayload = {};
  if (name !== undefined) updatePayload.name = name;
  if (type !== undefined) updatePayload.type = type;
  if (breed !== undefined) updatePayload.breed = breed;
  if (age !== undefined) updatePayload.age = age;
  if (medical_notes !== undefined) updatePayload.medical_notes = medical_notes;
  if (image_url !== undefined) updatePayload.image_url = image_url;

  const { data, error } = await supabaseAdmin
    .from('pets')
    .update(updatePayload)
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) throw error;
  res.json(data);
});

// DELETE /api/pets/:id — Delete pet
const deletePet = asyncHandler(async (req, res) => {
  const { error } = await supabaseAdmin
    .from('pets')
    .delete()
    .eq('id', req.params.id);

  if (error) throw error;
  res.json({ message: 'Pet deleted successfully' });
});

// POST /api/pets/upload - Upload pet photo
const uploadPetPhoto = asyncHandler(async (req, res) => {
  const file = req.file;
  if (!file) return res.status(400).json({ error: 'No file provided' });
  
  const fileName = `${Date.now()}-${file.originalname}`;

  const { error } = await supabaseAdmin.storage
    .from('pet-photos')
    .upload(fileName, file.buffer, {
      contentType: file.mimetype
    });

  if (error) throw error;

  const { data: urlData } = supabaseAdmin.storage
    .from('pet-photos')
    .getPublicUrl(fileName);

  res.json({ url: urlData.publicUrl });
});

module.exports = { getAllPets, getPetById, createPet, updatePet, deletePet, uploadPetPhoto };
