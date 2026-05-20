// Rotas do Perfil de Utilizador.
// Renderiza a página de perfil.
const express = require("express");
const router = express.Router();
const profileController = require('../controllers/profileController');

router.get('/', profileController.renderProfilePage); // renderiza profile.ejs

module.exports = router;
