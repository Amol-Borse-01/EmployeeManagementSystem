const API = "/api/employees";

const form = document.getElementById("employeeForm");
let employeeList = [];

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const id = document.getElementById("mongoId").value;
    const employee = {
        employeeId: document.getElementById("employeeId").value.trim(),
        name: document.getElementById("name").value.trim(),
        email: document.getElementById("email").value.trim(),
        department: document.getElementById("department").value,
        designation: document.getElementById("designation").value.trim(),
        salary: Number(document.getElementById("salary").value),
        city: document.getElementById("city").value.trim(),
        gender: document.getElementById("gender").value
    };

    try {
        const response = await fetch(id ? `${API}/update/${id}` : `${API}/add`, {
            method: id ? "PUT" : "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(employee)
        });

        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to save employee.");

        alert(result.message || "Employee saved successfully.");
        resetForm();
        await loadEmployees();
    } catch (error) {
        alert(error.message);
    }
});

async function loadEmployees() {
    try {
        const response = await fetch(`${API}/all`);
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to load employees.");

        employeeList = Array.isArray(result) ? result : [];
        displayEmployees(employeeList);
        updateDashboard(employeeList);
    } catch (error) {
        console.error(error);
        document.getElementById("employeeTable").innerHTML =
            `<tr><td colspan="8">Could not load employees. Check that the server and API are running.</td></tr>`;
        document.getElementById("employeeCount").textContent = "Unavailable";
    }
}

function displayEmployees(employees) {
    const table = document.getElementById("employeeTable");
    table.innerHTML = "";

    if (!employees.length) {
        table.innerHTML = `<tr><td colspan="8">No employees found. Add your first team member above.</td></tr>`;
        return;
    }

    employees.forEach(emp => {
        const row = document.createElement("tr");

        const personCell = document.createElement("td");
        const personName = document.createElement("strong");
        personName.textContent = emp.name || "-";
        const personEmail = document.createElement("small");
        personEmail.textContent = emp.email || "";
        personEmail.style.display = "block";
        personEmail.style.color = "#94a39f";
        personEmail.style.fontWeight = "400";
        personEmail.style.marginTop = "3px";
        personCell.append(personName, personEmail);
        row.appendChild(personCell);

        [
            emp.employeeId,
            emp.department,
            emp.designation,
            emp.salary == null ? "-" : `₹${Number(emp.salary).toLocaleString("en-IN")}`,
            emp.city,
            emp.gender
        ].forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value ?? "-";
            row.appendChild(cell);
        });

        const actionCell = document.createElement("td");
        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.className = "edit-btn";
        editButton.onclick = () => editEmployee(emp._id);

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";
        deleteButton.onclick = () => deleteEmployee(emp._id);

        actionCell.append(editButton, deleteButton);
        row.appendChild(actionCell);
        table.appendChild(row);
    });
}

function updateDashboard(employees) {
    const departments = new Set(employees.map(emp => emp.department).filter(Boolean));
    const cities = new Set(employees.map(emp => emp.city).filter(Boolean));
    const totalSalary = employees.reduce((sum, emp) => sum + (Number(emp.salary) || 0), 0);
    const averageSalary = employees.length ? totalSalary / employees.length : 0;

    document.getElementById("totalEmployees").textContent = employees.length;
    document.getElementById("totalDepartments").textContent = departments.size;
    document.getElementById("totalCities").textContent = cities.size;
    document.getElementById("averageSalary").textContent =
        `₹${Math.round(averageSalary).toLocaleString("en-IN")}`;
    document.getElementById("employeeCount").textContent =
        `${employees.length} ${employees.length === 1 ? "employee" : "employees"}`;
    document.getElementById("tableSummary").textContent =
        `Showing ${employees.length} team ${employees.length === 1 ? "member" : "members"}`;
}

async function editEmployee(id) {
    try {
        const response = await fetch(`${API}/${id}`);
        const emp = await response.json();
        if (!response.ok) throw new Error(emp.message || "Unable to find employee.");

        document.getElementById("mongoId").value = emp._id;
        document.getElementById("employeeId").value = emp.employeeId || "";
        document.getElementById("name").value = emp.name || "";
        document.getElementById("email").value = emp.email || "";
        document.getElementById("department").value = emp.department || "";
        document.getElementById("designation").value = emp.designation || "";
        document.getElementById("salary").value = emp.salary ?? "";
        document.getElementById("city").value = emp.city || "";
        document.getElementById("gender").value = emp.gender || "";

        document.getElementById("submitBtn").textContent = "Save changes";
        document.getElementById("formHeading").textContent = "Update team member";
        document.getElementById("addEmployee").scrollIntoView({ behavior: "smooth" });
    } catch (error) {
        alert(error.message);
    }
}

async function deleteEmployee(id) {
    if (!confirm("Are you sure you want to delete this employee?")) return;

    try {
        const response = await fetch(`${API}/delete/${id}`, { method: "DELETE" });
        const result = await response.json();
        if (!response.ok) throw new Error(result.message || "Unable to delete employee.");

        alert(result.message || "Employee deleted successfully.");
        await loadEmployees();
    } catch (error) {
        alert(error.message);
    }
}

document.getElementById("search").addEventListener("input", function () {
    const value = this.value.toLowerCase().trim();
    const filtered = employeeList.filter(emp =>
        [emp.name, emp.employeeId, emp.department, emp.email, emp.city]
            .some(field => String(field || "").toLowerCase().includes(value))
    );
    displayEmployees(filtered);
    document.getElementById("tableSummary").textContent =
        `Showing ${filtered.length} matching ${filtered.length === 1 ? "record" : "records"}`;
});

function resetForm() {
    form.reset();
    document.getElementById("mongoId").value = "";
    document.getElementById("submitBtn").textContent = "＋ Add employee";
    document.getElementById("formHeading").textContent = "Add a team member";
}

loadEmployees();
