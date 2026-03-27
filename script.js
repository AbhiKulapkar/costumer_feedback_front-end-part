// --- STATE MANAGEMENT ---
// Rule 4: Admin already exists.
var users = [
    { username: "admin", email: "admin@system.com", password: "admin", role: "admin" }
];
var feedbacks = []; 
var nextFeedbackId = 1;

var currentUsername = "";
var currentRole = "";
var currentEditId = -1; // -1 means we are not currently editing anything

// --- NAVIGATION LOGIC ---
function switchView(targetId) {
    // Pure logic to hide all views manually
    document.getElementById('login-view').className = "card view";
    document.getElementById('register-view').className = "card view";
    document.getElementById('feedback-view').className = "card view";
    document.getElementById('admin-view').className = "card admin-card view";

    // Show target
    if(targetId === 'admin-view') {
        document.getElementById(targetId).className = "card admin-card view active";
        renderAdminTable();
    } else {
        document.getElementById(targetId).className = "card view active";
    }
}

function logout() {
    currentUsername = "";
    currentRole = "";
    currentEditId = -1;
    document.getElementById('log-user').value = "";
    document.getElementById('log-pass').value = "";
    switchView('login-view');
}

// --- RULE 2: REGISTRATION LOGIC ---
function registerUser() {
    var u = document.getElementById('reg-user').value;
    var e = document.getElementById('reg-email').value;
    var p1 = document.getElementById('reg-pass').value;
    var p2 = document.getElementById('reg-conf').value;

    if (u === "" || e === "" || p1 === "") {
        alert("Please fill all fields.");
        return;
    }
    if (p1 !== p2) {
        alert("Passwords do not match.");
        return;
    }

    // Pure logic duplicate check
    var userExists = false;
    for (var i = 0; i < users.length; i++) {
        if (users[i].username === u) {
            userExists = true;
            break;
        }
    }

    if (userExists) {
        alert("Username already taken.");
        return;
    }

    // Pure logic array insertion
    var newUser = { username: u, email: e, password: p1, role: "user" };
    users[users.length] = newUser; 

    alert("Registration successful! Please login.");
    
    // Clear fields
    document.getElementById('reg-user').value = "";
    document.getElementById('reg-email').value = "";
    document.getElementById('reg-pass').value = "";
    document.getElementById('reg-conf').value = "";
    
    switchView('login-view');
}

// --- RULE 1: LOGIN LOGIC ---
function loginUser() {
    var u = document.getElementById('log-user').value;
    var p = document.getElementById('log-pass').value;
    var userFound = false;

    // Pure logic credential check
    for (var i = 0; i < users.length; i++) {
        if (users[i].username === u) {
            if (users[i].password === p) {
                currentUsername = users[i].username;
                currentRole = users[i].role;
                userFound = true;
                break;
            }
        }
    }

    if (userFound === false) {
        alert("Invalid username or password.");
        return;
    }

    // Route based on role
    if (currentRole === "admin") {
        switchView('admin-view');
    } else {
        // Standard User
        document.getElementById('user-tabs').style.display = "flex"; // Show tabs
        setFeedbackMode('add');
        switchView('feedback-view');
    }
}

// --- RULE 3: USER ADD/EDIT LOGIC ---
function setFeedbackMode(mode) {
    var input = document.getElementById('feedback-text');
    var addTab = document.getElementById('tab-add');
    var editTab = document.getElementById('tab-edit');

    if (mode === 'add') {
        addTab.className = "tab active-tab";
        editTab.className = "tab";
        currentEditId = -1;
        input.value = "";
    } else if (mode === 'edit') {
        // Find user's own feedback
        var myText = "";
        var myId = -1;

        for (var i = 0; i < feedbacks.length; i++) {
            if (feedbacks[i].username === currentUsername) {
                myText = feedbacks[i].text;
                myId = feedbacks[i].id;
                break;
            }
        }

        if (myId !== -1) {
            editTab.className = "tab active-tab";
            addTab.className = "tab";
            currentEditId = myId;
            input.value = myText;
        } else {
            alert("You have not submitted any feedback yet.");
        }
    }
}

// --- SUBMIT LOGIC (Handles Both Add and Update) ---
function submitFeedback() {
    var textValue = document.getElementById('feedback-text').value;

    if (textValue === "") {
        alert("Please enter some feedback.");
        return;
    }

    if (currentEditId !== -1) {
        // UPDATE EXISTING
        for (var i = 0; i < feedbacks.length; i++) {
            if (feedbacks[i].id === currentEditId) {
                feedbacks[i].text = textValue;
                break;
            }
        }
        alert("Feedback updated successfully!");
    } else {
        // ADD NEW
        // Prevent user from submitting twice (Rule 3 enforcement)
        if (currentRole === "user") {
            var hasFeedback = false;
            for (var j = 0; j < feedbacks.length; j++) {
                if (feedbacks[j].username === currentUsername) {
                    hasFeedback = true;
                    break;
                }
            }
            if (hasFeedback) {
                alert("You already submitted feedback. Please use the Edit tab.");
                return;
            }
        }

        // Pure logic array insertion
        var newFeedback = {
            id: nextFeedbackId,
            username: currentUsername,
            text: textValue
        };
        feedbacks[feedbacks.length] = newFeedback;
        nextFeedbackId++;
        alert("Feedback submitted successfully!");
    }

    document.getElementById('feedback-text').value = "";
    
    // Return to correct view
    if (currentRole === "admin") {
        switchView('admin-view');
    } else {
        setFeedbackMode('add');
    }
}

// --- RULE 4: ADMIN DASHBOARD LOGIC ---
function renderAdminTable() {
    var tbody = document.getElementById('admin-table-body');
    var htmlBuilder = "";

    // Pure logic DOM string building
    for (var i = 0; i < feedbacks.length; i++) {
        var f = feedbacks[i];
        htmlBuilder += "<tr>";
        htmlBuilder += "<td>" + f.id + "</td>";
        htmlBuilder += "<td>" + f.username + "</td>";
        htmlBuilder += "<td>" + f.text + "</td>";
        htmlBuilder += "<td>";
        htmlBuilder += "<button class='action-btn' onclick='adminEdit(" + f.id + ")'>Edit</button>";
        htmlBuilder += "<button class='action-btn' onclick='adminDelete(" + f.id + ")'>Delete</button>";
        htmlBuilder += "</td>";
        htmlBuilder += "</tr>";
    }

    tbody.innerHTML = htmlBuilder;
}

function adminEdit(idToEdit) {
    var textToEdit = "";
    for (var i = 0; i < feedbacks.length; i++) {
        if (feedbacks[i].id === idToEdit) {
            textToEdit = feedbacks[i].text;
            break;
        }
    }

    currentEditId = idToEdit;
    document.getElementById('user-tabs').style.display = "none"; // Hide tabs for admin editing
    document.getElementById('feedback-text').value = textToEdit;
    switchView('feedback-view'); // Take admin to the form
}

function adminDelete(idToDelete) {
    // Pure logic array filtering (creating a new array)
    var newArray = [];
    var newIndex = 0;

    for (var i = 0; i < feedbacks.length; i++) {
        if (feedbacks[i].id !== idToDelete) {
            newArray[newIndex] = feedbacks[i];
            newIndex++;
        }
    }

    feedbacks = newArray; // Reassign the array
    renderAdminTable(); // Refresh the UI
}