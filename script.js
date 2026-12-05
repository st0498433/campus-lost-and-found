// CampusFind - script.js

const STORAGE_KEY = "campusFindItems";
const NOTIFICATION_KEY = "campusFindNotifications";

let items = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
    {
        id: 1,
        name: "Black Wallet",
        type: "Lost",
        category: "Accessories",
        description: "A black wallet with cards inside.",
        location: "College Library",
        date: "2026-12-03",
        contact: "student@college.edu",
        owner: "demo",
        status: "Lost",
        image: ""
    },
    {
        id: 2,
        name: "Blue Water Bottle",
        type: "Found",
        category: "Other",
        description: "Blue bottle found near the canteen.",
        location: "College Canteen",
        date: "2026-12-04",
        contact: "finder@college.edu",
        owner: "demo",
        status: "Found",
        image: ""
    }
];

let notifications = JSON.parse(localStorage.getItem(NOTIFICATION_KEY)) || [];

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(notifications));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[char]);
}

function getCurrentUser() {
    let user = localStorage.getItem("campusFindUser");

    if (!user) {
        user = "student-" + Date.now();
        localStorage.setItem("campusFindUser", user);
    }

    return user;
}

const currentUser = getCurrentUser();

// Navigation
function showPage(pageName) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const selectedPage = document.getElementById(pageName);

    if (selectedPage) {
        selectedPage.classList.add("active");
    }

    document.querySelectorAll("[data-page]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.page === pageName
        );
    });

    const titles = {
        dashboard: "Dashboard",
        lost: "Lost Items",
        found: "Found Items",
        myreports: "My Reports",
        notifications: "Notifications"
    };

    document.getElementById("pageTitle").textContent =
        titles[pageName] || "CampusFind";

    renderAll();
}

// Open and close modal
function openModal(modalId) {
    document.querySelectorAll(".modal").forEach(modal => {
        modal.classList.remove("show");
    });

    document.getElementById(modalId)?.classList.add("show");
}

function closeModals() {
    document.querySelectorAll(".modal").forEach(modal => {
        modal.classList.remove("show");
    });
}

// Item cards
function createItemCard(item) {
    const imageHTML = item.image
        ? `<img src="${item.image}" alt="${escapeHTML(item.name)}">`
        : `<div class="item-placeholder">📦</div>`;

    return `
        <div class="item-card">
            ${imageHTML}

            <div class="item-card-content">
                <span class="item-status">${escapeHTML(item.status)}</span>

                <h3>${escapeHTML(item.name)}</h3>

                <p>${escapeHTML(item.description)}</p>

                <p>📍 ${escapeHTML(item.location)}</p>
                <p>📅 ${escapeHTML(item.date)}</p>

                <button class="secondary-btn"
                    data-action="details"
                    data-id="${item.id}">
                    View Details
                </button>

                ${item.type === "Found" && item.status !== "Returned"
                    ? `<button class="primary-btn"
                        data-action="claim"
                        data-id="${item.id}">
                        Claim Item
                    </button>`
                    : ""}

                ${item.type === "Lost" && item.status === "Lost"
                    ? `<button class="primary-btn"
                        data-action="found"
                        data-id="${item.id}">
                        I Found This
                    </button>`
                    : ""}

                ${item.owner === currentUser
                    ? `<button class="delete-btn"
                        data-action="delete"
                        data-id="${item.id}">
                        Delete Report
                    </button>`
                    : ""}
            </div>
        </div>
    `;
}

// Render items
function renderItems(type, containerId, searchId, categoryId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    let filteredItems = items.filter(item => item.type === type);

    const search = document.getElementById(searchId)?.value
        .toLowerCase() || "";

    const category = document.getElementById(categoryId)?.value || "all";

    filteredItems = filteredItems.filter(item => {
        const matchesSearch =
            item.name.toLowerCase().includes(search) ||
            item.description.toLowerCase().includes(search) ||
            item.location.toLowerCase().includes(search);

        const matchesCategory =
            category === "all" || item.category === category;

        return matchesSearch && matchesCategory;
    });

    container.innerHTML = filteredItems.length
        ? filteredItems.map(createItemCard).join("")
        : "<p>No items found.</p>";
}

// Dashboard
function renderDashboard() {
    const lost = items.filter(item => item.type === "Lost").length;
    const found = items.filter(item => item.type === "Found").length;
    const returned = items.filter(item => item.status === "Returned").length;

    document.getElementById("lostCount").textContent = lost;
    document.getElementById("foundCount").textContent = found;
    document.getElementById("returnedCount").textContent = returned;
    document.getElementById("totalCount").textContent = items.length;

    const recent = document.getElementById("recentItems");

    if (recent) {
        const latestItems = [...items].reverse().slice(0, 4);

        recent.innerHTML = latestItems.length
            ? latestItems.map(createItemCard).join("")
            : "<p>No reports yet.</p>";
    }
}

// My reports
function renderMyReports() {
    const container = document.getElementById("myItems");
    if (!container) return;

    const myItems = items.filter(item => item.owner === currentUser);

    container.innerHTML = myItems.length
        ? myItems.map(createItemCard).join("")
        : "<p>You have not submitted any reports yet.</p>";
}

// Notifications
function renderNotifications() {
    const container = document.getElementById("notificationList");
    if (!container) return;

    container.innerHTML = notifications.length
        ? [...notifications].reverse().map(note => `
            <div class="notification-item">
                <p>${escapeHTML(note.message)}</p>
                <small>${escapeHTML(note.date)}</small>
            </div>
        `).join("")
        : "<p>No notifications yet.</p>";
}

function renderAll() {
    renderDashboard();

    renderItems("Lost", "lostItems", "searchLost", "categoryLost");
    renderItems("Found", "foundItems", "searchFound", "categoryFound");

    renderMyReports();
    renderNotifications();
}

// Notifications helper
function addNotification(message) {
    notifications.push({
        message,
        date: new Date().toLocaleString()
    });

    saveData();
}

// Report form
document.getElementById("reportForm").addEventListener("submit", function(event) {
    event.preventDefault();

    const imageInput = document.getElementById("itemImage");
    const file = imageInput.files[0];

    if (file && file.size > 500000) {
        alert("Please select an image smaller than 500 KB.");
        return;
    }

    const newItem = {
        id: Date.now(),
        name: document.getElementById("itemName").value.trim(),
        type: document.getElementById("itemType").value,
        category: document.getElementById("itemCategory").value,
        description: document.getElementById("itemDescription").value.trim(),
        location: document.getElementById("itemLocation").value.trim(),
        date: document.getElementById("itemDate").value,
        contact: document.getElementById("itemContact").value.trim(),
        owner: currentUser,
        status: document.getElementById("itemType").value,
        image: ""
    };

    if (!newItem.name || !newItem.description ||
        !newItem.location || !newItem.date || !newItem.contact) {
        alert("Please fill in all required fields.");
        return;
    }

    function finishReport(imageData) {
        newItem.image = imageData || "";

        items.push(newItem);
        addNotification("Your report for " + newItem.name + " was submitted.");

        document.getElementById("reportForm").reset();

        saveData();
        closeModals();
        renderAll();

        alert("Your report has been submitted successfully!");
        showPage("myreports");
    }

    if (file) {
        const reader = new FileReader();

        reader.onload = function() {
            finishReport(reader.result);
        };

        reader.onerror = function() {
            alert("Could not read the image. Please try again.");
        };

        reader.readAsDataURL(file);
    } else {
        finishReport("");
    }
});

// Search and category filters
document.getElementById("searchLost").addEventListener("input", () => {
    renderItems("Lost", "lostItems", "searchLost", "categoryLost");
});

document.getElementById("categoryLost").addEventListener("change", () => {
    renderItems("Lost", "lostItems", "searchLost", "categoryLost");
});

document.getElementById("searchFound").addEventListener("input", () => {
    renderItems("Found", "foundItems", "searchFound", "categoryFound");
});

document.getElementById("categoryFound").addEventListener("change", () => {
    renderItems("Found", "foundItems", "searchFound", "categoryFound");
});

// Button actions
document.addEventListener("click", function(event) {
    const pageButton = event.target.closest("[data-page]");

    if (pageButton) {
        showPage(pageButton.dataset.page);
        return;
    }

    const formButton = event.target.closest("[data-open-form]");

    if (formButton) {
        openModal("reportModal");
        return;
    }

    const actionButton = event.target.closest("[data-action]");

    if (!actionButton) return;

    const action = actionButton.dataset.action;
    const id = Number(actionButton.dataset.id);
    const item = items.find(item => item.id === id);

    if (action === "close-modal") {
        closeModals();
        return;
    }

    if (action === "clear-notifications") {
        notifications = [];
        saveData();
        renderNotifications();
        return;
    }

    if (!item) return;

    if (action === "details") {
        document.getElementById("detailsContent").innerHTML = `
            <h2>${escapeHTML(item.name)}</h2>
            <p><strong>Type:</strong> ${escapeHTML(item.type)}</p>
            <p><strong>Category:</strong> ${escapeHTML(item.category)}</p>
            <p><strong>Description:</strong> ${escapeHTML(item.description)}</p>
            <p><strong>Location:</strong> ${escapeHTML(item.location)}</p>
            <p><strong>Date:</strong> ${escapeHTML(item.date)}</p>
            <p><strong>Status:</strong> ${escapeHTML(item.status)}</p>
            <p><strong>Contact:</strong> ${escapeHTML(item.contact)}</p>
        `;

        openModal("detailsModal");
    }

    if (action === "claim") {
        if (item.owner === currentUser) {
            alert("You cannot claim your own report.");
            return;
        }

        addNotification("A claim request was made for " + item.name + ".");
        alert("Claim request noted! Contact the person who reported the item using the displayed contact details.");
        renderAll();
    }

    if (action === "found") {
        const location = prompt("Where did you find this item?");

        if (!location || !location.trim()) return;

        item.status = "Found";
        item.foundLocation = location.trim();

        addNotification(item.name + " has been marked as found at " + location + ".");
        saveData();
        renderAll();

        alert("Thank you for helping! The item status has been updated.");
    }

    if (action === "delete") {
        if (item.owner !== currentUser) {
            alert("You can only delete your own reports.");
            return;
        }

        if (confirm("Are you sure you want to delete this report?")) {
            items = items.filter(entry => entry.id !== id);
            saveData();
            renderAll();
            alert("Report deleted.");
        }
    }
});

// Close modal when clicking outside it
document.querySelectorAll(".modal").forEach(modal => {
    modal.addEventListener("click", function(event) {
        if (event.target === modal) {
            closeModals();
        }
    });
});

// Initial setup
saveData();
renderAll();
showPage("dashboard");
