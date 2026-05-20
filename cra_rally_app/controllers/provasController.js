// Controller de Provas de Ciclismo.
// Gere a listagem, criação, edição, eliminação e detalhes das provas.
const multer = require("multer");
const path = require("path");
const Prova = require("../models/provasModel");

// Configuração do Multer para fazer upload de imagens
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname)); // Adiciona timestamp ao nome do arquivo
  },
});

const upload = multer({ storage });

// Elimina uma prova pelo ID
exports.deleteProva = async (req, res) => {
  try {
    const provaId = req.params.id;

    // Tenta excluir a prova pelo ID
    const prova = await Prova.findByIdAndDelete(provaId);

    if (!prova) {
      return res.status(404).json({ error: "Prova não encontrada" });
    }

    return res.status(200).json({ message: "Prova excluída com sucesso" });
  } catch (error) {
    console.error("Erro ao excluir Prova:", error);
    return res.status(500).json({ error: error.message });
  }
};
// Renderiza a página principal com todas as provas
// No teu controller (exemplo em provasController.js)

exports.renderProvasPage = (req, res) => {
  const user = req.user;  // Obtém o utilizador autenticado
  
  Prova.find()
    .then((provas) => {
      res.render("provas", { provas, user });  // Passa o utilizador para o template
    })
    .catch((err) => {
      console.error("Erro ao buscar provas:", err);
      res.status(500).send("Erro ao carregar provas.");
    });
};


// Renderiza a página para criar uma nova prova
exports.renderCreateProvaPage = (req, res) => {
  res.render("createProvas"); // Renderiza o template de criação de prova
};

// Renderiza a página para editar uma prova
exports.renderEditProvaPage = async (req, res) => {
  try {
    const prova = await Prova.findById(req.params.id); // Obtém a prova pelo ID
    if (!prova) {
      return res.status(404).send("Prova não encontrada");
    }
    res.render("editProvas", { prova }); // Passa a prova para o template
  } catch (error) {
    console.error("Erro ao buscar prova para edição:", error);
    res.status(500).send("Erro ao carregar prova");
  }
};

exports.renderProvaDetalhesPage = async (req, res) => {
  try {
    const prova = await Prova.findById(req.params.id);
    if (!prova) {
      return res.status(404).send("Prova não encontrada");
    }
    res.render("detalhesProva", { prova }); // Certifica-te de que tens um ficheiro 'detalhesEscola.ejs'
  } catch (error) {
    console.error("Erro ao carregar detalhes da prova:", error);
    res.status(500).send("Erro ao carregar detalhes da prova");
  }
};


// Exportar o upload como middleware
exports.upload = upload;
