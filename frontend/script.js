const API = "http://127.0.0.1:5000";


// ---------------- LOAD EMPLOYEES ----------------
function loadEmployees() {

    fetch("http://127.0.0.1:5000/employees")
    .then(res => res.json())
    .then(data => {

        console.log("Employees received:", data);   // 🔥 DEBUG LINE

        const container = document.getElementById("employees");
        container.innerHTML = "";

        if (!data || data.length === 0) {
            container.innerHTML = "<h3 style='color:white;'>No Employees Found</h3>";
            return;
        }

        data.forEach(emp => {
            let phone = emp.phone ? emp.phone.replace(/\D/g, "") : "";

            container.innerHTML += `
                <div class="card">
                    <h3>${emp.username}</h3>
                    <p><strong>Service:</strong> ${emp.service}</p>
                    <p><strong>Phone:</strong> ${emp.phone}</p>
                    <p><strong>Rating:</strong> ${generateStars(emp.rating)}</p>
                    <p style="color:#555;">${emp.feedback || "No feedback yet"}</p>

                    ${phone ? `
                        <a href="tel:${phone}">
                            <button class="contact-btn">Call</button>
                        </a>

                        <a href="https://wa.me/91${phone}" target="_blank">
                            <button class="contact-btn">WhatsApp</button>
                        </a>
                    ` : ""}

                    <button class="contact-btn" onclick="goToFeedback('${emp.username}')">
                        Give Feedback
                    </button>
                </div>
            `;
        });

    })
    .catch(err => {
        console.error("Fetch error:", err);
        alert("Error fetching employees");
    });
}
// ---------------- GENERATE STAR RATING ----------------
function generateStars(rating) {
    rating = parseInt(rating) || 0;

    let stars = "";
    for (let i = 1; i <= 5; i++) {
        if (i <= rating) {
            stars += "&#9733; ";   // ★
        } else {
            stars += "&#9734; ";   // ☆
        }
    }
    return stars;
}


// ---------------- DISPLAY EMPLOYEES ----------------
function displayEmployees(data) {

    let output = "";

    data.forEach(emp => {

        let phone = emp.phone ? emp.phone.replace(/\D/g, "") : "";

        output += `
            <div class="card">
                <h3>${emp.username}</h3>
                <p><strong>Service:</strong> ${emp.service || ""}</p>
                <p><strong>Rating:</strong> ${generateStars(emp.rating)}</p>
                <p style="color:#555;">${emp.feedback || ""}</p>

                ${phone ? `
                    <a href="tel:${phone}">
                        <button class="contact-btn">Call</button>
                    </a>

                    <a href="https://wa.me/91${phone}" target="_blank">
                        <button class="contact-btn">WhatsApp</button>
                    </a>
                ` : ""}

                <button class="contact-btn" onclick="goToFeedback('${emp.username}')">
                    Give Feedback
                </button>
            </div>
        `;
    });

    document.getElementById("employees").innerHTML = output;
}


// ---------------- GO TO FEEDBACK PAGE ----------------
function goToFeedback(username) {
    localStorage.setItem("selectedEmployee", username);
    window.location.href = "feedback.html";
}


// ---------------- LOAD EMPLOYEE LIST ----------------
function loadEmployeeList() {
    fetch(API + "/employees")
        .then(response => response.json())
        .then(data => {

            let dropdown = document.getElementById("employeeSelect");
            if (!dropdown) return;

            dropdown.innerHTML = "";

            data.forEach(emp => {
                dropdown.innerHTML += `
                    <option value="${emp.username}">
                        ${emp.username}
                    </option>
                `;
            });

            // Auto select employee if coming from dashboard
            const selected = localStorage.getItem("selectedEmployee");
            if (selected) {
                dropdown.value = selected;
            }
        });
}


// ---------------- SUBMIT FEEDBACK ----------------
function submitFeedback(event) {
    event.preventDefault();

    const username = document.getElementById("employeeSelect").value;
    const rating = parseInt(document.getElementById("rating").value);
    const feedback = document.getElementById("feedbackText").value.trim();

    if (!username) {
        alert("Please select an employee");
        return;
    }

    if (rating === 0 || rating === "0") {
        alert("Please select a rating");
        return;
    }

    if (!feedback) {
        alert("Please enter feedback");
        return;
    }

    fetch(API + "/add_feedback", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: username,
            rating: rating,
            feedback: feedback
        })
    })
    .then(response => response.json())
    .then(data => {
        alert("Thank you! Your feedback has been submitted successfully!");
        window.location.href = "dashboard.html";
    })
    .catch(error => {
        console.error("Error submitting feedback:", error);
        alert("Error submitting feedback. Please try again.");
    });
}
// ---------------- USER REGISTER ----------------
function registerUser(event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    fetch("http://127.0.0.1:5000/register_user", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: username,
            password: password
        })
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        if (data.message === "User Registered Successfully") {
            window.location.href = "login.html";
        }
    })
    .catch(error => {
        console.error(error);
        alert("Server Error");
    });
}


// ---------------- EMPLOYEE REGISTER ----------------
function registerEmployee() {

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();
    const service = document.getElementById("service").value.trim();
    const phone = document.getElementById("phone").value.trim();

    if (!username || !password || !service || !phone) {
        alert("Please fill all fields");
        return;
    }

    fetch("http://127.0.0.1:5000/register_employee", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: username,
            password: password,
            service: service,
            phone: phone
        })
    })
    .then(response => response.json())
    .then(data => {
        alert(data.message);
        if (data.message === "Employee Registered Successfully") {
            window.location.href = "login.html";
        }
    })
    .catch(error => {
        console.error(error);
        alert("Server Error");
    });
}
// ---------------- LOGIN ----------------
function login() {

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value.trim();

    if (!username || !password) {
        alert("Please enter username and password");
        return;
    }

    fetch("http://127.0.0.1:5000/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username: username,
            password: password
        })
    })
    .then(async response => {
        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        return data;
    })
    .then(data => {

        alert("Login Successful");

        // Delay small time then redirect
        setTimeout(() => {

            if (data.role === "user") {
                window.location.href = "dashboard.html";
            } 
            else if (data.role === "employee") {
                window.location.href = "dashboard.html";
            }

        }, 500);

    })
    .catch(error => {
        alert(error.message);
        console.error(error);
    });
}