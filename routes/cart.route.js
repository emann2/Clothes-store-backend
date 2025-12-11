const router = require("express").Router();
const cartController = require("../controllers/cart.controller");
const { authenticate } = require("../middlewares/auth.middleware");

router.get("/", authenticate, cartController.getMyCart);
router.post("/add", authenticate, cartController.addItem);
router.put("/update", authenticate, cartController.updateQuantity);
router.delete("/remove/:productId", authenticate, cartController.removeItem);
router.delete("/clear", authenticate, cartController.clearCart);
router.post("/merge", authenticate, cartController.mergeGuestCart);

module.exports = router;
