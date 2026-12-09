const API_URL = "/api/climbs";

const climbForm = document.getElementById("climb-form");
const climbList = document.getElementById("climb-list");
const formTitle = document.getElementById("form-title");
const saveButton = document.getElementById("save-button");
const cancelButton = document.getElementById("cancel-button");
const formMessage = document.getElementById("form-message");

let editingClimbId = null;

// Load climbs as soon as the page opens.
loadClimbs();

async function loadClimbs() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Could not load climbs.");

        const climbs = await response.json();
        renderClimbs(climbs);
        updateStats(climbs);
    } catch (error) {
        climbList.innerHTML = '<p class="empty-state">Could not connect to the server. Try refreshing.</p>';
    }
}

function renderClimbs(climbs) {
    document.getElementById("list-count").textContent =
        `${climbs.length} ${climbs.length === 1 ? "climb" : "climbs"}`;

    if (climbs.length === 0) {
        climbList.innerHTML = '<p class="empty-state">No climbs logged yet. Add your first climb above.</p>';
        return;
    }

    // Newest records first.
    climbs.sort((a, b) => new Date(b.dateLogged) - new Date(a.dateLogged));

    climbList.innerHTML = climbs.map(climb => {
        const name = escapeHtml(climb.name || "Unnamed climb");
        const type = escapeHtml(climb.climbType || "Type not specified");
        const date = formatDate(climb.dateLogged);
        const statusClass = climb.completed ? "" : "project";
        const statusText = climb.completed ? "Completed" : "Project";

        return `
            <article class="climb-card">
                <div class="grade-box">${escapeHtml(climb.grade)}</div>
                <div>
                    <p class="climb-name">${name}</p>
                    <p class="climb-meta">${type} · ${climb.attempts} attempts · ${date}</p>
                </div>
                <div class="card-right">
                    <span class="status ${statusClass}">${statusText}</span>
                    <div class="card-actions">
                        <button class="action-button" onclick="editClimb(${climb.id})">Edit</button>
                        <button class="action-button" onclick="deleteClimb(${climb.id})">Delete</button>
                    </div>
                </div>
            </article>
        `;
    }).join("");
}

function updateStats(climbs) {
    const completed = climbs.filter(climb => climb.completed).length;
    const successRate = climbs.length === 0
        ? 0
        : Math.round((completed / climbs.length) * 100);

    document.getElementById("total-count").textContent = climbs.length;
    document.getElementById("completed-count").textContent = completed;
    document.getElementById("success-rate").textContent = `${successRate}%`;
}

climbForm.addEventListener("submit", async event => {
    event.preventDefault();
    formMessage.textContent = "";

    const climbData = {
        name: document.getElementById("name").value.trim(),
        grade: document.getElementById("grade").value,
        attempts: Number(document.getElementById("attempts").value),
        completed: document.getElementById("completed").checked,
        climbType: document.getElementById("climb-type").value
    };

    const isEditing = editingClimbId !== null;
    const url = isEditing ? `${API_URL}/${editingClimbId}` : API_URL;
    const method = isEditing ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(climbData)
        });

        if (!response.ok) {
            const errorBody = await response.json().catch(() => ({}));
            throw new Error(errorBody.detail || "Please check the form and try again.");
        }

        resetForm();
        await loadClimbs();
    } catch (error) {
        formMessage.textContent = error.message;
    }
});

async function editClimb(id) {
    try {
        const response = await fetch(API_URL);
        const climbs = await response.json();
        const climb = climbs.find(item => item.id === id);
        if (!climb) return;

        editingClimbId = id;
        document.getElementById("name").value = climb.name || "";
        document.getElementById("grade").value = climb.grade;
        document.getElementById("attempts").value = climb.attempts;
        document.getElementById("completed").checked = climb.completed;
        document.getElementById("climb-type").value = climb.climbType || "";

        formTitle.textContent = "Edit climb";
        saveButton.textContent = "Save changes";
        cancelButton.classList.remove("hidden");
        formMessage.textContent = "";
        document.getElementById("name").focus();
        window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
        formMessage.textContent = "Could not load that climb for editing.";
    }
}

async function deleteClimb(id) {
    if (!confirm("Delete this climb? This cannot be undone.")) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
        if (!response.ok) throw new Error("Could not delete climb.");
        if (editingClimbId === id) resetForm();
        await loadClimbs();
    } catch (error) {
        alert(error.message);
    }
}

function resetForm() {
    climbForm.reset();
    document.getElementById("attempts").value = 1;
    editingClimbId = null;
    formTitle.textContent = "Add a climb";
    saveButton.textContent = "Add climb";
    cancelButton.classList.add("hidden");
    formMessage.textContent = "";
}

cancelButton.addEventListener("click", resetForm);

function formatDate(dateValue) {
    if (!dateValue) return "Date unknown";
    return new Date(dateValue).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric"
    });
}

// Keep user-entered text from being interpreted as HTML.
function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}
