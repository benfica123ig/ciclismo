// Rotas de Workshops.
// Gere criação, listagem, edição e eliminação de workshops. Operações de escrita requerem admin.
const express = require("express");
const multer = require("multer");
const workshopsAPI = require("../api/workshopsAPI");
const router = express.Router();
const upload = require("../multerConfig");
const { authenticate, authorize } = require("../middleware/authMiddleware");

// Criar workshop (com upload de imagem)
router.post("/create", authenticate, authorize(["admin"]), upload.single("image"), async (req, res) => {
  try {
    console.log("Dados recebidos:", req.body); 
    console.log("Arquivo recebido:", req.file);

    const newWorkshop = await workshopsAPI.insertWorkshops(req.body, req.file);

    if (!newWorkshop) {
      return res.status(400).json({ message: "Erro ao criar o workshop." });
    }

    res.status(201).json({
      message: "Workshop criado com sucesso!",
      workshop: newWorkshop,
    });
  } catch (error) {
    console.error("Erro ao criar workshop:", error);
    res.status(500).json({ message: "Erro no servidor", error: error.message });
  }
});

// Rota para listar todos os workshops
router.get("/", workshopsAPI.listarWorkshops);

// Página de criação de workshop
router.get("/create", (req, res) => {
  res.render("createWorkshop");
});

// Página de edição de workshop
router.get("/edit/:id", async (req, res) => {
  try {
    const workshop = await workshopsAPI.getById(req.params.id);
    if (!workshop) {
      return res.status(404).send("Workshop não encontrado.");
    }
    res.render("editWorkshop", { workshop });
  } catch (error) {
    console.error("Erro ao carregar a página de edição do workshop:", error);
    res.status(500).send("Erro ao carregar a página de edição.");
  }
});

// Atualizar workshop (com upload de imagem)
router.post("/edit/:id", authenticate, authorize(["admin"]), upload.single("image"), async (req, res) => {
  try {
    const updatedWorkshop = await workshopsAPI.updateWorkshops(req.params.id, req.body, req.file);

    if (!updatedWorkshop) {
      return res.status(404).json({ message: "Workshop não encontrado" });
    }

    res.status(200).json({
      message: "Workshop atualizado com sucesso",
      workshop: updatedWorkshop
    });
  } catch (error) {
    console.error("Erro ao atualizar workshop:", error);
    res.status(500).json({ message: "Erro no servidor" });
  }
});

// Deletar workshop
router.delete("/:id", authenticate, authorize(["admin"]), async (req, res) => {
  try {
    const deleted = await workshopsAPI.deleteWorkshop(req.params.id);
    if (!deleted) {
      return res.status(404).send("Workshop não encontrado.");
    }
    res.status(200).send("Workshop deletado com sucesso.");
  } catch (error) {
    console.error("Erro ao deletar workshop:", error);
    res.status(500).send("Erro ao deletar workshop.");
  }
});


// Detalhes do workshop
router.get("/:id", async (req, res) => {
  try {
    const workshop = await workshopsAPI.getById(req.params.id);
    if (!workshop) {
      return res.status(404).send("Workshop não encontrado.");
    }
    res.render("workshopDetalhes", { workshop });
  } catch (error) {
    console.error("Erro ao carregar detalhes do workshop:", error);
    res.status(500).send("Erro ao carregar workshop.");
  }
});

module.exports = router;
