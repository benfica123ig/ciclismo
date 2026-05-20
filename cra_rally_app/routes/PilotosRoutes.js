// Rotas de Ciclistas/Pilotos.
// CRUD completo para ciclistas; operações de escrita requerem autentificação de admin.
const express = require("express");
const router = express.Router();
const pilotosAPI = require("../api/pilotosAPI");
const { authenticate, authorize } = require("../middleware/authMiddleware");
const multer = require("multer");
const path = require("path");

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});

const upload = multer({ storage: storage }).single("image");

router.get("/", pilotosAPI.lista);                                            // lista todos os ciclistas
router.post("/insert", authenticate, authorize(["admin"]), pilotosAPI.insert);// cria ciclista (admin)
router.get("/filter", pilotosAPI.filter);                                     // filtra por campos
router.get("/:id", pilotosAPI.getById);                                       // obtém ciclista por ID
router.put("/:id", authenticate, authorize(["admin"]), pilotosAPI.update);    // atualiza (admin)
router.delete("/:id", authenticate, authorize(["admin"]), pilotosAPI.remove); // elimina (admin)

module.exports = router;
