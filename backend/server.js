
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/database");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// ===============================
// HOME ROUTE
// ===============================
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to FreshMart API",
        status: "Running",
        version: "1.0.0"
    });
});

// ===============================
// HEALTH CHECK
// ===============================
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        service: "FreshMart Backend",
        status: "Healthy"
    });
});

// ===============================
// GET ALL PRODUCTS
// ===============================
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

// ===============================
// ADD PRODUCT
// ===============================
app.post("/api/products", async (req, res) => {
    try {
        const { name, price, category, quantity } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim() ||
            typeof category !== "string" ||
            !category.trim() ||
            price === undefined ||
            !Number.isFinite(Number(price)) ||
            Number(price) < 0 ||
            (quantity !== undefined &&
                (!Number.isInteger(Number(quantity)) ||
                 Number(quantity) < 0))
        ) {
            return res.status(400).json({
                success: false,
                message: "Valid name, category, price and quantity are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO products (name, price, category, quantity)
             VALUES ($1, $2, $3, $4)
             RETURNING *`,
            [
                name.trim(),
                Number(price),
                category.trim(),
                quantity === undefined ? 0 : Number(quantity)
            ]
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

// ===============================
// UPDATE PRODUCT
// ===============================
app.put("/api/products/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);
        const { name, price, category, quantity } = req.body;

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

        if (
            (name !== undefined &&
                (typeof name !== "string" || !name.trim())) ||
            (category !== undefined &&
                (typeof category !== "string" || !category.trim())) ||
            (price !== undefined &&
                (!Number.isFinite(Number(price)) || Number(price) < 0)) ||
            (quantity !== undefined &&
                (!Number.isInteger(Number(quantity)) || Number(quantity) < 0))
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid product information"
            });
        }

        const result = await pool.query(
            `UPDATE products
             SET name = COALESCE($1, name),
                 price = COALESCE($2, price),
                 category = COALESCE($3, category),
                 quantity = COALESCE($4, quantity)
             WHERE id = $5
             RETURNING *`,
            [
                name === undefined ? null : name.trim(),
                price === undefined ? null : Number(price),
                category === undefined ? null : category.trim(),
                quantity === undefined ? null : Number(quantity),
                id
            ]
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

// ===============================
// DELETE PRODUCT
// ===============================
app.delete("/api/products/:id", async (req, res) => {
    try {
        const id = Number(req.params.id);

        if (!Number.isInteger(id) || id <= 0) {
            return res.status(400).json({
                success: false,
                message: "Invalid product ID"
            });
        }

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

        if (error.code === "23503") {
            return res.status(409).json({
                success: false,
                message: "Cannot delete product because it is linked to existing sales"
            });
        }

        res.status(500).json({
            success: false,
            message: "Failed to delete product"
        });
    }
});

// ===============================
// GET ALL CUSTOMERS
// ===============================
app.get("/api/customers", async (req, res) => {
    try {
        const result = await pool.query(
            `SELECT id, full_name, phone, loyalty_points, created_at
             FROM customers
             ORDER BY id ASC`
        );

        res.json({
            success: true,
            count: result.rows.length,
            customers: result.rows
        });
    } catch (error) {
        console.error("Get customers error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to retrieve customers"
        });
    }
});

// ===============================
// REGISTER CUSTOMER
// ===============================
app.post("/api/customers", async (req, res) => {
    try {
        const { full_name, phone } = req.body;

        if (
            typeof full_name !== "string" ||
            !full_name.trim() ||
            typeof phone !== "string" ||
            !phone.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Full name and phone are required"
            });
        }

        const result = await pool.query(
            `INSERT INTO customers (full_name, phone)
             VALUES ($1, $2)
             RETURNING id, full_name, phone, loyalty_points, created_at`,
            [full_name.trim(), phone.trim()]
        );

        res.status(201).json({
            success: true,
            message: "Customer registered successfully",
            customer: result.rows[0]
        });
    } catch (error) {
        if (error.code === "23505") {
            return res.status(409).json({
                success: false,
                message: "This phone number is already registered"
            });
        }

        console.error("Register customer error:", error.message);

        res.status(500).json({
            success: false,
            message: "Failed to register customer"
        });
    }
});

// ===============================
// START SERVER
// ===============================
if (require.main === module) {
    app.listen(PORT, "0.0.0.0", () => {
        console.log(`FreshMart API running on port ${PORT}`);
    });
}

module.exports = app;
