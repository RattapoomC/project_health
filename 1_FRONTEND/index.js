const BASE_URL = "http://localhost:8000";

let chart;
let goal = null;

window.onload = async () => {
    loadGoal();
    await loadData();
};

function goHome() {
    document.getElementById("healthForm").reset();
}


function toggleGoal() {
    const box = document.getElementById("goalBox");
    box.style.display = box.style.display === "none" ? "block" : "none";
}

function saveGoal() {
    const weight = document.getElementById("goalWeight").value;
    const date = document.getElementById("goalDate").value;

    if (!weight || !date) {
        alert("Please fill goal");
        return;
    }

    goal = {
        weight: Number(weight),
        date: date
    };

    localStorage.setItem("goal", JSON.stringify(goal));

    loadData();
}

function loadGoal() {
    const stored = localStorage.getItem("goal");
    if (stored) {
        goal = JSON.parse(stored);
    }
}


async function addRecord() {
    const data = {
        date: document.getElementById("date").value,
        weight: document.getElementById("weight").value,
        calories: document.getElementById("calories").value,
        exercise: document.getElementById("exercise").value,
        note: document.getElementById("note").value
    };

    await fetch(`${BASE_URL}/records`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(data)
    });

    loadData();
}

async function loadData() {
    const res = await fetch(`${BASE_URL}/records`);
    const data = await res.json();

    renderList(data);
    renderChart(data);
}

function renderList(data) {
    let html = "";

    data.forEach(item => {
        html += `
        <div class="record">

            <div class="record-main">
                <div class="record-text">
                    <b>${item.date.split("T")[0]}</b> - ${item.weight}kg - ${item.calories}cal
                </div>

                <div class="actions">
                    <button class="toggle-btn" onclick="toggleDetail(${item.id})">▼</button>
                    <button class="delete-btn" onclick="deleteRecord(${item.id})">Delete</button>
                </div>
            </div>

            <div class="record-detail" id="detail-${item.id}" style="display:none;">
                <div>Exercise: ${item.exercise || "-"}</div>
                <div>Note: ${item.note || "-"}</div>
            </div>

        </div>
        `;
    });

    document.getElementById("records").innerHTML = html;
}

function toggleDetail(id) {
    const el = document.getElementById(`detail-${id}`);

    if (el.style.display === "none") {
        el.style.display = "block";
    } else {
        el.style.display = "none";
    }
}

async function deleteRecord(id) {
    if (!confirm("Delete this record?")) return;

    await fetch(`${BASE_URL}/records/${id}`, {
        method: "DELETE"
    });

    loadData();
}

function renderChart(data) {
    const labels = data.map(item => item.date.split("T")[0]);
    const weights = data.map(item => item.weight);

    datasets: [
  {
    label: 'Weight',
    data: weights
  },
  {
    label: 'Goal',
    data: labels.map(() => goalWeight),
    borderDash: [5,5]
  }
]

    const ctx = document.getElementById("myChart");

    if (chart) chart.destroy();

    let datasets = [
        {
            label: 'Weight',
            data: weights,
            borderColor: '#89d3b0',
            backgroundColor: 'rgba(27, 83, 81, 0.2)',
            tension: 0.3
        }
    ];

    if (goal) {
        datasets.push({
            label: 'Goal',
            data: Array(labels.length).fill(goal.weight),
            borderColor: 'rgba(100, 255, 183, 0.7)',
            borderDash: [5, 5],
            tension: 0
        });
    }

    chart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: datasets
        }
    });
}