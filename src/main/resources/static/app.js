// ==================== API CONFIGURATION ====================
const API_BASE = 'http://localhost:8080/api';

// ==================== GLOBAL STATE ====================
let currentUser = null;
let authToken = null;
let allComplaints = [];
let allCategories = [];
let currentPage = 'citizen-home';
let notifications = [];
let selectedImageFile = null;

// ==================== INITIALIZATION ====================
document.addEventListener('DOMContentLoaded', function() {
    setupEventListeners();
    checkAuthStatus();
});

// ==================== EVENT LISTENERS ====================
function setupEventListeners() {
    // File upload drag and drop
    const fileUploads = document.querySelectorAll('.file-upload');
    fileUploads.forEach(upload => {
        const input = upload.querySelector('input');
        
        upload.addEventListener('click', () => input.click());
        upload.addEventListener('dragover', (e) => {
            e.preventDefault();
            upload.style.borderColor = 'var(--primary)';
        });
        upload.addEventListener('dragleave', () => {
            upload.style.borderColor = 'var(--border)';
        });
        upload.addEventListener('drop', (e) => {
            e.preventDefault();
            input.files = e.dataTransfer.files;
            upload.style.borderColor = 'var(--border)';
            handleFileSelect(input, upload.id);
        });
        
        input.addEventListener('change', (e) => {
            handleFileSelect(input, upload.id);
        });
    });
}

function handleFileSelect(input, uploadId) {
    if (input.files && input.files[0]) {
        const file = input.files[0];
        
        if (uploadId === 'reportImageUpload') {
            selectedImageFile = file;
            showImagePreview(file);
        }
    }
}

function showImagePreview(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        document.getElementById('imagePreview').src = e.target.result;
        document.getElementById('imagePreviewContainer').style.display = 'block';
    };
    reader.readAsDataURL(file);
}

function clearImagePreview() {
    selectedImageFile = null;
    document.getElementById('issueImage').value = '';
    document.getElementById('imagePreviewContainer').style.display = 'none';
}

// ==================== AUTHENTICATION ====================
function checkAuthStatus() {
    const stored = localStorage.getItem('authData');
    if (stored) {
        const data = JSON.parse(stored);
        authToken = data.token;
        currentUser = data.user;
        showDashboard();
    }
}

function switchAuthTab(tab) {
    document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    
    if (tab === 'login') {
        document.getElementById('loginForm').classList.add('active');
        document.querySelector('[onclick="switchAuthTab(\'login\')"]').classList.add('active');
    } else {
        document.getElementById('registerForm').classList.add('active');
        document.querySelector('[onclick="switchAuthTab(\'register\')"]').classList.add('active');
    }
}

async function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || 'Login failed');

        authToken = data.userId + '_' + Date.now();
        currentUser = {
            userId: data.userId,
            email: data.email,
            role: data.role
        };

        localStorage.setItem('authData', JSON.stringify({
            token: authToken,
            user: currentUser,
            loginTime: new Date().toISOString()
        }));

        showDashboard();
        clearForm('loginForm');
    } catch (error) {
        showError('loginError', error.message);
    }
}

async function handleRegister(event) {
    event.preventDefault();
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const phone = document.getElementById('registerPhone').value;
    const password = document.getElementById('registerPassword').value;
    const confirmPass = document.getElementById('registerConfirm').value;
    const role = document.getElementById('registerRole').value;

    if (password !== confirmPass) {
        showError('registerError', 'Passwords do not match');
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                fullName: name,
                email, 
                phone,
                password,
                role 
            })
        });

        const data = await response.json();

        if (!response.ok) throw new Error(data.message || 'Registration failed');

        authToken = data.userId + '_' + Date.now();
        currentUser = {
            userId: data.userId,
            email: data.email,
            role: data.role
        };

        localStorage.setItem('authData', JSON.stringify({
            token: authToken,
            user: currentUser,
            loginTime: new Date().toISOString()
        }));

        showDashboard();
        clearForm('registerForm');
    } catch (error) {
        showError('registerError', error.message);
    }
}

function logout() {
    localStorage.removeItem('authData');
    authToken = null;
    currentUser = null;
    allComplaints = [];
    notifications = [];
    
    document.getElementById('loginPage').classList.remove('hidden');
    document.getElementById('dashboardPage').classList.add('hidden');
    clearAllForms();
}

// ==================== DASHBOARD DISPLAY ====================
function showDashboard() {
    document.getElementById('loginPage').classList.add('hidden');
    document.getElementById('dashboardPage').classList.remove('hidden');
    
    updateUserDisplay();
    setupRoleBasedMenu();
    loadCategories();
    goToPage('citizen-home');
    loadAllData();
}

function updateUserDisplay() {
    const roleLabels = {
        'CITIZEN': 'Citizen',
        'ADMIN': 'Administrator',
        'DEPARTMENT_HEAD': 'Supervisor',
        'FIELD_OFFICER': 'Field Officer',
        'CONTRACTOR': 'Contractor'
    };
    
    document.getElementById('userDisplay').textContent = 
        `${currentUser.email} (${roleLabels[currentUser.role] || currentUser.role})`;
}

function setupRoleBasedMenu() {
    // Hide all menus first
    document.querySelectorAll('.menu-section').forEach(section => {
        section.style.display = 'none';
    });

    // Show menu for current role
    const menuMap = {
        'CITIZEN': 'menuCitizen',
        'ADMIN': 'menuAdmin',
        'DEPARTMENT_HEAD': 'menuSupervisor',
        'FIELD_OFFICER': 'menuOfficer',
        'CONTRACTOR': 'menuContractor'
    };

    const menuId = menuMap[currentUser.role];
    if (menuId) {
        document.getElementById(menuId).style.display = 'block';
    }
}

// ==================== PAGE NAVIGATION ====================
function goToPage(pageId, skipLoad) {
    // Hide all page contents
    document.querySelectorAll('.page-content').forEach(page => {
        page.classList.remove('active');
    });

    // Show selected page
    const page = document.getElementById(pageId);
    if (page) {
        page.classList.add('active');
        currentPage = pageId;

        // Update page title
        const titleMap = {
            'citizen-home': 'Dashboard',
            'citizen-report': 'Report New Issue',
            'citizen-track': 'My Issues',
            'citizen-history': 'Issue History',
            'admin-home': 'Admin Dashboard',
            'admin-verify': 'Verify & Assign',
            'admin-users': 'Manage Users',
            'admin-reports': 'Reports',
            'supervisor-home': 'Dashboard',
            'supervisor-assigned': 'Assigned Issues',
            'supervisor-escalations': 'Escalations',
            'supervisor-officers': 'Officer Management',
            'officer-home': 'Dashboard',
            'officer-tasks': 'My Tasks',
            'officer-update': 'Update Status',
            'contractor-home': 'Dashboard',
            'contractor-orders': 'Work Orders',
            'contractor-upload': 'Upload Report'
        };

        document.getElementById('pageTitle').textContent = titleMap[pageId] || 'Dashboard';

        // Update active menu item
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });
        document.querySelector(`[onclick="goToPage('${pageId}')"]`)?.classList.add('active');

        // Load data for specific pages (unless skipLoad is true)
        if (!skipLoad) {
            if (pageId === 'citizen-track') loadCitizenIssues();
            else if (pageId === 'citizen-history') loadCitizenHistory();
            else if (pageId === 'admin-verify') loadAdminVerifyIssues();
            else if (pageId === 'admin-users') loadUsers();
            else if (pageId === 'officer-tasks') loadOfficerTasks();
            else if (pageId === 'contractor-orders') loadContractorOrders();
        }
    }
}

// ==================== LOAD CATEGORIES ====================
async function loadCategories() {
    try {
        const response = await fetch(`${API_BASE}/complaints/categories`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            allCategories = await response.json();
            populateCategoryDropdown();
            console.log('Categories loaded:', allCategories);
        }
    } catch (error) {
        console.error('Error loading categories:', error);
    }
}

function populateCategoryDropdown() {
    const dropdown = document.getElementById('issueType');
    if (!dropdown) return;

    const currentValue = dropdown.value;
    
    // Clear existing options except the first one
    dropdown.innerHTML = '<option value="">Select Type</option>';

    // Add categories from database dynamically
    allCategories.forEach(category => {
        const option = document.createElement('option');
        option.value = category.id;
        option.textContent = category.name;
        dropdown.appendChild(option);
    });

    // Add "Other" option for custom issues
    const otherOption = document.createElement('option');
    otherOption.value = 'OTHER';
    otherOption.textContent = '📝 Other (Custom)';
    dropdown.appendChild(otherOption);

    // Restore previous selection if it exists
    dropdown.value = currentValue;
}

function toggleCustomIssueType() {
    const dropdown = document.getElementById('issueType');
    const customInput = document.getElementById('customIssueType');
    
    if (dropdown.value === 'OTHER') {
        customInput.style.display = 'block';
        customInput.required = true;
    } else {
        customInput.style.display = 'none';
        customInput.required = false;
        customInput.value = '';
    }
}

// ==================== DATA LOADING ====================
function loadAllData() {
    if (currentUser.role === 'CITIZEN') {
        loadCitizenStats();
    } else if (currentUser.role === 'ADMIN') {
        loadAdminStats();
    } else if (currentUser.role === 'DEPARTMENT_HEAD') {
        loadSupervisorStats();
    } else if (currentUser.role === 'FIELD_OFFICER') {
        loadOfficerStats();
    } else if (currentUser.role === 'CONTRACTOR') {
        loadContractorStats();
    }
}

async function loadCitizenStats() {
    try {
        const response = await fetch(`${API_BASE}/complaints?citizenId=${currentUser.userId}`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            allComplaints = await response.json();
            
            const total = allComplaints.length;
            const open = allComplaints.filter(c => !['RESOLVED', 'CLOSED'].includes(c.currentStatus)).length;
            const resolved = allComplaints.filter(c => c.currentStatus === 'RESOLVED' || c.currentStatus === 'CLOSED').length;
            const escalated = allComplaints.filter(c => c.currentStatus === 'ESCALATED').length;

            document.getElementById('statTotal').textContent = total;
            document.getElementById('statOpen').textContent = open;
            document.getElementById('statResolved').textContent = resolved;
            document.getElementById('statEscalated').textContent = escalated;
        }
    } catch (error) {
        console.error('Error loading citizen stats:', error);
    }
}

async function loadAdminStats() {
    try {
        const response = await fetch(`${API_BASE}/complaints/list/all`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            allComplaints = await response.json();
            
            const total = allComplaints.length;
            const pending = allComplaints.filter(c => c.currentStatus === 'REPORTED').length;
            const verified = allComplaints.filter(c => c.currentStatus === 'VERIFIED').length;
            const escalated = allComplaints.filter(c => c.currentStatus === 'ESCALATED').length;

            document.getElementById('adminStatTotal').textContent = total;
            document.getElementById('adminStatPending').textContent = pending;
            document.getElementById('adminStatVerified').textContent = verified;
            document.getElementById('adminStatEscalated').textContent = escalated;
        }
    } catch (error) {
        console.error('Error loading admin stats:', error);
    }
}

async function loadSupervisorStats() {
    try {
        const response = await fetch(`${API_BASE}/complaints/list/all`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            allComplaints = await response.json();
            
            const assigned = allComplaints.filter(c => c.currentStatus === 'ASSIGNED').length;
            const escalated = allComplaints.filter(c => c.currentStatus === 'ESCALATED').length;

            document.getElementById('supStatAssigned').textContent = assigned;
            document.getElementById('supStatEscalated').textContent = escalated;
            document.getElementById('supStatOfficers').textContent = '5';
        }
    } catch (error) {
        console.error('Error loading supervisor stats:', error);
    }
}

async function loadOfficerStats() {
    try {
        const response = await fetch(`${API_BASE}/complaints/list/all`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            allComplaints = await response.json();
            
            const pending = allComplaints.filter(c => c.currentStatus === 'ASSIGNED').length;
            const progress = allComplaints.filter(c => c.currentStatus === 'IN_PROGRESS').length;
            const completed = allComplaints.filter(c => c.currentStatus === 'RESOLVED').length;

            document.getElementById('offStatPending').textContent = pending;
            document.getElementById('offStatProgress').textContent = progress;
            document.getElementById('offStatCompleted').textContent = completed;
        }
    } catch (error) {
        console.error('Error loading officer stats:', error);
    }
}

async function loadContractorStats() {
    try {
        const response = await fetch(`${API_BASE}/complaints/list/all`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            allComplaints = await response.json();
            
            const active = allComplaints.filter(c => c.currentStatus === 'ASSIGNED').length;
            const completed = allComplaints.filter(c => c.currentStatus === 'RESOLVED').length;

            document.getElementById('conStatActive').textContent = active;
            document.getElementById('conStatCompleted').textContent = completed;
        }
    } catch (error) {
        console.error('Error loading contractor stats:', error);
    }
}

async function loadCitizenIssues() {
    try {
        const response = await fetch(`${API_BASE}/complaints?citizenId=${currentUser.userId}`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            const issues = await response.json();
            allComplaints = issues; // Update global state
            renderCitizenIssuesTable(issues);
        }
    } catch (error) {
        console.error('Error loading citizen issues:', error);
    }
}

async function loadCitizenHistory() {
    try {
        const response = await fetch(`${API_BASE}/complaints?citizenId=${currentUser.userId}`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            const issues = await response.json();
            allComplaints = issues; // Update global state
            renderCitizenHistoryTable(issues);
        }
    } catch (error) {
        console.error('Error loading citizen history:', error);
    }
}

function renderCitizenIssuesTable(issues) {
    const tbody = document.getElementById('citizenIssuesTable');
    
    if (!issues || issues.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No issues found</td></tr>';
        return;
    }

    tbody.innerHTML = issues.map(issue => `
        <tr>
            <td>#${issue.complaintId}</td>
            <td>${issue.title || 'General'}</td>
            <td><span class="status-badge status-${(issue.currentStatus || 'REPORTED').toLowerCase()}">${issue.currentStatus || 'REPORTED'}</span></td>
            <td><span class="priority-${(issue.priority || 'MEDIUM').toLowerCase()}">${issue.priority || 'MEDIUM'}</span></td>
            <td>${issue.reportedAt ? new Date(issue.reportedAt).toLocaleDateString() : 'N/A'}</td>
            <td><button class="btn btn-primary" onclick="viewIssueDetail(${issue.complaintId})">View</button></td>
        </tr>
    `).join('');
}

function renderCitizenHistoryTable(issues) {
    const tbody = document.getElementById('citizenHistoryTable');
    
    if (!issues || issues.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No history found</td></tr>';
        return;
    }

    tbody.innerHTML = issues.map(issue => `
        <tr>
            <td>#${issue.complaintId}</td>
            <td>${issue.title || 'General'}</td>
            <td><span class="status-badge status-${(issue.currentStatus || 'REPORTED').toLowerCase()}">${issue.currentStatus || 'REPORTED'}</span></td>
            <td><span class="priority-${(issue.priority || 'MEDIUM').toLowerCase()}">${issue.priority || 'MEDIUM'}</span></td>
            <td>${issue.reportedAt ? new Date(issue.reportedAt).toLocaleDateString() : 'N/A'}</td>
            <td><button class="btn btn-primary" onclick="viewIssueDetail(${issue.complaintId})">View</button></td>
        </tr>
    `).join('');
}

async function loadAdminVerifyIssues() {
    try {
        const response = await fetch(`${API_BASE}/complaints/list/all`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            const issues = await response.json();
            const pending = issues.filter(i => i.status === 'REPORTED');
            renderAdminVerifyTable(pending);
        }
    } catch (error) {
        console.error('Error loading issues for verification:', error);
    }
}

function renderAdminVerifyTable(issues) {
    const tbody = document.getElementById('adminVerifyTable');
    
    if (!issues || issues.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">No issues to verify</td></tr>';
        return;
    }

    tbody.innerHTML = issues.map(issue => `
        <tr>
            <td>#${issue.complaintId}</td>
            <td>${issue.category || 'General'}</td>
            <td>${issue.location || 'Not specified'}</td>
            <td><span class="priority-${(issue.priority || 'MEDIUM').toLowerCase()}">${issue.priority || 'MEDIUM'}</span></td>
            <td>
                <button class="btn btn-success" onclick="approveIssue(${issue.complaintId})">Approve</button>
                <button class="btn btn-danger" onclick="rejectIssue(${issue.complaintId})">Reject</button>
            </td>
        </tr>
    `).join('');
}

async function loadUsers() {
    const tbody = document.getElementById('adminUsersTable');
    tbody.innerHTML = `
        <tr>
            <td>John Officer</td>
            <td>john@example.com</td>
            <td>Field Officer</td>
            <td><span class="status-badge status-verified">Active</span></td>
            <td><button class="btn btn-secondary">Edit</button></td>
        </tr>
        <tr>
            <td>Mike Supervisor</td>
            <td>mike@example.com</td>
            <td>Supervisor</td>
            <td><span class="status-badge status-verified">Active</span></td>
            <td><button class="btn btn-secondary">Edit</button></td>
        </tr>
    `;
}

async function loadOfficerTasks() {
    try {
        const response = await fetch(`${API_BASE}/complaints/list/all`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            const issues = await response.json();
            const assigned = issues.filter(i => ['ASSIGNED', 'IN_PROGRESS'].includes(i.status));
            renderOfficerTasksTable(assigned);
        }
    } catch (error) {
        console.error('Error loading officer tasks:', error);
    }
}

function renderOfficerTasksTable(tasks) {
    const tbody = document.getElementById('offTasksTable');
    
    if (!tasks || tasks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">No tasks assigned</td></tr>';
        return;
    }

    tbody.innerHTML = tasks.map(task => `
        <tr>
            <td>#${task.complaintId}</td>
            <td>${task.location || 'Not specified'}</td>
            <td>${task.description?.substring(0, 30)}...</td>
            <td><span class="status-badge status-${task.status.toLowerCase()}">${task.status}</span></td>
            <td><button class="btn btn-primary" onclick="startWork(${task.complaintId})">Start</button></td>
        </tr>
    `).join('');
}

async function loadContractorOrders() {
    try {
        const response = await fetch(`${API_BASE}/complaints/list/all`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            const issues = await response.json();
            renderContractorOrdersTable(issues);
        }
    } catch (error) {
        console.error('Error loading contractor orders:', error);
    }
}

function renderContractorOrdersTable(orders) {
    const tbody = document.getElementById('conOrdersTable');
    
    if (!orders || orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="5" class="text-center">No work orders</td></tr>';
        return;
    }

    tbody.innerHTML = orders.map(order => `
        <tr>
            <td>#${order.complaintId}</td>
            <td>${order.description?.substring(0, 30)}...</td>
            <td>${order.category || 'General'}</td>
            <td><span class="status-badge status-${order.status.toLowerCase()}">${order.status}</span></td>
            <td><button class="btn btn-primary" onclick="viewWorkOrder(${order.complaintId})">View</button></td>
        </tr>
    `).join('');
}

// ==================== CITIZEN ACTIONS ====================
async function handleReportIssue(event) {
    event.preventDefault();

    const categorySelect = document.getElementById('issueType').value;
    const description = document.getElementById('issueDescription').value;
    const priority = document.getElementById('issuePriority').value;
    const customIssueType = document.getElementById('customIssueType').value;

    // Clear previous messages
    document.getElementById('reportError').classList.remove('show');
    document.getElementById('reportSuccess').classList.remove('show');

    // Validate
    if (!categorySelect) {
        showError('reportError', 'Please select an issue type');
        return;
    }

    if (!description || description.trim().length === 0) {
        showError('reportError', 'Please enter a description');
        return;
    }

    try {
        let categoryId, categoryName;
        
        // Handle "Other" custom category
        if (categorySelect === 'OTHER') {
            if (!customIssueType || customIssueType.trim().length === 0) {
                showError('reportError', 'Please enter a custom issue type');
                return;
            }
            categoryName = customIssueType;
            categoryId = null; // Will be handled by backend
        } else {
            // Find category name from loaded categories
            categoryId = parseInt(categorySelect);
            const categoryInfo = allCategories.find(c => c.id === categoryId);
            if (!categoryInfo) {
                showError('reportError', 'Invalid issue type selected');
                return;
            }
            categoryName = categoryInfo.name;
        }

        const payload = {
            title: categoryName,
            description,
            priority,
            categoryId: categoryId,
            citizenId: currentUser.userId
        };

        console.log('Submitting complaint:', payload);

        const response = await fetch(`${API_BASE}/complaints`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify(payload)
        });

        const data = await response.json();
        console.log('Response:', response.status, data);

        if (response.ok) {
            const issueId = data.complaintId || data.id || Math.floor(Math.random() * 9000 + 1000);
            showSuccess('reportSuccess', `✅ Issue #${issueId} submitted successfully!`);
            addNotification(`Your issue #${issueId} has been submitted and is under review.`);
            
            // Reload issues immediately before redirect
            await loadCitizenIssues();
            
            setTimeout(() => {
                document.getElementById('reportError').classList.remove('show');
                document.getElementById('reportSuccess').classList.remove('show');
                // Reset form completely
                document.getElementById('issueType').value = '';
                document.getElementById('issueDescription').value = '';
                document.getElementById('issuePriority').value = 'MEDIUM';
                document.getElementById('customIssueType').value = '';
                toggleCustomIssueType(); // Hide custom input
                clearImagePreview();
                // Reset file input
                const fileInput = document.getElementById('issueImage');
                if (fileInput) fileInput.value = '';
                selectedImageFile = null;
                goToPage('citizen-track');
            }, 1500);
        } else {
            throw new Error(data.message || `Error: ${response.statusText}`);
        }
    } catch (error) {
        console.error('Error reporting issue:', error);
        showError('reportError', '❌ ' + error.message);
    }
}

function viewIssueDetail(issueId) {
    const issue = allComplaints.find(c => c.complaintId === issueId);
    if (!issue) {
        alert('Issue not found');
        return;
    }

    const modal = document.getElementById('issueDetailModal');
    const modalTitle = document.getElementById('modalTitle');
    const modalBody = document.getElementById('modalBody');

    modalTitle.textContent = `Issue #${issue.complaintId}`;

    const statusClass = `status-${(issue.currentStatus || 'REPORTED').toLowerCase()}`;
    const priorityClass = `priority-${(issue.priority || 'MEDIUM').toLowerCase()}`;

    modalBody.innerHTML = `
        <div style="display: grid; gap: 15px;">
            <div>
                <strong>Issue ID:</strong>
                <p>#${issue.complaintId}</p>
            </div>
            <div>
                <strong>Type:</strong>
                <p>${issue.title || 'General'}</p>
            </div>
            <div>
                <strong>Status:</strong>
                <p><span class="status-badge ${statusClass}">${issue.currentStatus || 'REPORTED'}</span></p>
            </div>
            <div>
                <strong>Priority:</strong>
                <p><span class="priority-${issue.priority?.toLowerCase() || 'medium'}">${issue.priority || 'MEDIUM'}</span></p>
            </div>
            <div>
                <strong>Description:</strong>
                <p>${issue.description || 'No description provided'}</p>
            </div>
            <div>
                <strong>Reported Date:</strong>
                <p>${issue.reportedAt ? new Date(issue.reportedAt).toLocaleString() : 'N/A'}</p>
            </div>
            ${issue.verifiedAt ? `
            <div>
                <strong>Verified Date:</strong>
                <p>${new Date(issue.verifiedAt).toLocaleString()}</p>
            </div>
            ` : ''}
            ${issue.resolvedAt ? `
            <div>
                <strong>Resolved Date:</strong>
                <p>${new Date(issue.resolvedAt).toLocaleString()}</p>
            </div>
            ` : ''}
        </div>
    `;

    modal.classList.remove('hidden');
}

function closeIssueDetail() {
    const modal = document.getElementById('issueDetailModal');
    modal.classList.add('hidden');
}

// ==================== DASHBOARD FILTERING ====================
function filterCitizenIssuesByStatus(status) {
    let filtered = allComplaints;
    
    if (status === 'open') {
        filtered = allComplaints.filter(c => !['RESOLVED', 'CLOSED'].includes(c.currentStatus));
    } else if (status === 'resolved') {
        filtered = allComplaints.filter(c => c.currentStatus === 'RESOLVED' || c.currentStatus === 'CLOSED');
    } else if (status === 'escalated') {
        filtered = allComplaints.filter(c => c.currentStatus === 'ESCALATED');
    }
    // 'all' status shows all complaints
    
    // Navigate without auto-loading, then render filtered data
    goToPage('citizen-track', true);
    renderCitizenIssuesTable(filtered);
}

function filterAdminIssuesByStatus(status) {
    let filtered = allComplaints;
    
    if (status === 'pending') {
        filtered = allComplaints.filter(c => c.currentStatus === 'REPORTED');
    } else if (status === 'verified') {
        filtered = allComplaints.filter(c => c.currentStatus === 'VERIFIED');
    } else if (status === 'escalated') {
        filtered = allComplaints.filter(c => c.currentStatus === 'ESCALATED');
    }
    // 'all' status shows all complaints
    
    // Navigate without auto-loading, then render filtered data
    goToPage('admin-verify', true);
    renderAdminVerifyTable(filtered);
}

// ==================== ADMIN ACTIONS ====================
async function approveIssue(issueId) {
    if (confirm('Approve this issue for processing?')) {
        try {
            const response = await fetch(`${API_BASE}/complaints/${issueId}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({ status: 'VERIFIED' })
            });

            if (response.ok) {
                alert('Issue approved!');
                loadAdminStats();
                loadAdminVerifyIssues();
                addNotification(`Issue #${issueId} has been verified.`);
            }
        } catch (error) {
            alert('Error approving issue: ' + error.message);
        }
    }
}

async function rejectIssue(issueId) {
    if (confirm('Reject this issue?')) {
        try {
            const response = await fetch(`${API_BASE}/complaints/${issueId}/status`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({ status: 'CLOSED' })
            });

            if (response.ok) {
                alert('Issue rejected!');
                loadAdminStats();
                loadAdminVerifyIssues();
            }
        } catch (error) {
            alert('Error rejecting issue: ' + error.message);
        }
    }
}

// ==================== OFFICER ACTIONS ====================
async function startWork(issueId) {
    try {
        const response = await fetch(`${API_BASE}/complaints/${issueId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ status: 'IN_PROGRESS' })
        });

        if (response.ok) {
            alert('Work started on issue #' + issueId);
            loadOfficerStats();
            loadOfficerTasks();
            addNotification(`You have started work on issue #${issueId}.`);
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

async function handleUpdateStatus(event) {
    event.preventDefault();

    const issueId = document.getElementById('updateIssueId').value;
    const status = document.getElementById('updateStatus').value;
    const remarks = document.getElementById('updateRemarks').value;

    try {
        const response = await fetch(`${API_BASE}/complaints/${issueId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ status })
        });

        if (response.ok) {
            alert('Status updated successfully!');
            loadOfficerStats();
            loadOfficerTasks();
            clearForm('officer-update');
            addNotification(`Issue #${issueId} status updated to ${status}.`);
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ==================== CONTRACTOR ACTIONS ====================
function viewWorkOrder(orderId) {
    alert('Work Order Details:\nOrder ID: #' + orderId + '\n\nPlease upload completion report when done.');
}

async function handleUploadReport(event) {
    event.preventDefault();

    const orderId = document.getElementById('reportOrderId').value;
    const report = document.getElementById('completionReport').value;

    try {
        const response = await fetch(`${API_BASE}/complaints/${orderId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ 
                status: 'RESOLVED',
                remarks: report
            })
        });

        if (response.ok) {
            alert('Completion report submitted!');
            loadContractorStats();
            clearForm('contractor-upload');
            addNotification(`Work order #${orderId} completed and submitted for verification.`);
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ==================== NOTIFICATIONS ====================
function addNotification(message) {
    const notification = {
        id: Date.now(),
        message,
        timestamp: new Date(),
        read: false
    };

    notifications.push(notification);
    updateNotificationCount();
}

function updateNotificationCount() {
    const unread = notifications.filter(n => !n.read).length;
    document.getElementById('notifCount').textContent = unread > 0 ? unread : '0';
}

function toggleNotifications() {
    const panel = document.getElementById('notificationsPanel');
    panel.classList.toggle('hidden');

    if (!panel.classList.contains('hidden')) {
        renderNotificationsList();
    }
}

function renderNotificationsList() {
    const list = document.getElementById('notificationsList');

    if (notifications.length === 0) {
        list.innerHTML = '<p class="empty">No notifications</p>';
        return;
    }

    list.innerHTML = notifications.map(notif => `
        <div class="notification-item ${notif.read ? '' : 'unread'}">
            <div class="notification-item-text">${notif.message}</div>
            <div class="notification-item-time">${formatTime(notif.timestamp)}</div>
        </div>
    `).join('');

    // Mark as read
    notifications.forEach(n => n.read = true);
    updateNotificationCount();
}

function formatTime(date) {
    const now = new Date();
    const diff = now - new Date(date);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    return new Date(date).toLocaleDateString();
}

// ==================== UTILITY FUNCTIONS ====================
function showError(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.classList.add('show');
        setTimeout(() => element.classList.remove('show'), 5000);
    }
}

function showSuccess(elementId, message) {
    const element = document.getElementById(elementId);
    if (element) {
        element.textContent = message;
        element.classList.add('show');
        setTimeout(() => element.classList.remove('show'), 3000);
    }
}

function clearForm(formId) {
    const form = document.getElementById(formId);
    if (form) form.reset();
}

function clearAllForms() {
    document.querySelectorAll('form').forEach(f => f.reset());
    document.querySelectorAll('.error-message').forEach(e => e.classList.remove('show'));
    document.querySelectorAll('.success-message').forEach(e => e.classList.remove('show'));
}

// ==================== EXPORT FOR DEBUGGING ====================
window.app = {
    currentUser,
    authToken,
    allComplaints,
    notifications,
    goToPage,
    loadCitizenIssues,
    logout
};
