const { supabaseAdmin } = require('../config/supabase');

// GET /api/pets — List all pets
const getAllPets = async (req, res) => {
  try {
    const { search, species } = req.query;

    let query = supabaseAdmin.from('pet_profiles').select('*');

    // Search filter
    if (search) {
      query = query.or(
        `pet_name.ilike.%${search}%,owner_name.ilike.%${search}%,species_breed.ilike.%${search}%`
      );
    }

    // Species filter
    if (species) {
      query = query.ilike('species_breed', `%${species}%`);
    }

    query = query.order('created_at', { ascending: false });

    const { data, error } = await query;

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pets' });
  }
};

// GET /api/pets/:id — Get single pet
const getPetById = async (req, res) => {
  try {
    const { data, error } = await supabaseAdmin
      .from('pet_profiles')
      .select('*')
      .eq('id', req.params.id)
      .single();

    if (error) return res.status(404).json({ error: 'Pet not found' });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pet' });
  }
};

// POST /api/pets — Create new pet
const createPet = async (req, res) => {
  try {
    const { pet_name, species_breed, owner_name, age, medical_notes, photo_url, agency_id } = req.body;

    const { data, error } = await supabaseAdmin
      .from('pet_profiles')
      .insert({ pet_name, species_breed, owner_name, age, medical_notes, photo_url, agency_id })
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.status(201).json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create pet' });
  }
};

// PUT /api/pets/:id — Update pet
const updatePet = async (req, res) => {
  try {
    const { pet_name, species_breed, owner_name, age, medical_notes, photo_url } = req.body;

    const { data, error } = await supabaseAdmin
      .from('pet_profiles')
      .update({
        pet_name, species_breed, owner_name, age, medical_notes, photo_url,
        updated_at: new Date().toISOString()
      })
      .eq('id', req.params.id)
      .select()
      .single();

    if (error) return res.status(400).json({ error: error.message });
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update pet' });
  }
};

// DELETE /api/pets/:id — Delete pet
const deletePet = async (req, res) => {
  try {
    const { error } = await supabaseAdmin
      .from('pet_profiles')
      .delete()
      .eq('id', req.params.id);

    if (error) return res.status(400).json({ error: error.message });
    res.json({ message: 'Pet deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete pet' });
  }
};

// POST /api/pets/upload - Upload pet photo
const uploadPetPhoto = async (req, res) => {
  try {
    // Requires multer middleware on the route
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file provided' });
    
    const fileName = `${Date.now()}-${file.originalname}`;

    const { data, error } = await supabaseAdmin.storage
      .from('pet-photos')
      .upload(fileName, file.buffer, {
        contentType: file.mimetype
      });

    if (error) return res.status(400).json({ error: error.message });

    // Get public URL
    const { data: urlData } = supabaseAdmin.storage
      .from('pet-photos')
      .getPublicUrl(fileName);

    res.json({ url: urlData.publicUrl });
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload photo' });
  }
};

module.exports = { getAllPets, getPetById, createPet, updatePet, deletePet, uploadPetPhoto };
