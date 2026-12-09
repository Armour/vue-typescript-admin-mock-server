"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getTransactions = void 0;
const { faker } = require("@faker-js/faker");
const transactionList = [];
const transactionCount = 20;
for (let i = 0; i < transactionCount; i++) {
    transactionList.push({
        orderId: faker.string.uuid(),
        status: faker.helpers.arrayElement(['success', 'pending']),
        timestamp: faker.date.past().getTime(),
        username: faker.person.fullName(),
        price: parseFloat(faker.finance.amount({ min: 1000, max: 15000, dec: 2 }))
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
