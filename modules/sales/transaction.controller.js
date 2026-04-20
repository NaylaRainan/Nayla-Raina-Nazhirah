const db = require('../../config/db')

exports.createTransaction = async (req, res) => {
  const { items, customer_id } = req.body

  // VALIDASI
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      message: "Items harus berupa array dan tidak boleh kosong"
    })
  }

  let total = 0

  // ambil produk
  const getProduct = (id) => {
    return new Promise((resolve, reject) => {
      db.query(
        'SELECT id, price, stock FROM products WHERE id=?',
        [id],
        (err, result) => {
          if (err) return reject(err)
          resolve(result[0])
        }
      )
    })
  }

  // insert transaksi
  const insertTransaction = (customer_id, total) => {
    return new Promise((resolve, reject) => {
      db.query(
        'INSERT INTO transactions (customer_id, total) VALUES (?, ?)',
        [customer_id || null, total],
        (err, result) => {
          if (err) return reject(err)
          resolve(result.insertId)
        }
      )
    })
  }

  // insert detail
  const insertDetail = (transaction_id, product_id, qty, price) => {
    return new Promise((resolve, reject) => {
      db.query(
        'INSERT INTO transaction_details (transaction_id, product_id, qty, price) VALUES (?, ?, ?, ?)',
        [transaction_id, product_id, qty, price],
        (err) => {
          if (err) return reject(err)
          resolve()
        }
      )
    })
  }

  // update stok
  const updateStock = (product_id, qty) => {
    return new Promise((resolve, reject) => {
      db.query(
        'UPDATE products SET stock = stock - ? WHERE id=?',
        [qty, product_id],
        (err) => {
          if (err) return reject(err)
          resolve()
        }
      )
    })
  }

  try {
    db.beginTransaction(async (err) => {
      if (err) return res.status(500).send(err)

      try {
        // 🔥 HITUNG TOTAL + VALIDASI
        for (const item of items) {
          const product = await getProduct(item.product_id)

          if (!product) {
            throw new Error(`Produk ID ${item.product_id} tidak ditemukan`)
          }

          const price = Number(product.price)
          const qty = Number(item.quantity)

          if (isNaN(price) || isNaN(qty)) {
            throw new Error("Data price atau quantity tidak valid")
          }

          if (product.stock < qty) {
            throw new Error(`Stock produk ID ${item.product_id} tidak cukup`)
          }

          total += price * qty
        }

        // 🔥 INSERT TRANSAKSI
        const transactionId = await insertTransaction(customer_id, total)

        // 🔥 INSERT DETAIL + UPDATE STOCK
        for (const item of items) {
          const product = await getProduct(item.product_id)

          await insertDetail(
            transactionId,
            item.product_id,
            item.quantity,
            product.price
          )

          await updateStock(item.product_id, item.quantity)
        }

        // 🔥 COMMIT
        db.commit((err) => {
          if (err) {
            return db.rollback(() => {
              res.status(500).send(err)
            })
          }

          res.json({
            message: "Transaksi berhasil",
            transaction_id: transactionId,
            total: total
          })
        })

      } catch (error) {
        db.rollback(() => {
          res.status(400).json({
            message: error.message
          })
        })
      }
    })

  } catch (err) {
    res.status(500).send(err)
  }
}