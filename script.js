
'use strict';

const API_BASE = 'http://localhost:4509/api/water-connections';

const $ = (id) => document.getElementById(id);
const state = { connections: [], filtered: [], busy: false, toastTimer: null };

const formFields = [
  'consumerName', 'connectionNumber', 'address', 'connectionType',
  'meterNumber', 'monthlyConsumption', 'connectionStatus'
];

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
}

function connectionId(record) {
  return record.connectionId ?? record.id ?? record.connection_id;
}

function setApiStatus(online, message) {
  $('apiStatus').textContent = message;
  $('apiStatus').parentElement.classList.toggle('offline', !online);
}

async function apiRequest(path = '', options = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers
    }
  });

  const text = await response.text();
  let data = null;

  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    const message = data && typeof data === 'object'
      ? (data.message || data.error || data.detail)
      : data;

    throw new Error(message || `Request failed (${response.status})`);
  }

  return data;
}

function normalizeRecords(data) {
  if (Array.isArray(data)) return data;
  if (data && Array.isArray(data.content)) return data.content;
  if (data && Array.isArray(data.data)) return data.data;
  if (data && Array.isArray(data.records)) return data.records;

  if (data && typeof data === 'object' && connectionId(data) != null) {
    return [data];
  }

  return [];
}

async function loadConnections(showMessage = false) {
  $('connectionsTable').innerHTML =
    '<tr><td colspan="8" class="table-message">Loading connection records...</td></tr>';

  try {
    const data = await apiRequest();

    state.connections = normalizeRecords(data);
    setApiStatus(true, 'API connected');
    renderDashboard();

    if (showMessage) {
      showToast('Connection records refreshed.');
    }
  } catch (error) {
    state.connections = [];
    renderDashboard();
    setApiStatus(false, 'API unavailable');

    $('connectionsTable').innerHTML =
      `<tr><td colspan="8" class="table-message">
      Could not load records. ${escapeHtml(error.message)}
      <br><br>Check that Spring Boot is running on port 4509.
      </td></tr>`;

    $('resultCount').textContent = 'Unable to load records';
    showToast('Unable to connect to backend.');
  }
}

function renderDashboard() {
  const records = state.connections;

  $('totalCount').textContent = records.length;

  $('activeCount').textContent = records.filter(
    r => String(r.connectionStatus).toLowerCase() === 'active'
  ).length;

  $('domesticCount').textContent = records.filter(
    r => String(r.connectionType).toLowerCase() === 'domestic'
  ).length;

  $('commercialCount').textContent = records.filter(
    r => String(r.connectionType).toLowerCase() === 'commercial'
  ).length;

  $('navCount').textContent = records.length;

  applyFilters();
}

function applyFilters() {
  const query = $('searchInput').value.trim().toLowerCase();
  const type = $('typeFilter').value.toLowerCase();
  const status = $('statusFilter').value.toLowerCase();

  state.filtered = state.connections.filter(record => {
    const text = [
      record.consumerName,
      record.connectionNumber,
      record.address,
      record.connectionType,
      record.meterNumber,
      record.connectionStatus
    ].join(' ').toLowerCase();

    return text.includes(query)
      && (!type || String(record.connectionType).toLowerCase() === type)
      && (!status || String(record.connectionStatus).toLowerCase() === status);
  });

  renderTable();
}

function initials(name) {
  return String(name || 'C')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(word => word[0] || '')
    .join('')
    .toUpperCase();
}

function renderTable() {
  const tbody = $('connectionsTable');

  if (!state.filtered.length) {
    tbody.innerHTML = `<tr><td colspan="8" class="table-message">
      ${state.connections.length
        ? 'No matching connections found.'
        : 'No connection records yet. Add your first connection.'}
      </td></tr>`;
  } else {
    tbody.innerHTML = state.filtered.map(record => {
      const id = connectionId(record);
      const name = escapeHtml(record.consumerName || 'Unnamed consumer');
      const type = String(record.connectionType || '—');
      const status = String(record.connectionStatus || 'Unknown');
      const active = status.toLowerCase() === 'active';

      return `<tr>
        <td>
          <div class="consumer-cell">
            <div class="consumer-avatar">
              ${escapeHtml(initials(record.consumerName))}
            </div>
            <div>
              <div class="consumer-name">${name}</div>
              <div class="consumer-sub">Consumer account</div>
            </div>
          </div>
        </td>
        <td>
          <span class="connection-number">
            ${escapeHtml(record.connectionNumber || '—')}
          </span>
        </td>
        <td>${escapeHtml(record.address || '—')}</td>
        <td>
          <span class="type-pill ${type.toLowerCase() === 'commercial' ? 'commercial' : ''}">
            ${escapeHtml(type)}
          </span>
        </td>
        <td>${escapeHtml(record.meterNumber || '—')}</td>
        <td>
          <span class="usage">${escapeHtml(record.monthlyConsumption ?? '0')}</span>
          <span class="consumer-sub">units</span>
        </td>
        <td>
          <span class="status-pill ${active ? '' : 'inactive'}">
            ${escapeHtml(status)}
          </span>
        </td>
        <td>
          <div class="row-actions">
            <button class="action-btn" title="Edit connection"
              aria-label="Edit ${name}"
              data-action="edit"
              data-id="${escapeHtml(id ?? '')}">✎</button>
            <button class="action-btn delete" title="Delete connection"
              aria-label="Delete ${name}"
              data-action="delete"
              data-id="${escapeHtml(id ?? '')}">⌫</button>
          </div>
        </td>
      </tr>`;
    }).join('');
  }

  $('resultCount').textContent =
    `Showing ${state.filtered.length} of ${state.connections.length} connections`;
}

function openModal(record = null) {
  $('connectionForm').reset();

  $('connectionId').value = record
    ? connectionId(record) ?? ''
    : '';

  $('modalTitle').textContent = record
    ? 'Edit connection'
    : 'Add connection';

  $('saveBtn').textContent = record
    ? 'Update connection'
    : 'Save connection';

  $('formError').textContent = '';

  formFields.forEach(field => {
    if (record && record[field] !== undefined) {
      $(field).value = record[field];
    }
  });

  $('modalBackdrop').classList.add('open');
  $('modalBackdrop').setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
  $('consumerName').focus();
}

function closeModal() {
  $('modalBackdrop').classList.remove('open');
  $('modalBackdrop').setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

function showToast(message) {
  const toast = $('toast');

  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(state.toastTimer);

  state.toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3000);
}

async function saveConnection(event) {
  event.preventDefault();

  if (state.busy) return;

  const id = $('connectionId').value;

  const payload = {
    consumerName: $('consumerName').value.trim(),
    connectionNumber: $('connectionNumber').value.trim(),
    address: $('address').value.trim(),
    connectionType: $('connectionType').value,
    meterNumber: $('meterNumber').value.trim(),
    monthlyConsumption: Number($('monthlyConsumption').value),
    connectionStatus: $('connectionStatus').value
  };

  if (
    !Number.isFinite(payload.monthlyConsumption) ||
    payload.monthlyConsumption < 0
  ) {
    $('formError').textContent =
      'Monthly consumption must be a valid non-negative number.';
    return;
  }

  state.busy = true;
  $('saveBtn').disabled = true;
  $('saveBtn').textContent = id ? 'Updating...' : 'Saving...';
  $('formError').textContent = '';

  try {
    await apiRequest(id ? `/${encodeURIComponent(id)}` : '', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(payload)
    });

    closeModal();

    showToast(
      id
        ? 'Connection updated successfully.'
        : 'Connection added successfully.'
    );

    await loadConnections();
  } catch (error) {
    $('formError').textContent =
      error.message || 'Could not save connection.';
  } finally {
    state.busy = false;
    $('saveBtn').disabled = false;
    $('saveBtn').textContent = id
      ? 'Update connection'
      : 'Save connection';
  }
}

async function deleteConnection(id) {
  if (id === '') {
    showToast('This record does not include a connection ID.');
    return;
  }

  const record = state.connections.find(
    item => String(connectionId(item)) === String(id)
  );

  const name = record?.consumerName || `connection ${id}`;

  if (!confirm(`Delete ${name}?\nThis action cannot be undone.`)) {
    return;
  }

  try {
    await apiRequest(`/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });

    showToast('Connection deleted successfully.');
    await loadConnections();
  } catch (error) {
    showToast(`Delete failed: ${error.message}`);
  }
}

$('addConnectionBtn').addEventListener('click', () => openModal());

$('closeModalBtn').addEventListener('click', closeModal);

$('cancelBtn').addEventListener('click', closeModal);

$('modalBackdrop').addEventListener('click', event => {
  if (event.target === $('modalBackdrop')) {
    closeModal();
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeModal();
  }
});

$('connectionForm').addEventListener('submit', saveConnection);

$('searchInput').addEventListener('input', applyFilters);

$('typeFilter').addEventListener('change', applyFilters);

$('statusFilter').addEventListener('change', applyFilters);

$('refreshBtn').addEventListener('click', () => loadConnections(true));

$('dashboardNav').addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

$('connectionsNav').addEventListener('click', () => {
  $('connectionsSection').scrollIntoView({ behavior: 'smooth' });
});

$('connectionsTable').addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');

  if (!button) return;

  const id = button.dataset.id;

  if (button.dataset.action === 'delete') {
    deleteConnection(id);
  }

  if (button.dataset.action === 'edit') {
    const record = state.connections.find(
      item => String(connectionId(item)) === String(id)
    );

    if (record) {
      openModal(record);
    } else {
      showToast('Could not find this connection in the loaded records.');
    }
  }
});

loadConnections();
