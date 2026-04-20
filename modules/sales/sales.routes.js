const express = require("express");
const router = express.Router();

const product = require("./product.controller");
const customer = require("./customer.controller");
const transaction = require("./transaction.controller");

// Product
router.get("/products", product.getAll);
router.post("/products", product.create);
router.put("/products/:id", product.update);
router.delete("/products/:id", product.delete);

// Customer
router.get("/customers", customer.getAll);
router.post("/customers", customer.create);

// Transaksi kompleks
router.post("/transactions", transaction.createTransaction);

module.exports = router;