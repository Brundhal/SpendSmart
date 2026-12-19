
const mongoose = require("mongoose");

const expenseSchema = new mongoose.Schema(
    {
        title: {
            type: String,
            required: [true, "Transaction title is required."],
            trim: true,
            minlength: [2, "Transaction title must be at least 2 characters."],
            maxlength: [100, "Transaction title must be 100 characters or fewer."]
        },

        amount: {
            type: Number,
            required: [true, "Transaction amount is required."],
            min: [0.01, "Transaction amount must be greater than zero."]
        },

        category: {
            type: String,
            required: [true, "Transaction category is required."],
            trim: true,
            enum: {
                values: ["Food", "Travel", "Shopping", "Education", "Bills", "Entertainment", "Other", "Income"],
                message: "Please provide a valid transaction category."
            }
        },

        type: {
            type: String,
            enum: ["income", "expense"],
            required: [true, "Transaction type is required."]
        },

        date: {
            type: Date,
            default: Date.now,
            required: [true, "Transaction date is required."],
            validate: {
                validator: value => value instanceof Date && !Number.isNaN(value.getTime()),
                message: "Please provide a valid transaction date."
            }
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Expense", expenseSchema);
