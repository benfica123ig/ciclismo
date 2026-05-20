// Middleware de autenticação e autorização JWT.
// authenticate: verifica se o token JWT é válido e coloca o utilizador em req.user.
// authorize:    verifica se o utilizador tem um dos papéis permitidos.
const jwt = require("jsonwebtoken");

// Chave secreta do JWT (deve ser definida numa variável de ambiente em produção)
const jwtkey = process.env.JWT_SECRET || "banana";

// Middleware de autenticação — extrai e valida o token do cabeçalho Authorization
const authenticate = (req, res, next) => {
  // Extrai o token do formato "Bearer <token>"
  const token = req.headers.authorization?.split(" ")[1];

  console.log(`[AuthMiddleware] Rota acessada: ${req.path}`);
  console.log(`[AuthMiddleware] Token recebido: ${token}`);

  if (!token) {
    console.log("[AuthMiddleware] Token não fornecido.");
    return res.status(401).json({ message: "Autenticação necessária" });
  }

  try {
    // Verifica e descodifica o token; coloca os dados do utilizador em req.user
    const decoded = jwt.verify(token, jwtkey);
    req.user = decoded;
    console.log(
      `[AuthMiddleware] Token válido. Utilizador decodificado:`,
      decoded
    );
    next();
  } catch (err) {
    console.log(`[AuthMiddleware] Erro ao verificar token: ${err.message}`);
    return res
      .status(401)
      .json({ message: "Token inválido", details: err.message });
  }
};

// Middleware de autorização — verifica se o utilizador tem o papel necessário
// rolesPermitidos: array de strings com os papéis autorizados (ex: ["admin"])
const authorize = (rolesPermitidos) => {
  return (req, res, next) => {
    console.log(
      `[AuthMiddleware] Verificando permissões. Roles permitidos: ${rolesPermitidos}, Role do utilizador: ${req.user?.role}`
    );
    if (!req.user || !rolesPermitidos.includes(req.user.role)) {
      console.log("[AuthMiddleware] Acesso negado: permissões insuficientes.");
      return res
        .status(403)
        .json({ message: "Acesso negado! Não tens permissão." });
    }
    next();
  };
};

module.exports = { authenticate, authorize };
