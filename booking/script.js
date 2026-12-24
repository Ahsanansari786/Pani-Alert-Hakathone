
const bookingForm = document.querySelector(".booking-form");
const historyContainer = document.getElementById("historyContainer");
const bookingCount = document.getElementById("bookingCount");

let bookings = JSON.parse(localStorage.getItem("bookings")) || [];
let editingId = null;

// Save bookings in LocalStorage
function saveBookings() {
    localStorage.setItem("bookings", JSON.stringify(bookings));
}

// Display Booking History
function displayBookings() {

    historyContainer.innerHTML = "";

    bookingCount.textContent = `${bookings.length} Bookings`;

    if (bookings.length === 0) {
        historyContainer.innerHTML = `
            <div class="empty-history">
                <h3>No Bookings Yet!</h3>
                <p>Your water tanker bookings will appear here.</p>
            </div>
        `;
        return;
    }

    bookings.forEach(function (booking) {

        const card = document.createElement("div");
        card.className = "history-card";

        const title = document.createElement("h3");
        title.textContent = `Booking #${booking.id}`;

        card.appendChild(title);

        const details = [
            ["Customer", booking.name],
            ["Contact", booking.phone],
            ["Area", booking.area],
            ["Address", booking.address],
            ["Tanker Capacity", `${booking.capacity} Liters`],
            ["Delivery Date", booking.date],
            ["Preferred Time", booking.time]
        ];

        details.forEach(function (detail) {

            const paragraph = document.createElement("p");
            const strong = document.createElement("strong");

            strong.textContent = detail[0] + ": ";

            paragraph.appendChild(strong);
            paragraph.appendChild(
                document.createTextNode(detail[1])
            );

            card.appendChild(paragraph);
        });

        const status = document.createElement("span");
        status.className = "booking-status";
        status.textContent = booking.status;

        card.appendChild(status);

        // Action Buttons
        const actions = document.createElement("div");
        actions.className = "history-actions";

        const editButton = document.createElement("button");
        editButton.className = "edit-btn";
        editButton.textContent = "Edit Booking";

        editButton.addEventListener("click", function () {
            editBooking(booking.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-btn";
        deleteButton.textContent = "Remove Booking";

        deleteButton.addEventListener("click", function () {
            removeBooking(booking.id);
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);

        card.appendChild(actions);

        historyContainer.appendChild(card);
    });
}

// Edit Booking
function editBooking(id) {

    const booking = bookings.find(function (item) {
        return item.id === id;
    });

    if (!booking) return;

    editingId = id;

    document.getElementById("name").value = booking.name;
    document.getElementById("phone").value = booking.phone;
    document.getElementById("area").value = booking.area;
    document.getElementById("address").value = booking.address;
    document.getElementById("capacity").value = booking.capacity;
    document.getElementById("date").value = booking.date;
    document.getElementById("time").value = booking.time;

    document.querySelector(".booking-heading h2").textContent =
        "Update Your Booking";

    document.querySelector(".booking-btn").textContent =
        "Update Booking";

    document.getElementById("booking").scrollIntoView({
        behavior: "smooth"
    });
}

// Remove Booking
function removeBooking(id) {

    const confirmation = confirm(
        "Are you sure you want to remove this booking?"
    );

    if (!confirmation) return;

    bookings = bookings.filter(function (booking) {
        return booking.id !== id;
    });

    if (editingId === id) {
        cancelEditing();
    }

    saveBookings();
    displayBookings();

    alert("Booking removed successfully!");
}

// Cancel Editing
function cancelEditing() {

    editingId = null;

    bookingForm.reset();

    document.querySelector(".booking-heading h2").textContent =
        "Book Your Water Tanker";

    document.querySelector(".booking-btn").textContent =
        "Book Water Tanker";

    const cancelButton = document.querySelector(".cancel-edit-btn");

    if (cancelButton) {
        cancelButton.remove();
    }
}

// Submit Booking Form
bookingForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const bookingData = {

        name: document.getElementById("name").value,
        phone: document.getElementById("phone").value,
        area: document.getElementById("area").value,
        address: document.getElementById("address").value,
        capacity: document.getElementById("capacity").value,
        date: document.getElementById("date").value,
        time: document.getElementById("time").value

    };

    if (editingId !== null) {

        const index = bookings.findIndex(function (booking) {
            return booking.id === editingId;
        });

        if (index !== -1) {
            bookings[index] = {
                ...bookings[index],
                ...bookingData
            };
        }

        alert("Booking updated successfully!");

    } else {

        const newBooking = {
            id: Date.now(),
            ...bookingData,
            status: "Pending"
        };

        bookings.unshift(newBooking);

        alert("Water tanker booked successfully!");
    }

    saveBookings();
    displayBookings();
    cancelEditing();

});

// Initial Display
displayBookings();


/* Pani Alert notification sync for the Smart Features notification center */
(function () {
    function addBookingNotice(title, detail) {
        const notices = JSON.parse(localStorage.getItem("paniNotifications") || "[]");
        notices.unshift({
            id: Date.now(),
            title: title,
            detail: detail,
            date: new Date().toLocaleString(),
            read: false
        });
        localStorage.setItem("paniNotifications", JSON.stringify(notices.slice(0, 50)));
    }

    const form = document.querySelector(".booking-form");
    if (form) {
        form.addEventListener("submit", function () {
            const isUpdate = editingId !== null;
            addBookingNotice(
                isUpdate ? "Booking updated" : "Tanker booking received",
                isUpdate ? "Your tanker booking details were updated." : "Your new tanker booking was saved."
            );
        });
    }
})();
