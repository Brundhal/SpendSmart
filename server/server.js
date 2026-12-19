const expenseRoutes = require("./routes/expenses");
const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api/expenses", expenseRoutes);

// Test route
app.get("/", (req, res) => {
    res.send("SpendSmart Backend is running!");
});

// Health check
app.get("/api/health", (req, res) => {
    res.json({
        success: true,
        message: "SpendSmart API is working!"
    });
});

// Consistent JSON response for unknown routes
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: "Route not found."
    });
});

// Centralized error handling
app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && "body" in error) {
        return res.status(400).json({
            success: false,
            message: "Invalid JSON request body."
        });
    }

    if (error.name === "ValidationError") {
        const errors = Object.values(error.errors).map(validationError => validationError.message);
        return res.status(400).json({
            success: false,
            message: "Please provide valid transaction details.",
            errors
        });
    }

    if (error.name === "CastError") {
        return res.status(400).json({
            success: false,
            message: "Invalid transaction data."
        });
    }

    if (error.status >= 400 && error.status < 500) {
        const response = {
            success: false,
            message: error.message
        };

        if (Array.isArray(error.errors)) {
            response.errors = error.errors;
        }

        return res.status(error.status).json(response);
    }

    console.error("Unexpected server error:", error);
    return res.status(500).json({
        success: false,
        message: "An unexpected server error occurred."
    });
});

// Connect to MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        const PORT = process.env.PORT || 5000;

        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((error) => {
        console.error("MongoDB Connection Failed:", error.message);
    });