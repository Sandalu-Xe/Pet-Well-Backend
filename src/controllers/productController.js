const { supabaseAdmin } = require('../config/supabase');
const asyncHandler = require('../utils/asyncHandler');

const getAllProducts = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('products')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  res.json(data);
});

const getProductById = asyncHandler(async (req, res) => {
  const { data, error } = await supabaseAdmin
    .from('products')
    .select('*')
    .eq('id', req.params.id)
    .single();

  if (error) return res.status(404).json({ error: 'Product not found' });
  res.json(data);
});

const createProduct = asyncHandler(async (req, res) => {
  const { name, category, price, stock, brand, weight_size, description, image_url, rating, reviews, is_new } = req.body;

  const { data, error } = await supabaseAdmin
    .from('products')
    .insert({ 
      name, category, price, stock, brand, weight_size, description, image_url, 
      rating: rating || 0, 
      reviews: reviews || 0, 
      is_new: is_new || false 
    })
    .select()
    .single();

  if (error) throw error;
  res.status(201).json(data);
});

const updateProduct = asyncHandler(async (req, res) => {
  const { name, category, price, stock, brand, weight_size, description, image_url, rating, reviews, is_new } = req.body;

  const updatePayload = {};
  if (name !== undefined) updatePayload.name = name;
  if (category !== undefined) updatePayload.category = category;
  if (price !== undefined) updatePayload.price = price;
  if (stock !== undefined) updatePayload.stock = stock;
  if (brand !== undefined) updatePayload.brand = brand;
  if (weight_size !== undefined) updatePayload.weight_size = weight_size;
  if (description !== undefined) updatePayload.description = description;
  if (image_url !== undefined) updatePayload.image_url = image_url;
  if (rating !== undefined) updatePayload.rating = rating;
  if (reviews !== undefined) updatePayload.reviews = reviews;
  if (is_new !== undefined) updatePayload.is_new = is_new;

  const { data, error } = await supabaseAdmin
    .from('products')
    .update(updatePayload)
    .eq('id', req.params.id)
    .select()
    .single();

  if (error) throw error;
  res.json(data);
});

const deleteProduct = asyncHandler(async (req, res) => {
  const { error } = await supabaseAdmin
    .from('products')
    .delete()
    .eq('id', req.params.id);

  if (error) throw error;
  res.json({ message: 'Product deleted successfully' });
});

module.exports = { getAllProducts, getProductById, createProduct, updateProduct, deleteProduct };
