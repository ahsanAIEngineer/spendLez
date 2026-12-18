const navLinks = document.querySelectorAll(".nav-link");
const pages = document.querySelectorAll(".page");
const heading = document.getElementById("page-heading");

// Navigation
function showPage(pageName) {
    pages.forEach(page => page.classList.remove("active"));
    navLinks.forEach(link => link.classList.remove("active"));

    const targetPage = document.getElementById(pageName);
    if (targetPage) targetPage.classList.add("active");

    const activeLink = document.querySelector(`.nav-link[data-page="${pageName}"]`);
    if (activeLink) activeLink.classList.add("active");

    const titles = {
        dashboard: "Dashboard",
        transactions: "Transactions",
        budgets: "Budgets",
        reports: "Reports",
        insights: "AI Insights",
        settings: "Settings"
    };

    heading.textContent = titles[pageName] || "Dashboard";
    window.scrollTo({ top: 0, behavior: "smooth" });
}

navLinks.forEach(link => {
    link.addEventListener("click", function(e) {
        e.preventDefault();
        showPage(this.dataset.page);
    });
});

document.querySelectorAll("[data-go]").forEach(button => {
    button.addEventListener("click", () => showPage(button.dataset.go));
});

// Modal controls
const modal = document.getElementById("transaction-modal");
const openModal = () => modal.classList.add("show");
const closeModal = () => modal.classList.remove("show");

document.getElementById("open-modal").onclick = openModal;
document.getElementById("close-modal").onclick = closeModal;
modal.addEventListener("click", e => {
    if (e.target === modal) closeModal();
});
document.addEventListener("keydown", e => {
    if (e.key === "Escape") closeModal();
});

// Transaction data
let totalIncome = 120000;
let totalExpenses = 34500;
let balance = 85500;

let transactions = [
    { name: "Monthly Salary", category: "Income", date: "18 Dec 2026", amount: 120000, type: "income" },
    { name: "Grocery Shopping", category: "Food", date: "16 Dec 2026", amount: 12000, type: "expense" },
    { name: "Internet Bill", category: "Bills", date: "14 Dec 2026", amount: 3500, type: "expense" }
];

function formatMoney(amount) {
    return "Rs. " + Number(amount).toLocaleString("en-PK");
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
    })[char]);
}

function updateSummary() {
    document.getElementById("income").textContent = formatMoney(totalIncome);
    document.getElementById("expenses").textContent = formatMoney(totalExpenses);
    document.getElementById("balance").textContent = formatMoney(balance);
    document.getElementById("savings").textContent = formatMoney(totalIncome - totalExpenses);
}

function renderTransactions() {
    const recentList = document.getElementById("transaction-list");
    const allList = document.getElementById("all-transactions");

    recentList.innerHTML = "";
    allList.innerHTML = "";

    transactions.forEach((transaction, index) => {
        const sign = transaction.type === "income" ? "+" : "-";
        const color = transaction.type === "income" ? "positive" : "negative";

        const row = `
            <tr>
                <td><strong>${escapeHTML(transaction.name)}</strong></td>
                <td><span class="cat-badge">${escapeHTML(transaction.category)}</span></td>
                <td>${transaction.date}</td>
                <td class="${color}">${sign} ${formatMoney(transaction.amount)}</td>
                <td><span class="status">Completed</span></td>
            </tr>
        `;

        allList.insertAdjacentHTML("beforeend", row);
        if (index < 5) recentList.insertAdjacentHTML("beforeend", row);
    });
}

// Add transaction
document.getElementById("transaction-form").addEventListener("submit", e => {
    e.preventDefault();

    const name = document.getElementById("transaction-name").value.trim();
    const amount = Number(document.getElementById("transaction-amount").value);
    const type = document.getElementById("transaction-type").value;
    const category = document.getElementById("transaction-category").value;

    if (!name || !Number.isFinite(amount) || amount <= 0) return;

    const date = new Date().toLocaleDateString("en-GB", {
        day: "2-digit", month: "short", year: "numeric"
    });

    transactions.unshift({ name, amount, type, category, date });

    if (type === "income") {
        totalIncome += amount;
        balance += amount;
    } else {
        totalExpenses += amount;
        balance -= amount;
    }

    updateSummary();
    renderTransactions();

    e.target.reset();
    closeModal();
});

// Cash flow chart
const cashCanvas = document.getElementById("cashFlowChart");
const cashCtx = cashCanvas.getContext("2d");
const incomeGradient = cashCtx.createLinearGradient(0, 0, 0, 260);
incomeGradient.addColorStop(0, "rgba(91, 80, 230, 0.22)");
incomeGradient.addColorStop(1, "rgba(91, 80, 230, 0.0)");

new Chart(cashCtx, {
    type: "line",
    data: {
        labels: ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
        datasets: [
            {
                label: "Income",
                data: [65000, 75000, 70000, 90000, 100000, 120000],
                borderColor: "#5b50e6",
                backgroundColor: incomeGradient,
                borderWidth: 2.5,
                pointBackgroundColor: "#fff",
                pointBorderColor: "#5b50e6",
                pointBorderWidth: 2,
                pointRadius: 3.5,
                pointHoverRadius: 6,
                fill: true,
                tension: 0.4
            },
            {
                label: "Expenses",
                data: [30000, 35000, 28000, 42000, 38000, 34500],
                borderColor: "#f59e0b",
                backgroundColor: "transparent",
                borderWidth: 2.5,
                pointBackgroundColor: "#fff",
                pointBorderColor: "#f59e0b",
                pointBorderWidth: 2,
                pointRadius: 3.5,
                pointHoverRadius: 6,
                tension: 0.4
            }
        ]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: "index", intersect: false },
        plugins: {
            legend: {
                position: "bottom",
                labels: { usePointStyle: true, padding: 16, font: { family: "Inter", size: 12 } }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                border: { display: false },
                grid: { color: "#f1f5f9" },
                ticks: { color: "#94a3b8", font: { family: "Inter", size: 11 } }
            },
            x: {
                border: { display: false },
                grid: { display: false },
                ticks: { color: "#94a3b8", font: { family: "Inter", size: 11 } }
            }
        }
    }
});

// Reports chart
new Chart(document.getElementById("reportChart"), {
    type: "bar",
    data: {
        labels: ["Food", "Transport", "Shopping", "Bills", "Other"],
        datasets: [{
            label: "Expenses (Rs.)",
            data: [12000, 8500, 7000, 3500, 3500],
            backgroundColor: ["#5b50e6", "#3b82f6", "#f59e0b", "#10b981", "#94a3b8"],
            borderRadius: 10,
            barPercentage: 0.55
        }]
    },
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            y: {
                beginAtZero: true,
                border: { display: false },
                grid: { color: "#f1f5f9" },
                ticks: { color: "#94a3b8", font: { family: "Inter", size: 11 } }
            },
            x: {
                border: { display: false },
                grid: { display: false },
                ticks: { color: "#64748b", font: { family: "Inter", size: 12 } }
            }
        }
    }
});

// Demo AI insight
document.getElementById("insight-btn").addEventListener("click", () => {
    document.getElementById("insight-result").textContent =
        "Demo analysis: Your current expenses are " +
        formatMoney(totalExpenses) +
        ". Your remaining balance is " + formatMoney(balance) +
        ". Connect your AI backend to generate real personalized insights.";
});

updateSummary();
renderTransactions();
