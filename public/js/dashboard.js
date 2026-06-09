function createMenuCard(item) {
    // all above code
    const grid = document.querySelector(".menu-grid");

const card = document.createElement("div");
card.className = "menu-card";
card.dataset.id = item._id;

// Image container
const imgDiv = document.createElement("div");
imgDiv.className = "card-img";

const img = document.createElement("img");
img.src = `/uploads/${item.image}`;
img.alt = item.name;

imgDiv.appendChild(img);

// Content container
const content = document.createElement("div");
content.className = "card-content";

// Name
const title = document.createElement("h3");
title.textContent = item.name;

// Food type
const type = document.createElement("p");
type.className = `type ${item.foodType}`;
type.textContent = item.foodType === "veg" ? "Veg" : "Non-Veg";

// Price
const price = document.createElement("p");
price.className = "price";
price.textContent = `₹${item.price}`;

// Status
const status = document.createElement("span");
status.className = `status ${item.isAvailable ? "available" : "hidden"}`;
status.textContent = item.isAvailable ? "Available" : "Hidden";

// Actions container
const actions = document.createElement("div");
actions.className = "actions";

// Edit button
const editBtn = document.createElement("button");
editBtn.className = "edit";
editBtn.textContent = "Edit";

editBtn.addEventListener("click", () => {
    openModal(
        item._id,
        item.name,
        item.price,
        item.category || "",
        item.foodType,
        item.isAvailable
    );
});

// Delete form
const form = document.createElement("form");
form.action = `/owner/menu/delete/${item._id}`;
form.method = "POST";

const deleteBtn = document.createElement("button");
deleteBtn.className = "danger";
deleteBtn.textContent = "Delete";

form.appendChild(deleteBtn);

// Append actions
actions.appendChild(editBtn);
actions.appendChild(form);

// Assemble content
content.appendChild(title);
content.appendChild(type);
content.appendChild(price);
content.appendChild(status);
content.appendChild(actions);

// Assemble card
card.appendChild(imgDiv);
card.appendChild(content);

// Add to grid
grid.appendChild(card);


    return card;
}


window.addEventListener("click", function(e) {
    const addModal = document.getElementById("addModal");
    const editModal = document.getElementById("editModal");

    if (e.target === addModal) {
        addModal.style.display = "none";
    }

    if (e.target === editModal) {
        editModal.style.display = "none";
    }
});
