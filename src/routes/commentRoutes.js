const router = require("express").Router();
const auth = require("../middlewares/auth");
const commentController = require("../controllers/commentController");

router.post("/tickets/:id/comments", auth, commentController.addComment);
router.get("/tickets/:id/comments", auth, commentController.getComments);
router.patch("/comments/:id", auth, commentController.editComment);
router.delete("/comments/:id", auth, commentController.deleteComment);

module.exports = router;
