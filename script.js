let expenses = JSON.parse(localStorage.getItem("expenses")) || [];

const ctx = document.getElementById('expenseChart').getContext('2d');
let chart;

function renderExpenses(filteredExpenses = null) {
  const list = document.getElementById("expensesList");
  list.innerHTML = "";
  const data = filteredExpenses || expenses;
  let total = 0;
  const categoryTotals = { Food:0, Transport:0, Shopping:0, Others:0 };

  data.forEach((exp, index) => {
    total += exp.amount;
    categoryTotals[exp.category] += exp.amount;

    const li = document.createElement("li");
    li.innerHTML = `
      <span>${exp.desc} - $${exp.amount.toFixed(2)} (${exp.date}) 
        <span class="expense-badge ${exp.category} ${exp.recurring ? 'Recurring' : ''}">${exp.category}</span>
      </span>
      <span>
        <button onclick="editExpense(${index})" ${exp.recurring ? 'disabled' : ''}>Edit</button>
        <button onclick="deleteExpense(${index})" ${exp.recurring ? 'disabled' : ''}>Delete</button>
      </span>
    `;
    list.appendChild(li);
  });

  document.getElementById("totalExpense").textContent = total.toFixed(2);
  updateChart(categoryTotals);
}

function addExpense() {
  const desc = document.getElementById("descInput").value.trim();
  const amount = parseFloat(document.getElementById("amountInput").value);
  const category = document.getElementById("categorySelect").value;
  const date = document.getElementById("dateInput").value;
  const recurring = document.getElementById("recurringCheckbox").checked;

  if (!desc) { alert("Please enter a description."); return; }
  if (!date) { alert("Please select a date."); return; }
  if (isNaN(amount) || amount <= 0) { alert("Please enter a valid amount."); return; }

  expenses.push({ desc, amount, category, date, recurring });
  saveExpenses();
  renderExpenses();

  document.getElementById("descInput").value = "";
  document.getElementById("amountInput").value = "";
  document.getElementById("dateInput").value = "";
  document.getElementById("recurringCheckbox").checked = false;
}

function editExpense(index) {
  const exp = expenses[index];
  const newDesc = prompt("Edit description:", exp.desc);
  const newAmount = parseFloat(prompt("Edit amount:", exp.amount));
  const newCategory = prompt("Edit category:", exp.category);
  const newDate = prompt("Edit date (YYYY-MM-DD):", exp.date);

  if (newDesc && !isNaN(newAmount) && newAmount > 0 && newCategory && newDate) {
    expenses[index] = { ...exp, desc: newDesc, amount: newAmount, category: newCategory, date: newDate };
    saveExpenses();
    renderExpenses();
  }
}

function deleteExpense(index) {
  expenses.splice(index, 1);
  saveExpenses();
  renderExpenses();
}

function saveExpenses() {
  localStorage.setItem("expenses", JSON.stringify(expenses));
}

function updateChart(categoryTotals) {
  const data = {
    labels: Object.keys(categoryTotals),
    datasets: [{
      label: 'Category Expenses',
      data: Object.values(categoryTotals),
      backgroundColor: ['#28a745','#ffc107','#17a2b8','#6c757d'],
    }]
  };

  if(chart) chart.destroy();
  chart = new Chart(ctx, {
    type: 'pie',
    data: data,
    options: {
      responsive: true,
      plugins: { legend: { position: 'bottom' } }
    }
  });
}

function filterExpenses() {
  const cat = document.getElementById("filterCategory").value;
  const date = document.getElementById("filterDate").value;

  let filtered = expenses;
  if (cat !== "All") filtered = filtered.filter(e => e.category === cat);
  if (date) filtered = filtered.filter(e => e.date === date);

  renderExpenses(filtered);
}

function clearFilter() {
  document.getElementById("filterCategory").value = "All";
  document.getElementById("filterDate").value = "";
  renderExpenses();
}

document.addEventListener("DOMContentLoaded", () => renderExpenses());

/* Optional Dark Mode */
function toggleDarkMode() {
  document.body.classList.toggle("dark-mode");
}
