// Rota da Página de Registo.
const express = require("express");
const router = express.Router();
const signupController = require('../controllers/signupController');

router.get('/', signupController.renderSignupPage); // renderiza signup.ejs

module.exports = router;
