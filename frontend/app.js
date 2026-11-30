
// URL de API Gateway - ReservaCloud AWS
const API_URL = "https://3ryz4gnpp4.execute-api.us-east-1.amazonaws.com/reservas";

let reservas = [];
let notificationTimer;

const form = document.getElementById("reservaForm");
const table = document.getElementById("reservasTable");
const searchInput = document.getElementById("searchInput");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
const refreshBtn = document.getElementById("refreshBtn");
const searchIdBtn = document.getElementById("searchIdBtn");

// COMUNICACIÓN CON LA API
async function apiRequest(path = "", method = "GET", data = null) {
    if (!API_URL) {
        throw new Error("La URL de la API todavía no está configurada.");
    }

    const options = { method };

    if (data !== null) {
        options.headers = {
            "Content-Type": "application/json"
        };
        options.body = JSON.stringify(data);
    }

    const response = await fetch(`${API_URL}${path}`, options);
    const result = await response.json();

    if (!response.ok) {
        throw new Error(
            result.mensaje || `Error HTTP ${response.status}`
        );
    }

    return result;
}

// NOTIFICACIONES
function notify(message, type = "success") {
    const notification = document.getElementById("notification");

    clearTimeout(notificationTimer);

    notification.textContent = message;
    notification.className = `notification ${type}`;

    notificationTimer = setTimeout(() => {
        notification.classList.add("hidden");
    }, 5000);
}

// ACTUALIZAR ESTADÍSTICAS
function updateStats() {
    document.getElementById("totalReservas").textContent =
        reservas.length;

    document.getElementById("reservasActivas").textContent =
        reservas.filter(r => r.estado === "activa").length;

    document.getElementById("reservasCanceladas").textContent =
        reservas.filter(r => r.estado === "cancelada").length;
}

// MOSTRAR MENSAJE EN LA TABLA
function showTableMessage(message) {
    table.replaceChildren();

    const row = document.createElement("tr");
    const cell = document.createElement("td");

    cell.colSpan = 5;
    cell.className = "empty-state";
    cell.textContent = message;

    row.appendChild(cell);
    table.appendChild(row);
}

// CREAR CELDA DE TEXTO
function createCell(value) {
    const cell = document.createElement("td");
    cell.textContent = value ?? "";
    return cell;
}

// MOSTRAR RESERVAS
function renderReservas(items = reservas) {
    table.replaceChildren();

    if (items.length === 0) {
        showTableMessage("No se encontraron reservas.");
        return;
    }

    items.forEach(reserva => {
        const row = document.createElement("tr");

        const clientCell = document.createElement("td");
        const clientName = document.createElement("span");
        const reservationId = document.createElement("span");

        clientName.className = "client-name";
        clientName.textContent = reserva.nombre;

        reservationId.className = "reservation-id";
        reservationId.textContent = reserva.id;

        clientCell.append(clientName, reservationId);
        row.appendChild(clientCell);

        row.appendChild(createCell(reserva.fecha));
        row.appendChild(createCell(reserva.cancha));

        const statusCell = document.createElement("td");
        const status = document.createElement("span");

        status.className = "status";

        if (reserva.estado === "activa") {
            status.classList.add("status-active");
            status.textContent = "Activa";
        } else if (reserva.estado === "cancelada") {
            status.classList.add("status-cancelled");
            status.textContent = "Cancelada";
        } else {
            status.classList.add("status-other");
            status.textContent = reserva.estado || "Sin estado";
        }

        statusCell.appendChild(status);
        row.appendChild(statusCell);

        const actionCell = document.createElement("td");
        const actions = document.createElement("div");

        actions.className = "actions";

        const editButton = document.createElement("button");
        editButton.className = "btn btn-secondary";
        editButton.textContent = "Editar";
        editButton.addEventListener("click", () => {
            editReserva(reserva.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "btn btn-danger";
        deleteButton.textContent = "Eliminar";
        deleteButton.addEventListener("click", () => {
            deleteReserva(reserva.id, deleteButton);
        });

        actions.append(editButton, deleteButton);
        actionCell.appendChild(actions);
        row.appendChild(actionCell);

        table.appendChild(row);
    });
}

// GET: LISTAR RESERVAS
async function loadReservas() {
    refreshBtn.disabled = true;
    showTableMessage("Cargando reservas...");

    try {
        const result = await apiRequest();

        if (!Array.isArray(result)) {
            throw new Error("La API devolvió un formato inesperado.");
        }

        reservas = result;

        reservas.sort((a, b) =>
            String(b.creadaEn || "").localeCompare(
                String(a.creadaEn || "")
            )
        );

        updateStats();
        filterReservas();

    } catch (error) {
        showTableMessage(error.message);
        notify(error.message, "error");
    } finally {
        refreshBtn.disabled = false;
    }
}

// POST Y PUT: CREAR O ACTUALIZAR
form.addEventListener("submit", async event => {
    event.preventDefault();

    const id = document.getElementById("reservaId").value;

    const data = {
        nombre: document.getElementById("nombre").value.trim(),
        fecha: document.getElementById("fecha").value,
        cancha: document.getElementById("cancha").value,
        estado: document.getElementById("estado").value
    };

    if (!data.nombre || !data.fecha || !data.cancha) {
        notify("Completa todos los campos obligatorios.", "error");
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Guardando...";

    try {
        if (id) {
            await apiRequest(
                `/${encodeURIComponent(id)}`,
                "PUT",
                data
            );

            notify("Reserva actualizada correctamente.");
        } else {
            await apiRequest("", "POST", data);
            notify("Reserva creada correctamente.");
        }

        resetForm();
        await loadReservas();

    } catch (error) {
        notify(error.message, "error");
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent =
            document.getElementById("reservaId").value
                ? "Guardar cambios"
                : "+ Crear reserva";
    }
});

// GET: OBTENER UNA RESERVA PARA EDITAR
async function editReserva(id) {
    try {
        const reserva = await apiRequest(
            `/${encodeURIComponent(id)}`
        );

        document.getElementById("reservaId").value = reserva.id;
        document.getElementById("nombre").value = reserva.nombre;
        document.getElementById("fecha").value = reserva.fecha;

        const canchaSelect = document.getElementById("cancha");

        if (![...canchaSelect.options].some(
            option => option.value === reserva.cancha
        )) {
            canchaSelect.add(
                new Option(reserva.cancha, reserva.cancha)
            );
        }

        canchaSelect.value = reserva.cancha;
        document.getElementById("estado").value = reserva.estado;

        document.getElementById("formTitle").textContent =
            "Editar reserva";

        submitBtn.textContent = "Guardar cambios";
        cancelBtn.classList.remove("hidden");

        document.getElementById("formPanel").scrollIntoView({
            behavior: "smooth"
        });

    } catch (error) {
        notify(error.message, "error");
    }
}

// DELETE: ELIMINAR RESERVA
async function deleteReserva(id, button) {
    const confirmed = window.confirm(
        "¿Estás seguro de que deseas eliminar esta reserva?"
    );

    if (!confirmed) return;

    button.disabled = true;

    try {
        await apiRequest(
            `/${encodeURIComponent(id)}`,
            "DELETE"
        );

        if (document.getElementById("reservaId").value === id) {
            resetForm();
        }

        notify("Reserva eliminada correctamente.");
        await loadReservas();

    } catch (error) {
        notify(error.message, "error");
    } finally {
        button.disabled = false;
    }
}

// RESTABLECER FORMULARIO
function resetForm() {
    form.reset();

    document.getElementById("reservaId").value = "";

    document.getElementById("formTitle").textContent =
        "Nueva reserva";

    submitBtn.textContent = "+ Crear reserva";
    cancelBtn.classList.add("hidden");
}

// FILTRAR RESERVAS LOCALMENTE
function filterReservas() {
    const query = searchInput.value.trim().toLowerCase();

    const filtered = reservas.filter(reserva =>
        [
            reserva.nombre,
            reserva.id,
            reserva.cancha,
            reserva.estado,
            reserva.fecha
        ].some(value =>
            String(value ?? "").toLowerCase().includes(query)
        )
    );

    renderReservas(filtered);
}

// GET: CONSULTAR DIRECTAMENTE POR ID
async function searchById() {
    const id = searchInput.value.trim();

    if (!id) {
        notify("Ingresa el ID de una reserva.", "error");
        return;
    }

    searchIdBtn.disabled = true;

    try {
        const reserva = await apiRequest(
            `/${encodeURIComponent(id)}`
        );

        renderReservas([reserva]);
        notify("Reserva encontrada correctamente.");

    } catch (error) {
        showTableMessage(error.message);
        notify(error.message, "error");
    } finally {
        searchIdBtn.disabled = false;
    }
}

// EVENTOS
cancelBtn.addEventListener("click", resetForm);

refreshBtn.addEventListener("click", () => {
    searchInput.value = "";
    loadReservas();
});

searchInput.addEventListener("input", filterReservas);

searchIdBtn.addEventListener("click", searchById);

// INICIALIZACIÓN
if (API_URL) {
    loadReservas();
} else {
    showTableMessage(
        "Frontend preparado. Pendiente conexión con AWS API Gateway."
    );
}
