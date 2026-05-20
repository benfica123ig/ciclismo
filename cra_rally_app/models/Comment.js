// Modelo Mongoose para Comentários em Posts.
// Associa um comentário a um post e ao seu autor.
const mongoose = require("mongoose");

const commentSchema = new mongoose.Schema({
  content: {
    type: String,
    required: true,         // texto do comentário
  },
  author: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",            // utilizador que comentou
    required: true,
  },
  post: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Post",            // post ao qual pertence o comentário
    required: true,
  },
  likes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",          // utilizadores que deram like
    },
  ],
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Comment", commentSchema);
