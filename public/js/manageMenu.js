// OPEN EDIT MODAL
function openModal(id, name, price, category, foodType, isAvailable) {
    const modal = document.getElementById("editModal");
    if (!modal) return;
    modal.classList.add("open");

    document.getElementById("editName").value = name;
    document.getElementById("editPrice").value = price;
    document.getElementById("editCategory").value = category || "";
    document.getElementById("vegRadio").checked = (foodType === "veg");
    document.getElementById("nonVegRadio").checked = (foodType === "non-veg");
    document.getElementById("editAvailable").checked =
        (isAvailable === true || isAvailable === "true");

    const form = document.getElementById("editForm");
    if (form) {
        form.dataset.id = id;
    }
}

// CLOSE EDIT MODAL
function closeModal() {
    const modal = document.getElementById("editModal");
    if (modal) modal.classList.remove("open");
}

// OPEN ADD MODAL
function openAddModal() {
    const modal = document.getElementById("addModal");
    if (modal) modal.classList.add("open");
}

// CLOSE ADD MODAL
function closeAddModal() {
    const modal = document.getElementById("addModal");
    if (modal) {
        modal.classList.remove("open");
        // reset the form when closing
        const form = document.getElementById("addMenuForm");
        if (form) form.reset();
        const preview = document.getElementById("preview");
        if (preview) { preview.src = ""; preview.style.display = "none"; }
    }
}

// TAB SWITCHING
function showTab(tab) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active'));
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));

    const selectedTab = document.getElementById(tab + "Tab");
    if (selectedTab) selectedTab.classList.add('active');

    const btn = document.querySelector(`.tab-btn[data-tab="${tab}"]`);
    if (btn) btn.classList.add('active');

    closeModal();
    closeAddModal();
}

// Use event delegation so listeners work even on dynamically shown modals
document.addEventListener("submit", async function (e) {

    // HANDLE ADD FORM
    if (e.target && e.target.id === "addMenuForm") {
        e.preventDefault();
        const form = e.target;
        const formData = new FormData(form);

        try {
            const res = await fetch('/owner/menu/add', {
                method: 'POST',
                body: formData
            });
            const data = await res.json();
            if (data.error) {
                alert("Error: " + data.error);
                return;
            }
            closeAddModal();
            location.reload();
        } catch (err) {
            console.error("Add menu error:", err);
            alert("Something went wrong. Please try again.");
        }
    }

    // HANDLE EDIT FORM
    if (e.target && e.target.id === "editForm") {
        e.preventDefault();
        const form = e.target;
        const id = form.dataset.id;
        const formData = new URLSearchParams(new FormData(form));

        try {
            const res = await fetch(`/owner/menu/edit/${id}`, {
                method: "POST",
                body: formData
            });
            const data = await res.json();
            if (data.error) {
                alert("Error: " + data.error);
                return;
            }
            closeModal();
            location.reload();
        } catch (err) {
            console.error("Edit menu error:", err);
            alert("Something went wrong. Please try again.");
        }
    }
});

// Close modal when clicking the dark backdrop
window.addEventListener("click", function (e) {
    const addModal = document.getElementById("addModal");
    const editModal = document.getElementById("editModal");
    if (e.target === addModal) closeAddModal();
    if (e.target === editModal) closeModal();
});

// On page load, switch to menu tab if ?tab=menu
window.addEventListener('DOMContentLoaded', () => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('tab') === 'menu') {
        showTab('menu');
    }
});
