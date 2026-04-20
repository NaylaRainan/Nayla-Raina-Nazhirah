const db = require("../../config/db");

exports.getAll = (req, res) => {
  db.query("SELECT * FROM customers", (err, result) => {
    res.json(result);
  });
};

exports.create = (req, res) => {
  const { name, city } = req.body;
  db.query(
    "INSERT INTO customers (name, city) VALUES (?, ?)",
    [name, city],
    () => res.json({ message: "Customer added" })
  );
};