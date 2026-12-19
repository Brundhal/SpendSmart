
const express = require("express");
const router = express.Router();
const mongoose = require("mongoose");
const Expense = require("../models/Expense");

const allowedCategories = new Set([
    "Food",
    "Travel",
    "Shopping",
    "Education",
    "Bills",
    "Entertainment",
    "Other",
    "Income"
]);

const allowedUpdateFields = new Set(["title", "amount", "category", "type", "date"]);

function validateTransaction(body, { requireAll = false } = {}) {
    const errors = [];
    const hasOwn = (field) => Object.prototype.hasOwnProperty.call(body, field);

    if (requireAll || hasOwn("title")) {
        if (typeof body.title !== "string") {
            errors.push("Transaction title must be text.");
        } else {
            const title = body.title.trim();
            if (title.length < 2) {
                errors.push("Transaction title must be at least 2 characters.");
            } else if (title.length > 100) {
                errors.push("Transaction title must be 100 characters or fewer.");
            }
        }
    }

    if (requireAll || hasOwn("amount")) {
        if (!Number.isFinite(body.amount) || body.amount <= 0) {
            errors.push("Transaction amount must be a positive number.");
        }
    }

    if (requireAll || hasOwn("category")) {
        if (typeof body.category !== "string" || !allowedCategories.has(body.category.trim())) {
            errors.push("Please provide a valid transaction category.");
        }
    }

    if (requireAll || hasOwn("type")) {
        if (!["income", "expense"].includes(body.type)) {
            errors.push("Transaction type must be either income or expense.");
        }
    }

    if (hasOwn("date")) {
        if (typeof body.date !== "string" && !(body.date instanceof Date)) {
            errors.push("Please provide a valid transaction date.");
        } else {
            const date = new Date(body.date);
            if (Number.isNaN(date.getTime())) {
                errors.push("Please provide a valid transaction date.");
            }
        }
    }

    return errors;
}

function validationError(errors) {
    const error = new Error("Please provide valid transaction details.");
    error.status = 400;
    error.errors = errors;
    return error;
}

function invalidObjectIdError() {
    const error = new Error("Invalid transaction ID.");
    error.status = 400;
    return error;
}

function missingTransactionError() {
    const error = new Error("Transaction not found.");
    error.status = 404;
    return error;
}

router.get("/", async (req, res, next) => {
    try {
        const expenses = await Expense.find().sort({ date: -1 });
        res.json(expenses);
    } catch (error) {
        next(error);
    }
});

// Add a transaction
router.post("/", async (req, res, next) => {
    try {
        const { title, amount, category, type, date } = req.body;
        const validationErrors = validateTransaction(req.body, { requireAll: true });

        if (validationErrors.length > 0) {
            throw validationError(validationErrors);
        }

        const newExpense = new Expense({
            title: title.trim(),
            amount,
            category: category.trim(),
            type,
            date
        });

        const savedExpense = await newExpense.save();
        res.status(201).json(savedExpense);
    } catch (error) {
        next(error);
    }
});

// Update a transaction
router.put("/:id", async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            throw invalidObjectIdError();
        }

        if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
            throw validationError(["Please provide transaction fields to update."]);
        }

        const unknownFields = Object.keys(req.body).filter(field => !allowedUpdateFields.has(field));
        if (unknownFields.length > 0) {
            throw validationError(["Only title, amount, category, type, and date can be updated."]);
        }

        if (Object.keys(req.body).length === 0) {
            throw validationError(["Please provide at least one transaction field to update."]);
        }

        const validationErrors = validateTransaction(req.body);
        if (validationErrors.length > 0) {
            throw validationError(validationErrors);
        }

        const updates = {};
        for (const field of allowedUpdateFields) {
            if (Object.prototype.hasOwnProperty.call(req.body, field)) {
                updates[field] = typeof req.body[field] === "string" ? req.body[field].trim() : req.body[field];
            }
        }

        const updatedExpense = await Expense.findByIdAndUpdate(
            req.params.id,
            updates,
            { new: true, runValidators: true }
        );

        if (!updatedExpense) {
            throw missingTransactionError();
        }

        res.json(updatedExpense);
    } catch (error) {
        next(error);
    }
});

// Delete a transaction
router.delete("/:id", async (req, res, next) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            throw invalidObjectIdError();
        }

        const deletedExpense = await Expense.findByIdAndDelete(req.params.id);

        if (!deletedExpense) {
            throw missingTransactionError();
        }

        res.json({ message: "Transaction deleted successfully." });
    } catch (error) {
        next(error);
    }
});

module.exports = router;
