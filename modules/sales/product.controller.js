const db = require("../../config/db");

exports.getAll = (req, res) => {
  db.query("SELECT * FROM products", (err, result) => {
    res.json(result);
  });
};

exports.create = (req, res) => {
  const { name, price, stock } = req.body;
  db.query(
    "INSERT INTO products (name, price, stock) VALUES (?, ?, ?)",
    [name, price, stock],
    (err, result) => {
      res.json({ message: "Product added" });
    }
  );
};

exports.update = (req, res) => {
  const { id } = req.params;
  const { name, price, stock } = req.body;

  db.query(
    "UPDATE products SET name=?, price=?, stock=? WHERE id=?",
    [name, price, stock, id],
    () => {
      res.json({ message: "Updated" });
    }
  );
};

exports.delete = (req, res) => {
  const { id } = req.params;

  db.query("DELETE FROM products WHERE id=?", [id], () => {
    res.json({ message: "Deleted" });
  });
};