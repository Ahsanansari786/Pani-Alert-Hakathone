const STORAGE_KEY = "paniAlertDashboardData";

const defaultData = {
    tank: {
        name: "Main Water Tank",
        capacity: 1000,
        current: 750
    },
    activities: [],
    expenses: []
};

let data = loadData();
let editingExpenseId = null;


// Load Saved Data

function loadData() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

        return saved &&
            saved.tank &&
            Array.isArray(saved.activities) &&
            Array.isArray(saved.expenses)
            ? saved
            : structuredClone(defaultData);

    } catch {
        return structuredClone(defaultData);
    }
}


// Save Data

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}


// Currency Format

function money(amount) {
    return "Rs. " + Number(amount).toLocaleString("en-PK");
}


// Date Format

function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString("en-PK", {
        day: "2-digit",
        month: "short",
        year: "numeric"
    });
}


// HTML Security

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}


// Current Month Data

function currentMonthItems(items, dateField) {
    const now = new Date();

    return items.filter(item => {
        const date = new Date(item[dateField] + "T00:00:00");

        return date.getMonth() === now.getMonth() &&
            date.getFullYear() === now.getFullYear();
    });
}


// Render Tank

function renderTank() {

    const { name, capacity, current } = data.tank;

    const percent = capacity > 0
        ? Math.round((current / capacity) * 100)
        : 0;

    document.getElementById("tankNameDisplay").textContent = name;

    document.getElementById("tankCapacityDisplay").textContent =
        `${capacity.toLocaleString()} Liters`;

    document.getElementById("tankCurrentDisplay").textContent =
        `${current.toLocaleString()} Liters`;

    document.getElementById("tankEmptyDisplay").textContent =
        `${(capacity - current).toLocaleString()} Liters`;

    document.getElementById("tankPercent").textContent = `${percent}%`;

    document.getElementById("tankWater").style.height = `${percent}%`;

    document.getElementById("overviewTankPercent").textContent =
        `${percent}%`;

    document.getElementById("overviewTankBar").style.width =
        `${percent}%`;

    document.getElementById("overviewTankLitres").textContent =
        `${current.toLocaleString()} / ${capacity.toLocaleString()} Liters`;

    document.getElementById("tankStatus").textContent =
        current === 0 ? "Empty" : percent <= 20 ? "Low Water" : "Active";

    document.getElementById("tankStatus").className =
        `status ${percent <= 20 ? "pending" : "active"}`;

    document.getElementById("tankName").value = name;

    document.getElementById("tankCapacity").value = capacity;

    document.getElementById("tankCurrent").value = current;
}


// Render Overview

function renderOverview() {

    const monthActivities = currentMonthItems(
        data.activities,
        "date"
    );

    const received = monthActivities.filter(
        x => x.type === "received"
    );

    const usedToday = data.activities
        .filter(x =>
            x.type === "usage" &&
            x.date === new Date().toISOString().slice(0, 10)
        )
        .reduce((sum, x) => sum + x.litres, 0);

    const totalReceived = received.reduce(
        (sum, x) => sum + x.litres,
        0
    );

    const totalExpenses = currentMonthItems(
        data.expenses,
        "date"
    ).reduce((sum, x) => sum + x.amount, 0);


    document.getElementById("todayUsage").textContent =
        `${usedToday.toLocaleString()} L`;

    document.getElementById("totalReceived").textContent =
        `${totalReceived.toLocaleString()} L`;

    document.getElementById("monthlyExpenses").textContent =
        money(totalExpenses);


    const sourceTotal = source => received
        .filter(x => x.source === source)
        .reduce((sum, x) => sum + x.litres, 0);


    document.getElementById("governmentTotal").textContent =
        `${sourceTotal("Government Supply").toLocaleString()} L`;

    document.getElementById("tankerTotal").textContent =
        `${sourceTotal("Tanker").toLocaleString()} L`;

    document.getElementById("otherTotal").textContent =
        `${sourceTotal("Other").toLocaleString()} L`;
}


// Render Expenses

function renderExpenses() {

    const monthExpenses = currentMonthItems(
        data.expenses,
        "date"
    );

    const total = monthExpenses.reduce(
        (sum, x) => sum + x.amount,
        0
    );

    const sumCategory = categories => monthExpenses
        .filter(x => categories.includes(x.category))
        .reduce((sum, x) => sum + x.amount, 0);


    document.getElementById("expenseTotal").textContent =
        money(total);

    document.getElementById("tankerExpense").textContent =
        money(sumCategory(["Tanker Charges"]));

    document.getElementById("electricityExpense").textContent =
        money(sumCategory(["Electricity"]));

    document.getElementById("otherExpense").textContent =
        money(sumCategory([
            "Maintenance",
            "Water Bill",
            "Other"
        ]));


    const list = document.getElementById("expenseList");

    if (!data.expenses.length) {
        list.innerHTML =
            '<p class="empty-state">No expenses added yet.</p>';

        return;
    }


    list.innerHTML = [...data.expenses]
        .sort((a, b) => b.date.localeCompare(a.date))
        .map(item => `

        <div class="history-row">

            <div class="history-icon">💰</div>

            <div class="history-detail">
                <h4>${escapeHTML(item.title)}</h4>

                <p>
                    ${escapeHTML(item.category)}
                    ·
                    ${formatDate(item.date)}
                </p>
            </div>

            <strong>${money(item.amount)}</strong>

            <div class="history-actions">

                <button
                    class="small-btn edit-btn"
                    data-edit="${item.id}">
                    Edit
                </button>

                <button
                    class="small-btn delete-btn"
                    data-delete="${item.id}">
                    Delete
                </button>

            </div>

        </div>

    `).join("");
}


// Render Water Activities

function renderActivities() {

    const list = document.getElementById("historyList");

    if (!data.activities.length) {

        list.innerHTML =
            '<p class="empty-state">No activity recorded yet.</p>';

        return;
    }


    list.innerHTML = [...data.activities]
        .sort((a, b) => b.createdAt - a.createdAt)
        .map(item => {

            const isReceived = item.type === "received";

            return `

            <div class="history-row">

                <div class="history-icon">
                    ${isReceived ? "🚛" : "🚰"}
                </div>

                <div class="history-detail">

                    <h4>
                        ${isReceived
                            ? "Water Received"
                            : "Water Consumption"}
                        —
                        ${escapeHTML(item.source)}
                    </h4>

                    <p>${formatDate(item.date)}</p>

                </div>

                <strong class="${isReceived ? "positive" : "negative"}">
                    ${isReceived ? "+" : "-"}
                    ${item.litres.toLocaleString()} L
                </strong>

                <button
                    class="small-btn delete-btn"
                    data-activity-delete="${item.id}">
                    Delete
                </button>

            </div>

            `;

        }).join("");
}


// Render All Data

function renderAll() {

    renderTank();

    renderOverview();

    renderExpenses();

    renderActivities();

}


// Today's Date

document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-PK", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    });

document.getElementById("expenseDate").value =
    new Date().toISOString().slice(0, 10);


// Update Tank Form

document.getElementById("tankForm").addEventListener(
    "submit",
    event => {

        event.preventDefault();

        const capacity = Number(
            document.getElementById("tankCapacity").value
        );

        const current = Number(
            document.getElementById("tankCurrent").value
        );

        const name = document.getElementById("tankName").value.trim();


        if (
            !name ||
            capacity <= 0 ||
            current < 0 ||
            current > capacity
        ) {

            alert(
                "Please enter a valid tank name, capacity and water level."
            );

            return;
        }


        data.tank = {
            name,
            capacity,
            current
        };

        saveData();

        renderAll();

        alert("Tank information updated successfully.");

    }
);


// Water Activity Form

document.getElementById("waterForm").addEventListener(
    "submit",
    event => {

        event.preventDefault();

        const type =
            document.getElementById("activityType").value;

        const source =
            document.getElementById("waterSource").value;

        const litres =
            Number(document.getElementById("waterLitres").value);


        if (!Number.isFinite(litres) || litres <= 0) {

            alert("Please enter a valid quantity.");

            return;
        }


        if (type === "usage" && litres > data.tank.current) {

            alert(
                "Consumption cannot be greater than the available tank water."
            );

            return;
        }


        if (type === "received") {

            if (
                data.tank.current + litres >
                data.tank.capacity
            ) {

                alert(
                    "This quantity is more than the empty tank capacity. Update the tank capacity first."
                );

                return;
            }

            data.tank.current += litres;

        } else {

            data.tank.current -= litres;

        }


        data.activities.push({

            id: Date.now().toString(),

            type,

            source,

            litres,

            date: new Date().toISOString().slice(0, 10),

            createdAt: Date.now()

        });


        saveData();

        event.target.reset();

        renderAll();

    }
);


// Change Water Source Options

document.getElementById("activityType").addEventListener(
    "change",
    event => {

        const source =
            document.getElementById("waterSource");

        const received =
            event.target.value === "received";


        source.innerHTML = received

            ? `
                <option value="Tanker">Tanker</option>
                <option value="Government Supply">Government Supply</option>
                <option value="Other">Other</option>
            `

            : `
                <option value="Bathroom">Bathroom</option>
                <option value="Kitchen">Kitchen</option>
                <option value="Laundry">Laundry</option>
                <option value="Cleaning">Cleaning</option>
            `;

    }
);


// Reset Expense Form

function resetExpenseForm() {

    editingExpenseId = null;

    document.getElementById("expenseForm").reset();

    document.getElementById("expenseDate").value =
        new Date().toISOString().slice(0, 10);

    document.getElementById("expenseFormTitle").textContent =
        "Add New Expense";

    document.getElementById("expenseSubmit").textContent =
        "Save Expense";

    document.getElementById("cancelEdit").classList.add("hidden");

}


// Add / Update Expense

document.getElementById("expenseForm").addEventListener(
    "submit",
    event => {

        event.preventDefault();


        const item = {

            id: editingExpenseId || Date.now().toString(),

            title: document.getElementById("expenseTitle").value.trim(),

            category: document.getElementById("expenseCategory").value,

            amount: Number(
                document.getElementById("expenseAmount").value
            ),

            date: document.getElementById("expenseDate").value

        };


        if (
            !item.title ||
            !item.date ||
            !Number.isFinite(item.amount) ||
            item.amount <= 0
        ) {

            alert("Please complete all expense fields correctly.");

            return;
        }


        if (editingExpenseId) {

            data.expenses = data.expenses.map(x =>
                x.id === editingExpenseId ? item : x
            );

        } else {

            data.expenses.push(item);

        }


        saveData();

        resetExpenseForm();

        renderAll();

    }
);


// Cancel Expense Editing

document.getElementById("cancelEdit").addEventListener(
    "click",
    resetExpenseForm
);


// Edit / Delete Expense

document.getElementById("expenseList").addEventListener(
    "click",
    event => {

        const editId = event.target.dataset.edit;

        const deleteId = event.target.dataset.delete;


        if (editId) {

            const item = data.expenses.find(
                x => x.id === editId
            );

            if (!item) return;


            editingExpenseId = item.id;

            document.getElementById("expenseTitle").value =
                item.title;

            document.getElementById("expenseCategory").value =
                item.category;

            document.getElementById("expenseAmount").value =
                item.amount;

            document.getElementById("expenseDate").value =
                item.date;


            document.getElementById("expenseFormTitle").textContent =
                "Edit Expense";

            document.getElementById("expenseSubmit").textContent =
                "Update Expense";

            document.getElementById("cancelEdit").classList.remove(
                "hidden"
            );

            document.getElementById("expense-form").scrollIntoView({
                behavior: "smooth"
            });

        }


        if (
            deleteId &&
            confirm("Are you sure you want to delete this expense?")
        ) {

            data.expenses = data.expenses.filter(
                x => x.id !== deleteId
            );

            if (editingExpenseId === deleteId) {
                resetExpenseForm();
            }

            saveData();

            renderAll();

        }

    }
);


// Delete Water Activity

document.getElementById("historyList").addEventListener(
    "click",
    event => {

        const id = event.target.dataset.activityDelete;


        if (
            !id ||
            !confirm(
                "Delete this activity? Tank level will also be adjusted."
            )
        ) {
            return;
        }


        const item = data.activities.find(
            x => x.id === id
        );

        if (!item) return;


        data.tank.current +=
            item.type === "received"
                ? -item.litres
                : item.litres;


        data.tank.current = Math.max(
            0,
            Math.min(data.tank.capacity, data.tank.current)
        );


        data.activities = data.activities.filter(
            x => x.id !== id
        );


        saveData();

        renderAll();

    }
);


// Initial Render

renderAll();