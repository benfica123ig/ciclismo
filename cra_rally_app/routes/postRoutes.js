// Rotas de Posts/Forum.
// Gere publicações e comentários do fórum da aplicação.
const express = require("express");
const multer = require("multer");
const Post = require("../models/Post");
const Comment = require("../models/Comment");
const router = express.Router();
const { authenticate, authorize } = require("../middleware/authMiddleware");
const path = require("path");
const fs = require("fs");

// Verifica se a pasta uploads existe, senão cria
const uploadsDir = path.join(__dirname, "../uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configuração do Multer para armazenar imagens
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    console.log("[Multer] Salvando imagem na pasta:", uploadsDir);
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const filename = Date.now() + "-" + file.originalname;
    console.log("[Multer] Nome do ficheiro:", filename);
    cb(null, filename);
  },
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // Limite de 5MB para o arquivo
    fieldSize: 1024 * 1024, // Limite de 1MB para campos de texto
  },
  fileFilter: (req, file, cb) => {
    // Aceitar apenas imagens
    if (!file.mimetype.startsWith("image/")) {
      return cb(new Error("Apenas imagens são permitidas"));
    }
    cb(null, true);
  },
}).single("image");

// Criar um novo post com imagem
router.post(
  "/posts",
  authenticate,
  authorize(["admin"]),
  (req, res, next) => {
    upload(req, res, (err) => {
      if (err) {
        console.error("[Multer] Erro ao processar upload:", err.message);
        return res.status(400).json({ message: err.message });
      }
      next();
    });
  },
  async (req, res) => {
    try {
      console.log("[POST /posts] Requisição recebida");
      console.log("[POST /posts] Headers:", req.headers);
      console.log("[POST /posts] Body:", req.body);
      console.log("[POST /posts] File:", req.file);

      const { title, content } = req.body;
      const imageUrl = req.file ? `/uploads/${req.file.filename}` : "";

      if (!title || !content) {
        return res
          .status(400)
          .json({ message: "Título e conteúdo são obrigatórios" });
      }

      console.log("[POST /posts] Dados recebidos:", {
        title,
        content,
        imageUrl,
      });

      const newPost = new Post({
        title,
        content,
        imageUrl,
        author: req.user.user_id,
      });

      await newPost.save();
      console.log("[POST /posts] Post criado com sucesso:", newPost);
      res.status(201).json(newPost);
    } catch (err) {
      console.error("[POST /posts] Erro ao criar post:", err);
      res
        .status(500)
        .json({ message: "Erro ao criar post", error: err.message });
    }
  }
);

// Listar todos os posts com informações do autor e contagem de comentários
router.get("/posts", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "nome profileImage")
      .lean();
    for (let post of posts) {
      post.commentCount = await Comment.countDocuments({ post: post._id });
    }
    res.status(200).json(posts);
  } catch (err) {
    console.error("[GET /posts] Erro ao listar posts:", err);
    res
      .status(500)
      .json({ message: "Erro ao listar posts", error: err.message });
  }
});

// Alternar like/unlike em um post
router.post("/posts/:id/like", authenticate, authorize(["admin"]), async (req, res) => {
  const postId = req.params.id;
  const userId = req.user.user_id;

  try {
    const post = await Post.findById(postId);

    if (!post) {
      return res.status(404).json({ message: "Post não encontrado" });
    }

    const userIndex = post.likes.indexOf(userId);
    if (userIndex === -1) {
      post.likes.push(userId);
    } else {
      post.likes.splice(userIndex, 1);
    }

    await post.save();
    res.status(200).json({ message: "Like atualizado com sucesso", post });
  } catch (err) {
    console.error("[POST /posts/:id/like] Erro ao atualizar like:", err);
    res
      .status(500)
      .json({ message: "Erro ao atualizar like", error: err.message });
  }
});

// Apagar um post
router.delete("/posts/:id", authenticate, authorize(["admin"]), async (req, res) => {
  const postId = req.params.id;
  const userId = req.user.user_id;

  try {
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post não encontrado" });
    }

    if (post.author.toString() !== userId) {
      return res
        .status(403)
        .json({ message: "Apenas o autor pode apagar este post" });
    }

    if (post.imageUrl) {
      const imagePath = path.join(__dirname, "../", post.imageUrl);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }

    await Comment.deleteMany({ post: postId });
    await Post.deleteOne({ _id: postId });
    res.status(200).json({ message: "Post apagado com sucesso" });
  } catch (err) {
    console.error("[DELETE /posts/:id] Erro ao apagar post:", err);
    res
      .status(500)
      .json({ message: "Erro ao apagar post", error: err.message });
  }
});

// Criar um novo comentário
router.post("/posts/:id/comments", authenticate, authorize(["admin"]), async (req, res) => {
  const postId = req.params.id;
  const userId = req.user.user_id;
  const { content } = req.body;

  if (!content) {
    return res
      .status(400)
      .json({ message: "O conteúdo do comentário é obrigatório" });
  }

  try {
    const post = await Post.findById(postId);
    if (!post) {
      return res.status(404).json({ message: "Post não encontrado" });
    }

    const newComment = new Comment({
      content,
      author: userId,
      post: postId,
    });

    await newComment.save();

    post.comments.push(newComment._id);
    await post.save();

    const populatedComment = await Comment.findById(newComment._id).populate(
      "author",
      "nome profileImage"
    );

    res.status(201).json(populatedComment);
  } catch (err) {
    console.error("[POST /posts/:id/comments] Erro ao criar comentário:", err);
    res
      .status(500)
      .json({ message: "Erro ao criar comentário", error: err.message });
  }
});

// Listar comentários de um post
router.get("/posts/:id/comments", async (req, res) => {
  const postId = req.params.id;

  try {
    const comments = await Comment.find({ post: postId }).populate(
      "author",
      "nome profileImage"
    );
    res.status(200).json(comments);
  } catch (err) {
    console.error("[GET /posts/:id/comments] Erro ao listar comentários:", err);
    res
      .status(500)
      .json({ message: "Erro ao listar comentários", error: err.message });
  }
});

// Alternar like/unlike em um comentário
router.post("/comments/:id/like", authenticate, authorize(["admin"]), async (req, res) => {
  const commentId = req.params.id;
  const userId = req.user.user_id;

  try {
    const comment = await Comment.findById(commentId);

    if (!comment) {
      return res.status(404).json({ message: "Comentário não encontrado" });
    }

    const userIndex = comment.likes.indexOf(userId);
    if (userIndex === -1) {
      comment.likes.push(userId);
    } else {
      comment.likes.splice(userIndex, 1);
    }

    await comment.save();
    res.status(200).json({ message: "Like atualizado com sucesso", comment });
  } catch (err) {
    console.error("[POST /comments/:id/like] Erro ao atualizar like:", err);
    res
      .status(500)
      .json({ message: "Erro ao atualizar like", error: err.message });
  }
});

module.exports = router;
