const express = require("express");
const bodyParser = require("body-parser");

const app = express();
app.use(bodyParser.json());

const salesRoutes = require("./modules/sales/sales.routes");

app.use("/api", salesRoutes);

app.listen(3000, () => {
  console.log("Server running on port 3000");
});