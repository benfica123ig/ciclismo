// Rota da Página Principal.
// Renderiza a página inicial com a flag de página ativa.
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
  res.render('index', { activePage: 'home' }); // renderiza index.ejs
});

module.exports = router;
