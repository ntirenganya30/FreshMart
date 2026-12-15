
const request = require("supertest");
const { test } = require("node:test");
const assert = require("node:assert");
const app = require("../server");

test("GET /api/health should return Healthy status", async () => {
    const response = await request(app).get("/api/health");

    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.body.success, true);
    assert.strictEqual(response.body.status, "Healthy");
});


test("GET /api/products should return products", async () => {
    const response = await request(app).get("/api/products");

    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.body.success, true);
    assert.ok(Array.isArray(response.body.products));
    assert.strictEqual(
        response.body.count,
        response.body.products.length
    );
});


test("POST /api/products should add a new product", async () => {
    const newProduct = {
        name: "Test Apples",
        price: 2000,
        category: "Fruits",
        quantity: 25
    };

    const response = await request(app)
        .post("/api/products")
        .send(newProduct);

    assert.strictEqual(response.status, 201);
    assert.strictEqual(response.body.success, true);
    assert.strictEqual(response.body.product.name, "Test Apples");
});


test("PUT /api/products/:id should update a product", async () => {
    const productsResponse = await request(app).get("/api/products");

    const product = productsResponse.body.products.find(
        item => item.name === "Test Apples"
    );

    assert.ok(product, "Test Apples should exist");

    const response = await request(app)
        .put(`/api/products/${product.id}`)
        .send({ price: 2500 });

    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.body.success, true);
    assert.strictEqual(Number(response.body.product.price), 2500);
});



test("DELETE /api/products/:id should delete a product", async () => {
    const productsResponse = await request(app).get("/api/products");

    const product = productsResponse.body.products.find(
        item => item.name === "Test Apples"
    );

    assert.ok(product, "Test Apples should exist");

    const response = await request(app)
        .delete(`/api/products/${product.id}`);

    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.body.success, true);
    assert.strictEqual(response.body.product.name, "Test Apples");
});


