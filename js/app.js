const appState = {
  activePage: localStorage.getItem("beautyflow-active-page") || "home",
};
let currentAppointmentIndex = null;

const actionMessages = {
  notifications: "Você tem 3 notificações novas.",
  "view-appointment": "Abrindo atendimento de Maria Oliveira.",
  "new-appointment": "Novo agendamento.",
  "new-client": "Novo cliente.",
  "open-agenda": "Abrindo agenda.",
  "open-finance": "Abrindo financeiro.",
};

function setActivePage(page) {

  appState.activePage = page;

  localStorage.setItem("beautyflow-active-page", page);

  document.querySelectorAll(".screen").forEach((screen) => {
    screen.classList.remove("active");
  });

 const pages = {
  home: ".home-screen",
  agenda: ".agenda-screen",
  new: ".new-screen",
  clients: ".clients-screen",
  finance: ".finance-screen",
  appointment: ".appointment-details-screen"
};

  const current = document.querySelector(pages[page]);

  if (current) {
    current.classList.add("active");
  }

  document.querySelectorAll("[data-page]").forEach((item) => {

    const active = item.dataset.page === page;

    item.classList.toggle("active", active);

    item.setAttribute(
      "aria-current",
      active ? "page" : "false"
    );

  });

}

function setupBottomNavigation() {

  document.querySelectorAll("[data-page]").forEach((item) => {

    item.addEventListener("click", (e) => {

      e.preventDefault();

      const page = item.dataset.page;

      setActivePage(page);

    });

  });

}

function getToast() {

  let toast = document.querySelector(".app-toast");

  if (!toast) {

    toast = document.createElement("div");

    toast.className = "app-toast";

    document.body.appendChild(toast);

  }

  return toast;

}

function showMessage(message) {

  const toast = getToast();

  toast.textContent = message;

  toast.classList.add("is-visible");

  clearTimeout(showMessage.timer);

  showMessage.timer = setTimeout(() => {

    toast.classList.remove("is-visible");

  }, 2200);

}

function setupActionButtons() {

  document.querySelectorAll("[data-action]").forEach((button) => {

    button.addEventListener("click", () => {

      const action = button.dataset.action;

      showMessage(
        actionMessages[action] || "Em desenvolvimento."
      );

    });

  });

}

// ==========================
// AGENDAMENTOS
// ==========================

function getAppointments() {

  const appointments = JSON.parse(
    localStorage.getItem("beautyflow-appointments")
  ) || [];

  appointments.sort((a, b) => {

    const dateA =
      new Date(`${a.date} ${a.time}`);

    const dateB =
      new Date(`${b.date} ${b.time}`);

    return dateA - dateB;

  });

  return appointments;

}

function saveAppointments(data) {
  localStorage.setItem(
    "beautyflow-appointments",
    JSON.stringify(data)
  );
}
// ==========================
// SALVAR AGENDAMENTO
// ==========================

function setupAppointmentForm() {

  const saveButton = document.getElementById(
    "save-appointment"
  );

  if (!saveButton) return;

  saveButton.addEventListener("click", () => {

    const client =
      document.getElementById("client-name").value.trim();

    const procedure =
      document.getElementById("procedure").value.trim();

    const date =
      document.getElementById("appointment-date").value;

    const time =
      document.getElementById("appointment-time").value;

    const value =
      document.getElementById("appointment-value").value;

    const notes =
      document.getElementById("appointment-notes").value;

    if (!client || !procedure || !date || !time) {

      showMessage(
        "Preencha todos os campos obrigatórios."
      );

      return;
    }

    const appointments = getAppointments();

   appointments.push({
  client,
  procedure,
  date,
  time,
  value,
  notes,
  status: "Agendado"
});

    saveAppointments(appointments);

    renderAppointments();

    updateHomeAppointment();

    showMessage(
      "Agendamento salvo com sucesso!"
    );

    document.getElementById("client-name").value = "";
    document.getElementById("procedure").value = "";
    document.getElementById("appointment-date").value = "";
    document.getElementById("appointment-time").value = "";
    document.getElementById("appointment-value").value = "";
    document.getElementById("appointment-notes").value = "";

  });

}
function renderAppointments() {

  const container =
    document.getElementById("appointments-list");

  if (!container) return;

  const appointments = getAppointments();

  container.innerHTML = `
    <h2>Próximos Horários</h2>
  `;

  appointments.forEach(item => {

    container.innerHTML += `
      <div class="appointment-item">

        <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(item.client)}">

        <div>
          <h3>${item.client}</h3>
          <p>${item.procedure} • ${item.time}</p>
        </div>

        <span class="status confirm">
          Confirmado
        </span>

      </div>
    `;

  });

}
function updateHomeAppointment() {
  renderHomeAppointments();
}
// ==========================
// CLIENTES
// ==========================

function getClients() {

  return JSON.parse(
    localStorage.getItem("beautyflow-clients")
  ) || [];

}

function saveClients(data) {

  localStorage.setItem(
    "beautyflow-clients",
    JSON.stringify(data)
  );

}
function deleteClient(index) {

  const clients = getClients();

  if (index < 0 || index >= clients.length) return;

  const client = clients[index];

  if (!confirm(`Tem certeza que deseja excluir "${client.name}"?`)) {
    return;
  }

  // Exclui o cliente
  clients.splice(index, 1);

  // Salva novamente
  saveClients(clients);

  // Atualiza a lista
  renderClients();

  // Atualiza o select do agendamento
  loadClientsSelect();

  showMessage("Cliente excluído com sucesso!");

}



function initBeautyFlow() {

  setupBottomNavigation();

  setupActionButtons();

  setupAppointmentForm();

  setupClientForm();

  setupClientSearch();

  renderAppointments();

  renderHomeAppointments();

  renderClients();

  setupAppointmentDetails();

  loadClientsSelect();

  renderHomeAppointments();

  updateHomeAppointment();

  setActivePage(appState.activePage);

}

function setupClientForm() {

  const saveButton =
    document.getElementById("save-client");

  if (!saveButton) return;

  saveButton.addEventListener("click", () => {

    const name =
      document.getElementById("client-register-name").value.trim();

    const phone =
      document.getElementById("client-register-phone").value.trim();

    if (!name) {

      showMessage(
        "Digite o nome da cliente"
      );

      return;

    }

    const clients = getClients();

   clients.push({
  name,
  phone
});

  saveClients(clients);

  loadClientsSelect();

  renderClients();

    document.getElementById(
      "client-register-name"
    ).value = "";

    document.getElementById(
      "client-register-phone"
    ).value = "";

    showMessage(
      "Cliente cadastrado!"
    );

  });

}
function loadClientsSelect() {

  const select =
    document.getElementById("client-name");

  if (!select) return;

  const clients = getClients();

  console.log("Clientes carregados:", clients);

  select.innerHTML = `
    <option value="">
      Selecione uma cliente
    </option>
  `;

  clients.forEach(client => {

    select.innerHTML += `
      <option value="${client.name}">
        ${client.name}
      </option>
    `;

  });

}

document.addEventListener(
  "DOMContentLoaded",
  initBeautyFlow
);
function setupClientSearch() {

  const search =
    document.getElementById("search-client");

  if (!search) return;

  search.addEventListener("input", () => {

    const text =
      search.value.toLowerCase();

    document
      .querySelectorAll(".client-card")
      .forEach(card => {

        const name =
          card.querySelector("h3")
              .textContent
              .toLowerCase();

        if (name.includes(text)) {

          card.style.display = "flex";

        } else {

          card.style.display = "none";

        }

      });

  });

}

function setupAppointmentDetails() {

  const button = document.getElementById(
    "open-appointment-details"
  );

  const backButton = document.getElementById(
    "back-home"
  );

  if (button) {

    button.addEventListener("click", () => {

      const appointments = getAppointments();

      if (!appointments.length) {

        showMessage(
          "Nenhum agendamento encontrado."
        );

        return;
      }

      const appointment = appointments[0];

      document.getElementById(
        "detail-client"
      ).textContent = appointment.client;

      document.getElementById(
        "detail-procedure"
      ).textContent = appointment.procedure;

      document.getElementById(
        "detail-date"
      ).textContent = appointment.date;

      document.getElementById(
        "detail-time"
      ).textContent = appointment.time;

      document.getElementById(
        "detail-value"
      ).textContent =
        appointment.value || "Não informado";

      document.getElementById(
        "detail-notes"
      ).textContent =
        appointment.notes || "Sem observações";

      document.getElementById(
        "detail-status"
      ).textContent =
        appointment.status || "Agendado";

      setActivePage("appointment");

    });

  }

  if (backButton) {

    backButton.addEventListener("click", () => {

      setActivePage("home");

    });

  }

}

function renderHomeAppointments() {

  const container =
    document.getElementById(
      "home-appointments-list"
    );

  if (!container) return;

  const appointments =
    getAppointments();

  container.innerHTML = "";

  appointments.forEach((item, index) => {

    container.innerHTML += `
      <div class="home-appointment-item">

        <h3>${item.client}</h3>

        <p>${item.procedure}</p>

        <p>${item.date} • ${item.time}</p>

        <button
          class="primary-button"
          onclick="openAppointmentDetails(${index})"
        >
          Detalhes
        </button>

      </div>
    `;

  });

}

function openAppointmentDetails(index) {

  const appointments =
    getAppointments();

  const appointment =
    appointments[index];

  currentAppointmentIndex =
    index;

  document.getElementById(
    "detail-client"
  ).textContent =
    appointment.client;

  document.getElementById(
    "detail-procedure"
  ).textContent =
    appointment.procedure;

  document.getElementById(
    "detail-date"
  ).textContent =
    appointment.date;

  document.getElementById(
    "detail-time"
  ).textContent =
    appointment.time;

  document.getElementById(
    "detail-value"
  ).textContent =
    appointment.value || "Não informado";

  document.getElementById(
    "detail-notes"
  ).textContent =
    appointment.notes || "Sem observações";

  document.getElementById(
    "detail-status"
  ).textContent =
    appointment.status || "Agendado";

  setActivePage(
    "appointment"
  );

}
function deleteClient(index) {

  const client = clients[index];

  const confirmDelete = confirm(
`Tem certeza que deseja excluir este cliente?

${client.name}

Todos os atendimentos deste cliente também serão excluídos.

Esta ação não poderá ser desfeita.`
  );

  if (!confirmDelete) return;

  // Remove cliente
  clients.splice(index, 1);

  // Salva clientes
  localStorage.setItem("clients", JSON.stringify(clients));

  // Atualiza lista
  renderClients();

  alert("Cliente excluído com sucesso!");
}

// Deixa a função acessível para o onclick do HTML
window.deleteClient = deleteClient;