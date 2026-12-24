const reportForm = document.getElementById("reportForm");
const reportsList = document.getElementById("reportsList");
const totalReports = document.getElementById("totalReports");
const submitBtn = document.getElementById("submitBtn");

let reports = JSON.parse(localStorage.getItem("reports") || "[]");

function saveReports() {
    localStorage.setItem("reports", JSON.stringify(reports));
}

let editIndex = null;


// Form Submit

reportForm.addEventListener("submit", function (e) {

    e.preventDefault();

    const report = {
        name: reportForm.querySelector('input[type="text"]').value,
        phone: reportForm.querySelector('input[type="tel"]').value,
        area: reportForm.querySelectorAll('input[type="text"]')[1].value,
        address: reportForm.querySelectorAll('input[type="text"]')[2].value,
        problem: reportForm.querySelectorAll("select")[0].value,
        priority: reportForm.querySelectorAll("select")[1].value,
        description: reportForm.querySelector("textarea").value,
        date: reportForm.querySelector('input[type="date"]').value,
        id: Date.now(),
        status: "Pending"
    };


    if (editIndex === null) {

        reports.push(report);
        saveReports();
        const notices = JSON.parse(localStorage.getItem("paniNotifications") || "[]");
        notices.unshift({id:Date.now(),title:"Issue report submitted",detail:"A new issue report was saved.",date:new Date().toLocaleString(),read:false});
        localStorage.setItem("paniNotifications",JSON.stringify(notices.slice(0,50)));
        alert("Complaint submitted successfully!");

    } else {

        reports[editIndex] = { ...reports[editIndex], ...report, id: reports[editIndex].id, status: reports[editIndex].status || "Pending" };
        saveReports();

        alert("Complaint updated successfully!");

        editIndex = null;

        submitBtn.innerText = "Submit Complaint →";

    }

    reportForm.reset();

    displayReports();

});


// Display Reports

function displayReports() {

    reportsList.innerHTML = "";

    totalReports.innerText = reports.length;


    if (reports.length === 0) {

        reportsList.innerHTML = `
            <div class="empty-message">
                <h3>No Reports Found!</h3>
                <p>Your reported problems will appear here.</p>
            </div>
        `;

        return;

    }


    reports.forEach((report, index) => {

        reportsList.innerHTML += `

            <div class="report-card">

                <div class="report-card-header">

                    <h3>${report.problem}</h3>

                    <span class="report-status">
                        ${report.status || "Pending"}
                    </span>

                </div>


                <div class="report-details">

                    <p><strong>Name:</strong> ${report.name}</p>

                    <p><strong>Phone:</strong> ${report.phone}</p>

                    <p><strong>Area:</strong> ${report.area}</p>

                    <p><strong>Address:</strong> ${report.address}</p>

                    <p><strong>Priority:</strong> ${report.priority}</p>

                    <p><strong>Date:</strong> ${report.date}</p>

                </div>


                <div class="report-description">

                    <strong>Description:</strong>

                    <p>${report.description}</p>

                </div>


                <div class="report-actions">

                    <button class="edit-btn"
                        onclick="editReport(${index})">
                        Edit
                    </button>

                    <button class="remove-btn"
                        onclick="removeReport(${index})">
                        Remove
                    </button>

                </div>

            </div>

        `;

    });

}


// Edit Report

function editReport(index) {

    const report = reports[index];

    const textInputs = reportForm.querySelectorAll('input[type="text"]');

    textInputs[0].value = report.name;
    textInputs[1].value = report.area;
    textInputs[2].value = report.address;

    reportForm.querySelector('input[type="tel"]').value = report.phone;

    reportForm.querySelectorAll("select")[0].value = report.problem;
    reportForm.querySelectorAll("select")[1].value = report.priority;

    reportForm.querySelector("textarea").value = report.description;

    reportForm.querySelector('input[type="date"]').value = report.date;

    editIndex = index;

    submitBtn.innerText = "Update Complaint ↑";

    reportForm.scrollIntoView({
        behavior: "smooth"
    });

}


// Remove Report

function removeReport(index) {

    const confirmDelete = confirm(
        "Are you sure you want to remove this complaint?"
    );

    if (confirmDelete) {

        reports.splice(index, 1);
        saveReports();

        if (editIndex === index) {
            editIndex = null;
            reportForm.reset();
            submitBtn.innerText = "Submit Complaint →";
        } else if (editIndex !== null && editIndex > index) {
            editIndex--;
        }

        displayReports();

    }

}


// Initial Display

displayReports();

