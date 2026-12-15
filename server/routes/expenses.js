
const express = require("express");
const router = express.Router();
const Expense = require("../models/Expense");

// Get all transactions
router.get("/", async (req, res) => {
    try {
        const expenses = await Expense.find().sort({ date: -1 });
        res.json(expenses);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

// Add a transaction
router.post("/", async (req, res) => {
    try {
        const { title, amount, category, type, date } = req.body;

        if (
            !title?.trim() ||
            !category ||
            !["income", "expense"].includes(type) ||
            !Number.isFinite(amount) ||
            amount <= 0
        ) {
            return res.status(400).json({
                message: "Please provide valid transaction details."
            });
        }

        const newExpense = new Expense({
            title,
            amount,
            category,
            type,
            date
        });

        const savedExpense = await newExpense.save();
        res.status(201).json(savedExpense);

    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Update a transaction
router.put("/:id", async (req, res) => {
    try {
        const updatedExpense = await Expense.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );

        if (!updatedExpense) {
            return res.status(404).json({
                message: "Transaction not found."
            });
        }

        res.json(updatedExpense);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

// Delete a transaction
router.delete("/:id", async (req, res) => {
    try {
        const deletedExpense = await Expense.findByIdAndDelete(
            req.params.id
        );

        if (!deletedExpense) {
            return res.status(404).json({
                message: "Transaction not found."
            });
        }

        res.json({ message: "Transaction deleted successfully." });
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
});

module.exports = router;
