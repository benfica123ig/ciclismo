// Ficheiro principal do servidor Express (backend).
// Configura middlewares, rotas, Socket.IO para chat em tempo real e ligação ao MongoDB.
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const mongoose = require("mongoose");
const cookieParser = require("cookie-parser");
const methodOverride = require("method-override");
const path = require("path");
const http = require("http");
const { Server } = require("socket.io");
const fileUpload = require("express-fileupload");

// Modelos Mongoose utilizados no Socket.IO
const User = require("./models/usersModel");
const Messages = require("./models/messagesModel");
const Conversations = require("./models/conversationsModel");
const Comment = require("./models/Comment");
const Post = require("./models/Post");

// Importação de todas as rotas da API
const authRoutes = require("./routes/authRoutes");
const equipasRoutes = require("./routes/equipasRoutes");
const pilotosRoutes = require("./routes/PilotosRoutes");
const provasRoutes = require("./routes/provasRoutes");
const chatRoutes = require("./routes/chatRoutes");
const supportRoutes = require("./routes/supportRoutes");
const postRoutes = require("./routes/postRoutes");
const usersRoutes = require("./routes/usersRoutes");

const app = express();
const server = http.createServer(app); // servidor HTTP que suporta Socket.IO

// Configuração do Socket.IO com CORS para o frontend Ionic
const io = new Server(server, {
  cors: {
    origin: ["http://localhost:8100", "http://localhost:3000", "http://localhost:8080"],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  },
});

let activePort = Number(process.env.PORT) || 8000;
let portRetryCount = 0;
const maxPortRetries = 10;
let serverStarted = false;

// Inicia o servidor HTTP numa porta específica; se já estiver a correr, não faz nada
const startHttpServer = (port) => {
  if (serverStarted || server.listening) {
    return;
  }

  activePort = port;
  server.listen(port, () => {
    const address = server.address();
    const boundPort = typeof address === "object" && address ? address.port : port;

    // Ignore stale callbacks from previous listen attempts.
    if (boundPort !== port || serverStarted) {
      return;
    }

    serverStarted = true;
    activePort = boundPort;
    console.log(`🚀 Servidor rodando na porta ${boundPort}`);
    console.log(`🌐 API: http://localhost:${boundPort}/api`);
    console.log(`📁 Uploads: http://localhost:${boundPort}/uploads`);
  });
};

server.on("error", (error) => {
  if (serverStarted) {
    return;
  }

  if (error && error.code === "EADDRINUSE" && portRetryCount < maxPortRetries) {
    portRetryCount += 1;
    const nextPort = activePort + 1;
    console.warn(`⚠️ Porta ${activePort} em uso. Tentando porta ${nextPort}...`);
    activePort = nextPort;
    setTimeout(() => startHttpServer(nextPort), 300);
    return;
  }

  if (error && error.code === "EADDRINUSE") {
    console.error(`❌ Nenhuma porta livre encontrada entre ${Number(process.env.PORT) || 8000} e ${activePort}.`);
  }

  console.error("❌ Erro no servidor HTTP:", error);
  process.exit(1);
});

// Configuração EJS (motor de templates para as views do painel de gestão)
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

// Configuração CORS — permite pedidos do frontend Ionic em desenvolvimento
app.use(cors({
  origin: ["http://localhost:8100", "http://localhost:3000", "http://localhost:8080", "http://localhost:4200"],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization", "Accept", "Origin", "X-Requested-With"],
  credentials: true,
  exposedHeaders: ["Content-Disposition"]
}));

// Middlewares principais de parsing e sessão
app.use(cookieParser());
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());
app.use(methodOverride("_method"));
// CORREÇÃO: Comentar ou configurar corretamente o fileUpload para evitar conflito
// app.use(fileUpload()); // ← Pode causar conflito com multer das rotas

// Servir ficheiros estáticos - CORRIGIDO caminho absoluto
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use("/public", express.static(path.join(__dirname, "public")));

// Rota para servir imagens padrão
app.get("/default-image.jpg", (req, res) => {
  res.sendFile(path.join(__dirname, "uploads", "default-image.jpg"));
});

// Middleware de logging para debug
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.url}`);
  next();
});

// Rotas da API — montadas nos respetivos prefixos
app.use("/", authRoutes);
app.use("/api/equipas", equipasRoutes); // equipas (deve vir antes do alias sem prefixo)
app.use("/equipas", equipasRoutes);     // alias para views EJS
app.use("/api/ciclistas", pilotosRoutes);
app.use("/api/provas", provasRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/support", supportRoutes);
app.use("/api", postRoutes);
app.use("/api/users", usersRoutes);

// Rota base de teste
app.get("/api", (req, res) => {
  res.json({ 
    message: "API funcionando corretamente!",
    timestamp: new Date().toISOString(),
    routes: {
      equipas: "/api/equipas",
      ciclistas: "/api/ciclistas",
      provas: "/api/provas",
      chat: "/api/chat",
      support: "/api/support",
      posts: "/api/posts",
      users: "/api/users"
    }
  });
});

// Rota de saúde
app.get("/health", (req, res) => {
  res.status(200).json({ 
    status: "OK",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    uptime: process.uptime()
  });
});

// Middleware de tratamento de erros 404
app.use((req, res, next) => {
  res.status(404).json({
    error: "Rota não encontrada",
    path: req.path,
    method: req.method
  });
});

// Middleware de tratamento de erros global
app.use((err, req, res, next) => {
  console.error("Erro global:", err);
  res.status(err.status || 500).json({
    error: err.message || "Erro interno do servidor",
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
});

// Middleware de autenticação do Socket.IO — verifica o token JWT na ligação
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  console.log("Token recebido no WebSocket:", token);
  if (!token) return next(new Error("Autenticação necessária"));
  const jwt = require("jsonwebtoken");
  const jwtkey = "banana";
  jwt.verify(token, jwtkey, (err, decoded) => {
    if (err) {
      console.log("Erro ao verificar token:", err);
      return next(new Error("Token inválido"));
    }
    socket.user = decoded;
    console.log("Utilizador decodificado:", decoded);
    next();
  });
});

// Eventos do Socket.IO — gestão de salas e troca de mensagens em tempo real
io.on("connection", (socket) => {
  const userId = socket.user.user_id;
  console.log(`Utilizador conectado: ${userId}`);

  // Cada utilizador junta-se à sua sala pessoal para receber notificações
  socket.join(`user:${userId}`);

  socket.on("joinConversation", (conversationId) => {
    socket.join(conversationId);
    console.log(`${userId} juntou-se à conversa ${conversationId}`);
  });

  socket.on("sendMessage", async ({ conversationId, content }) => {
    try {
      const message = new Messages({
        conversationId,
        sender: userId,
        content,
      });
      await message.save();
      const sender = await User.findById(userId, "nome");

      // Buscar os participantes da conversa para notificar o destinatário
      const conversation = await Conversations.findById(conversationId, "participants");

      const payload = {
        _id: message._id,
        conversationId,
        sender: { _id: userId, nome: sender ? sender.nome : "" },
        content,
        timestamp: message.timestamp,
      };

      // Emitir para todos na sala da conversa (quem já está com a conversa aberta)
      io.to(conversationId).emit("newMessage", payload);

      // Emitir para a sala pessoal de cada participante (para atualizar a lista de conversas)
      if (conversation) {
        conversation.participants.forEach((participantId) => {
          if (participantId.toString() !== userId) {
            io.to(`user:${participantId.toString()}`).emit("conversationMessage", payload);
          }
        });
      }
    } catch (error) {
      console.error("Erro ao enviar mensagem:", error);
    }
  });

  socket.on("disconnect", () => {
    console.log(`Utilizador desconectado: ${userId}`);
  });
});

// Liga ao MongoDB com retry automático em caso de falha inicial
console.log("Tentando conectar ao MongoDB...");

const connectWithRetry = () => {
  mongoose
    .connect("mongodb://localhost:27017/ReadyMarket", {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    })
    .then(() => {
      console.log("✅ Conectado ao MongoDB com sucesso!");
      
      // Verificar se a coleção 'equipas' existe
      mongoose.connection.db.listCollections({name: 'equipas'}).toArray((err, collections) => {
        if (err) {
          console.error("Erro ao listar coleções:", err);
          return;
        }
        if (collections.length === 0) {
          console.log("⚠️ Coleção 'equipas' não existe. Criando...");
        } else {
          console.log("✅ Coleção 'equipas' existe.");
        }
      });

      startHttpServer(activePort);
    })
    .catch((error) => {
      console.error("❌ Erro ao conectar ao MongoDB:", error.message);
      console.log("🔄 Tentando reconectar em 5 segundos...");
      setTimeout(connectWithRetry, 5000);
    });
};

connectWithRetry();

// Eventos do MongoDB
mongoose.connection.on("error", (err) => {
  console.error("❌ Erro na conexão MongoDB:", err);
});

mongoose.connection.on("disconnected", () => {
  console.log("⚠️ MongoDB desconectado");
});

mongoose.connection.on("reconnected", () => {
  console.log("✅ MongoDB reconectado");
});

// Captura erros não tratados
process.on("uncaughtException", (err) => {
  console.error("💥 Erro não tratado:", err);
  process.exit(1);
});

process.on("unhandledRejection", (reason, promise) => {
  console.error("💥 Rejeição não tratada:", reason);
  process.exit(1);
});

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("🛑 Recebido SIGINT. Encerrando servidor...");
  try {
    await mongoose.connection.close();
    console.log("✅ MongoDB desconectado");
    process.exit(0);
  } catch (err) {
    console.error("Erro ao fechar conexão:", err);
    process.exit(1);
  }
});

process.on("SIGTERM", async () => {
  console.log("🛑 Recebido SIGTERM. Encerrando servidor...");
  try {
    await mongoose.connection.close();
    console.log("✅ MongoDB desconectado");
    process.exit(0);
  } catch (err) {
    console.error("Erro ao fechar conexão:", err);
    process.exit(1);
  }
});