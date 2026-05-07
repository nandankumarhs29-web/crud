// app.js
// Main CRUD Application Logic

import { supabase } from "./supabase.js";

// ============================================
// DOM Elements
// ============================================

// Form elements
const studentForm = document.getElementById("studentForm");
const studentIdInput = document.getElementById("studentId");
const fullNameInput = document.getElementById("fullName");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const courseInput = document.getElementById("course");
const semesterInput = document.getElementById("semester");
const addressInput = document.getElementById("address");
const submitBtn = document.getElementById("submitBtn");

// Message elements
const errorMessage = document.getElementById("errorMessage");
const successMessage = document.getElementById("successMessage");

// Table elements
const studentsTableBody = document.getElementById("studentsTableBody");
const tableContainer = document.getElementById("tableContainer");
const emptyState = document.getElementById("emptyState");
const loadingIndicator = document.getElementById("loadingIndicator");
const studentCount = document.getElementById("studentCount");

// Search element
const searchInput = document.getElementById("searchInput");

// ============================================
// Global State
// ============================================

let allStudents = []; // Store all students
let editingStudentId = null; // Track if we're editing

// ============================================
// Initialization
// ============================================

// Load students when page loads
window.addEventListener("DOMContentLoaded", () => {
    console.log("Page loaded, fetching students...");
    fetchStudents();
});

// ============================================
// CRUD Operations
// ============================================

/**
 * Fetch all students from Supabase
 */
async function fetchStudents() {
    try {
        // Show loading indicator
        loadingIndicator.style.display = "block";
        tableContainer.style.display = "none";
        emptyState.style.display = "none";

        // Fetch data from Supabase
        const { data, error } = await supabase
            .from("students")
            .select("*")
            .order("created_at", { ascending: false });

        if (error) {
            throw error;
        }

        // Update global state
        allStudents = data || [];

        // Render table
        renderTable(allStudents);

        // Hide loading indicator
        loadingIndicator.style.display = "none";

        // Show table or empty state
        if (allStudents.length > 0) {
            tableContainer.style.display = "block";
            emptyState.style.display = "none";
        } else {
            tableContainer.style.display = "none";
            emptyState.style.display = "block";
        }

        console.log("Students fetched successfully:", allStudents);
    } catch (error) {
        console.error("Error fetching students:", error);
        showError("Failed to load students. Check your Supabase connection.");
        loadingIndicator.style.display = "none";
        emptyState.style.display = "block";
    }
}

/**
 * Add or Update student
 */
async function handleSubmit(event) {
    event.preventDefault();

    // Validate form
    if (!validateForm()) {
        return;
    }

    // Get form data
    const formData = {
        student_id: studentIdInput.value.trim(),
        full_name: fullNameInput.value.trim(),
        email: emailInput.value.trim(),
        phone: phoneInput.value.trim(),
        course: courseInput.value,
        semester: semesterInput.value,
        address: addressInput.value.trim(),
    };

    try {
        // Disable submit button during operation
        submitBtn.disabled = true;
        submitBtn.textContent = "Processing...";

        if (editingStudentId) {
            // UPDATE operation
            const { error } = await supabase
                .from("students")
                .update(formData)
                .eq("id", editingStudentId);

            if (error) {
                throw error;
            }

            showSuccess("Student updated successfully! 🎉");
            editingStudentId = null;
            submitBtn.textContent = "➕ Add Student";
        } else {
            // INSERT operation
            const { error } = await supabase
                .from("students")
                .insert([formData]);

            if (error) {
                throw error;
            }

            showSuccess("Student added successfully! ✨");
        }

        // Reset form
        studentForm.reset();

        // Fetch updated data
        fetchStudents();
    } catch (error) {
        console.error("Error saving student:", error);
        showError("Failed to save student. Please try again.");
    } finally {
        // Re-enable submit button
        submitBtn.disabled = false;
        submitBtn.textContent = editingStudentId ? "✏️ Update Student" : "➕ Add Student";
    }
}

/**
 * Edit student - populate form with student data
 */
function editStudent(id) {
    const student = allStudents.find((s) => s.id === id);

    if (!student) {
        showError("Student not found!");
        return;
    }

    // Populate form with student data
    studentIdInput.value = student.student_id;
    fullNameInput.value = student.full_name;
    emailInput.value = student.email;
    phoneInput.value = student.phone;
    courseInput.value = student.course;
    semesterInput.value = student.semester;
    addressInput.value = student.address;

    // Update state and button
    editingStudentId = id;
    submitBtn.textContent = "✏️ Update Student";

    // Scroll to form
    studentForm.scrollIntoView({ behavior: "smooth" });
}

/**
 * Delete student with confirmation
 */
async function deleteStudent(id) {
    const student = allStudents.find((s) => s.id === id);

    if (!student) {
        showError("Student not found!");
        return;
    }

    // Confirmation dialog
    const confirmDelete = window.confirm(
        `Are you sure you want to delete ${student.full_name}? This action cannot be undone.`
    );

    if (!confirmDelete) {
        return;
    }

    try {
        const { error } = await supabase
            .from("students")
            .delete()
            .eq("id", id);

        if (error) {
            throw error;
        }

        showSuccess("Student deleted successfully! 🗑️");

        // Clear editing state if we were editing this student
        if (editingStudentId === id) {
            editingStudentId = null;
            studentForm.reset();
            submitBtn.textContent = "➕ Add Student";
        }

        // Fetch updated data
        fetchStudents();
    } catch (error) {
        console.error("Error deleting student:", error);
        showError("Failed to delete student. Please try again.");
    }
}

// ============================================
// Form Validation
// ============================================

/**
 * Validate form inputs
 */
function validateForm() {
    // Clear previous error messages
    errorMessage.textContent = "";

    // Check required fields
    if (!studentIdInput.value.trim()) {
        showError("Student ID is required.");
        return false;
    }

    if (!fullNameInput.value.trim()) {
        showError("Full Name is required.");
        return false;
    }

    if (!emailInput.value.trim()) {
        showError("Email is required.");
        return false;
    }

    // Validate email format
    if (!isValidEmail(emailInput.value.trim())) {
        showError("Please enter a valid email address (e.g., user@example.com).");
        return false;
    }

    if (!phoneInput.value.trim()) {
        showError("Phone number is required.");
        return false;
    }

    // Validate phone length
    if (phoneInput.value.trim().length !== 10) {
        showError("Phone number must be exactly 10 digits.");
        return false;
    }

    // Check if phone contains only digits
    if (!/^\d+$/.test(phoneInput.value.trim())) {
        showError("Phone number must contain only digits.");
        return false;
    }

    if (!courseInput.value) {
        showError("Course selection is required.");
        return false;
    }

    if (!semesterInput.value) {
        showError("Semester selection is required.");
        return false;
    }

    if (!addressInput.value.trim()) {
        showError("Address is required.");
        return false;
    }

    return true;
}

/**
 * Validate email format
 */
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// ============================================
// Table Rendering
// ============================================

/**
 * Render students table
 */
function renderTable(students) {
    // Update student count
    studentCount.textContent = students.length;

    if (students.length === 0) {
        studentsTableBody.innerHTML =
            '<tr><td colspan="8" style="text-align: center; padding: 20px;">No students found</td></tr>';
        return;
    }

    // Create table rows
    studentsTableBody.innerHTML = students
        .map(
            (student) => `
        <tr>
            <td><strong>${escapeHtml(student.student_id)}</strong></td>
            <td>${escapeHtml(student.full_name)}</td>
            <td>${escapeHtml(student.email)}</td>
            <td>${escapeHtml(student.phone)}</td>
            <td>${escapeHtml(student.course)}</td>
            <td><span class="badge">${escapeHtml(student.semester)}</span></td>
            <td>${escapeHtml(student.address.substring(0, 30))}${
                student.address.length > 30 ? "..." : ""
            }</td>
            <td class="actions">
                <button class="btn btn-edit" onclick="window.editStudent('${student.id}')">
                    ✏️ Edit
                </button>
                <button class="btn btn-delete" onclick="window.deleteStudent('${student.id}')">
                    🗑️ Delete
                </button>
            </td>
        </tr>
    `
        )
        .join("");
}

// ============================================
// Search Functionality
// ============================================

/**
 * Filter students based on search input
 */
function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();

    if (!searchTerm) {
        // Show all students if search is empty
        renderTable(allStudents);
        return;
    }

    // Filter students
    const filteredStudents = allStudents.filter((student) => {
        return (
            student.full_name.toLowerCase().includes(searchTerm) ||
            student.student_id.toLowerCase().includes(searchTerm) ||
            student.course.toLowerCase().includes(searchTerm) ||
            student.semester.toLowerCase().includes(searchTerm) ||
            student.email.toLowerCase().includes(searchTerm)
        );
    });

    // Render filtered results
    renderTable(filteredStudents);
}

// ============================================
// Message Display
// ============================================

/**
 * Show success message
 */
function showSuccess(message) {
    successMessage.textContent = message;
    successMessage.classList.add("show");

    // Hide after 3 seconds
    setTimeout(() => {
        successMessage.classList.remove("show");
    }, 3000);
}

/**
 * Show error message
 */
function showError(message) {
    errorMessage.textContent = message;
    errorMessage.classList.add("show");

    // Auto-hide after 4 seconds
    setTimeout(() => {
        errorMessage.classList.remove("show");
    }, 4000);
}

// ============================================
// Utility Functions
// ============================================

/**
 * Escape HTML to prevent XSS attacks
 */
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

// ============================================
// Event Listeners
// ============================================

// Form submission
studentForm.addEventListener("submit", handleSubmit);

// Search input with debouncing
let searchTimeout;
searchInput.addEventListener("input", () => {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(handleSearch, 300);
});

// Make functions global for inline onclick handlers
window.editStudent = editStudent;
window.deleteStudent = deleteStudent;

// ============================================
// Developer Notes
// ============================================

/*
CRUD OPERATIONS EXPLAINED:

1. CREATE (INSERT):
   - User fills form and clicks "Add Student"
   - Form validation occurs
   - Data is sent to Supabase: supabase.from("students").insert([data])
   - Success message shows, table refreshes

2. READ (SELECT):
   - Fetches all students on page load
   - Called after CREATE, UPDATE, DELETE to refresh data
   - Uses: supabase.from("students").select("*")

3. UPDATE:
   - User clicks "Edit" button
   - Form populates with student data
   - User modifies fields and clicks "Update Student"
   - Uses: supabase.from("students").update(data).eq("id", studentId)

4. DELETE:
   - User clicks "Delete" button
   - Confirmation dialog appears
   - If confirmed, student is deleted
   - Uses: supabase.from("students").delete().eq("id", studentId)

SEARCH:
- Filters allStudents array by name, ID, course, semester, email
- Updates table in real-time as user types
- Uses debouncing to avoid too many operations

ERROR HANDLING:
- Each operation has try-catch block
- User-friendly error messages displayed
- Console logs for debugging
*/
