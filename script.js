// CAMPUS LOST & FOUND APPLICATION

// Get HTML elements
const reportForm = document.getElementById("reportForm");
const itemsContainer = document.getElementById("itemsContainer");

const searchInput = document.getElementById("searchInput");
const typeFilter = document.getElementById("typeFilter");
const categoryFilter = document.getElementById("categoryFilter");

const emptyMessage = document.getElementById("emptyMessage");

// Sample items for first-time visitors
const sampleItems = [
    {
        id: 1,
        name: "Black Backpack",
        type: "Found",
        category: "Bags",
        location: "College Library",
        date: "2026-12-01",
        description: "A black backpack found near the library.",
        image: "",
        returned: false
    },
    {
        id: 2,
        name: "Student ID Card",
        type: "Lost",
        category: "ID Cards",
        location: "Main Block",
        date: "2026-12-01",
        description: "A student ID card reported missing.",
        image: "",
        returned: false
    },
    {
        id: 3,
        name: "Blue Water Bottle",
        type: "Found",
        category: "Other",
        location: "Canteen",
        date: "2026-11-30",
        description: "A blue water bottle found in the canteen.",
        image: "",
        returned: false
    }
];

// Load saved items from Local Storage
let items = JSON.parse(localStorage.getItem("campusItems")) || sampleItems;

// Save items
function saveItems() {
    localStorage.setItem("campusItems", JSON.stringify(items));
}

// Escape user-entered text before displaying it
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function(char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        }[char];
    });
}

// Display all items
function displayItems() {

    itemsContainer.innerHTML = "";

    const searchValue = searchInput.value.toLowerCase();
    const selectedType = typeFilter.value;
    const selectedCategory = categoryFilter.value;

    const filteredItems = items.filter(function(item) {

        const matchesSearch =
            item.name.toLowerCase().includes(searchValue);

        const matchesType =
            selectedType === "All" || item.type === selectedType;

        const matchesCategory =
            selectedCategory === "All" ||
            item.category === selectedCategory;

        return matchesSearch && matchesType && matchesCategory;
    });

    // Show empty message if no items match
    emptyMessage.style.display =
        filteredItems.length === 0 ? "block" : "none";

    // Create item cards
    filteredItems.forEach(function(item) {

        const card = document.createElement("div");
        card.className = "item-card";

        const imageURL = item.image &&
            /^https?:\/\//i.test(item.image)
            ? escapeHTML(item.image)
            : "https://placehold.co/600x400/ece8ff/6558d3?text=No+Image";

        const statusText = item.returned
            ? "Returned"
            : item.type;

        card.innerHTML = `
            <img
                src="${imageURL}"
                class="item-image"
                alt="${escapeHTML(item.name)}"
                onerror="this.src='https://placehold.co/600x400/ece8ff/6558d3?text=No+Image'"
            >

            <div class="item-content">

                <span class="status ${statusText}">
                    ${statusText}
                </span>

                <h3>${escapeHTML(item.name)}</h3>

                <p><strong>Category:</strong>
                    ${escapeHTML(item.category)}
                </p>

                <p><strong>Location:</strong>
                    ${escapeHTML(item.location)}
                </p>

                <p><strong>Date:</strong>
                    ${escapeHTML(item.date)}
                </p>

                <p>${escapeHTML(item.description)}</p>

                <div class="item-actions">

                    ${!item.returned ? `
                        <button
                            class="return-btn"
                            data-action="return"
                            data-id="${item.id}">
                            Mark Returned
                        </button>
                    ` : ""}

                    <button
                        class="return-btn"
                        data-action="edit"
                        data-id="${item.id}">
                        Edit
                    </button>

                    <button
                        class="delete-btn"
                        data-action="delete"
                        data-id="${item.id}">
                        Delete
                    </button>

                </div>

            </div>
        `;

        itemsContainer.appendChild(card);

    });

    updateStatistics();
}

// Update dashboard statistics
function updateStatistics() {

    document.getElementById("totalItems").textContent =
        items.length;

    document.getElementById("lostItems").textContent =
        items.filter(item =>
            item.type === "Lost" && !item.returned
        ).length;

    document.getElementById("foundItems").textContent =
        items.filter(item =>
            item.type === "Found" && !item.returned
        ).length;

    document.getElementById("returnedItems").textContent =
        items.filter(item => item.returned).length;
}

// Submit a new report
reportForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const newItem = {

        id: Date.now(),

        name: document.getElementById("itemName").value.trim(),

        type: document.getElementById("itemType").value,

        category: document.getElementById("itemCategory").value,

        location: document.getElementById("itemLocation").value.trim(),

        date: document.getElementById("itemDate").value,

        image: document.getElementById("itemImage").value.trim(),

        description:
            document.getElementById("itemDescription").value.trim(),

        returned: false
    };

    // Add new item to the list
    items.unshift(newItem);

    // Save and refresh
    saveItems();
    displayItems();

    // Clear form
    reportForm.reset();

    // Show confirmation
    alert("Your item has been reported successfully!");

    // Move to browse section
    document.getElementById("items").scrollIntoView({
        behavior: "smooth"
    });

});

// Search functionality
searchInput.addEventListener("input", displayItems);

// Filter functionality
typeFilter.addEventListener("change", displayItems);

categoryFilter.addEventListener("change", displayItems);

// Handle Edit, Delete and Return buttons
itemsContainer.addEventListener("click", function(event) {

    const button = event.target.closest("button[data-action]");

    if (!button) return;

    const id = Number(button.dataset.id);

    const action = button.dataset.action;

    const item = items.find(item => item.id === id);

    if (!item) return;

    // Delete item
    if (action === "delete") {

        const confirmDelete = confirm(
            "Are you sure you want to delete this report?"
        );

        if (confirmDelete) {

            items = items.filter(item => item.id !== id);

            saveItems();
            displayItems();

            alert("Report deleted successfully!");
        }
    }

    // Mark item as returned
    if (action === "return") {

        item.returned = true;

        saveItems();
        displayItems();

        alert("Item marked as returned!");
    }

    // Edit item
    if (action === "edit") {

        const newName = prompt("Enter updated item name:", item.name);

        if (newName === null) return;

        if (newName.trim() === "") {
            alert("Item name cannot be empty!");
            return;
        }

        const newLocation = prompt(
            "Enter updated location:",
            item.location
        );

        if (newLocation === null) return;

        if (newLocation.trim() === "") {
            alert("Location cannot be empty!");
            return;
        }

        item.name = newName.trim();
        item.location = newLocation.trim();

        saveItems();
        displayItems();

        alert("Report updated successfully!");
    }

});

// Show saved items when website opens
displayItems();