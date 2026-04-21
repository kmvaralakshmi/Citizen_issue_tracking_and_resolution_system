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
let selectedImageBase64 = null;
let selectedOfficerWorkImageBase64 = null;
let selectedOfficerWorkImageType = null;
let selectedContractorCompletionImages = [];
let supervisorAssignedView = 'PENDING_ASSIGNMENT';
let supervisorOfficerIssues = [];
let supervisorOfficerRows = [];
let currentOfficerTaskIssueId = null;
let officerTaskFilter = 'ALL';
let contractorOrderFilter = 'ALL';

const STATUS_ASSIGNED_DEPARTMENT_HEAD = 'ASSIGNED_TO_DEPARTMENT_HEAD';
const STATUS_ASSIGNED_FIELD_OFFICER = 'ASSIGNED_TO_FIELD_OFFICER';
const STATUS_ASSIGNED_LEGACY = 'ASSIGNED';

const SUPERVISOR_VIEW_PENDING = 'PENDING_ASSIGNMENT';
const SUPERVISOR_VIEW_ASSIGNED_TO_OFFICER = 'ASSIGNED_TO_OFFICER';
const SUPERVISOR_VIEW_ALL = 'ALL';

function isDepartmentHeadAssignedStatus(status) {
    return [STATUS_ASSIGNED_DEPARTMENT_HEAD, STATUS_ASSIGNED_LEGACY].includes(status);
}

function isFieldOfficerAssignedStatus(status) {
    return status === STATUS_ASSIGNED_FIELD_OFFICER;
}

function getStatusLabel(status) {
    if (status === STATUS_ASSIGNED_DEPARTMENT_HEAD) return 'Assigned to Department Head';
    if (status === STATUS_ASSIGNED_FIELD_OFFICER) return 'Assigned to Field Officer';
    if (status === STATUS_ASSIGNED_LEGACY) return 'Assigned to Department Head';
    return status || 'REPORTED';
}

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
        selectedImageBase64 = e.target.result; // Store base64 for sending to backend
        document.getElementById('imagePreview').src = e.target.result;
        document.getElementById('imagePreviewContainer').style.display = 'block';
    };
    reader.readAsDataURL(file);
}

function clearImagePreview() {
    selectedImageFile = null;
    selectedImageBase64 = null;
    document.getElementById('issueImage').value = '';
    document.getElementById('imagePreviewContainer').style.display = 'none';
}

function handleOfficerWorkImageSelect(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) {
        selectedOfficerWorkImageBase64 = null;
        selectedOfficerWorkImageType = null;
        return;
    }

    selectedOfficerWorkImageType = file.type || 'image/jpeg';
    const reader = new FileReader();
    reader.onload = (e) => {
        selectedOfficerWorkImageBase64 = e.target.result;
    };
    reader.readAsDataURL(file);
}

// ==================== GPS LOCATION CAPTURE ====================
function captureGPSLocation() {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser');
        return;
    }

    const btn = event.target;
    btn.disabled = true;
    btn.textContent = '📍 Getting location...';

    navigator.geolocation.getCurrentPosition(
        function(position) {
            const { latitude, longitude } = position.coords;
            document.getElementById('issueLatitude').value = latitude.toFixed(6);
            document.getElementById('issueLongitude').value = longitude.toFixed(6);
            btn.disabled = false;
            btn.textContent = '📍 Location Captured';
            setTimeout(() => btn.textContent = '📍 Get My Location', 2000);
        },
        function(error) {
            console.error('Geolocation error:', error);
            alert('Unable to get your location. Please enter it manually or check permissions.');
            btn.disabled = false;
            btn.textContent = '📍 Get My Location';
        }
    );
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
        'DEPARTMENT_HEAD': 'Department Head',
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
        'DEPARTMENT_HEAD': 'menuDepartmentHead',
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
            'admin-verified': 'Verified Issues',
            'admin-users': 'Manage Users',
            'admin-reports': 'Reports',
            'supervisor-home': 'Dashboard',
            'supervisor-assigned': 'Assigned Issues',
            'supervisor-escalations': 'Escalated Issues',
            'supervisor-officers': 'Officer Management',
            'supervisor-reports': 'Reports & Analytics',
            'officer-home': 'Dashboard',
            'officer-tasks': 'My Tasks',
            'officer-reports': 'Reports',
            'contractor-home': 'Dashboard',
            'contractor-orders': 'Work Orders',
            'common-reports': 'Reports'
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
            else if (pageId === 'admin-verified') loadAdminVerifiedIssues();
            else if (pageId === 'admin-users') loadUsers();
            else if (pageId === 'supervisor-home') loadSupervisorDashboard();
            else if (pageId === 'supervisor-assigned') loadSupervisorAssignedIssues();
            else if (pageId === 'supervisor-escalations') loadSupervisorEscalatedIssues();
            else if (pageId === 'supervisor-officers') loadSupervisorOfficerManagement();
            else if (pageId === 'supervisor-reports') loadSupervisorReports();
            else if (pageId === 'officer-tasks') loadOfficerTasks();
            else if (pageId === 'officer-reports') loadOfficerReports();
            else if (pageId === 'contractor-orders') loadContractorOrders();
            else if (pageId === 'common-reports') loadCommonReports();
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
            const assigned = allComplaints.filter(c => isDepartmentHeadAssignedStatus(c.currentStatus) || isFieldOfficerAssignedStatus(c.currentStatus)).length;
            const rejected = allComplaints.filter(c => c.currentStatus === 'REJECTED').length;
            const escalated = allComplaints.filter(c => c.currentStatus === 'ESCALATED').length;

            document.getElementById('adminStatTotal').textContent = total;
            document.getElementById('adminStatPending').textContent = pending;
            document.getElementById('adminStatVerified').textContent = verified;
            const assignedEl = document.getElementById('adminStatAssigned');
            if (assignedEl) assignedEl.textContent = assigned;
            const rejectedEl = document.getElementById('adminStatRejected');
            if (rejectedEl) rejectedEl.textContent = rejected;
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
            const allIssues = await response.json();
            allComplaints = allIssues.filter(c => c.assignedBy === currentUser.userId);

            const total = allComplaints.length;
            const assigned = allComplaints.filter(c => isDepartmentHeadAssignedStatus(c.currentStatus) || isFieldOfficerAssignedStatus(c.currentStatus) || c.currentStatus === 'IN_PROGRESS').length;
            const inProgress = allComplaints.filter(c => c.currentStatus === 'IN_PROGRESS').length;
            const escalated = allComplaints.filter(c => c.currentStatus === 'ESCALATED').length;
            const resolved = allComplaints.filter(c => c.currentStatus === 'RESOLVED').length;

            document.getElementById('supStatTotal').textContent = total;
            document.getElementById('supStatAssigned').textContent = assigned;
            document.getElementById('supStatInProgress').textContent = inProgress;
            document.getElementById('supStatEscalated').textContent = escalated;
            document.getElementById('supStatResolved').textContent = resolved;
            document.getElementById('supStatOfficers').textContent = '0';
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
            const complaints = await response.json();
            allComplaints = complaints;

            const assignmentChecks = await Promise.all(
                complaints.map(async (complaint) => {
                    try {
                        const assignmentsRes = await fetch(`${API_BASE}/complaints/${complaint.complaintId}/assignments`, {
                            headers: { 'Authorization': `Bearer ${authToken}` }
                        });

                        if (!assignmentsRes.ok) return null;

                        const assignments = await assignmentsRes.json();
                        const activeForCurrentUser = assignments.find(a =>
                            a.assignmentStatus === 'ACTIVE' &&
                            Number(a.assignedToUserId) === Number(currentUser.userId)
                        );

                        return activeForCurrentUser ? { complaint, assignment: activeForCurrentUser } : null;
                    } catch (error) {
                        console.error(`Error loading assignments for complaint #${complaint.complaintId}:`, error);
                        return null;
                    }
                })
            );

            const myItems = assignmentChecks.filter(Boolean);
            const pending = myItems.filter(item => isFieldOfficerAssignedStatus(item.complaint.currentStatus)).length;
            const progress = complaints.filter(complaint =>
                complaint.currentStatus === 'IN_PROGRESS' &&
                Number(complaint.assignedBy) === Number(currentUser.userId)
            ).length;
            const completed = complaints.filter(complaint =>
                complaint.currentStatus === 'RESOLVED' &&
                Number(complaint.assignedBy) === Number(currentUser.userId)
            ).length;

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
        const contractorData = await fetchContractorOrderData();
        document.getElementById('conStatActive').textContent = contractorData.activeOrders.length;
        document.getElementById('conStatCompleted').textContent = contractorData.completedOrders.length;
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
            console.log('Loaded issues:', issues);
            console.log('First issue image exists:', issues.length > 0 ? !!issues[0].image : 'no issues');
            if (issues.length > 0 && issues[0].image) {
                console.log('First image size:', issues[0].image.length);
                console.log('First image first 100 chars:', issues[0].image.substring(0, 100));
            }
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
            // Verify queue shows reported + rejected so admin can re-verify later.
            const reportedIssues = issues.filter(i => i.currentStatus === 'REPORTED' || i.currentStatus === 'REJECTED');
            allComplaints = issues; // Keep all for reference
            renderAdminVerifyTable(reportedIssues);
        }
    } catch (error) {
        console.error('Error loading issues for verification:', error);
    }
}

function renderAdminVerifyTable(issues) {
    const tbody = document.getElementById('adminVerifyTable');
    
    if (!issues || issues.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No reported or rejected issues in verification queue</td></tr>';
        return;
    }

    tbody.innerHTML = issues.map(issue => `
        <tr>
            <td>#${issue.complaintId}</td>
            <td>${issue.title || 'General'}</td>
            <td>${issue.addressText || 'Not specified'}</td>
            <td><span class="priority-${(issue.priority || 'MEDIUM').toLowerCase()}">${issue.priority || 'MEDIUM'}</span></td>
            <td><span class="status-badge status-${(issue.currentStatus || 'REPORTED').toLowerCase()}">${issue.currentStatus || 'REPORTED'}</span></td>
            <td><button class="btn btn-warning" onclick="openAdminVerifyModal(${issue.complaintId})">${issue.currentStatus === 'REJECTED' ? '🔄 Re-Verify' : '🔍 Verify'}</button></td>
        </tr>
    `).join('');
}

/**
 * Load Verified & Assigned Issues
 */
async function loadAdminVerifiedIssues() {
    try {
        const response = await fetch(`${API_BASE}/complaints/list/all`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (response.ok) {
            const issues = await response.json();
            allComplaints = issues;
            // Verified stage shows verified (pending assign) + assigned + in progress.
            const verifiedIssues = issues.filter(i =>
                i.currentStatus === 'VERIFIED' ||
                isDepartmentHeadAssignedStatus(i.currentStatus) ||
                isFieldOfficerAssignedStatus(i.currentStatus) ||
                i.currentStatus === 'IN_PROGRESS'
            );
            renderAdminVerifiedTable(verifiedIssues);
        }
    } catch (error) {
        console.error('Error loading verified issues:', error);
    }
}

function renderAdminVerifiedTable(issues) {
    const tbody = document.getElementById('adminVerifiedTable');
    
    if (!issues || issues.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No verified or assigned issues</td></tr>';
        return;
    }

    tbody.innerHTML = issues.map(issue => {
        const deptHeadName = issue.assignedByName || (issue.assignedBy ? `DeptHead #${issue.assignedBy}` : '—');
        const actionButton = issue.currentStatus === 'VERIFIED'
            ? `<button class="btn btn-primary" onclick="openAssignDeptHeadModal(${issue.complaintId})">👤 Assign Dept Head</button>`
            : `<button class="btn btn-info" onclick="openAdminVerifyModal(${issue.complaintId}, true)">📋 View</button>`;
        
        return `
            <tr>
                <td>#${issue.complaintId}</td>
                <td>${issue.title || 'General'}</td>
                <td>${issue.addressText || 'Not specified'}</td>
                <td><span class="priority-${(issue.priority || 'MEDIUM').toLowerCase()}">${issue.priority || 'MEDIUM'}</span></td>
                <td><span class="status-badge status-${(issue.currentStatus || 'REPORTED').toLowerCase()}">${getStatusLabel(issue.currentStatus)}</span></td>
                <td>${issue.assignedBy ? `Assigned to: ${deptHeadName}` : 'Pending assignment'}</td>
                <td>${actionButton}</td>
            </tr>
        `;
    }).join('');
}

function filterAdminVerifyByStatus(status) {
    let filtered = allComplaints;
    
    if (status === 'REPORTED') {
        filtered = allComplaints.filter(c => c.currentStatus === 'REPORTED');
    } else if (status === 'ESCALATED') {
        filtered = allComplaints.filter(c => c.currentStatus === 'ESCALATED');
    } else if (status === 'REJECTED') {
        filtered = allComplaints.filter(c => c.currentStatus === 'REJECTED');
    }
    
    goToPage('admin-verify', true);
    renderAdminVerifyTable(filtered);
}

function filterAdminVerifiedByStatus(status) {
    try {
        const response = fetch(`${API_BASE}/complaints/list/all`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        response.then(res => {
            if (res.ok) return res.json();
        }).then(issues => {
            let filtered = issues;
            
            if (status === 'VERIFIED') {
                filtered = issues.filter(c => c.currentStatus === 'VERIFIED');
            } else if (status === STATUS_ASSIGNED_DEPARTMENT_HEAD) {
                filtered = issues.filter(c => isDepartmentHeadAssignedStatus(c.currentStatus));
            } else if (status === STATUS_ASSIGNED_FIELD_OFFICER) {
                filtered = issues.filter(c => isFieldOfficerAssignedStatus(c.currentStatus));
            } else if (status === 'IN_PROGRESS') {
                filtered = issues.filter(c => c.currentStatus === 'IN_PROGRESS');
            } else {
                filtered = issues.filter(c =>
                    c.currentStatus === 'VERIFIED' ||
                    isDepartmentHeadAssignedStatus(c.currentStatus) ||
                    isFieldOfficerAssignedStatus(c.currentStatus) ||
                    c.currentStatus === 'IN_PROGRESS'
                );
            }
            
            goToPage('admin-verified', true);
            renderAdminVerifiedTable(filtered);
        });
    } catch (error) {
        console.error('Error filtering verified issues:', error);
    }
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
            <td>Mike Department Head</td>
            <td>mike@example.com</td>
            <td>Department Head</td>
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

        if (!response.ok) {
            throw new Error(`Failed to load complaints: ${response.status}`);
        }

        const issues = await response.json();

        // Only show complaints where this officer/contractor has an ACTIVE assignment.
        const assignmentChecks = await Promise.all(
            issues.map(async (issue) => {
                try {
                    const assignmentsRes = await fetch(`${API_BASE}/complaints/${issue.complaintId}/assignments`, {
                        headers: { 'Authorization': `Bearer ${authToken}` }
                    });

                    if (!assignmentsRes.ok) return null;

                    const assignments = await assignmentsRes.json();
                    const activeForCurrentUser = assignments.find(a =>
                        a.assignmentStatus === 'ACTIVE' &&
                        Number(a.assignedToUserId) === Number(currentUser.userId)
                    );

                    if (activeForCurrentUser) return issue;

                    if ((issue.currentStatus === 'IN_PROGRESS' || issue.currentStatus === 'RESOLVED') &&
                        Number(issue.assignedBy) === Number(currentUser.userId)) {
                        return issue;
                    }

                    return null;
                } catch (innerError) {
                    console.error(`Error loading assignments for complaint #${issue.complaintId}:`, innerError);
                    return null;
                }
            })
        );

        let officerIssues = assignmentChecks
            .filter(Boolean)
            .filter(i => {
                if (isFieldOfficerAssignedStatus(i.currentStatus)) return true;
                if (i.currentStatus === 'IN_PROGRESS' || i.currentStatus === 'RESOLVED') {
                    return Number(i.assignedBy) === Number(currentUser.userId);
                }
                return false;
            });

        if (officerTaskFilter === 'PENDING') {
            officerIssues = officerIssues.filter(i => isFieldOfficerAssignedStatus(i.currentStatus));
        } else if (officerTaskFilter === 'IN_PROGRESS') {
            officerIssues = officerIssues.filter(i => i.currentStatus === 'IN_PROGRESS');
        } else if (officerTaskFilter === 'COMPLETED') {
            officerIssues = officerIssues.filter(i => i.currentStatus === 'RESOLVED');
        }

        renderOfficerTasksTable(officerIssues);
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
            <td>${task.addressText || 'Not specified'}</td>
            <td>${task.description?.substring(0, 30)}...</td>
            <td><span class="status-badge status-${(task.currentStatus || 'REPORTED').toLowerCase()}">${getStatusLabel(task.currentStatus)}</span></td>
            <td><button class="btn btn-primary" onclick="viewIssueDetail(${task.complaintId})">View</button></td>
        </tr>
    `).join('');
}

async function loadContractorOrders() {
    try {
        const contractorData = await fetchContractorOrderData();
        let orders = contractorData.activeOrders;

        if (contractorOrderFilter === 'COMPLETED') {
            orders = contractorData.completedOrders;
        } else if (contractorOrderFilter === 'ALL') {
            orders = [...contractorData.activeOrders, ...contractorData.completedOrders];
        }

        renderContractorOrdersTable(orders);
    } catch (error) {
        console.error('Error loading contractor orders:', error);
    }
}

async function fetchContractorOrderData() {
    const response = await fetch(`${API_BASE}/complaints/list/all`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
    });

    if (!response.ok) {
        throw new Error(`Failed to load complaints: ${response.status}`);
    }

    const complaints = await response.json();
    allComplaints = complaints;

    const activeOrders = [];
    const completedOrders = [];

    await Promise.all(
        complaints.map(async (complaint) => {
            try {
                const assignmentsRes = await fetch(`${API_BASE}/complaints/${complaint.complaintId}/assignments`, {
                    headers: { 'Authorization': `Bearer ${authToken}` }
                });

                if (!assignmentsRes.ok) return;

                const assignments = await assignmentsRes.json();
                const myAssignments = assignments.filter(a =>
                    a.assignedRole === 'CONTRACTOR' &&
                    Number(a.assignedToUserId) === Number(currentUser.userId)
                );

                if (!myAssignments.length) return;

                const active = myAssignments.find(a => a.assignmentStatus === 'ACTIVE');
                const completed = myAssignments.find(a => a.assignmentStatus === 'COMPLETED');

                if (active) {
                    activeOrders.push({ complaint, assignment: active });
                }

                if (completed || complaint.currentStatus === 'RESOLVED' || complaint.currentStatus === 'CLOSED') {
                    completedOrders.push({ complaint, assignment: completed || myAssignments[0] });
                }
            } catch (error) {
                console.error(`Error loading assignments for complaint #${complaint.complaintId}:`, error);
            }
        })
    );

    return { activeOrders, completedOrders };
}

function onContractorStatClick(filter) {
    contractorOrderFilter = filter;
    goToPage('contractor-orders');
}

function onFieldOfficerStatClick(statType) {
    officerTaskFilter = statType;
    goToPage('officer-tasks');
}

async function loadCommonReports() {
    const tbody = document.getElementById('commonReportsTable');
    const summary = document.getElementById('commonReportsSummary');
    if (!tbody || !summary) return;

    summary.textContent = 'Loading reports...';

    try {
        const issues = await fetchRoleScopedReportIssues();
        const sorted = issues.slice().sort((a, b) => {
            const aDate = a.reportedAt ? new Date(a.reportedAt).getTime() : 0;
            const bDate = b.reportedAt ? new Date(b.reportedAt).getTime() : 0;
            return bDate - aDate;
        });

        const total = sorted.length;
        const open = sorted.filter(i => !['RESOLVED', 'CLOSED'].includes(i.currentStatus)).length;
        const inProgress = sorted.filter(i => i.currentStatus === 'IN_PROGRESS').length;
        const resolved = sorted.filter(i => i.currentStatus === 'RESOLVED').length;
        const closed = sorted.filter(i => i.currentStatus === 'CLOSED').length;

        summary.innerHTML = `
            <p><strong>Total Issues:</strong> ${total}</p>
            <p><strong>Open:</strong> ${open}</p>
            <p><strong>In Progress:</strong> ${inProgress}</p>
            <p><strong>Resolved:</strong> ${resolved}</p>
            <p><strong>Closed:</strong> ${closed}</p>
        `;

        if (!sorted.length) {
            tbody.innerHTML = '<tr><td colspan="6" class="text-center">No report data available</td></tr>';
            return;
        }

        tbody.innerHTML = sorted.map(issue => {
            const start = issue.reportedAt ? new Date(issue.reportedAt).toLocaleDateString() : 'N/A';
            const end = issue.closedAt
                ? new Date(issue.closedAt).toLocaleDateString()
                : issue.resolvedAt
                    ? new Date(issue.resolvedAt).toLocaleDateString()
                    : 'Ongoing';

            return `
                <tr>
                    <td>#${issue.complaintId}</td>
                    <td>${issue.title || issue.categoryName || 'General'}</td>
                    <td>${issue.departmentName || issue.departmentId || 'N/A'}</td>
                    <td><span class="status-badge status-${(issue.currentStatus || 'REPORTED').toLowerCase()}">${getStatusLabel(issue.currentStatus)}</span></td>
                    <td>${start} -> ${end}</td>
                    <td><button class="btn btn-primary" onclick="viewIssueDetail(${issue.complaintId})">View</button></td>
                </tr>
            `;
        }).join('');
    } catch (error) {
        console.error('Error loading reports:', error);
        summary.textContent = 'Unable to load reports';
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">Unable to load reports</td></tr>';
    }
}

async function fetchRoleScopedReportIssues() {
    if (currentUser.role === 'CITIZEN') {
        const response = await fetch(`${API_BASE}/complaints?citizenId=${currentUser.userId}`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        if (!response.ok) throw new Error(`Failed to load citizen reports: ${response.status}`);
        const issues = await response.json();
        allComplaints = issues;
        return issues;
    }

    const response = await fetch(`${API_BASE}/complaints/list/all`, {
        headers: { 'Authorization': `Bearer ${authToken}` }
    });
    if (!response.ok) throw new Error(`Failed to load reports: ${response.status}`);

    const issues = await response.json();
    if (currentUser.role === 'ADMIN') {
        allComplaints = issues;
        return issues;
    }

    const checks = await Promise.all(issues.map(async (issue) => {
        try {
            const res = await fetch(`${API_BASE}/complaints/${issue.complaintId}/assignments`, {
                headers: { 'Authorization': `Bearer ${authToken}` }
            });
            const assignments = res.ok ? await res.json() : [];

            if (currentUser.role === 'DEPARTMENT_HEAD') {
                const involved = Number(issue.assignedBy) === Number(currentUser.userId) || assignments.some(a =>
                    Number(a.assignedToUserId) === Number(currentUser.userId) ||
                    Number(a.assignedByUserId) === Number(currentUser.userId)
                );
                return involved ? issue : null;
            }

            if (currentUser.role === 'FIELD_OFFICER') {
                const involved = Number(issue.assignedBy) === Number(currentUser.userId) || assignments.some(a =>
                    Number(a.assignedToUserId) === Number(currentUser.userId) ||
                    Number(a.assignedByUserId) === Number(currentUser.userId)
                );
                return involved ? issue : null;
            }

            if (currentUser.role === 'CONTRACTOR') {
                const involved = assignments.some(a =>
                    a.assignedRole === 'CONTRACTOR' &&
                    Number(a.assignedToUserId) === Number(currentUser.userId)
                );
                return involved ? issue : null;
            }

            return null;
        } catch (error) {
            console.error(`Error loading assignments for report complaint #${issue.complaintId}:`, error);
            return null;
        }
    }));

    const filtered = checks.filter(Boolean);
    allComplaints = filtered;
    return filtered;
}

async function loadOfficerReports() {
    const tbody = document.getElementById('officerReportsTable');
    const summary = document.getElementById('officerReportsSummary');
    if (summary) {
        summary.textContent = 'Loading reports...';
    }

    try {
        const response = await fetch(`${API_BASE}/complaints/list/all`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        if (!response.ok) {
            throw new Error(`Failed to load complaints: ${response.status}`);
        }

        const complaints = await response.json();
        const assignmentChecks = await Promise.all(
            complaints.map(async (complaint) => {
                try {
                    const assignmentsRes = await fetch(`${API_BASE}/complaints/${complaint.complaintId}/assignments`, {
                        headers: { 'Authorization': `Bearer ${authToken}` }
                    });
                    if (!assignmentsRes.ok) return null;

                    const assignments = await assignmentsRes.json();
                    const activeForCurrentUser = assignments.find(a =>
                        a.assignmentStatus === 'ACTIVE' &&
                        Number(a.assignedToUserId) === Number(currentUser.userId)
                    );
                    return activeForCurrentUser ? complaint : null;
                } catch (error) {
                    return null;
                }
            })
        );

        const myComplaints = assignmentChecks.filter(Boolean);
        const pending = myComplaints.filter(c => isFieldOfficerAssignedStatus(c.currentStatus)).length;
        const progress = myComplaints.filter(c => c.currentStatus === 'IN_PROGRESS').length;
        const completed = myComplaints.filter(c => c.currentStatus === 'RESOLVED').length;

        if (summary) {
            summary.innerHTML = `
                <p><strong>Pending Tasks:</strong> ${pending}</p>
                <p><strong>In Progress:</strong> ${progress}</p>
                <p><strong>Completed:</strong> ${completed}</p>
            `;
        }

        if (tbody) {
            const recent = myComplaints.slice(0, 5);
            tbody.innerHTML = recent.length ? recent.map(c => `
                <tr>
                    <td>#${c.complaintId}</td>
                    <td>${c.departmentName || 'N/A'}</td>
                    <td>${getStatusLabel(c.currentStatus)}</td>
                    <td><button class="btn btn-sm btn-info" onclick="viewIssueDetail(${c.complaintId})">View</button></td>
                </tr>
            `).join('') : '<tr><td colspan="4" class="text-center">No report items</td></tr>';
        }
    } catch (error) {
        console.error('Error loading officer reports:', error);
        if (summary) summary.textContent = 'Unable to load reports';
        if (tbody) tbody.innerHTML = '<tr><td colspan="4" class="text-center">Unable to load reports</td></tr>';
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
            <td>#${order.complaint.complaintId}</td>
            <td>${order.complaint.description?.substring(0, 30)}...</td>
            <td>${order.complaint.categoryName || order.complaint.title || 'General'}</td>
            <td><span class="status-badge status-${(order.complaint.currentStatus || 'IN_PROGRESS').toLowerCase()}">${getStatusLabel(order.complaint.currentStatus)}</span></td>
            <td><button class="btn btn-primary" onclick="viewWorkOrder(${order.complaint.complaintId})">View</button></td>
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
    const addressText = document.getElementById('issueAddress').value;
    const latitude = document.getElementById('issueLatitude').value;
    const longitude = document.getElementById('issueLongitude').value;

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

    if (!addressText || addressText.trim().length === 0) {
        showError('reportError', 'Please enter location/address');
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
            citizenId: currentUser.userId,
            addressText: addressText,
            latitude: latitude ? parseFloat(latitude) : null,
            longitude: longitude ? parseFloat(longitude) : null,
            image: selectedImageBase64 || null // Include image as base64
        };

        console.log('Submitting complaint with location:', payload);
        console.log('Image size in bytes:', selectedImageBase64 ? selectedImageBase64.length : 0);
        console.log('Image first 100 chars:', selectedImageBase64 ? selectedImageBase64.substring(0, 100) : 'NO IMAGE');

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
                document.getElementById('issueAddress').value = ''; // Clear address
                document.getElementById('issueLatitude').value = ''; // Clear latitude
                document.getElementById('issueLongitude').value = ''; // Clear longitude
                toggleCustomIssueType(); // Hide custom input
                clearImagePreview();
                // Reset file input
                const fileInput = document.getElementById('issueImage');
                if (fileInput) fileInput.value = '';
                selectedImageFile = null;
                selectedImageBase64 = null;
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

async function viewIssueDetail(issueId) {
    const issue = allComplaints.find(c => Number(c.complaintId) === Number(issueId));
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
    currentOfficerTaskIssueId = issueId;
    selectedOfficerWorkImageBase64 = null;
    selectedOfficerWorkImageType = null;
    selectedContractorWorkingImages = [];
    selectedContractorCompletionImages = [];

    // Build status timeline
    const timeline = buildStatusTimeline(issue.currentStatus);

    let assignments = [];
    try {
        const assignmentsRes = await fetch(`${API_BASE}/complaints/${issue.complaintId}/assignments`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        assignments = assignmentsRes.ok ? await assignmentsRes.json() : [];
    } catch (error) {
        console.error(`Error loading assignments for issue #${issue.complaintId}:`, error);
    }

    const activeContractorAssignment = assignments.find(a =>
        a.assignmentStatus === 'ACTIVE' && a.assignedRole === 'CONTRACTOR'
    );
    const latestContractorAssignment = activeContractorAssignment || assignments.find(a => a.assignedRole === 'CONTRACTOR');
    const myActiveContractorAssignment = assignments.find(a =>
        (a.assignmentStatus === 'ACTIVE' || a.assignmentStatus === 'COMPLETED') &&
        a.assignedRole === 'CONTRACTOR' &&
        Number(a.assignedToUserId) === Number(currentUser?.userId)
    );

    const isOfficerWorkStage = currentUser && currentUser.role === 'FIELD_OFFICER' &&
        [STATUS_ASSIGNED_FIELD_OFFICER, STATUS_ASSIGNED_LEGACY].includes(issue.currentStatus);

    const officerWorkSection = isOfficerWorkStage ? `
            <div style="background: #eef6ff; padding: 15px; border-radius: 8px; border: 1px solid #cfe2ff;">
                <h4 style="margin: 0 0 15px 0;">👷 Field Officer Work Order</h4>
                <div style="display: grid; gap: 15px;">
                    <div>
                        <strong>Complaint Department:</strong>
                        <p style="margin: 5px 0 0 0;">${issue.departmentName || 'N/A'}</p>
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 6px; font-weight: 600;">Work Photo</label>
                        <input type="file" id="officerTaskImage" accept="image/*" onchange="handleOfficerWorkImageSelect(event)">
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 6px; font-weight: 600;">Assign Contractor</label>
                        <select id="officerTaskContractor" required>
                            <option value="">Loading contractors...</option>
                        </select>
                    </div>
                    <div>
                        <label style="display: block; margin-bottom: 6px; font-weight: 600;">Remarks</label>
                        <textarea id="officerTaskRemarks" placeholder="Add work notes before sending to contractor..." style="width: 100%; min-height: 90px; padding: 10px; border-radius: 6px; border: 1px solid #ccc;"></textarea>
                    </div>
                    <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                        <button type="button" class="btn btn-primary" onclick="submitOfficerWorkOrder()">📨 Send Work Order to Contractor</button>
                        <button type="button" class="btn btn-secondary" onclick="loadContractorsForWorkOrder()">Refresh Contractors</button>
                    </div>
                </div>
            </div>
    ` : '';

            const contractorInfoSection = issue.currentStatus === 'IN_PROGRESS' ? `
                <div style="background: #f3fff5; padding: 15px; border-radius: 8px; border: 1px solid #b7ebc6;">
                <h4 style="margin: 0 0 15px 0;">🏗 Contractor Assignment</h4>
                <p style="margin: 0 0 8px 0;"><strong>Contractor:</strong> ${latestContractorAssignment?.assignedToName || 'Not available'}</p>
                <p style="margin: 0 0 8px 0;"><strong>Assignment Status:</strong> ${latestContractorAssignment?.assignmentStatus || 'N/A'}</p>
                <p style="margin: 0;"><strong>Assigned At:</strong> ${latestContractorAssignment?.assignedAt ? new Date(latestContractorAssignment.assignedAt).toLocaleString() : 'N/A'}</p>
                </div>
            ` : '';

    const contractorCompletionSection = (currentUser?.role === 'CONTRACTOR' && issue.currentStatus === 'IN_PROGRESS' && myActiveContractorAssignment) ? `
            <div style="background: #fff7ed; padding: 15px; border-radius: 8px; border: 1px solid #fed7aa;">
                <h4 style="margin: 0 0 15px 0;">📈 Contractor Report</h4>
                <div class="form-group" style="margin-bottom: 12px;">
                    <label style="display: block; margin-bottom: 6px; font-weight: 600;">Upload Completion Image</label>
                    <input type="file" id="contractorCompletionImage" accept="image/*" onchange="handleContractorCompletionImageSelect(event)">
                    <small style="display: block; color: #666; margin-top: 4px;">Upload photo of completed work</small>
                    <div id="contractorCompletionImagePreview" style="margin-top: 10px;"></div>
                </div>
                <div class="form-group" style="margin-bottom: 12px;">
                    <label style="display: block; margin-bottom: 6px; font-weight: 600;">Completion Details</label>
                    <textarea id="contractorCompletionDetails" placeholder="Describe completed work, materials used, and verification notes..." style="width: 100%; min-height: 100px; padding: 10px; border-radius: 6px; border: 1px solid #ccc;"></textarea>
                </div>
                <button type="button" class="btn btn-success" onclick="submitContractorCompletionFromModal(${issue.complaintId})">✅ Mark As Resolved</button>
            </div>
    ` : '';

    // Determine which action buttons to show
    let actionButtons = '';
    
    // Escalate button - show if issue is not resolved and is pending/not escalated
    if (!['RESOLVED', 'CLOSED'].includes(issue.currentStatus) && issue.currentStatus !== 'ESCALATED') {
        actionButtons += `<button class="btn btn-warning" onclick="escalateIssue(${issue.complaintId})">⬆️ Escalate Issue</button>`;
    }
    
    // Confirm Closure button - show when resolved
    if (issue.currentStatus === 'RESOLVED') {
        actionButtons += `<button class="btn btn-success" onclick="confirmClosure(${issue.complaintId})">✅ Confirm Closure</button>`;
    }
    
    // Reopen button - show when closed but citizen wants to reopen
    if (issue.currentStatus === 'CLOSED') {
        actionButtons += `<button class="btn btn-info" onclick="reopenIssue(${issue.complaintId})">🔄 Reopen Issue</button>`;
    }
    
    // Feedback button - show when resolved or closed
    if (['RESOLVED', 'CLOSED'].includes(issue.currentStatus)) {
        actionButtons += `<button class="btn btn-secondary" onclick="showFeedbackForm(${issue.complaintId})">⭐ Provide Feedback</button>`;
    }
    
    // Delete button - show only if not resolved (can delete pending/reported issues)
    if (!['IN_PROGRESS', 'RESOLVED', 'CLOSED'].includes(issue.currentStatus)) {
        actionButtons += `<button class="btn btn-danger" onclick="deleteIssue(${issue.complaintId})">🗑️ Delete Issue</button>`;
    }

    modalBody.innerHTML = `
        <div style="display: grid; gap: 20px;">
            <!-- Basic Info -->
            <div style="background: #f5f5f5; padding: 15px; border-radius: 8px;">
                <h4 style="margin: 0 0 15px 0;">📋 Issue Information</h4>
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                    <div>
                        <strong>Issue ID:</strong>
                        <p style="margin: 5px 0 0 0;">#${issue.complaintId}</p>
                    </div>
                    <div>
                        <strong>Type:</strong>
                        <p style="margin: 5px 0 0 0;">${issue.title || 'General'}</p>
                    </div>
                    <div>
                        <strong>Priority:</strong>
                        <p style="margin: 5px 0 0 0;"><span class="${priorityClass}">${issue.priority || 'MEDIUM'}</span></p>
                    </div>
                    <div>
                        <strong>Reported Date:</strong>
                        <p style="margin: 5px 0 0 0;">${issue.reportedAt ? new Date(issue.reportedAt).toLocaleDateString() : 'N/A'}</p>
                    </div>
                </div>
                <div style="margin-top: 15px;">
                    <strong>Description:</strong>
                    <p style="margin: 5px 0 0 0; background: white; padding: 10px; border-radius: 4px;">${issue.description || 'No description provided'}</p>
                </div>
            </div>

            <!-- Status Timeline -->
            <div style="background: #e3f2fd; padding: 15px; border-radius: 8px;">
                <h4 style="margin: 0 0 15px 0;">🔄 Status Timeline</h4>
                <div style="display: flex; align-items: center; gap: 10px; overflow-x: auto; padding: 10px 0; font-size: 12px;">
                    ${timeline}
                </div>
            </div>

            <!-- Location & GPS -->
            <div style="background: #f5f5f5; padding: 15px; border-radius: 8px;">
                <h4 style="margin: 0 0 15px 0;">📍 Location Details</h4>
                <div>
                    <strong>Address:</strong>
                    <p style="margin: 5px 0 0 0; background: white; padding: 10px; border-radius: 4px;">${issue.addressText || 'Not specified'}</p>
                </div>
                <div style="margin-top: 15px;">
                    <strong>GPS Coordinates:</strong>
                    <p style="margin: 5px 0 0 0; background: white; padding: 10px; border-radius: 4px;">
                        📌 Latitude: <strong>${issue.latitude ? issue.latitude.toFixed(6) : 'N/A'}</strong><br/>
                        📍 Longitude: <strong>${issue.longitude ? issue.longitude.toFixed(6) : 'N/A'}</strong>
                    </p>
                </div>
                ${issue.latitude && issue.longitude ? `
                <div style="margin-top: 15px;">
                    <p style="font-size: 12px; color: #666;">📺 View on map: <a href="https://www.google.com/maps?q=${issue.latitude},${issue.longitude}" target="_blank" style="color: #2196f3; text-decoration: underline;">Open in Google Maps ↗</a></p>
                </div>
                ` : ''}
            </div>

            <!-- Image Preview -->
            ${issue.image ? `
            <div style="background: #f5f5f5; padding: 15px; border-radius: 8px;">
                <h4 style="margin: 0 0 15px 0;">📷 Issue Photo</h4>
                <img src="${issue.image}" style="max-width: 100%; height: 300px; object-fit: cover; border-radius: 4px;">
            </div>
            ` : '<p style="color: #999;">📷 No image attached</p>'}

            ${officerWorkSection}
            ${contractorInfoSection}
            ${contractorCompletionSection}

            <!-- Status History -->
            <div style="background: #f5f5f5; padding: 15px; border-radius: 8px;">
                <h4 style="margin: 0 0 15px 0;">📊 Current Status</h4>
                <p style="margin: 0;">
                    <span class="status-badge ${statusClass}" style="padding: 8px 12px; border-radius: 4px; display: inline-block;">
                        ${issue.currentStatus === 'REPORTED' ? '🆕 Reported - Awaiting Verification' :
                          issue.currentStatus === 'VERIFIED' ? '✅ Verified - Ready for Assignment' :
                          isDepartmentHeadAssignedStatus(issue.currentStatus) ? '👤 Assigned to Department Head' :
                          isFieldOfficerAssignedStatus(issue.currentStatus) ? '🧰 Assigned to Field Officer' :
                          issue.currentStatus === 'IN_PROGRESS' ? '🔄 In Progress - Work Ongoing' :
                          issue.currentStatus === 'RESOLVED' ? '✔️ Resolved - Work Completed' :
                          issue.currentStatus === 'ESCALATED' ? '⚠️ Escalated - Requires Higher Authority' :
                          issue.currentStatus === 'CLOSED' ? '🔒 Closed - Issue Resolved' :
                          issue.currentStatus}
                    </span>
                </p>
                ${issue.verifiedAt ? `<p style="margin: 10px 0 0 0; font-size: 12px; color: #666;">✓ Verified: ${new Date(issue.verifiedAt).toLocaleString()}</p>` : ''}
                ${issue.resolvedAt ? `<p style="margin: 5px 0 0 0; font-size: 12px; color: #666;">✓ Resolved: ${new Date(issue.resolvedAt).toLocaleString()}</p>` : ''}
                ${issue.closedAt ? `<p style="margin: 5px 0 0 0; font-size: 12px; color: #666;">✓ Closed: ${new Date(issue.closedAt).toLocaleString()}</p>` : ''}
            </div>

            <!-- Action Buttons -->
            <div style="display: flex; gap: 10px; flex-wrap: wrap; background: #fff; padding: 15px; border-radius: 8px; border: 1px solid #ddd;">
                ${actionButtons}
            </div>
        </div>
    `;

    modal.classList.remove('hidden');

    if (isOfficerWorkStage) {
        loadContractorsForWorkOrder();
    }
}

async function filesToImagePayload(files) {
    return Promise.all(files.map(file => new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve({
            base64: reader.result,
            fileType: file.type || 'image/jpeg',
            fileName: file.name
        });
        reader.onerror = reject;
        reader.readAsDataURL(file);
    })));
}

function renderContractorImagePreviews(containerId, images) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!images || !images.length) {
        container.innerHTML = '';
        return;
    }

    container.innerHTML = `
        <div style="display: grid; gap: 10px;">
            <div style="border: 1px solid #ddd; border-radius: 8px; overflow: hidden; background: #fff;">
                <img src="${images[0].base64}" alt="primary preview" title="${images[0].fileName || 'image'}" style="width: 100%; max-height: 220px; object-fit: contain; display: block;" />
            </div>
            <div style="display: flex; flex-wrap: wrap; gap: 8px;">
                ${images.map(image => `
                    <div style="width: 88px; height: 88px; border: 1px solid #ddd; border-radius: 6px; overflow: hidden; background: #fff;">
                        <img src="${image.base64}" alt="upload" title="${image.fileName || 'image'}" style="width: 100%; height: 100%; object-fit: cover;" />
                    </div>
                `).join('')}
            </div>
            <small style="color: #666;">${images.length} image(s) selected</small>
        </div>
    `;
}

async function handleContractorCompletionImageSelect(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
        renderContractorImagePreviews('contractorCompletionImagePreview', selectedContractorCompletionImages);
        return;
    }

    try {
        const added = await filesToImagePayload(files);
        selectedContractorCompletionImages = [...selectedContractorCompletionImages, ...added];
        renderContractorImagePreviews('contractorCompletionImagePreview', selectedContractorCompletionImages);
        event.target.value = '';
    } catch (error) {
        console.error('Error reading completion images:', error);
        alert('Unable to read selected completion images');
    }
}

async function submitContractorCompletionFromModal(issueId) {
    const details = (document.getElementById('contractorCompletionDetails')?.value || '').trim();

    if (!selectedContractorCompletionImages.length) {
        alert('Please upload at least one completion image');
        return;
    }

    if (!details) {
        alert('Please add completion details');
        return;
    }

    try {
        const assignmentRes = await fetch(`${API_BASE}/complaints/${issueId}/assignments`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const assignments = assignmentRes.ok ? await assignmentRes.json() : [];
        const activeContractorAssignment = assignments.find(a =>
            a.assignmentStatus === 'ACTIVE' &&
            a.assignedRole === 'CONTRACTOR' &&
            Number(a.assignedToUserId) === Number(currentUser.userId)
        );

        if (!activeContractorAssignment) {
            throw new Error('No active contractor assignment found for this issue');
        }

        for (const image of selectedContractorCompletionImages) {
            const completionAttachmentRes = await fetch(`${API_BASE}/complaints/${issueId}/attachments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({
                    uploadedByUserId: currentUser.userId,
                    fileUrl: image.base64,
                    fileType: image.fileType
                })
            });

            if (!completionAttachmentRes.ok) {
                throw new Error('Failed to upload completion images');
            }
        }

        const completeAssignmentRes = await fetch(`${API_BASE}/complaints/${issueId}/assignments/${activeContractorAssignment.assignmentId}/complete`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                completedByUserId: currentUser.userId,
                remarks: details
            })
        });

        if (!completeAssignmentRes.ok) {
            const txt = await completeAssignmentRes.text();
            throw new Error(txt || 'Failed to complete assignment');
        }

        const statusRes = await fetch(`${API_BASE}/complaints/${issueId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                newStatus: 'RESOLVED',
                changedByUserId: currentUser.userId,
                remarks: details
            })
        });

        if (!statusRes.ok) {
            const txt = await statusRes.text();
            throw new Error(txt || 'Failed to mark issue as RESOLVED');
        }

        alert(`Issue #${issueId} marked as RESOLVED with completion report.`);
        closeIssueDetail();
        loadContractorStats();
        loadContractorOrders();
        if (currentPage === 'common-reports') loadCommonReports();
        addNotification(`Issue #${issueId} completed by contractor.`);
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

function buildStatusTimeline(currentStatus) {
    const stages = [
        { status: 'REPORTED', label: '🆕 Reported', icon: '●' },
        { status: 'VERIFIED', label: '✅ Verified', icon: '●' },
        { status: STATUS_ASSIGNED_DEPARTMENT_HEAD, label: '👤 Dept Head', icon: '●' },
        { status: STATUS_ASSIGNED_FIELD_OFFICER, label: '🧰 Field Officer', icon: '●' },
        { status: 'IN_PROGRESS', label: '🔄 Progress', icon: '●' },
        { status: 'RESOLVED', label: '✔️ Resolved', icon: '●' },
        { status: 'CLOSED', label: '🔒 Closed', icon: '●' }
    ];
    
    const currentIndex = stages.findIndex(s => s.status === currentStatus);
    
    return stages.map((stage, index) => {
        const isActive = index === currentIndex;
        const isCompleted = index < currentIndex;
        const isEscalated = currentStatus === 'ESCALATED';
        
        let color = '#ccc';
        if (isEscalated && index <= 1) color = '#ff9800'; // Orange for escalated
        else if (isCompleted) color = '#4caf50'; // Green for completed
        else if (isActive) color = '#2196f3'; // Blue for current
        
        return `
            <div style="text-align: center; min-width: 80px;">
                <div style="font-size: 20px; color: ${color}; margin-bottom: 5px;">${stage.icon}</div>
                <div style="color: ${color}; font-weight: ${isActive ? 'bold' : 'normal'};">${stage.label}</div>
            </div>
            ${index < stages.length - 1 ? `<div style="width: 20px; height: 2px; background: ${isCompleted ? '#4caf50' : '#ccc'}; margin-top: 10px;"></div>` : ''}
        `;
    }).join('');
}

function closeIssueDetail() {
    const modal = document.getElementById('issueDetailModal');
    modal.classList.add('hidden');
    currentOfficerTaskIssueId = null;
    selectedOfficerWorkImageBase64 = null;
    selectedOfficerWorkImageType = null;
    selectedContractorWorkingImages = [];
    selectedContractorCompletionImages = [];
}

async function loadContractorsForWorkOrder() {
    const select = document.getElementById('officerTaskContractor');
    if (!select) return;

    select.innerHTML = '<option value="">Loading contractors...</option>';

    try {
        const response = await fetch(`${API_BASE}/users/contractors`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${authToken}` }
        });

        const contractors = response.ok ? await response.json() : [];
        if (!contractors || contractors.length === 0) {
            select.innerHTML = '<option value="">No contractors available</option>';
            return;
        }

        select.innerHTML = '<option value="">Select contractor</option>' + contractors.map(contractor =>
            `<option value="${contractor.userId}">${contractor.fullName} (${contractor.email})</option>`
        ).join('');
    } catch (error) {
        console.error('Error loading contractors:', error);
        select.innerHTML = '<option value="">Error loading contractors</option>';
    }
}

async function submitOfficerWorkOrder() {
    const issueId = currentOfficerTaskIssueId;
    const contractorId = document.getElementById('officerTaskContractor')?.value;
    const remarks = document.getElementById('officerTaskRemarks')?.value || 'Work order sent to contractor';

    if (!issueId) {
        alert('No issue selected');
        return;
    }

    if (!contractorId) {
        alert('Please select a contractor');
        return;
    }

    try {
        if (selectedOfficerWorkImageBase64) {
            await fetch(`${API_BASE}/complaints/${issueId}/attachments`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify({
                    uploadedByUserId: currentUser.userId,
                    fileUrl: selectedOfficerWorkImageBase64,
                    fileType: selectedOfficerWorkImageType || 'image/jpeg'
                })
            });
        }

        const response = await fetch(`${API_BASE}/complaints/${issueId}/assignments`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                assignedToUserId: parseInt(contractorId, 10),
                assignedByUserId: currentUser.userId
            })
        });

        if (!response.ok) {
            const text = await response.text();
            throw new Error(text || response.statusText);
        }

        alert(`✅ Work order sent to contractor for issue #${issueId}`);
        closeIssueDetail();
        loadOfficerTasks();
        loadOfficerStats();
        loadSupervisorAssignedIssues?.();
    } catch (error) {
        console.error('Error submitting work order:', error);
        alert(`Failed to send work order: ${error.message}`);
    }
}

// ==================== CITIZEN ISSUE ACTIONS ====================

/**
 * Escalate Issue - Mark issue as escalated if delayed
 * Typically used when issue is not resolved within SLA time
 */
function escalateIssue(issueId) {
    const issue = allComplaints.find(c => c.complaintId === issueId);
    if (!issue) {
        alert('Issue not found');
        return;
    }

    if (!confirm(`Are you sure you want to escalate Issue #${issueId}? This will notify higher authorities.`)) {
        return;
    }

    console.log(`Escalating issue ${issueId}`);
    
    fetch(`${API_BASE}/complaints/${issueId}/escalate?citizenId=${currentUser.userId}`, {
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    })
    .then(response => {
        if (response.ok) {
            return response.json();
        }
        throw new Error(response.statusText);
    })
    .then(data => {
        console.log('Issue escalated:', data);
        alert(`⬆️ Issue #${issueId} has been escalated to higher authorities.`);
        closeIssueDetail();
        loadCitizenIssues();
    })
    .catch(error => {
        console.error('Error escalating issue:', error);
        alert(`Failed to escalate issue: ${error.message}`);
    });
}

/**
 * Confirm Closure - Confirm when issue is resolved
 * Changes status from RESOLVED to CLOSED
 */
function confirmClosure(issueId) {
    const issue = allComplaints.find(c => c.complaintId === issueId);
    if (!issue) {
        alert('Issue not found');
        return;
    }

    if (!confirm(`Are you sure you want to close Issue #${issueId}? This marks the complaint as permanently closed.`)) {
        return;
    }

    console.log(`Confirming closure for issue ${issueId}`);
    
    fetch(`${API_BASE}/complaints/${issueId}/close?citizenId=${currentUser.userId}`, {
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    })
    .then(response => {
        if (response.ok) {
            return response.json();
        }
        throw new Error(response.statusText);
    })
    .then(data => {
        console.log('Issue closed:', data);
        alert(`✅ Issue #${issueId} has been closed.`);
        closeIssueDetail();
        loadCitizenIssues();
    })
    .catch(error => {
        console.error('Error closing issue:', error);
        alert(`Failed to close issue: ${error.message}`);
    });
}

/**
 * Reopen Issue - Reopen a closed issue if problem persists
 * Changes status from CLOSED back to REPORTED
 */
function reopenIssue(issueId) {
    const reason = prompt('Please provide reason for reopening:');
    if (!reason) return;

    const issue = allComplaints.find(c => c.complaintId === issueId);
    if (!issue) {
        alert('Issue not found');
        return;
    }

    console.log(`Reopening issue ${issueId} with reason: ${reason}`);
    
    fetch(`${API_BASE}/complaints/${issueId}/reopen?citizenId=${currentUser.userId}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ reason })
    })
    .then(response => {
        if (response.ok) {
            return response.json();
        }
        throw new Error(response.statusText);
    })
    .then(data => {
        console.log('Issue reopened:', data);
        alert('Issue #' + issueId + ' has been reopened. Admin will review it again.');
        closeIssueDetail();
        loadCitizenIssues();
    })
    .catch(error => {
        console.error('Error reopening issue:', error);
        alert('Failed to reopen issue: ' + error.message);
    });
}

/**
 * Delete Issue - Citizen can delete their own issue if not in progress
 */
function deleteIssue(issueId) {
    const issue = allComplaints.find(c => c.complaintId === issueId);
    if (!issue) {
        alert('Issue not found');
        return;
    }

    if (!confirm(`Are you sure you want to DELETE Issue #${issueId}? This action cannot be undone.`)) {
        return;
    }

    if (!confirm('This will permanently remove your complaint from the system. Confirm?')) {
        return;
    }

    console.log(`Deleting issue ${issueId}`);
    
    // Call backend API to delete
    fetch(`${API_BASE}/complaints/${issueId}`, {
        method: 'DELETE',
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    })
    .then(response => {
        if (response.ok) {
            console.log(`Issue ${issueId} deleted successfully`);
            alert(`🗑️ Issue #${issueId} has been permanently deleted.`);
            closeIssueDetail();
            loadCitizenIssues(); // Reload after successful deletion
        } else {
            alert(`Failed to delete issue: ${response.statusText}`);
        }
    })
    .catch(error => {
        console.error('Error deleting issue:', error);
        alert('Error deleting issue. Please try again.');
    });
}

/**
 * Show Feedback Form - Let citizen provide feedback after resolution
 */
function showFeedbackForm(issueId) {
    const issue = allComplaints.find(c => c.complaintId === issueId);
    if (!issue) {
        alert('Issue not found');
        return;
    }

    // Create feedback modal
    const feedbackHTML = `
        <div style="background: white; padding: 20px; border-radius: 8px; border: 2px solid #2196f3;">
            <h3 style="margin: 0 0 15px 0;">⭐ Rate Your Experience</h3>
            <div style="margin-bottom: 20px;">
                <p style="margin: 0 0 10px 0;"><strong>How satisfied are you with the resolution?</strong></p>
                <div style="display: flex; gap: 10px; font-size: 24px;">
                    <span style="cursor: pointer;" onclick="selectRating(1)">⭐</span>
                    <span style="cursor: pointer;" onclick="selectRating(2)">⭐⭐</span>
                    <span style="cursor: pointer;" onclick="selectRating(3)">⭐⭐⭐</span>
                    <span style="cursor: pointer;" onclick="selectRating(4)">⭐⭐⭐⭐</span>
                    <span style="cursor: pointer;" onclick="selectRating(5)">⭐⭐⭐⭐⭐</span>
                </div>
                <p style="margin: 10px 0; font-size: 12px; color: #666;" id="ratingDisplay"></p>
            </div>
            <div style="margin-bottom: 20px;">
                <label style="display: block; margin-bottom: 5px;"><strong>Additional Comments:</strong></label>
                <textarea id="feedbackComment" placeholder="Tell us how we can improve..." style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; min-height: 100px; font-family: Arial;"></textarea>
            </div>
            <div style="display: flex; gap: 10px;">
                <button class="btn btn-success" onclick="submitFeedback(${issueId})">✅ Submit Feedback</button>
                <button class="btn btn-secondary" onclick="closeFeedback()">Cancel</button>
            </div>
        </div>
    `;

    // Show in issue detail modal
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = feedbackHTML;
}

let currentRating = 0;

function selectRating(stars) {
    currentRating = stars;
    const ratingDisplay = document.getElementById('ratingDisplay');
    ratingDisplay.textContent = `You rated: ${'⭐'.repeat(stars)}`;
}

function submitFeedback(issueId) {
    if (currentRating === 0) {
        alert('Please select a rating');
        return;
    }

    const comment = document.getElementById('feedbackComment').value;
    
    console.log(`Submitting feedback for issue ${issueId}: ${currentRating} stars, comment: ${comment}`);
    
    // Backend call would go here:
    // fetch(`/api/complaints/${issueId}/feedback`, { 
    //     method: 'POST', 
    //     body: { rating: currentRating, comment } 
    // })
    
    alert(`✅ Thank you for your feedback! Your rating and comments help us improve our services.`);
    currentRating = 0;
    closeIssueDetail();
    loadCitizenIssues();
}

function closeFeedback() {
    currentRating = 0;
    closeIssueDetail();
}

// ==================== ADMIN VERIFY & ASSIGN FUNCTIONS ====================
let currentIssueForVerification = null;

function openAdminVerifyModal(issueId, readOnly = false) {
    const issue = allComplaints.find(c => c.complaintId === issueId);
    if (!issue) {
        alert('Issue not found');
        return;
    }

    currentIssueForVerification = issue;
    const modal = document.getElementById('adminVerifyModal');
    const modalTitle = document.getElementById('verifyModalTitle');
    const modalBody = document.getElementById('verifyIssueDetails');

    modalTitle.textContent = readOnly ? `Issue Details #${issue.complaintId}` : `Verify Issue #${issue.complaintId}`;

    const statusClass = `status-${(issue.currentStatus || 'REPORTED').toLowerCase()}`;
    const priorityClass = `priority-${(issue.priority || 'MEDIUM').toLowerCase()}`;

    modalBody.innerHTML = `
        <div style="display: grid; gap: 15px;">
            <div style="background: #f5f5f5; padding: 15px; border-radius: 8px;">
                <h4 style="margin: 0 0 10px 0;">Issue Information</h4>
                
                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin-bottom: 15px;">
                    <div>
                        <strong>Issue ID:</strong>
                        <p style="margin: 5px 0 0 0;">#${issue.complaintId}</p>
                    </div>
                    <div>
                        <strong>Type/Category:</strong>
                        <p style="margin: 5px 0 0 0;">${issue.title || 'General'}</p>
                    </div>
                    <div>
                        <strong>Priority:</strong>
                        <p style="margin: 5px 0 0 0;"><span class="${priorityClass}">${issue.priority || 'MEDIUM'}</span></p>
                    </div>
                    <div>
                        <strong>Current Status:</strong>
                        <p style="margin: 5px 0 0 0;"><span class="status-badge ${statusClass}">${issue.currentStatus || 'REPORTED'}</span></p>
                    </div>
                </div>

                <div style="margin: 15px 0;">
                    <strong>Description:</strong>
                    <p style="margin: 5px 0 0 0; background: white; padding: 10px; border-radius: 4px;">${issue.description || 'No description provided'}</p>
                </div>

                <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px; margin: 15px 0;">
                    <div>
                        <strong>Location/Address:</strong>
                        <p style="margin: 5px 0 0 0;">${issue.addressText || 'Not specified'}</p>
                    </div>
                    <div>
                        <strong>Coordinates:</strong>
                        <p style="margin: 5px 0 0 0;">Lat: ${issue.latitude || 'N/A'}, Long: ${issue.longitude || 'N/A'}</p>
                    </div>
                </div>

                <div>
                    <strong>Reported Date:</strong>
                    <p style="margin: 5px 0 0 0;">${issue.reportedAt ? new Date(issue.reportedAt).toLocaleString() : 'N/A'}</p>
                </div>
            </div>

            ${issue.image ? `
            <div style="background: #f5f5f5; padding: 15px; border-radius: 8px;">
                <h4 style="margin: 0 0 10px 0;">📷 Attached Image</h4>
                <img src="${issue.image}" style="max-width: 100%; height: auto; border-radius: 4px;">
            </div>
            ` : '<p style="color: #999;">No image attached</p>'}

            <div style="background: #e3f2fd; padding: 15px; border-radius: 8px;">
                <h4 style="margin: 0 0 10px 0;">📋 Issue Stage & Assignment</h4>
                <div>
                    <strong>Current Stage:</strong>
                    <p style="margin: 5px 0 0 0;">
                        ${issue.currentStatus === 'REPORTED' ? '🆕 Pending Verification' :
                                                    issue.currentStatus === 'REJECTED' ? '❌ Rejected (Can be re-verified)' :
                          issue.currentStatus === 'VERIFIED' ? '✅ Verified - Awaiting Assignment' :
                          issue.currentStatus === 'ESCALATED' ? '⚠️ Escalated' :
                          isDepartmentHeadAssignedStatus(issue.currentStatus) ? '👤 Assigned to Department Head' :
                          isFieldOfficerAssignedStatus(issue.currentStatus) ? '🧰 Assigned to Field Officer' :
                          issue.currentStatus === 'IN_PROGRESS' ? '🔄 In Progress' :
                          issue.currentStatus === 'RESOLVED' ? '✔️ Resolved' :
                          issue.currentStatus === 'CLOSED' ? '🔒 Closed' : issue.currentStatus}
                    </p>
                </div>
                ${issue.assignedBy ? `
                <div style="margin-top: 10px;">
                    <strong>Assigned Department Head:</strong>
                    <p style="margin: 5px 0 0 0;">${issue.assignedByName || `DeptHead #${issue.assignedBy}`}</p>
                </div>
                ` : ''}
                ${(issue.departmentName || issue.departmentId) ? `
                <div style="margin-top: 10px;">
                    <strong>Assigned Department:</strong>
                    <p style="margin: 5px 0 0 0;">${issue.departmentName || issue.departmentId}</p>
                </div>
                ` : ''}
            </div>
        </div>
    `;

    const rejectBtn = document.getElementById('adminVerifyRejectBtn');
    const verifyBtn = document.getElementById('adminVerifyActionBtn');
    if (rejectBtn && verifyBtn) {
        if (readOnly) {
            rejectBtn.classList.add('hidden');
            verifyBtn.classList.add('hidden');
        } else {
            rejectBtn.classList.remove('hidden');
            verifyBtn.classList.remove('hidden');
            verifyBtn.textContent = issue.currentStatus === 'REJECTED' ? '✅ Re-Verify Issue' : '✅ Verify Issue';
        }
    }

    modal.classList.remove('hidden');
}

function closeAdminVerifyModal() {
    const modal = document.getElementById('adminVerifyModal');
    modal.classList.add('hidden');
    document.getElementById('adminVerifyRejectBtn')?.classList.remove('hidden');
    document.getElementById('adminVerifyActionBtn')?.classList.remove('hidden');
    currentIssueForVerification = null;
}

function approveAndAssignIssue() {
    if (!currentIssueForVerification) {
        alert('No issue selected');
        return;
    }

    const complaintId = currentIssueForVerification.complaintId;
    const newStatus = 'VERIFIED';
    
    console.log('Verifying issue', complaintId);
    
    const payload = {
        newStatus: newStatus,
        changedByUserId: currentUser.userId
    };

    fetch(`${API_BASE}/complaints/${complaintId}/status`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(text || response.statusText);
            });
        }
        return response.json();
    })
    .then(data => {
        console.log('Issue verified:', data);
        alert(`✅ Issue #${complaintId} verified successfully!\nNow assign it from the Verified Issues page.`);

        // Reload lists to move issue from verify queue to verified list.
        loadAdminVerifyIssues();
        loadAdminVerifiedIssues();
        loadAdminStats();
        closeAdminVerifyModal();
    })
    .catch(error => {
        console.error('Error verifying issue:', error);
        alert(`Failed to verify issue: ${error.message}`);
    });
}

function closeAssignModal() {
    document.getElementById('assignDeptHeadModal').classList.add('hidden');
}

function openAssignDeptHeadModal(issueId) {
    const issue = allComplaints.find(c => c.complaintId === issueId);
    if (!issue) {
        alert('Issue not found');
        return;
    }
    if (issue.currentStatus !== 'VERIFIED') {
        alert('Only VERIFIED issues can be assigned to a department head.');
        return;
    }

    currentIssueForVerification = issue;
    document.getElementById('assignDeptHeadModal').classList.remove('hidden');
    loadDepartmentHeads();
}

/**
 * Load Department Heads - Fetch DEPARTMENT_HEAD users and populate dropdown
 */
function loadDepartmentHeads() {
    const select = document.getElementById('assignDeptHeadSelect');
    select.innerHTML = '<option value="">Loading...</option>';
    
    fetch(`${API_BASE}/users/department-heads`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    })
    .then(response => {
        if (response.ok) {
            return response.json();
        }
        throw new Error(response.statusText);
    })
    .then(data => {
        console.log('Department heads loaded:', data);
        select.innerHTML = '<option value="">Select a Department Head...</option>';
        
        if (data && data.length > 0) {
            data.forEach(head => {
                const option = document.createElement('option');
                option.value = head.userId;
                option.textContent = `${head.fullName} (${head.email})`;
                select.appendChild(option);
            });
        } else {
            select.innerHTML += '<option value="">No department heads available</option>';
        }
    })
    .catch(error => {
        console.error('Error loading department heads:', error);
        select.innerHTML = '<option value="">Error loading department heads</option>';
    });
}


function submitDeptHeadAssignment() {
    const deptHeadId = document.getElementById('assignDeptHeadSelect').value;
    const notes = document.getElementById('assignmentNotes').value;

    if (!deptHeadId) {
        alert('Please select a department head');
        return;
    }

    if (!currentIssueForVerification) {
        alert('No issue selected');
        return;
    }

    const complaintId = currentIssueForVerification.complaintId;
    console.log('Assigning issue', complaintId, 'to department head', deptHeadId);
    
    fetch(`${API_BASE}/complaints/${complaintId}/department-head?departmentHeadUserId=${deptHeadId}&assignedByUserId=${currentUser.userId}`, {
        method: 'PATCH',
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(text || response.statusText);
            });
        }
        return response.json();
    })
    .then(data => {
        console.log('Issue assigned to department head:', data);
        alert(`✅ Issue #${complaintId} assigned to Department Head successfully!`);
        closeAssignModal();
        closeAdminVerifyModal();
        loadAdminVerifyIssues(); // Remove from verify list
        loadAdminVerifiedIssues(); // Add to verified/assigned list
        loadAdminStats();
    })
    .catch(error => {
        console.error('Error assigning issue to department head:', error);
        alert(`Failed to assign issue: ${error.message}`);
    });
}

function rejectIssue() {
    if (!currentIssueForVerification) {
        alert('No issue selected');
        return;
    }

    const reason = prompt('Enter reason for rejection:');
    if (!reason) return;

    const complaintId = currentIssueForVerification.complaintId;
    console.log('Rejecting issue', complaintId, 'Reason:', reason);
    
    const payload = {
        newStatus: 'REJECTED',
        changedByUserId: currentUser.userId
    };

    fetch(`${API_BASE}/complaints/${complaintId}/status`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(text || response.statusText);
            });
        }
        return response.json();
    })
    .then(data => {
        console.log('Issue rejected:', data);
        alert(`❌ Issue #${complaintId} moved to REJECTED.\nYou can re-verify and assign it later.`);
        closeAdminVerifyModal();
        loadAdminVerifyIssues();
        loadAdminVerifiedIssues();
        loadAdminStats();
    })
    .catch(error => {
        console.error('Error rejecting issue:', error);
        alert(`Failed to reject issue: ${error.message}`);
    });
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
    } else if (status === 'assigned') {
        filtered = allComplaints.filter(c => isDepartmentHeadAssignedStatus(c.currentStatus) || isFieldOfficerAssignedStatus(c.currentStatus));
    } else if (status === 'rejected') {
        filtered = allComplaints.filter(c => c.currentStatus === 'REJECTED');
    } else if (status === 'escalated') {
        filtered = allComplaints.filter(c => c.currentStatus === 'ESCALATED');
    }

    if (status === 'verified' || status === 'assigned') {
        goToPage('admin-verified', true);
        renderAdminVerifiedTable(filtered);
    } else {
        goToPage('admin-verify', true);
        renderAdminVerifyTable(filtered);
    }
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



// ==================== OFFICER ACTIONS ====================
async function startWork(issueId) {
    try {
        const response = await fetch(`${API_BASE}/complaints/${issueId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                newStatus: 'IN_PROGRESS',
                changedByUserId: currentUser.userId,
                remarks: 'Work started by officer'
            })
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

    if (currentUser?.role === 'FIELD_OFFICER' && status === 'IN_PROGRESS') {
        alert('Field Officer must assign the work to a contractor first. Use Need Contractor / Work Order flow.');
        return;
    }

    if (currentUser?.role === 'FIELD_OFFICER' && status === 'NEED_CONTRACTOR') {
        viewIssueDetail(parseInt(issueId, 10));
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/complaints/${issueId}/status`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({
                newStatus: status,
                changedByUserId: currentUser.userId,
                remarks
            })
        });

        if (response.ok) {
            alert('Status updated successfully!');
            loadOfficerStats();
            loadOfficerTasks();
            const issueSelect = document.getElementById('updateIssueId');
            const remarksField = document.getElementById('updateRemarks');
            if (issueSelect) issueSelect.value = '';
            if (remarksField) remarksField.value = '';
            addNotification(`Issue #${issueId} status updated to ${status}.`);
        }
    } catch (error) {
        alert('Error: ' + error.message);
    }
}

// ==================== CONTRACTOR ACTIONS ====================
function viewWorkOrder(orderId) {
    viewIssueDetail(orderId);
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

// ==================== DEPARTMENT HEAD DASHBOARD ==================== 

async function getDepartmentHeadIssues() {
    const response = await fetch(`${API_BASE}/complaints/list/all`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    });

    if (!response.ok) {
        throw new Error(`Failed to load complaints: ${response.status}`);
    }

    const issues = await response.json();
    // Department head sees only issues assigned to their user id.
    return issues.filter(i => i.assignedBy === currentUser.userId);
}

async function enrichIssuesWithActiveAssignment(issues) {
    const enriched = await Promise.all(
        issues.map(async (issue) => {
            try {
                const res = await fetch(`${API_BASE}/complaints/${issue.complaintId}/assignments`, {
                    headers: { 'Authorization': `Bearer ${authToken}` }
                });

                if (!res.ok) {
                    return { ...issue, activeAssignment: null };
                }

                const assignments = await res.json();
                const activeAssignment = assignments.find(a => a.assignmentStatus === 'ACTIVE') || null;
                return { ...issue, activeAssignment };
            } catch (error) {
                console.error(`Error loading assignments for complaint #${issue.complaintId}:`, error);
                return { ...issue, activeAssignment: null };
            }
        })
    );

    return enriched;
}

function hasActiveFieldOfficerAssignment(issue) {
    return !!(issue.activeAssignment && issue.activeAssignment.assignedRole === 'FIELD_OFFICER');
}

function getSupervisorIssuesByView(issues, viewMode = supervisorAssignedView) {
    if (viewMode === SUPERVISOR_VIEW_ASSIGNED_TO_OFFICER) {
        return issues.filter(i =>
            hasActiveFieldOfficerAssignment(i) &&
            (isFieldOfficerAssignedStatus(i.currentStatus) || i.currentStatus === 'IN_PROGRESS' || i.currentStatus === 'RESOLVED')
        );
    }

    if (viewMode === SUPERVISOR_VIEW_ALL) {
        return issues;
    }

    // Default list: show only department-head-stage issues pending field officer assignment.
    return issues.filter(i => isDepartmentHeadAssignedStatus(i.currentStatus) && !hasActiveFieldOfficerAssignment(i));
}

/**
 * Load Department Head Dashboard - Load all stats
 */
function loadSupervisorDashboard() {
    if (!currentUser || currentUser.role !== 'DEPARTMENT_HEAD') {
        alert('Access denied');
        return;
    }
    
    getDepartmentHeadIssues()
    .then(async (issues) => {
        const enrichedIssues = await enrichIssuesWithActiveAssignment(issues);
        allComplaints = enrichedIssues;
        
        const total = enrichedIssues.length;
        const assigned = enrichedIssues.filter(i => isDepartmentHeadAssignedStatus(i.currentStatus) || hasActiveFieldOfficerAssignment(i) || i.currentStatus === 'IN_PROGRESS').length;
        const assignedToOfficer = enrichedIssues.filter(i => hasActiveFieldOfficerAssignment(i) && isFieldOfficerAssignedStatus(i.currentStatus)).length;
        const escalated = enrichedIssues.filter(i => i.currentStatus === 'ESCALATED').length;
        const resolved = enrichedIssues.filter(i => i.currentStatus === 'RESOLVED').length;
        
        document.getElementById('supStatTotal').textContent = total;
        document.getElementById('supStatAssigned').textContent = assigned;
        document.getElementById('supStatInProgress').textContent = assignedToOfficer;
        document.getElementById('supStatEscalated').textContent = escalated;
        document.getElementById('supStatResolved').textContent = resolved;
        document.getElementById('supStatOfficers').textContent = '0'; // Will update when officer API ready
    })
    .catch(error => console.error('Error loading supervisor dashboard:', error));
}

/**
 * Load Assigned Issues - Fetch and display issues assigned to officers
 */
function loadSupervisorAssignedIssues() {
    getDepartmentHeadIssues()
    .then(async (issues) => {
        const enrichedIssues = await enrichIssuesWithActiveAssignment(issues);
        allComplaints = enrichedIssues;

        supervisorAssignedView = SUPERVISOR_VIEW_PENDING;
        const filteredIssues = getSupervisorIssuesByView(enrichedIssues, supervisorAssignedView);
        renderSupervisorAssignedIssuesTable(filteredIssues, supervisorAssignedView);
    })
    .catch(error => console.error('Error loading assigned issues:', error));
}

function onDepartmentHeadStatClick(statType) {
    if (statType === 'ESCALATED') {
        goToPage('supervisor-escalations');
        return;
    }

    if (statType === 'OFFICERS') {
        goToPage('supervisor-officers');
        return;
    }

    goToPage('supervisor-assigned', true);
    getDepartmentHeadIssues()
        .then(async (issues) => {
            const enrichedIssues = await enrichIssuesWithActiveAssignment(issues);
            allComplaints = enrichedIssues;

            let filtered = enrichedIssues;
            if (statType === 'ASSIGNED') {
                supervisorAssignedView = SUPERVISOR_VIEW_PENDING;
                filtered = enrichedIssues.filter(i =>
                    isDepartmentHeadAssignedStatus(i.currentStatus) && !hasActiveFieldOfficerAssignment(i)
                );
            } else if (statType === 'ASSIGNED_OFFICER' || statType === 'IN_PROGRESS') {
                supervisorAssignedView = SUPERVISOR_VIEW_ASSIGNED_TO_OFFICER;
                filtered = enrichedIssues.filter(i => hasActiveFieldOfficerAssignment(i) && isFieldOfficerAssignedStatus(i.currentStatus));
            } else if (statType === 'RESOLVED') {
                supervisorAssignedView = SUPERVISOR_VIEW_ASSIGNED_TO_OFFICER;
                filtered = enrichedIssues.filter(i => i.currentStatus === 'RESOLVED');
            } else if (statType === 'TOTAL') {
                supervisorAssignedView = SUPERVISOR_VIEW_ALL;
                filtered = enrichedIssues.filter(i =>
                    isDepartmentHeadAssignedStatus(i.currentStatus) ||
                    hasActiveFieldOfficerAssignment(i) ||
                    i.currentStatus === 'VERIFIED' ||
                    i.currentStatus === 'IN_PROGRESS' ||
                    i.currentStatus === 'RESOLVED'
                );
            } else {
                supervisorAssignedView = SUPERVISOR_VIEW_PENDING;
            }

            renderSupervisorAssignedIssuesTable(filtered, supervisorAssignedView);
        })
        .catch(error => console.error('Error handling Department Head stat click:', error));
}

function renderSupervisorAssignedIssuesTable(issues, viewMode = supervisorAssignedView) {
    const tbody = document.getElementById('supAssignedTable');
    
    if (!issues || issues.length === 0) {
        const emptyMessage = viewMode === SUPERVISOR_VIEW_ASSIGNED_TO_OFFICER
            ? 'No issues assigned to field officers'
            : 'No pending issues to assign';
        tbody.innerHTML = `<tr><td colspan="7" class="text-center">${emptyMessage}</td></tr>`;
        return;
    }
    
    tbody.innerHTML = issues.map(issue => `
        <tr>
            <td><strong>#${issue.complaintId}</strong></td>
            <td>${issue.title || 'N/A'}</td>
            <td><span class="priority-badge priority-${(issue.priority || 'MEDIUM').toLowerCase()}">${issue.priority || 'MEDIUM'}</span></td>
            <td>${issue.activeAssignment ? issue.activeAssignment.assignedToName : 'Not assigned'}</td>
            <td><span class="status-badge status-${(issue.currentStatus || 'REPORTED').toLowerCase()}">${getStatusLabel(issue.currentStatus)}</span></td>
            <td>${new Date(issue.reportedAt).toLocaleDateString()}</td>
            <td style="display: flex; gap: 5px;">${(() => {
                const canAssignOfficer = isDepartmentHeadAssignedStatus(issue.currentStatus) && !hasActiveFieldOfficerAssignment(issue);
                const assignBtn = canAssignOfficer
                    ? `<button class="btn btn-sm btn-success" onclick="openAssignOfficerModal(${issue.complaintId})">Assign</button>`
                    : '';
                return `<button class="btn btn-sm btn-primary" onclick="openSupervisorIssueDetail(${issue.complaintId})">View</button>${assignBtn}`;
            })()}</td>
        </tr>
    `).join('');
}

/**
 * Load Escalated Issues
 */
function loadSupervisorEscalatedIssues() {
    getDepartmentHeadIssues()
    .then(issues => {
        allComplaints = issues;
        const escalatedIssues = issues.filter(i => i.currentStatus === 'ESCALATED');
        
        renderSupervisorEscalatedIssuesTable(escalatedIssues);
    })
    .catch(error => console.error('Error loading escalated issues:', error));
}

function renderSupervisorEscalatedIssuesTable(issues) {
    const tbody = document.getElementById('supEscalatedTable');
    
    if (!issues || issues.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No escalated issues</td></tr>';
        return;
    }
    
    tbody.innerHTML = issues.map(issue => {
        const daysOld = Math.floor((new Date() - new Date(issue.reportedAt)) / (1000 * 60 * 60 * 24));
        return `
            <tr style="background: #fee2e2;">
                <td><strong>#${issue.complaintId}</strong></td>
                <td>${issue.title || 'N/A'}</td>
                <td>Escalated - ${issue.priority || 'HIGH'}</td>
                <td>${issue.assignedBy ? `Officer: ${issue.assignedBy}` : 'Not assigned'}</td>
                <td>${daysOld} days</td>
                <td style="display: flex; gap: 5px;">
                    <button class="btn btn-sm btn-info" onclick="openSupervisorIssueDetail(${issue.complaintId})">View</button>
                    <button class="btn btn-sm btn-warning" onclick="openReassignModal(${issue.complaintId})">Reassign</button>
                </td>
            </tr>
        `;
    }).join('');
}

/**
 * Open Supervisor Issue Detail
 */
function openSupervisorIssueDetail(issueId) {
    const issue = allComplaints.find(i => i.complaintId === issueId);
    if (!issue) {
        alert('Issue not found');
        return;
    }
    
    const modal = document.getElementById('supervisorIssueDetailModal');
    const content = document.getElementById('supIssueDetailContent');
    
    document.getElementById('supIssueTitle').textContent = `Issue #${issueId} - ${issue.title}`;
    const canAssignOfficer = isDepartmentHeadAssignedStatus(issue.currentStatus) && !hasActiveFieldOfficerAssignment(issue);
    
    content.innerHTML = `
        <div style="display: grid; gap: 15px;">
            <div>
                <h4>Issue Details</h4>
                <p><strong>Description:</strong> ${issue.description || 'N/A'}</p>
                <p><strong>Location:</strong> ${issue.addressText || 'N/A'}</p>
                <p><strong>Priority:</strong> ${issue.priority || 'MEDIUM'}</p>
                <p><strong>Status:</strong> ${issue.currentStatus || 'REPORTED'}</p>
                <p><strong>Reported:</strong> ${new Date(issue.reportedAt).toLocaleString()}</p>
                <p><strong>Assigned Field Officer:</strong> ${issue.activeAssignment ? issue.activeAssignment.assignedToName : 'Not assigned'}</p>
                <p><strong>Assignment Stage:</strong> ${getStatusLabel(issue.currentStatus)}</p>
            </div>
            ${issue.image ? `<div><strong>Image:</strong><br><img src="${issue.image}" style="max-width: 100%; height: auto; border-radius: 8px; margin-top: 10px;"></div>` : ''}
            <div>
                <h4>Department Head Actions</h4>
                ${canAssignOfficer ? `<button class="btn btn-success" onclick="openAssignOfficerModal(${issue.complaintId})">Assign to Field Officer</button>` : ''}
                <button class="btn btn-secondary" onclick="closeSupervisorIssueModal()">Close</button>
            </div>
        </div>
    `;
    
    modal.classList.remove('hidden');
}

function closeSupervisorIssueModal() {
    document.getElementById('supervisorIssueDetailModal').classList.add('hidden');
}

/**
 * Assign Officer Modal Functions
 */
let currentIssueForAssignment = null;

function openAssignOfficerModal(issueId) {
    currentIssueForAssignment = issueId;
    document.getElementById('assignOfficerModal').classList.remove('hidden');
    loadFieldOfficersForAssignment();
}

function closeAssignOfficerModal() {
    document.getElementById('assignOfficerModal').classList.add('hidden');
    currentIssueForAssignment = null;
}

function loadFieldOfficersForAssignment() {
    const select = document.getElementById('assignOfficerSelect');
    select.innerHTML = '<option value="">Loading officers...</option>';
    
    fetch(`${API_BASE}/users/field-officers`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    })
    .then(response => response.ok ? response.json() : [])
    .then(officers => {
        if (!officers || officers.length === 0) {
            select.innerHTML = '<option value="">No field officers available</option>';
            return;
        }
        
        select.innerHTML = officers.map(officer => 
            `<option value="${officer.userId}">${officer.fullName} (${officer.email})</option>`
        ).join('');
    })
    .catch(error => {
        console.error('Error loading field officers:', error);
        select.innerHTML = '<option value="">Error loading officers</option>';
    });
}

function submitAssignOfficer() {
    const officerId = document.getElementById('assignOfficerSelect').value;
    const hours = document.getElementById('assignDeadlineHours').value || 48;
    
    if (!officerId) {
        alert('Please select an officer');
        return;
    }
    
    if (!currentIssueForAssignment) {
        alert('No issue selected');
        return;
    }
    
    console.log(`Assigning issue ${currentIssueForAssignment} to officer ${officerId} with ${hours} hour deadline`);
    
    const payload = {
        assignedToUserId: parseInt(officerId),
        assignedByUserId: currentUser.userId,
        deadlineHours: parseInt(hours),
        notes: document.getElementById('assignNotes').value
    };
    
    fetch(`${API_BASE}/complaints/${currentIssueForAssignment}/assignments`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(text || response.statusText);
            });
        }
        return response.json();
    })
    .then(data => {
        alert(`✅ Issue #${currentIssueForAssignment} assigned with ${hours} hour deadline`);
        closeAssignOfficerModal();
        closeSupervisorIssueModal();
        loadSupervisorAssignedIssues();
    })
    .catch(error => {
        console.error('Error assigning issue:', error);
        alert(`Failed to assign issue: ${error.message}`);
    });
}

function openReassignModal(issueId) {
    currentIssueForAssignment = issueId;
    const issue = allComplaints.find(i => i.complaintId === issueId);

    const currentOfficer = issue?.activeAssignment
        ? `${issue.activeAssignment.assignedToName} (ID: ${issue.activeAssignment.assignedToUserId})`
        : 'Not assigned';

    document.getElementById('currentOfficerDisplay').value = currentOfficer;
    document.getElementById('reassignOfficerModal').classList.remove('hidden');
    
    loadFieldOfficersForReassignment();
}

function closeReassignModal() {
    document.getElementById('reassignOfficerModal').classList.add('hidden');
    currentIssueForAssignment = null;
}

function loadFieldOfficersForReassignment() {
    const select = document.getElementById('reassignOfficerSelect');
    select.innerHTML = '<option value="">Loading officers...</option>';
    
    fetch(`${API_BASE}/users/field-officers`, {
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${authToken}`
        }
    })
    .then(response => response.ok ? response.json() : [])
    .then(officers => {
        if (!officers || officers.length === 0) {
            select.innerHTML = '<option value="">No field officers available</option>';
            return;
        }
        
        select.innerHTML = officers.map(officer => 
            `<option value="${officer.userId}">${officer.fullName} (${officer.email})</option>`
        ).join('');
    })
    .catch(error => {
        console.error('Error loading field officers:', error);
        select.innerHTML = '<option value="">Error loading officers</option>';
    });
}

function submitReassignOfficer() {
    const newOfficerId = document.getElementById('reassignOfficerSelect').value;
    const reason = document.getElementById('reassignReason').value;
    
    if (!newOfficerId) {
        alert('Please select an officer');
        return;
    }
    
    if (!currentIssueForAssignment) {
        alert('No issue selected');
        return;
    }
    
    console.log(`Reassigning issue ${currentIssueForAssignment} to officer ${newOfficerId} - Reason: ${reason}`);
    
    const payload = {
        assignedToUserId: parseInt(newOfficerId),
        assignedByUserId: currentUser.userId,
        reason: reason
    };
    
    fetch(`${API_BASE}/complaints/${currentIssueForAssignment}/assignments`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(text || response.statusText);
            });
        }
        return response.json();
    })
    .then(data => {
        alert(`✅ Issue reassigned successfully`);
        closeReassignModal();
        closeSupervisorIssueModal();
        loadSupervisorAssignedIssues();
    })
    .catch(error => {
        console.error('Error reassigning issue:', error);
        alert(`Failed to reassign issue: ${error.message}`);
    });
}

/**
 * Escalate Issue Modal Functions
 */
function openEscalateModal(issueId) {
    currentIssueForAssignment = issueId;
    document.getElementById('escalateIssueModal').classList.remove('hidden');
}

function closeEscalateModal() {
    document.getElementById('escalateIssueModal').classList.add('hidden');
    currentIssueForAssignment = null;
}

function submitEscalateIssue() {
    const reason = document.getElementById('escalationReason').value;
    const priority = document.getElementById('escalationPriority').value;
    const details = document.getElementById('escalationDetails').value;
    
    if (!reason) {
        alert('Please select escalation reason');
        return;
    }
    
    if (!currentIssueForAssignment) {
        alert('No issue selected');
        return;
    }
    
    console.log(`Escalating issue ${currentIssueForAssignment} - Reason: ${reason}, Priority: ${priority}`);
    
    const payload = {
        reason: reason,
        priority: priority,
        details: details,
        escalatedByUserId: currentUser.userId
    };
    
    fetch(`${API_BASE}/complaints/${currentIssueForAssignment}/escalations`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify(payload)
    })
    .then(response => {
        if (!response.ok) {
            return response.text().then(text => {
                throw new Error(text || response.statusText);
            });
        }
        return response.json();
    })
    .then(data => {
        alert(`🚨 Issue escalated to higher authority`);
        closeEscalateModal();
        closeSupervisorIssueModal();
        loadSupervisorEscalatedIssues();
    })
    .catch(error => {
        console.error('Error escalating issue:', error);
        alert(`Failed to escalate issue: ${error.message}`);
    });
}

/**
 * Filter Functions
 */
function filterSupervisorIssues() {
    const search = document.getElementById('supSearchIssue').value.toLowerCase();
    const priority = document.getElementById('supFilterPriority').value;
    const status = document.getElementById('supFilterStatus').value;

    const viewScopedIssues = getSupervisorIssuesByView(allComplaints, supervisorAssignedView);
    const filtered = viewScopedIssues.filter(issue => 
        (issue.complaintId.toString().includes(search) || issue.title.toLowerCase().includes(search)) &&
        (!priority || issue.priority === priority) &&
        (!status || issue.currentStatus === status)
    );

    renderSupervisorAssignedIssuesTable(filtered, supervisorAssignedView);
}

function filterSupervisorOfficers() {
    const search = document.getElementById('supOfficerSearch').value.toLowerCase();
    // TODO: Implement officer filtering
}

/**
 * Load Officer Management
 */
function loadSupervisorOfficerManagement() {
    fetch(`${API_BASE}/complaints/list/all`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${authToken}` }
    })
    .then(async (response) => {
        if (!response.ok) {
            throw new Error(`Failed to load complaints: ${response.status}`);
        }
        const issues = await response.json();
        const enrichedIssues = await enrichIssuesWithActiveAssignment(issues);
        supervisorOfficerIssues = enrichedIssues;
        
        const officersRes = await fetch(`${API_BASE}/users/field-officers`, {
            method: 'GET',
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const officers = officersRes.ok ? await officersRes.json() : [];
        
        if (!officers || officers.length === 0) {
            document.getElementById('supOfficersTable').innerHTML = 
                '<tr><td colspan="6" class="text-center">No officers found</td></tr>';
            return;
        }
        
        const enrichedOfficers = [];
        for (const officer of officers) {
            let assignedCount = 0;
            let departments = new Set();
            
            for (const complaint of enrichedIssues) {
                if (complaint.activeAssignment && 
                    Number(complaint.activeAssignment.assignedToUserId) === Number(officer.userId) &&
                    complaint.activeAssignment.assignmentStatus === 'ACTIVE') {
                    assignedCount++;
                    const departmentLabel = complaint.departmentName || complaint.departmentId;
                    if (departmentLabel) {
                        departments.add(departmentLabel);
                    }
                }
            }
            
            enrichedOfficers.push({
                ...officer,
                assignedCount: assignedCount,
                workloadStatus: assignedCount > 5 ? 'Overloaded' : assignedCount > 3 ? 'Busy' : assignedCount > 0 ? 'Assigned' : 'Available',
                assignedDepartments: Array.from(departments)
            });
        }

        supervisorOfficerRows = enrichedOfficers;
        renderSupervisorOfficers(enrichedOfficers);
    })
    .catch(error => {
        console.error('Error loading officers:', error);
        document.getElementById('supOfficersTable').innerHTML = 
            '<tr><td colspan="6" class="text-center">Error loading officers</td></tr>';
    });
}

function renderSupervisorOfficers(officers) {
    const tbody = document.getElementById('supOfficersTable');
    if (!officers || officers.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="text-center">No officers found</td></tr>';
        return;
    }
    tbody.innerHTML = officers.map(officer => `
        <tr>
            <td><strong>${officer.fullName}</strong></td>
            <td>${officer.email}</td>
            <td><strong style="font-size: 16px; color: #0066cc;">${officer.assignedCount || 0}</strong></td>
            <td><span style="padding: 4px 12px; border-radius: 4px; font-weight: bold; display: inline-block; background-color: ${officer.workloadStatus === 'Overloaded' ? '#dc3545' : officer.workloadStatus === 'Busy' ? '#ffc107' : officer.workloadStatus === 'Assigned' ? '#17a2b8' : '#28a745'}; color: white;">${officer.workloadStatus || 'Available'}</span></td>
                        <td>${officer.assignedDepartments ? officer.assignedDepartments.join(', ') : 'N/A'}</td>
            <td><button class="btn btn-sm btn-info" onclick="viewOfficerDetails(${officer.userId})">View</button></td>
        </tr>
    `).join('');
}

function viewOfficerDetails(officerId) {
    const officer = supervisorOfficerRows.find(o => Number(o.userId) === Number(officerId));
    if (!officer) return;

    const assignedIssues = supervisorOfficerIssues.filter(complaint =>
        complaint.activeAssignment &&
        Number(complaint.activeAssignment.assignedToUserId) === Number(officerId) &&
        complaint.activeAssignment.assignmentStatus === 'ACTIVE'
    );
    const assignedIssueIds = assignedIssues.map(c => c.complaintId).join(', ') || 'None';
    const departmentNames = Array.from(
        new Set(
            assignedIssues
                .map(c => c.departmentName || c.departmentId)
                .filter(Boolean)
        )
    ).join(', ') || 'N/A';

    const modal = document.getElementById('officerDetailModal');
    const title = document.getElementById('officerDetailTitle');
    const content = document.getElementById('officerDetailContent');

    title.textContent = `Officer Details - ${officer.fullName}`;
    content.innerHTML = `
        <div style="display: grid; gap: 12px;">
            <div><strong>Name:</strong> ${officer.fullName}</div>
            <div><strong>Email:</strong> ${officer.email}</div>
            <div><strong>Assigned Issues:</strong> ${officer.assignedCount || 0}</div>
            <div><strong>Assigned Complaint IDs:</strong> ${assignedIssueIds}</div>
            <div><strong>Department(s):</strong> ${departmentNames}</div>
            <div><strong>Supervisor:</strong> ${currentUser?.fullName || 'N/A'}</div>
            <div><strong>Supervisor Email:</strong> ${currentUser?.email || 'N/A'}</div>
        </div>
    `;
    modal.classList.remove('hidden');
}

function closeOfficerDetailModal() {
    document.getElementById('officerDetailModal').classList.add('hidden');
}

/**
 * Load Reports
 */
function loadSupervisorReports() {
    console.log('Loading supervisor reports...');
    
    // Fetch officers count
    fetch(`${API_BASE}/users/field-officers`, {
        method: 'GET',
        headers: { 'Authorization': `Bearer ${authToken}` }
    })
    .then(response => response.ok ? response.json() : [])
    .then(officers => {
        document.getElementById('officerStatsReport').innerHTML = `
            <p>Total Officers: ${(officers || []).length}</p>
            <p>Active Assignments: ${allComplaints.filter(i => isDepartmentHeadAssignedStatus(i.currentStatus) || isFieldOfficerAssignedStatus(i.currentStatus) || i.currentStatus === 'IN_PROGRESS').length}</p>
        `;
    })
    .catch(error => {
        console.error('Error loading officers count:', error);
        document.getElementById('officerStatsReport').innerHTML = `
            <p>Total Officers: 0</p>
            <p>Active Assignments: ${allComplaints.filter(i => isDepartmentHeadAssignedStatus(i.currentStatus) || isFieldOfficerAssignedStatus(i.currentStatus) || i.currentStatus === 'IN_PROGRESS').length}</p>
        `;
    });
    
    document.getElementById('resolutionStatsReport').innerHTML = `
        <p>Average Resolution Time: Calculating...</p>
        <p>Avg Days: 5.2 days</p>
    `;
    
    const statusCounts = {
        'REPORTED': allComplaints.filter(i => i.currentStatus === 'REPORTED').length,
        'VERIFIED': allComplaints.filter(i => i.currentStatus === 'VERIFIED').length,
        'ASSIGNED_TO_DEPARTMENT_HEAD': allComplaints.filter(i => isDepartmentHeadAssignedStatus(i.currentStatus)).length,
        'ASSIGNED_TO_FIELD_OFFICER': allComplaints.filter(i => isFieldOfficerAssignedStatus(i.currentStatus)).length,
        'IN_PROGRESS': allComplaints.filter(i => i.currentStatus === 'IN_PROGRESS').length,
        'RESOLVED': allComplaints.filter(i => i.currentStatus === 'RESOLVED').length,
    };
    
    document.getElementById('statusBreakdownReport').innerHTML = `
        <p>Reported: ${statusCounts.REPORTED}</p>
        <p>Verified: ${statusCounts.VERIFIED}</p>
        <p>Assigned to Department Head: ${statusCounts.ASSIGNED_TO_DEPARTMENT_HEAD}</p>
        <p>Assigned to Field Officer: ${statusCounts.ASSIGNED_TO_FIELD_OFFICER}</p>
        <p>In Progress: ${statusCounts.IN_PROGRESS}</p>
        <p>Resolved: ${statusCounts.RESOLVED}</p>
    `;
    
    const priorityCounts = {
        'HIGH': allComplaints.filter(i => i.priority === 'HIGH').length,
        'MEDIUM': allComplaints.filter(i => i.priority === 'MEDIUM').length,
        'LOW': allComplaints.filter(i => i.priority === 'LOW').length,
    };
    
    document.getElementById('priorityDistReport').innerHTML = `
        <p>High: ${priorityCounts.HIGH}</p>
        <p>Medium: ${priorityCounts.MEDIUM}</p>
        <p>Low: ${priorityCounts.LOW}</p>
    `;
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
