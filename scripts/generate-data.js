import fs from "fs";

const transactions = [];

for (let i = 1; i <= 1000; i++) {
  transactions.push({
    id: i,
    date: new Date().toISOString(),
    merchant: "TechCorp",
    category: "Software",
    amount: Math.floor(Math.random() * 10000),
    status: "Completed",
    description: "Sample transaction",
  });
}

fs.writeFileSync(
  "./public/transactions.json",
  JSON.stringify(transactions, null, 2)
);

console.log("transactions.json generated");