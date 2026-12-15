
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/database");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Home route
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to FreshMart API",
        status: "Running",
        version: "1.0.0"
    });
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        service: "FreshMart Backend",
        status: "Healthy"
    });
});

// Products from PostgreSQL
app.get("/api/products", async (req, res) => {
    try {
        const result = await pool.query(
            "SELECT * FROM products ORDER BY id ASC"
        );

        res.json({
            success: true,
            count: result.rows.length,
            products: result.rows
        });
    } catch (error) {
        console.error("Products error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve products"
        });
    }
});



// Add a new product
app.post("/api/products", async (req, res) => {
    try {
        const { name, price, category, quantity } = req.body;

        if (!name || price === undefined || !category) {
            return res.status(400).json({
                success: false,
                message: "Name, price and category are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO products (name, price, category, quantity)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [name, price, category, quantity ?? 0]
        );

        res.status(201).json({
            success: true,
            message: "Product added successfully",
            product: result.rows[0]
        });
    } catch (error) {
        console.error("Add product error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to add product"
        });
    }
});



 // Update an existing product
app.put("/api/products/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { name, price, category, quantity } = req.body;

        const result = await pool.query(
            `UPDATE products
             SET name = COALESCE($1, name),
                 price = COALESCE($2, price),
                 category = COALESCE($3, category),
                 quantity = COALESCE($4, quantity)
             WHERE id = $5
             RETURNING *`,
            [name ?? null, price ?? null, category ?? null, quantity ?? null, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.json({
            success: true,
            message: "Product updated successfully",
            product: result.rows[0]
        });
    } catch (error) {
        console.error("Update product error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to update product"
        });
    }
});


 // Delete a product
app.delete("/api/products/:id", async (req, res) => {
    try {
        const { id } = req.params;

        const result = await pool.query(
            "DELETE FROM products WHERE id = $1 RETURNING *",
            [id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Product not found"
            });
        }

        res.json({
            success: true,
            message: "Product deleted successfully",
            product: result.rows[0]
        });
    } catch (error) {
        console.error("Delete product error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to delete product"
        });
    }
});

if (require.main === module) {
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`FreshMart API running on port ${PORT}`);
    });
}

module.exports = app;