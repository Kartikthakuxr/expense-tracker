const form = document.getElementById("form");
const list = document.getElementById("list");
const filter = document.getElementById("filter");
const clearBtn = document.getElementById("clear");
const balanceEl = document.getElementById("balance");
const incomeEl = document.getElementById("income");
const expenseEl = document.getElementById("expense");

let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

function save() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function format(value) {
  return value.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function updateSummary() {
  const income = transactions.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0);
  incomeEl.textContent = format(income);
  expenseEl.textContent = format(expense);
  balanceEl.textContent = format(income - expense);
}

function render() {
  const selected = filter.value;
  const visible = transactions.filter(t => selected === "all" || t.type === selected);
  list.innerHTML = "";
  if (visible.length === 0) {
    list.innerHTML = '<li class="empty">No transactions found</li>';
  }
  visible.forEach(t => {
    const li = document.createElement("li");
    li.className = t.type;
    const sign = t.type === "income" ? "+" : "-";
    li.innerHTML = `<div>${t.title}<small>${t.category} · ${t.date}</small></div>
      <div>${sign}${format(t.amount)} <button data-id="${t.id}" aria-label="Delete">✕</button></div>`;
    list.appendChild(li);
  });
  updateSummary();
}

form.addEventListener("submit", e => {
  e.preventDefault();
  const title = document.getElementById("title").value.trim();
  const amount = parseFloat(document.getElementById("amount").value);
  if (!title || isNaN(amount) || amount <= 0) return;
  transactions.unshift({
    id: Date.now(),
    title,
    amount,
    type: document.getElementById("type").value,
    category: document.getElementById("category").value,
    date: new Date().toLocaleDateString("en-IN")
  });
  save();
  render();
  form.reset();
});

list.addEventListener("click", e => {
  const id = e.target.dataset.id;
  if (!id) return;
  transactions = transactions.filter(t => t.id !== Number(id));
  save();
  render();
});

filter.addEventListener("change", render);

clearBtn.addEventListener("click", () => {
  if (transactions.length && confirm("Delete all transactions?")) {
    transactions = [];
    save();
    render();
  }
});

render();
