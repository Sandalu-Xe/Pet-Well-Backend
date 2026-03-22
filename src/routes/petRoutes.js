const express = require('express');
const router = express.Router();
const multer = require('multer');
const { getAllPets, getPetById, createPet, updatePet, deletePet, uploadPetPhoto } = require('../controllers/petController');
const { verifyToken } = require('../middleware/authMiddleware');

const upload = multer({ storage: multer.memoryStorage() });

// All pet routes require authentication
router.use(verifyToken);

router.get('/', getAllPets);
router.get('/:id', getPetById);
router.post('/', createPet);
router.put('/:id', updatePet);
router.delete('/:id', deletePet);

// Photo upload
router.post('/upload', upload.single('photo'), uploadPetPhoto);

module.exports = router;
