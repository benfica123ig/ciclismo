// Controller de Equipas de Ciclismo.
// Trata da renderização das páginas e configuração do upload de imagens.
const Universidade = require("../models/equipaModel");
const multer = require("multer");
const path = require("path");

// Renderiza a página de listagem de equipas
exports.renderEquipasPage = (req, res) => {
  res.render("equipas");
};

// Renderiza o formulário de criação de equipa
exports.renderCreateEquipaPage = (req, res) => {
  res.render("createEquipa");
};

// Configuração do multer para upload de imagem
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/"); // Pasta onde as imagens serão salvas
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname)); // Nome único para a imagem
  },
});

const upload = multer({ storage: storage });

module.exports = upload;
