// User State
let currentUser = null;
const API_BASE = '/api';

// DOM Elements
const _id = id => document.getElementById(id);

// Sections
const sections = {
    login: _id('login-section'),
    student: _id('student-section'),
    admin: _id('admin-section'),
    worker: _id('worker-section')
};

// Top Bar Elements
const userInfo = _id('user-info');
const userName = _id('user-name');
const userRole = _id('user-role');

// Event Listeners on Load
document.addEventListener('DOMContentLoaded', initApp);

// Global Dropdown logic
window.addEventListener('click', function (e) {
    const avatar = _id('profile-avatar');
    const dropdown = _id('profile-dropdown');

    // Close dropdown if clicked outside of avatar and dropdown
    if (dropdown && avatar && dropdown.style.display === 'flex') {
        if (!avatar.contains(e.target) && !dropdown.contains(e.target)) {
            dropdown.style.display = 'none';
        }
    }
});

function toggleProfileDropdown(e) {
    if (e) e.stopPropagation();
    const dropdown = _id('profile-dropdown');
    if (!dropdown) return;

    if (dropdown.style.display === 'none' || dropdown.style.display === '') {
        dropdown.style.display = 'flex';
    } else {
        dropdown.style.display = 'none';
    }
}

function initApp() {

    // Auth Actions
    const loginForms = document.querySelectorAll('.login-form');
    if (loginForms.length > 0) {
        loginForms.forEach(form => form.addEventListener('submit', handleLogin));
    } else if (_id('login-form')) {
        _id('login-form').addEventListener('submit', handleLogin);
    }

    _id('logout-btn').addEventListener('click', handleLogout);

    if (_id('show-register')) {
        _id('show-register').addEventListener('click', (e) => {
            e.preventDefault();
            if (_id('login-card')) _id('login-card').style.display = 'none';
            if (_id('login-cards-wrapper')) _id('login-cards-wrapper').style.display = 'none';
            _id('register-card').style.display = 'block';
            _id('register-card').style.animation = 'fadeIn 0.3s ease';
        });
    }

    if (_id('show-login')) {
        _id('show-login').addEventListener('click', (e) => {
            e.preventDefault();
            _id('register-card').style.display = 'none';
            if (_id('login-card')) _id('login-card').style.display = 'block';
            if (_id('login-cards-wrapper')) _id('login-cards-wrapper').style.display = 'block';
        });
    }

    // New Registration Tabs Logic
    const regTabs = document.querySelectorAll('.tab-btn');
    if (regTabs.length > 0) {
        regTabs.forEach(tab => {
            tab.addEventListener('click', (e) => {
                // Remove active classes
                regTabs.forEach(t => {
                    t.classList.remove('active');
                    t.style.borderBottomColor = 'transparent';
                    t.style.color = 'var(--text-secondary)';
                });

                // Add active to clicked
                e.target.classList.add('active');
                e.target.style.borderBottomColor = 'var(--primary-color)';
                e.target.style.color = 'var(--primary-color)';

                // Hide all form sections
                document.querySelectorAll('.register-form-section').forEach(f => f.style.display = 'none');

                // Show target form
                const targetId = e.target.dataset.target;
                const targetForm = _id(targetId);
                if (targetForm) {
                    targetForm.style.display = 'block';
                    targetForm.style.animation = 'fadeIn 0.3s ease';
                }
            });
        });
    }

    // Attach submit listener to all registration forms
    document.querySelectorAll('.register-form-section').forEach(form => {
        form.addEventListener('submit', handleRegister);
    });

    // Toggle Password Visibility
    const togglePasswordBtns = document.querySelectorAll('.toggle-password');
    if (togglePasswordBtns.length > 0) {
        togglePasswordBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                const targetBtn = e.currentTarget;
                const targetId = targetBtn.dataset.target;
                const passwordInput = _id(targetId);
                if (passwordInput) {
                    if (passwordInput.type === 'password') {
                        passwordInput.type = 'text';
                        targetBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="eye-off-icon"><path d="M9.88 9.88a3 3 0 1 0 4.24 4.24"/><path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68"/><path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61"/><line x1="2" y1="2" x2="22" y2="22"/></svg>';
                    } else {
                        passwordInput.type = 'password';
                        targetBtn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="eye-icon"><path d="M2.062 12.348a1 1 0 0 1 0-.696 10.75 10.75 0 0 1 19.876 0 1 1 0 0 1 0 .696 10.75 10.75 0 0 1-19.876 0"/><circle cx="12" cy="12" r="3"/></svg>';
                    }
                }
            });
        });
    }

    // Student Dashboard Actions
    if (_id('btn-new-complaint')) {
        _id('btn-new-complaint').addEventListener('click', () => {
            _id('new-complaint-form').style.display = 'block';
            _id('new-complaint-form').style.animation = 'fadeIn 0.3s ease';
            _id('btn-new-complaint').style.display = 'none';
        });

        _id('btn-cancel-complaint').addEventListener('click', () => {
            _id('new-complaint-form').style.display = 'none';
            _id('btn-new-complaint').style.display = 'inline-flex';
            _id('complaint-form').reset();
        });

        _id('complaint-form').addEventListener('submit', handleCreateComplaint);
    }

    // Check if user is already logged in securely (simple version for demo)
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
        currentUser = JSON.parse(storedUser);
        updateUI();
    }
}

function showSection(sectionName) {
    Object.values(sections).forEach(sec => {
        if (sec) sec.style.display = 'none';
    });
    if (sections[sectionName]) {
        sections[sectionName].style.display = 'block';
        sections[sectionName].style.animation = 'fadeIn 0.4s ease';
    }
}

function updateUI() {
    if (!currentUser) {
        userInfo.style.display = 'none';
        showSection('login');
        return;
    }

    // Update Header
    // UI Update
    userName.textContent = currentUser.full_name;
    userRole.textContent = currentUser.role.replace('admin_', 'Admin ').toUpperCase();

    // Set Avatar Initials
    const nameParts = currentUser.full_name.split(' ');
    let init = '';
    if (nameParts.length >= 2) init = nameParts[0][0] + nameParts[1][0];
    else if (nameParts.length === 1) init = nameParts[0].substring(0, 2);
    if (_id('profile-avatar')) _id('profile-avatar').textContent = init.toUpperCase();

    userInfo.style.display = 'flex';
    userInfo.style.alignItems = 'center';
    userInfo.style.gap = '1rem';

    // Route to proper dashboard
    if (currentUser.role === 'student' || currentUser.role === 'faculty') {
        showSection('student');
        loadStudentData();
    } else if (currentUser.role.startsWith('admin')) {
        showSection('admin');
        loadAdminData();
    } else if (currentUser.role === 'worker') {
        showSection('worker');
        loadWorkerData();
    }
}

async function handleLogin(e) {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector('button');
    const originalText = btn.innerHTML;
    btn.innerHTML = '<span class="spinner"></span> Logging in...';
    btn.disabled = true;

    let un, pw;
    if (form.id === 'login-form') {
        un = _id('username').value;
        pw = _id('password').value;
    } else {
        un = form.querySelector('input[name="username"]').value;
        pw = form.querySelector('input[name="password"]').value;
    }

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username: un, password: pw })
        });

        const data = await response.json();

        if (response.ok) {
            currentUser = data.user;
            localStorage.setItem('user', JSON.stringify(currentUser));
            updateUI();
            _id('login-error').style.display = 'none';
        } else {
            _id('login-error').textContent = data.error || 'Login failed';
            _id('login-error').style.display = 'block';
        }
    } catch (err) {
        _id('login-error').textContent = 'Cannot connect to server.';
        _id('login-error').style.display = 'block';
    } finally {
        btn.innerHTML = originalText || 'Sign In';
        btn.disabled = false;
    }
}

function handleLogout() {
    currentUser = null;
    localStorage.removeItem('user');
    updateUI();
}

async function handleRegister(e) {
    e.preventDefault();
    const form = e.target;
    const btn = form.querySelector('button');
    const originalText = btn.innerHTML;
    btn.innerHTML = 'Registering...';
    btn.disabled = true;

    // Determine the user role based on the hidden input in the submitted form
    const formId = form.id;
    let payload = {};

    if (formId === 'reg-student') {
        payload = {
            username: _id('rs-username').value,
            full_name: _id('rs-fullname').value,
            email: _id('rs-email').value,
            role: _id('rs-role').value,
            department_or_block: _id('rs-dept').value,
            password: _id('rs-password').value
        };
    } else if (formId === 'reg-admin') {
        payload = {
            username: _id('ra-username').value,
            full_name: _id('ra-fullname').value,
            email: _id('ra-email').value,
            role: _id('ra-role').value,
            department_or_block: '', // Not strictly needed for admin in current DB schema
            password: _id('ra-password').value
        };
    } else if (formId === 'reg-worker') {
        payload = {
            username: _id('rw-username').value,
            full_name: _id('rw-fullname').value,
            email: _id('rw-email').value,
            role: _id('rw-role').value,
            department_or_block: _id('rw-trade').value, // Use dept logic to store trade
            password: _id('rw-password').value
        };
    }

    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        const data = await response.json();

        if (response.ok) {
            _id('register-error').style.display = 'none';
            _id('register-success').textContent = 'Registration successful! You can now log in.';
            _id('register-success').style.display = 'block';
            form.reset();

            // Auto switch to login after 2 seconds
            setTimeout(() => {
                _id('show-login').click();
                _id('register-success').style.display = 'none';
            }, 2000);
        } else {
            _id('register-error').textContent = data.error || 'Registration failed';
            _id('register-error').style.display = 'block';
            _id('register-success').style.display = 'none';
        }
    } catch (err) {
        _id('register-error').textContent = 'Cannot connect to server.';
        _id('register-error').style.display = 'block';
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
}

// Data Loaders
let allStudentComplaints = [];

async function loadStudentData() {
    const list = _id('student-complaints-list');
    list.innerHTML = '<p class="text-secondary">Loading your complaints...</p>';

    try {
        const res = await fetch(`${API_BASE}/complaints/my/${currentUser.id}`);
        const data = await res.json();

        if (res.ok) {
            allStudentComplaints = data.complaints;

            // Update Statistics
            const total = allStudentComplaints.length;
            const submitted = allStudentComplaints.filter(c => c.status === 'submitted').length;
            const inProgress = allStudentComplaints.filter(c => c.status === 'in_progress' || c.status === 'assigned').length;
            const resolved = allStudentComplaints.filter(c => c.status === 'resolved' || c.status === 'verified').length;

            if (_id('stat-total')) _id('stat-total').textContent = total;
            if (_id('stat-submitted')) _id('stat-submitted').textContent = submitted;
            if (_id('stat-progress')) _id('stat-progress').textContent = inProgress;
            if (_id('stat-resolved')) _id('stat-resolved').textContent = resolved;

            if (data.complaints.length === 0) {
                list.innerHTML = '<div class="glass-panel" style="padding: 2rem; text-align: center;"><p>You have no active complaints.</p></div>';
                return;
            }

            // We no longer need the modal close listener here so we removed it.

            list.innerHTML = data.complaints.map(c => `
                <div class="glass-panel" style="padding: 1.5rem; transition: transform 0.2s, box-shadow 0.2s; overflow: hidden;" id="sc-card-${c.id}">
                    <div style="display: flex; justify-content: space-between; align-items: center; cursor: pointer;" onclick="toggleComplaintDetails(${c.id})">
                        <div>
                            <h4 style="margin-bottom: 0.25rem;">${c.category} Issue <span style="color: var(--text-secondary); font-size: 0.875rem; font-weight: normal;">#${c.id}</span></h4>
                            <p style="color: var(--text-secondary); font-size: 0.875rem;">${c.location_block} • ${new Date(c.created_at).toLocaleDateString()}</p>
                        </div>
                        <div style="display: flex; align-items: center; gap: 1rem;">
                            <span style="padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 0.75rem; font-weight: 500; background: ${c.status === 'resolved' ? 'rgba(34,197,94,0.1)' : c.status === 'in_progress' ? 'rgba(245,158,11,0.1)' : 'rgba(0,0,0,0.05)'}; color: ${c.status === 'resolved' ? 'var(--success)' : c.status === 'in_progress' ? 'var(--warning)' : 'var(--text-primary)'}; border: 1px solid ${c.status === 'resolved' ? 'rgba(34,197,94,0.2)' : c.status === 'in_progress' ? 'rgba(245,158,11,0.2)' : 'var(--border-color)'};">
                                ${c.status.toUpperCase()}
                            </span>
                            <span id="sc-icon-${c.id}" style="font-size: 1rem; color: var(--text-secondary); transition: transform 0.3s ease;">▼</span>
                        </div>
                    </div>
                    
                    <!-- Expandable Details Section -->
                    <div id="sc-details-${c.id}" style="display: none; margin-top: 1.5rem; padding-top: 1.5rem; border-top: 1px solid var(--border-color); animation: fadeIn 0.3s ease-in-out;">
                        <div style="margin-bottom: 1.5rem; display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                            <div>
                                <span style="font-size: 0.75rem; color: var(--text-secondary); display: block; margin-bottom: 0.25rem;">Type</span>
                                <strong style="font-size: 0.9rem;">${c.type.charAt(0).toUpperCase() + c.type.slice(1)}</strong>
                            </div>
                            <div>
                                <span style="font-size: 0.75rem; color: var(--text-secondary); display: block; margin-bottom: 0.25rem;">Room/Location</span>
                                <strong style="font-size: 0.9rem;">${c.room_number ? c.room_number : 'N/A'}</strong>
                            </div>
                        </div>
                        
                        <div style="background: rgba(0,0,0,0.03); padding: 1rem; border-radius: 0.5rem; margin-bottom: 1.5rem;">
                            <span style="font-size: 0.75rem; color: var(--text-secondary); display: block; margin-bottom: 0.5rem;">Description</span>
                            <p style="font-size: 0.875rem; line-height: 1.5; margin-bottom: ${c.media_path ? '1rem' : '0'};">${c.description}</p>
                            ${c.media_path ? `<div style="text-align: center;"><img src="${c.media_path}" alt="Complaint Photo" style="max-width: 100%; border-radius: 0.5rem; border: 1px solid var(--border-color); object-fit: contain; max-height: 300px;"></div>` : ''}
                        </div>
                        
                        ${c.assignment ? `
                        <div style="background: rgba(37, 99, 235, 0.05); border-left: 3px solid var(--primary-color); padding: 1rem; border-radius: 0 0.5rem 0.5rem 0;">
                            <div style="display: flex; gap: 1rem; align-items: center;">
                                <div style="background: var(--primary-color); color: white; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-weight: bold; font-size: 0.8rem;">W</div>
                                <div>
                                    <span style="font-size: 0.75rem; color: var(--text-secondary); display: block;">Status</span>
                                    <strong style="font-size: 0.875rem;">Assigned & In Progress</strong>
                                </div>
                            </div>
                        </div>
                        ` : ''}
                    </div>
                </div>
            `).join('');
        }
    } catch (err) {
        list.innerHTML = '<p class="text-danger">Failed to load complaints.</p>';
    }
}

function toggleComplaintDetails(id) {
    // Hide all other expanded details first
    allStudentComplaints.forEach(c => {
        if (c.id !== id) {
            const otherDetails = _id(`sc-details-${c.id}`);
            const otherIcon = _id(`sc-icon-${c.id}`);
            const otherCard = _id(`sc-card-${c.id}`);

            if (otherDetails && otherDetails.style.display === 'block') {
                otherDetails.style.display = 'none';
                if (otherIcon) otherIcon.style.transform = 'rotate(0deg)';
                if (otherCard) {
                    otherCard.style.boxShadow = 'var(--shadow-sm)';
                    otherCard.style.borderColor = 'var(--glass-border)';
                }
            }
        }
    });

    // Toggle the selected one
    const details = _id(`sc-details-${id}`);
    const icon = _id(`sc-icon-${id}`);
    const card = _id(`sc-card-${id}`);

    if (!details) return;

    if (details.style.display === 'none') {
        details.style.display = 'block';
        if (icon) icon.style.transform = 'rotate(180deg)';
        if (card) {
            card.style.boxShadow = 'var(--shadow-md)';
            card.style.borderColor = 'var(--primary-color)';
        }
    } else {
        details.style.display = 'none';
        if (icon) icon.style.transform = 'rotate(0deg)';
        if (card) {
            card.style.boxShadow = 'var(--shadow-sm)';
            card.style.borderColor = 'var(--glass-border)';
        }
    }
}

async function handleCreateComplaint(e) {
    e.preventDefault();
    const btn = e.target.querySelector('button[type="submit"]');
    const originalText = btn.innerHTML;
    btn.innerHTML = 'Submitting...';
    btn.disabled = true;

    const payload = new FormData();
    payload.append('user_id', currentUser.id);
    payload.append('type', _id('c-type').value);
    payload.append('category', _id('c-category').value);
    payload.append('location_block', _id('c-location').value);
    payload.append('room_number', _id('c-room').value);
    payload.append('description', _id('c-desc').value);

    const photoInput = _id('c-photo');
    if (photoInput && photoInput.files.length > 0) {
        payload.append('photo', photoInput.files[0]);
    }

    try {
        const res = await fetch(`${API_BASE}/complaints/`, {
            method: 'POST',
            body: payload
        });

        if (res.ok) {
            _id('complaint-form').reset();
            _id('new-complaint-form').style.display = 'none';
            _id('btn-new-complaint').style.display = 'inline-flex';
            loadStudentData(); // Refresh list
        } else {
            alert('Failed to submit complaint.');
        }
    } catch (err) {
        alert('Server error.');
    } finally {
        btn.innerHTML = originalText;
        btn.disabled = false;
    }
}

// Default admin filter state
let adminFilter = 'all';
let allAdminComplaints = [];

async function loadAdminData() {
    const list = _id('admin-complaints-list');
    list.innerHTML = '<p class="text-secondary">Loading campus complaints...</p>';

    // Set up modal listeners if not already done
    if (!_id('btn-cancel-assign').onclick) {
        _id('btn-cancel-assign').onclick = () => {
            _id('assign-modal').style.display = 'none';
            _id('modal-backdrop').style.display = 'none';
        };

        // Filter buttons
        document.querySelectorAll('#admin-filters button').forEach(btn => {
            btn.onclick = (e) => {
                document.querySelectorAll('#admin-filters button').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                adminFilter = e.target.dataset.filter;
                renderAdminComplaints();
            };
        });
    }

    try {
        const res = await fetch(`${API_BASE}/admin/complaints?admin_id=${currentUser.id}&admin_role=${currentUser.role}`);
        const data = await res.json();

        if (res.ok) {
            allAdminComplaints = data.complaints;

            // Admin Stats
            const total = allAdminComplaints.length;
            const unassigned = allAdminComplaints.filter(c => c.status === 'submitted').length;
            const assigned = allAdminComplaints.filter(c => c.status === 'assigned' || c.status === 'in_progress').length;
            const resolved = allAdminComplaints.filter(c => c.status === 'resolved' || c.status === 'verified').length;

            if (_id('stat-admin-total')) _id('stat-admin-total').textContent = total;
            if (_id('stat-admin-unassigned')) _id('stat-admin-unassigned').textContent = unassigned;
            if (_id('stat-admin-assigned')) _id('stat-admin-assigned').textContent = assigned;
            if (_id('stat-admin-resolved')) _id('stat-admin-resolved').textContent = resolved;

            renderAdminComplaints();
        }
    } catch (err) {
        list.innerHTML = '<p class="text-danger">Failed to load complaints.</p>';
    }
}

function renderAdminComplaints() {
    const list = _id('admin-complaints-list');
    let filtered = allAdminComplaints;

    if (adminFilter === 'submitted') {
        filtered = allAdminComplaints.filter(c => c.status === 'submitted');
    }

    if (filtered.length === 0) {
        list.innerHTML = '<div class="glass-panel" style="padding: 2rem; text-align: center;"><p>No complaints found.</p></div>';
        return;
    }

    list.innerHTML = filtered.map(c => `
        <div class="glass-panel" style="padding: 1.5rem; display: flex; justify-content: space-between; align-items: center;">
            <div>
                <h4 style="margin-bottom: 0.25rem;">${c.category} Issue <span style="color: var(--text-secondary); font-size: 0.875rem; font-weight: normal;">#${c.id}</span></h4>
                <p style="color: var(--text-secondary); font-size: 0.875rem; margin-bottom: 0.5rem;">${c.location_block}</p>
                <p style="font-size: 0.875rem; margin-bottom: ${c.media_path ? '0.5rem' : '0'};">${c.description}</p>
                ${c.media_path ? `<div style="margin-top: 0.5rem;"><img src="${c.media_path}" alt="Complaint Photo" style="max-width: 200px; border-radius: 0.5rem; border: 1px solid var(--border-color); object-fit: contain;"></div>` : ''}
            </div>
            <div style="text-align: right; min-width: 120px;">
                <span style="display: inline-block; padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 0.75rem; font-weight: 500; background: rgba(0,0,0,0.05); border: 1px solid var(--border-color); margin-bottom: 0.75rem;">
                    ${c.status.toUpperCase()}
                </span><br>
                ${c.status === 'submitted' ? `<button class="btn btn-primary btn-sm" onclick="openAssignModal(${c.id})">Assign Worker</button>` : ''}
            </div>
        </div>
    `).join('');
}

async function openAssignModal(complaintId) {
    _id('assign-c-id').textContent = complaintId;
    _id('modal-backdrop').style.display = 'block';
    _id('assign-modal').style.display = 'block';
    _id('assign-modal').style.animation = 'fadeIn 0.2s ease-out';

    // Fetch workers
    const wRes = await fetch(`${API_BASE}/admin/workers`);
    if (wRes.ok) {
        const wData = await wRes.json();
        const select = _id('worker-select');
        select.innerHTML = '<option value="">Select a worker...</option>' +
            wData.workers.map(w => `<option value="${w.id}">${w.full_name} (${w.department})</option>`).join('');

        // Setup confirm button
        _id('btn-confirm-assign').onclick = async () => {
            const workerId = select.value;
            if (!workerId) return alert('Please select a worker');

            _id('btn-confirm-assign').disabled = true;
            _id('btn-confirm-assign').textContent = 'Assigning...';

            try {
                const assignRes = await fetch(`${API_BASE}/admin/complaints/${complaintId}/assign`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ worker_id: workerId, admin_id: currentUser.id })
                });

                if (assignRes.ok) {
                    _id('assign-modal').style.display = 'none';
                    _id('modal-backdrop').style.display = 'none';
                    loadAdminData(); // refresh list
                } else {
                    alert('Assignment failed');
                }
            } catch (e) {
                alert('Server error');
            } finally {
                _id('btn-confirm-assign').disabled = false;
                _id('btn-confirm-assign').textContent = 'Assign Task';
            }
        };
    }
}

async function loadWorkerData() {
    const list = _id('worker-assignments-list');
    list.innerHTML = '<p class="text-secondary">Loading your tasks...</p>';

    try {
        const res = await fetch(`${API_BASE}/worker/assignments/${currentUser.id}`);
        const data = await res.json();

        if (res.ok) {
            const allWorkerAssignments = data.assignments;

            // Worker Stats
            const total = allWorkerAssignments.length;
            const pending = allWorkerAssignments.filter(a => a.status === 'assigned' || a.status === 'in_progress').length;
            const resolved = allWorkerAssignments.filter(a => a.status === 'resolved').length;

            if (_id('stat-worker-total')) _id('stat-worker-total').textContent = total;
            if (_id('stat-worker-pending')) _id('stat-worker-pending').textContent = pending;
            if (_id('stat-worker-resolved')) _id('stat-worker-resolved').textContent = resolved;

            if (data.assignments.length === 0) {
                list.innerHTML = '<div class="glass-panel" style="padding: 2rem; text-align: center;"><p>You have no assigned tasks.</p></div>';
                return;
            }

            list.innerHTML = data.assignments.map(a => `
                <div class="glass-panel" style="padding: 1.5rem;">
                    <div style="display: flex; justify-content: space-between; margin-bottom: 1rem;">
                        <div>
                            <h4 style="margin-bottom: 0.25rem;">${a.category} Issue <span style="color: var(--text-secondary); font-size: 0.875rem; font-weight: normal;">(Job #${a.assignment_id})</span></h4>
                            <p style="color: var(--text-secondary); font-size: 0.875rem;">Location: ${a.location}</p>
                        </div>
                        <div>
                            <span style="padding: 0.25rem 0.75rem; border-radius: 999px; font-size: 0.75rem; font-weight: 500; background: ${a.status === 'resolved' ? 'rgba(34,197,94,0.15)' : 'rgba(245,158,11,0.15)'}; color: ${a.status === 'resolved' ? 'var(--success)' : 'var(--warning)'}; border: 1px solid currentColor;">
                                ${a.status.toUpperCase()}
                            </span>
                        </div>
                    </div>
                    <div style="background: rgba(0,0,0,0.03); padding: 1rem; border-radius: 0.5rem; margin-bottom: 1rem;">
                        <p style="font-size: 0.875rem; margin-bottom: ${a.media_path ? '0.5rem' : '0'};"><strong>Issue Description:</strong><br>${a.description}</p>
                        ${a.media_path ? `<div><img src="${a.media_path}" alt="Complaint Photo" style="max-width: 200px; border-radius: 0.5rem; border: 1px solid var(--border-color); object-fit: contain;"></div>` : ''}
                    </div>
                    
                    ${a.status !== 'resolved' ? `
                    <div style="display: flex; gap: 1rem; align-items: center;">
                        <input type="text" id="notes-${a.assignment_id}" placeholder="Resolution notes (optional)" style="flex: 1; padding: 0.5rem; border-radius: 0.25rem; border: 1px solid var(--border-color); background: var(--surface-color); color: var(--text-primary);">
                        <button class="btn btn-primary btn-sm" onclick="markTaskResolved(${a.assignment_id})">Mark as Resolved</button>
                    </div>
                    ` : ''}
                </div>
            `).join('');
        }
    } catch (err) {
        list.innerHTML = '<p class="text-danger">Failed to load tasks.</p>';
    }
}

async function markTaskResolved(assignmentId) {
    const notesInput = _id(`notes-${assignmentId}`);
    const notes = notesInput ? notesInput.value : '';

    try {
        const res = await fetch(`${API_BASE}/worker/assignments/${assignmentId}/status`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: 'resolved', notes: notes })
        });

        if (res.ok) {
            loadWorkerData(); // Refresh list
        } else {
            alert('Failed to update status');
        }
    } catch (e) {
        alert('Server error');
    }
}

// --- Change Password Logic ---

function openChangePasswordModal() {
    _id('change-pw-error').style.display = 'none';
    _id('change-pw-success').style.display = 'none';
    _id('form-change-pw').reset();

    // Check if backdrop exists, if not create one or use existing
    let backdrop = _id('modal-backdrop');
    if (backdrop) backdrop.style.display = 'block';

    _id('change-pw-modal').style.display = 'block';
    _id('change-pw-modal').style.animation = 'fadeIn 0.2s ease-out';
    _id('profile-dropdown').style.display = 'none'; // close dropdown
}

function closeChangePasswordModal() {
    _id('change-pw-modal').style.display = 'none';
    let backdrop = _id('modal-backdrop');
    // only hide backdrop if assign modal isn't also open (edge case)
    if (backdrop && (!_id('assign-modal') || _id('assign-modal').style.display === 'none')) {
        backdrop.style.display = 'none';
    }
}

// Hook up the form submit
if (_id('form-change-pw')) {
    _id('form-change-pw').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = _id('btn-submit-cp');
        const originalText = btn.innerHTML;
        btn.innerHTML = 'Updating...';
        btn.disabled = true;

        const currentPassword = _id('cp-current').value;
        const newPassword = _id('cp-new').value;

        try {
            const res = await fetch(`${API_BASE}/auth/change-password`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    user_id: currentUser.id,
                    current_password: currentPassword,
                    new_password: newPassword
                })
            });

            const data = await res.json();

            if (res.ok) {
                _id('change-pw-error').style.display = 'none';
                _id('change-pw-success').textContent = data.message;
                _id('change-pw-success').style.display = 'block';
                _id('form-change-pw').reset();

                // Auto close after 2 seconds
                setTimeout(() => {
                    closeChangePasswordModal();
                }, 2000);
            } else {
                _id('change-pw-error').textContent = data.error || 'Failed to update';
                _id('change-pw-error').style.display = 'block';
                _id('change-pw-success').style.display = 'none';
            }
        } catch (err) {
            _id('change-pw-error').textContent = 'Server error. Try again.';
            _id('change-pw-error').style.display = 'block';
        } finally {
            btn.innerHTML = originalText;
            btn.disabled = false;
        }
    });
}
