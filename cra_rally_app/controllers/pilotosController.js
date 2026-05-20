// Controller de Ciclistas/Pilotos.
// Trata do upload de imagens via Multer e da criação de registos de ciclistas.
const Pilotos = require("../models/Piltos");
const multer = require("multer");

// Renderiza a página de listagem de ciclistas
exports.renderPilotosPage = (req, res) => {
  res.render("pilotos");
};

// Configuração do multer para upload de imagem
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads/");
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

const upload = multer({ storage: storage }).single("image");

// Cria um novo ciclista com upload de imagem via multer
exports.criarPilotos = (req, res) => {
  upload(req, res, async (err) => {
    if (err) {
      console.error("Erro no upload:", err);
      return res.status(400).json({ error: "Erro ao fazer upload da imagem." });
    }

    console.log("Arquivo recebido:", req.file);
    console.log("Dados recebidos:", req.body);

    try {
    const {
    nome,
    idade,
    descricao,
    ilhanatal,
    carro,
    image: imagePath,
      } = req.body;
      const image = req.file ? req.file.filename : null;

      const piloto = new Pilotos({
      nome,
      idade,
      descricao,
      ilhanatal,
      carro,
      image: imagePath,
      });

      await piloto.save();
      res.status(201).json({ message: "Piloto adicionado com sucesso!" });
    } catch (error) {
      console.error("Erro ao criar piloto:", error);
      res
        .status(500)
        .json({ error: "Erro interno do servidor ao salvar a piloto." });
    }
  });
};
