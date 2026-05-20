// Rota da Página de Login.
const express = require("express");
const router = express.Router();
const loginController = require('../controllers/loginController');

router.get('/', loginController.renderLoginPage); // renderiza login.ejs

module.exports = router;
