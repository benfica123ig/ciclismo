// Rotas de Utilizadores.
// Gere operações de perfil e administração de contas.
const express = require("express");
const router = express.Router();
const usersAPI = require("../api/usersAPI");
const authMiddleware = require("../middleware/authMiddleware");

router.post(
  "/insertUser",
  authMiddleware.authenticate,
  authMiddleware.authorize(["admin"]),
  usersAPI.insertUser
);
router.post(
  "/editUser",
  authMiddleware.authenticate,
  authMiddleware.authorize(["admin"]),
  usersAPI.editUser
);
router.get(
  "/removeUser",
  authMiddleware.authenticate,
  authMiddleware.authorize(["admin"]),
  usersAPI.removeUser
);

// Novas rotas para o perfil
router.get("/me", authMiddleware.authenticate, usersAPI.getUserProfile);
router.post("/me", authMiddleware.authenticate, usersAPI.updateUserProfile);

module.exports = router;
