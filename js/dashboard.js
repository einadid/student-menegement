// Check Authentication
function checkAuth() {
    if (localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = '../index.html';
    }
}

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    initializeDashboard();
    initializeDemoData();
    loadDashboardStats();
    setupEventListeners();
});

// Initialize Demo Data
function initializeDemoData() {
    if (!localStorage.getItem('students')) {
        const demoStudents = [
            {
                id: 1001,
                name: 'Rahim Ahmed',
                email: 'rahim@example.com',
                phone: '01712345678',
                dob: '2010-05-15',
                class: '5',
                section: 'A',
                address: 'Dhaka, Bangladesh'
            },
            {
                id: 1002,
                name: 'Fatima Khan',
                email: 'fatima@example.com',
                phone: '01812345678',
                dob: '2011-08-20',
                class: '4',
                section: 'B',
                address: 'Chittagong, Bangladesh'
            },
            {
                id: 1003,
                name: 'Karim Rahman',
                email: 'karim@example.com',
                phone: '01912345678',
                dob: '2012-03-10',
                class: '3',
                section: 'A',
                address: 'Sylhet, Bangladesh'
            },
            {
                id: 1004,
                name: 'Nazia Islam',
                email: 'nazia@example.com',
                phone: '01612345678',
                dob: '2010-11-25',
                class: '5',
                section: 'B',
                address: 'Rajshahi, Bangladesh'
            },
            {
                id: 1005,
                name: 'Shakib Hasan',
                email: 'shakib@example.com',
                phone: '01512345678',
                dob: '2011-06-30',
                class: '4',
                section: 'A',
                address: 'Khulna, Bangladesh'
            }
        ];
        localStorage.setItem('students', JSON.stringify(demoStudents));
    }

    if (!localStorage.getItem('attendance')) {
        localStorage.setItem('attendance', JSON.stringify([]));
    }

    if (!localStorage.getItem('results')) {
        const demoResults = [
            { id: 1, studentId: 1001, exam: 'First Term', subject: 'Bangla', marks: 85, grade: 'A' },
            { id: 2, studentId: 1001, exam: 'First Term', subject: 'English', marks: 78, grade: 'A' },
            { id: 3, studentId: 1002, exam: 'First Term', subject: 'Math', marks: 92, grade: 'A+' },
            { id: 4, studentId: 1003, exam: 'Mid Term', subject: 'Science', marks: 88, grade: 'A' }
        ];
        localStorage.setItem('results', JSON.stringify(demoResults));
    }
}

// Initialize Dashboard
function initializeDashboard() {
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    document.getElementById('userDisplay').textContent = `Welcome, ${currentUser.name}`;
    document.querySelector('.avatar').textContent = currentUser.name.charAt(0).toUpperCase();
}

// Load Dashboard Statistics
function loadDashboardStats() {
    const students = JSON.parse(localStorage.getItem('students')) || [];
    const attendance = JSON.parse(localStorage.getItem('attendance')) || [];
    
    // Total Students
    document.getElementById('totalStudents').textContent = students.length;
    
    // Today's attendance
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = attendance.filter(a => a.date === today);
    const presentToday = todayAttendance.filter(a => a.status === 'present').length;
    const absentToday = todayAttendance.filter(a => a.status === 'absent').length;
    
    document.getElementById('presentToday').textContent = presentToday;
    document.getElementById('absentToday').textContent = absentToday;
    
    // Calculate total fees (demo)
    const totalFees = students.length * 5000;
    document.getElementById('totalFees').textContent = `৳${totalFees.toLocaleString()}`;
    
    // Load recent students
    loadRecentStudents();
}

// Load Recent Students
function loadRecentStudents() {
    const students = JSON.parse(localStorage.getItem('students')) || [];
    const tbody = document.querySelector('#recentStudentsTable tbody');
    
    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4" class="text-center">No students found</td></tr>';
        return;
    }
    
    const recentStudents = students.slice(0, 5);
    tbody.innerHTML = recentStudents.map(student => `
        <tr>
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>Class ${student.class} - ${student.section}</td>
            <td><span class="badge badge-success">Active</span></td>
        </tr>
    `).join('');
}

// Setup Event Listeners
function setupEventListeners() {
    // Navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.dataset.page;
            showPage(page);
        });
    });
    
    // Logout
    document.getElementById('logoutBtn').addEventListener('click', logout);
    
    // Student Management
    document.getElementById('addStudentBtn').addEventListener('click', () => openStudentModal());
    document.getElementById('studentForm').addEventListener('submit', saveStudent);
    document.getElementById('searchStudent').addEventListener('input', searchStudents);
    
    // Attendance
    document.getElementById('loadAttendanceBtn').addEventListener('click', loadAttendanceStudents);
    document.getElementById('saveAttendanceBtn').addEventListener('click', saveAttendance);
    
    // Set today's date for attendance
    document.getElementById('attendanceDate').value = new Date().toISOString().split('T')[0];
    
    // Results
    document.getElementById('addResultBtn').addEventListener('click', openResultModal);
    document.getElementById('resultForm').addEventListener('submit', saveResult);
    document.getElementById('resultClass').addEventListener('change', filterResults);
    
    // Modal close
    document.querySelectorAll('.close, #cancelBtn, #cancelResultBtn').forEach(btn => {
        btn.addEventListener('click', closeModals);
    });
    
    // Close modal on outside click
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            closeModals();
        }
    });
}

// Show Page
function showPage(pageName) {
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => {
        item.classList.remove('active');
    });
    document.querySelector(`[data-page="${pageName}"]`).classList.add('active');
    
    // Update page content
    document.querySelectorAll('.page-content').forEach(page => {
        page.classList.remove('active');
    });
    document.getElementById(`${pageName}Page`).classList.add('active');
    
    // Update page title
    const titles = {
        dashboard: 'Dashboard',
        students: 'Students Management',
        attendance: 'Attendance Management',
        results: 'Results Management'
    };
    document.getElementById('pageTitle').textContent = titles[pageName];
    
    // Load page data
    if (pageName === 'students') {
        loadStudents();
    } else if (pageName === 'results') {
        loadResults();
    } else if (pageName === 'dashboard') {
        loadDashboardStats();
    }
}

// Logout
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('currentUser');
        window.location.href = '../index.html';
    }
}

// Student Management Functions
function loadStudents() {
    const students = JSON.parse(localStorage.getItem('students')) || [];
    const tbody = document.querySelector('#studentsTable tbody');
    
    if (students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No students found</td></tr>';
        return;
    }
    
    tbody.innerHTML = students.map(student => `
        <tr>
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${student.email}</td>
            <td>${student.phone}</td>
            <td>Class ${student.class}</td>
            <td>${student.section}</td>
            <td>
                <div class="btn-group">
                    <button class="btn-edit" onclick="editStudent(${student.id})">Edit</button>
                    <button class="btn-danger" onclick="deleteStudent(${student.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

function openStudentModal(studentId = null) {
    const modal = document.getElementById('studentModal');
    const form = document.getElementById('studentForm');
    form.reset();
    
    if (studentId) {
        const students = JSON.parse(localStorage.getItem('students')) || [];
        const student = students.find(s => s.id === studentId);
        
        if (student) {
            document.getElementById('modalTitle').textContent = 'Edit Student';
            document.getElementById('studentId').value = student.id;
            document.getElementById('studentName').value = student.name;
            document.getElementById('studentEmail').value = student.email;
            document.getElementById('studentPhone').value = student.phone;
            document.getElementById('studentDOB').value = student.dob;
            document.getElementById('studentClass').value = student.class;
            document.getElementById('studentSection').value = student.section;
            document.getElementById('studentAddress').value = student.address;
        }
    } else {
        document.getElementById('modalTitle').textContent = 'Add New Student';
        document.getElementById('studentId').value = '';
    }
    
    modal.classList.add('show');
}

function saveStudent(e) {
    e.preventDefault();
    
    const students = JSON.parse(localStorage.getItem('students')) || [];
    const studentId = document.getElementById('studentId').value;
    
    const studentData = {
        id: studentId ? parseInt(studentId) : Date.now(),
        name: document.getElementById('studentName').value,
        email: document.getElementById('studentEmail').value,
        phone: document.getElementById('studentPhone').value,
        dob: document.getElementById('studentDOB').value,
        class: document.getElementById('studentClass').value,
        section: document.getElementById('studentSection').value,
        address: document.getElementById('studentAddress').value
    };
    
    if (studentId) {
        // Update existing student
        const index = students.findIndex(s => s.id === parseInt(studentId));
        students[index] = studentData;
    } else {
        // Add new student
        students.push(studentData);
    }
    
    localStorage.setItem('students', JSON.stringify(students));
    closeModals();
    loadStudents();
    loadDashboardStats();
    
    alert('Student saved successfully!');
}

function editStudent(id) {
    openStudentModal(id);
}

function deleteStudent(id) {
    if (confirm('Are you sure you want to delete this student?')) {
        let students = JSON.parse(localStorage.getItem('students')) || [];
        students = students.filter(s => s.id !== id);
        localStorage.setItem('students', JSON.stringify(students));
        loadStudents();
        loadDashboardStats();
        alert('Student deleted successfully!');
    }
}

function searchStudents() {
    const searchTerm = document.getElementById('searchStudent').value.toLowerCase();
    const students = JSON.parse(localStorage.getItem('students')) || [];
    const filteredStudents = students.filter(student => 
        student.name.toLowerCase().includes(searchTerm) ||
        student.email.toLowerCase().includes(searchTerm) ||
        student.id.toString().includes(searchTerm)
    );
    
    const tbody = document.querySelector('#studentsTable tbody');
    
    if (filteredStudents.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No students found</td></tr>';
        return;
    }
    
    tbody.innerHTML = filteredStudents.map(student => `
        <tr>
            <td>${student.id}</td>
            <td>${student.name}</td>
            <td>${student.email}</td>
            <td>${student.phone}</td>
            <td>Class ${student.class}</td>
            <td>${student.section}</td>
            <td>
                <div class="btn-group">
                    <button class="btn-edit" onclick="editStudent(${student.id})">Edit</button>
                    <button class="btn-danger" onclick="deleteStudent(${student.id})">Delete</button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Attendance Management
function loadAttendanceStudents() {
    const selectedClass = document.getElementById('attendanceClass').value;
    const selectedDate = document.getElementById('attendanceDate').value;
    
    if (!selectedClass) {
        alert('Please select a class');
        return;
    }
    
    const students = JSON.parse(localStorage.getItem('students')) || [];
    const classStudents = students.filter(s => s.class === selectedClass);
    
    if (classStudents.length === 0) {
        document.getElementById('attendanceList').innerHTML = '<p class="text-center">No students in this class</p>';
        return;
    }
    
    // Check if attendance already marked
    const attendance = JSON.parse(localStorage.getItem('attendance')) || [];
    const existingAttendance = attendance.filter(a => a.date === selectedDate && a.class === selectedClass);
    
    const attendanceHTML = classStudents.map(student => {
        const studentAttendance = existingAttendance.find(a => a.studentId === student.id);
        const status = studentAttendance ? studentAttendance.status : '';
        
        return `
            <div class="attendance-item">
                <div class="student-info">
                    <h4>${student.name}</h4>
                    <p>ID: ${student.id} | Class ${student.class} - ${student.section}</p>
                </div>
                <div class="attendance-actions">
                    <button class="attendance-btn ${status === 'present' ? 'present' : ''}" 
                            onclick="markAttendance(${student.id}, 'present')">Present</button>
                    <button class="attendance-btn ${status === 'absent' ? 'absent' : ''}" 
                            onclick="markAttendance(${student.id}, 'absent')">Absent</button>
                </div>
            </div>
        `;
    }).join('');
    
    document.getElementById('attendanceList').innerHTML = attendanceHTML;
    document.getElementById('saveAttendanceBtn').style.display = 'block';
}

let tempAttendance = {};

function markAttendance(studentId, status) {
    tempAttendance[studentId] = status;
    
    // Update button states
    const buttons = event.target.parentElement.querySelectorAll('.attendance-btn');
    buttons.forEach(btn => {
        btn.classList.remove('present', 'absent');
    });
    event.target.classList.add(status);
}

function saveAttendance() {
    const selectedClass = document.getElementById('attendanceClass').value;
    const selectedDate = document.getElementById('attendanceDate').value;
    
    if (Object.keys(tempAttendance).length === 0) {
        alert('Please mark attendance for at least one student');
        return;
    }
    
    let attendance = JSON.parse(localStorage.getItem('attendance')) || [];
    
    // Remove existing attendance for this date and class
    attendance = attendance.filter(a => !(a.date === selectedDate && a.class === selectedClass));
    
    // Add new attendance
    for (const [studentId, status] of Object.entries(tempAttendance)) {
        attendance.push({
            id: Date.now() + Math.random(),
            studentId: parseInt(studentId),
            date: selectedDate,
            class: selectedClass,
            status: status
        });
    }
    
    localStorage.setItem('attendance', JSON.stringify(attendance));
    tempAttendance = {};
    
    alert('Attendance saved successfully!');
    loadDashboardStats();
}

// Results Management
function loadResults() {
    const results = JSON.parse(localStorage.getItem('results')) || [];
    const students = JSON.parse(localStorage.getItem('students')) || [];
    const tbody = document.querySelector('#resultsTable tbody');
    
    if (results.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No results found</td></tr>';
        return;
    }
    
    tbody.innerHTML = results.map(result => {
        const student = students.find(s => s.id === result.studentId);
        return `
            <tr>
                <td>${result.studentId}</td>
                <td>${student ? student.name : 'Unknown'}</td>
                <td>${result.exam}</td>
                <td>${result.subject}</td>
                <td>${result.marks}</td>
                <td><span class="badge badge-${getGradeColor(result.grade)}">${result.grade}</span></td>
                <td>
                    <button class="btn-danger" onclick="deleteResult(${result.id})">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

function openResultModal() {
    const modal = document.getElementById('resultModal');
    const students = JSON.parse(localStorage.getItem('students')) || [];
    
    // Populate student dropdown
    const studentSelect = document.getElementById('resultStudent');
    studentSelect.innerHTML = '<option value="">Select Student</option>' + 
        students.map(s => `<option value="${s.id}">${s.name} (ID: ${s.id})</option>`).join('');
    
    document.getElementById('resultForm').reset();
    modal.classList.add('show');
}

function saveResult(e) {
    e.preventDefault();
    
    const results = JSON.parse(localStorage.getItem('results')) || [];
    const marks = parseInt(document.getElementById('resultMarks').value);
    
    const resultData = {
        id: Date.now(),
        studentId: parseInt(document.getElementById('resultStudent').value),
        exam: document.getElementById('resultExam').value,
        subject: document.getElementById('resultSubject').value,
        marks: marks,
        grade: calculateGrade(marks)
    };
    
    results.push(resultData);
    localStorage.setItem('results', JSON.stringify(results));
    
    closeModals();
    loadResults();
    alert('Result saved successfully!');
}

function deleteResult(id) {
    if (confirm('Are you sure you want to delete this result?')) {
        let results = JSON.parse(localStorage.getItem('results')) || [];
        results = results.filter(r => r.id !== id);
        localStorage.setItem('results', JSON.stringify(results));
        loadResults();
        alert('Result deleted successfully!');
    }
}

function filterResults() {
    const selectedClass = document.getElementById('resultClass').value;
    
    if (!selectedClass) {
        loadResults();
        return;
    }
    
    const results = JSON.parse(localStorage.getItem('results')) || [];
    const students = JSON.parse(localStorage.getItem('students')) || [];
    const classStudents = students.filter(s => s.class === selectedClass).map(s => s.id);
    const filteredResults = results.filter(r => classStudents.includes(r.studentId));
    
    const tbody = document.querySelector('#resultsTable tbody');
    
    if (filteredResults.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="text-center">No results found for this class</td></tr>';
        return;
    }
    
    tbody.innerHTML = filteredResults.map(result => {
        const student = students.find(s => s.id === result.studentId);
        return `
            <tr>
                <td>${result.studentId}</td>
                <td>${student ? student.name : 'Unknown'}</td>
                <td>${result.exam}</td>
                <td>${result.subject}</td>
                <td>${result.marks}</td>
                <td><span class="badge badge-${getGradeColor(result.grade)}">${result.grade}</span></td>
                <td>
                    <button class="btn-danger" onclick="deleteResult(${result.id})">Delete</button>
                </td>
            </tr>
        `;
    }).join('');
}

// Helper Functions
function calculateGrade(marks) {
    if (marks >= 80) return 'A+';
    if (marks >= 70) return 'A';
    if (marks >= 60) return 'A-';
    if (marks >= 50) return 'B';
    if (marks >= 40) return 'C';
    if (marks >= 33) return 'D';
    return 'F';
}

function getGradeColor(grade) {
    if (grade === 'A+' || grade === 'A') return 'success';
    if (grade === 'A-' || grade === 'B') return 'primary';
    if (grade === 'C' || grade === 'D') return 'warning';
    return 'danger';
}

function closeModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('show');
    });
}