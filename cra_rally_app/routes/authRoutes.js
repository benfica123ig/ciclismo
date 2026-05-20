// Rotas de Autenticação.
// Define as rotas de login, registo, logout e validação de token JWT.
const express = require("express");
const router = express.Router();
const authController = require("../controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");

router.get("/", authController.index);                                              // página de login
router.get("/signup", authController.signup);                                       // página de registo
router.post("/login", authController.login);                                        // autentica utilizador
router.post("/signup", authController.register);                                    // cria nova conta
router.post("/logout", authController.logout);                                      // termina sessão
router.get("/index", authMiddleware.authenticate, authController.main);              // página principal (requer auth)

// Rota temporária para GET /login (apenas para depuração)
router.get("/login", (req, res) => {
  res
    .status(200)
    .json({
      message:
        "Rota GET /login acessada. Esta é uma página renderizada no frontend.",
    });
});

// Rota para validar token
router.post("/api/validate-token", authMiddleware.authenticate, (req, res) => {
  res.status(200).json({ message: "Token válido", user: req.user });
});

module.exports = router;
