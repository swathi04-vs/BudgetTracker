import React, { useState, useEffect } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

function App() {
  // Transactions state (saved in localStorage)
  const [transactions, setTransactions] = useState(() => {
    const saved = localStorage.getItem("transactions");
    return saved ? JSON.parse(saved) : [];
  });

  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState("");

  useEffect(() => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
  }, [transactions]);

  // Add new expense
  const addTransaction = () => {
    if (!amount || !category || !date) return;

    const newTransaction = {
      amount: parseFloat(amount),
      category,
      date,
    };

    setTransactions([...transactions, newTransaction]);

    // clear form
    setAmount("");
    setCategory("");
    setDate("");
  };

  // Total spending
  const totalThisMonth = transactions.reduce((sum, t) => sum + t.amount, 0);

  // Prediction (average of last 3 months)
  const predictNextMonth = () => {
    const monthlyTotals = {};
    transactions.forEach((t) => {
      const month = t.date.slice(0, 7); // YYYY-MM
      monthlyTotals[month] = (monthlyTotals[month] || 0) + t.amount;
    });

    const totals = Object.values(monthlyTotals);
    if (totals.length < 3) return "Not enough data";

    const last3 = totals.slice(-3);
    const prediction = last3.reduce((a, b) => a + b, 0) / 3;

    return prediction.toFixed(2);
  };

  // Pie chart data (spending by category)
  const categoryData = transactions.reduce((acc, t) => {
    if (!acc[t.category]) acc[t.category] = 0;
    acc[t.category] += t.amount;
    return acc;
  }, {});

  const pieData = Object.keys(categoryData).map((cat) => ({
    name: cat,
    value: categoryData[cat],
  }));

  // Line chart data (spending by month)
  const monthlyTotals = {};
  transactions.forEach((t) => {
    const month = t.date.slice(0, 7); // YYYY-MM
    monthlyTotals[month] = (monthlyTotals[month] || 0) + t.amount;
  });

  const lineData = Object.keys(monthlyTotals).map((month) => ({
    month,
    total: monthlyTotals[month],
  }));

  return (
    <div style={{ padding: "20px", fontFamily: "Arial" }}>
      <h1>💰 Budget Tracker</h1>

      {/* Input Form */}
      <div style={{ marginBottom: "20px" }}>
        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />
        <input
          type="text"
          placeholder="Category (Food, Rent...)"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        />
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />
        <button onClick={addTransaction}>Add Expense</button>
      </div>

      {/* Transactions */}
      <h2>📜 Transactions</h2>
      <ul>
        {transactions.map((t, index) => (
          <li key={index}>
            {t.date} - {t.category}: ₹{t.amount}
          </li>
        ))}
      </ul>

      {/* Totals and Prediction */}
      <h2>📊 Total This Month: ₹{totalThisMonth}</h2>
      <h2>🔮 Predicted Next Month: ₹{predictNextMonth()}</h2>

      {/* Charts */}
      <h2>📊 Spending by Category</h2>
      <PieChart width={400} height={300}>
        <Pie
          data={pieData}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          outerRadius={100}
          fill="#8884d8"
          label
        >
          {pieData.map((entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={["#0088FE", "#00C49F", "#FFBB28", "#FF8042"][index % 4]}
            />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>

      <h2>📈 Monthly Spending Trend</h2>
      <LineChart width={500} height={300} data={lineData}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="month" />
        <YAxis />
        <Tooltip />
        <Legend />
        <Line type="monotone" dataKey="total" stroke="#82ca9d" />
      </LineChart>
    </div>
  );
}

export default App;
