const express = require("express");
const Equipa = require("../models/equipaModel");
const router = express.Router();
const upload = require("../multerConfig");
const { authenticate, authorize } = require("../middleware/authMiddleware");

// Criar Equipa (com upload de imagem)
router.post("/create", authenticate, authorize(["admin"]), upload.single("img"), async (req, res) => {
  try {
    console.log("Arquivo recebido:", req.file);
    console.log("Body recebido:", req.body);

    const { nome, descricao, piloto, copiloto, carro, elementos } = req.body;

    const img = req.file
      ? "uploads/" + req.file.filename
      : "uploads/default-image.jpg";

    const equipa = await Equipa.create({
      nome,
      descricao,
      piloto,
      copiloto,
      carro, // CORRIGIDO: mantém como string
      elementos,
      image: img
    });

    console.log("Equipa criada:", equipa);
    return res.status(201).json(equipa);
  } catch (error) {
    console.error("Erro detalhado:", error);
    return res.status(400).json({ 
      error: error.message,
      details: error.errors 
    });
  }
});

// Criar Equipa sem imagem
router.post("/", authenticate, authorize(["admin"]), async (req, res) => {
  try {
    const { nome, descricao, piloto, copiloto, carro, elementos } = req.body;

    const equipa = await Equipa.create({
      nome,
      descricao,
      piloto,
      copiloto,
      carro, // CORRIGIDO: mantém como string
      elementos,
      image: "uploads/default-image.jpg"
    });

    return res.status(201).json(equipa);
  } catch (error) {
    return res.status(400).json({ error: error.message });
  }
});

// Página de criação de Equipa
router.get("/create", (req, res) => {
  res.render("createEquipa");
});

// Página de edição da equipa
router.get("/edit/:id", async (req, res) => {
  try {
    const equipa = await Equipa.findById(req.params.id);
    if (!equipa) {
      return res.status(404).send("Equipa não encontrada.");
    }
    res.render("editEquipa", { equipa });
  } catch (error) {
    console.error("Erro ao carregar a página de edição:", error);
    res.status(500).send("Erro ao carregar a página de edição.");
  }
});

// Atualizar equipa
router.put("/:id", authenticate, authorize(["admin"]), async (req, res) => {
  try {
    const equipa = await Equipa.findByIdAndUpdate(req.params.id, req.body, { new: true });

    if (!equipa) {
      return res.status(404).json({ message: "Equipa não encontrada" });
    }

    res.status(200).json(equipa);
  } catch (error) {
    console.error("Erro ao atualizar equipa:", error);
    res.status(500).json({ message: "Erro ao atualizar equipa" });
  }
});

// Deletar equipa
router.delete("/:id", authenticate, authorize(["admin"]), async (req, res) => {
  try {
    const deleted = await Equipa.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Equipa não encontrada." });
    }
    res.status(200).json({ message: "Equipa deletada com sucesso." });
  } catch (error) {
    console.error("Erro ao deletar Equipa:", error);
    res.status(500).json({ message: "Erro ao deletar Equipa." });
  }
});

// Obter todas as equipas
router.get("/", async (req, res) => {
  try {
    const equipas = await Equipa.find();
    res.status(200).json(equipas);
  } catch (error) {
    console.error("Erro ao carregar equipas:", error);
    res.status(500).json({ error: "Erro ao carregar equipa." });
  }
});

// Detalhes da equipa — devolve JSON para a API (Ionic), EJS para o browser
router.get("/:id", async (req, res) => {
  try {
    const equipa = await Equipa.findById(req.params.id);
    if (!equipa) {
      return res.status(404).json({ message: "Equipa não encontrada." });
    }
    res.format({
      "application/json": () => res.status(200).json(equipa),
      "text/html":        () => res.render("equipaDetalhes", { equipa }),
      default:            () => res.status(200).json(equipa),
    });
  } catch (error) {
    console.error("Erro ao carregar detalhes da equipa:", error);
    res.status(500).json({ error: "Erro ao carregar equipa." });
  }
});

module.exports = router;