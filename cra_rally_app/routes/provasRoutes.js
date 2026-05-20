const express = require("express");
const router = express.Router();
const provasController = require("../controllers/provasController");
const Prova = require("../models/provasModel");
const { authenticate, authorize } = require("../middleware/authMiddleware");

// API Endpoints
router.get("/", async (req, res) => {
  try {
    const provas = await Prova.find();
    res.status(200).json(provas);
  } catch (error) {
    console.error("Erro ao carregar provas:", error);
    res.status(500).json({ error: "Erro ao carregar a lista de provas." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const prova = await Prova.findById(req.params.id);
    if (!prova) {
      return res.status(404).json({ error: "Prova não encontrada" });
    }
    res.status(200).json(prova);
  } catch (error) {
    console.error("Erro ao buscar provas:", error);
    res.status(500).json({ error: error.message });
  }
});

router.post("/", 
  authenticate, authorize(["admin"]),
  provasController.upload.single("img"),
  async (req, res) => {
    try {
      const { titulo, data, mesAno, clube, descricao, ilha, image } = req.body;
      const img = req.file ? "uploads/" + req.file.filename : "uploads/default-image.jpg";

      const novaProva = new Prova({
        titulo,
        data,
        mesAno,
        clube,
        descricao,
        ilha,
        image
      });

      await novaProva.save();
      res.status(201).json(novaProva);
    } catch (error) {
      console.error("Erro ao criar prova:", error);
      res.status(400).json({ error: error.message });
    }
  }
);

router.put("/:id", 
  authenticate, authorize(["admin"]),
  provasController.upload.single("image"),
  async (req, res) => {
    try {
      const updatedData = req.body;
      if (req.file) {
        updatedData.img = "uploads/" + req.file.filename;
      }

      const updatedProva= await Prova.findByIdAndUpdate(
        req.params.id,
        updatedData,
        { new: true }
      );

      if (!updatedProva) {
        return res.status(404).json({ error: "Prova não encontrada" });
      }

      res.status(200).json(updatedProva);
    } catch (error) {
      console.error("Erro ao atualizar prova:", error);
      res.status(400).json({ error: error.message });
    }
  }
);

router.post("/create", authenticate, authorize(["admin"]), provasController.upload.single("img"), async (req, res) => {
  try {
    const { titulo, data, mesAno, clube, descricao, ilha, image } = req.body;

    // Validação simples
    if (!nome || !data || !mesAno || !clube || !descricao || !ilha || !image) {
      return res.status(400).json({ error: "Campos obrigatórios ausentes." });
    }

    const img = req.file ? "uploads/" + req.file.filename : undefined;
    const novaProva = new Prova({
      titulo,
      data,
      mesAno,
      clube,
      descricao,
      ilha,
      image,
    });

    await novaProva.save();
    return res.status(201).json(novaProva); // Retorna a prova criada
  } catch (error) {
    console.error("Erro ao criar prova:", error);
    return res.status(400).json({ error: error.message });
  }
});
   
router.delete("/:id", authenticate, authorize(["admin"]), async (req, res) => {
  try {
    const prova = await Prova.findByIdAndDelete(req.params.id);
    if (!prova) {
      return res.status(404).json({ error: "Prova não encontrada" });
    }
    res.status(200).json({ message: "Prova excluída com sucesso" });
  } catch (error) {
    console.error("Erro ao excluir prova:", error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;