"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTransactions = void 0;
const mock = require("./mock-utils");
const transactionList = [];
const transactionCount = 20;
for (let i = 0; i < transactionCount; i++) {
    transactionList.push({
        orderId: mock.uuid(),
        status: mock.arrayElement(['success', 'pending']),
        timestamp: mock.pastTimestamp(),
        username: mock.fullName(),
        price: mock.amount(1000, 15000, 2)
    });
}
const getTransactions = (req, res) => {
    return res.json({
        code: 20000,
        data: {
            total: transactionList.length,
            items: transactionList
        }
    });
};
exports.getTransactions = getTransactions;
