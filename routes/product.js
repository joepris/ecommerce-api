const express = require("express");
const router = express.Router();

const productController = require("../controllers/product");
const { verify, verifyAdmin } = require("../middleware/auth");

router.post("/", verify, verifyAdmin, productController.createProduct);

router.get("/all", verify, verifyAdmin, productController.getAllProducts);

router.get("/active", productController.getAllActiveProducts);

router.get("/:productId", productController.getProduct);

router.patch("/:productId/update", verify, verifyAdmin, productController.updateProduct);

router.patch("/:productId/archive", verify, verifyAdmin, productController.archiveProduct);

router.patch("/:productId/activate", verify, verifyAdmin, productController.activateProduct);

router.post("/search-by-name", productController.searchProductsByName);

router.post("/search-by-price", productController.searchProductsByPrice);

module.exports = router;
