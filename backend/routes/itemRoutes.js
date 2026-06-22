const express = require("express");
const multer = require("multer");
const path = require("path");
const router = express.Router();
const itemController = require("../controllers/itemController");

// Multer storage saves files to backend/uploads.
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, "..", "uploads"));
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  },
});
const upload = multer({ storage });

router.get("/", itemController.getItems);
router.get("/categories/distinct", itemController.getCategories);
router.get("/:id", itemController.getItemById);

router.post("/", itemController.addItem);
router.put("/:id", itemController.updateItem);
router.delete("/:id", itemController.deleteItem);

router.post("/upload/:id", upload.single("image"), itemController.uploadImage);
router.put("/:id/toggle-stock", itemController.toggleStock);

module.exports = router;
