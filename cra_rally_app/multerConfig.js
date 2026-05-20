// Configuração do Multer para upload de ficheiros (imagens de ciclistas/equipas).
// Guarda os ficheiros na pasta /uploads com um nome único baseado no timestamp.
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Garante que a pasta 'uploads' existe; cria-a se necessário
const uploadFolder = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadFolder)) {
  fs.mkdirSync(uploadFolder, { recursive: true });
}

// Define o destino e o nome do ficheiro guardado no disco
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, 'uploads')); // pasta de destino
  },
  filename: (req, file, cb) => {
    // Nome único: timestamp + nome original (evita colisões)
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const upload = multer({ storage: storage });

module.exports = upload;
