document.addEventListener("DOMContentLoaded", () => {

    // 🔴 ORDER BUTTON FLOW
    const buttons = document.querySelectorAll(".action-btn");

    buttons.forEach(btn => {
        btn.addEventListener("click", async () => {

            const card = btn.closest(".order-card");
            const orderId = btn.dataset.id;

            let currentStatus = card.dataset.status;
            let nextStatus;

            // 🔁 STATUS FLOW
            if (currentStatus === "pending") {
                nextStatus = "accepted";
                btn.textContent = "Mark Picked";

            } else if (currentStatus === "accepted") {
                nextStatus = "picked";
                btn.textContent = "Deliver Order";

            } else if (currentStatus === "picked") {
                nextStatus = "delivered";
                btn.textContent = "Completed";
                btn.disabled = true;

                // optional: auto remove after delay
                setTimeout(() => card.remove(), 1500);
            }

            // ✅ UPDATE UI
            card.dataset.status = nextStatus;

            const badge = card.querySelector(".status-badge");
            badge.textContent = nextStatus;
            badge.className = `status-badge ${nextStatus}`;

            // 🔥 BACKEND CALL
            try {
                await fetch(`/delivery/update-status/${orderId}`, {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify({ status: nextStatus })
                });
            } catch (err) {
                console.error("Status update failed", err);
            }

        });
    });

    // 🔵 FILTER LOGIC
    const filterBtns = document.querySelectorAll(".filter-btn");

    filterBtns.forEach(btn => {
        btn.addEventListener("click", () => {

            document.querySelector(".filter-btn.active")?.classList.remove("active");
            btn.classList.add("active");

            const filter = btn.dataset.filter;
            const cards = document.querySelectorAll(".order-card");

            cards.forEach(card => {
                const status = card.dataset.status;

                if (filter === "all" || status === filter) {
                    card.style.display = "flex";
                } else {
                    card.style.display = "none";
                }
            });
        });
    });

    // 🟢 ONLINE/OFFLINE TOGGLE (BUTTON)
    const toggleBtn = document.getElementById("toggleBtn");

    if (toggleBtn) {
        toggleBtn.addEventListener("click", async () => {

            try {
                const res = await fetch("/delivery/toggle-status", {
                    method: "POST"
                });

                const data = await res.json();

                toggleBtn.innerText = data.isAvailable ? "Online" : "Offline";
                toggleBtn.classList.toggle("offline", !data.isAvailable);

                updateStatusUI(data.isAvailable);

            } catch (err) {
                console.error(err);
            }
        });
    }

    // 🟢 SLIDER TOGGLE (SYNC WITH BUTTON)
    const statusToggle = document.getElementById("statusToggle");

    if (statusToggle) {
        statusToggle.addEventListener("change", async () => {

            try {
                const res = await fetch("/delivery/toggle-status", {
                    method: "POST"
                });

                const data = await res.json();

                // sync button + UI
                toggleBtn.innerText = data.isAvailable ? "Online" : "Offline";
                toggleBtn.classList.toggle("offline", !data.isAvailable);

                statusToggle.checked = data.isAvailable;

                updateStatusUI(data.isAvailable);

            } catch (err) {
                console.error(err);
            }
        });
    }

    // 🔄 UPDATE STATUS TEXT + WELCOME MESSAGE
    function updateStatusUI(isOnline) {

        const statusText = document.querySelector(".status-text");
        const welcomeText = document.querySelector(".welcome-card p");

        if (statusText) {
            statusText.textContent = isOnline
                ? "You're Online"
                : "You're Offline";
        }

        if (welcomeText) {
            welcomeText.textContent = isOnline
                ? "You're ready to accept orders"
                : "Go online to start receiving orders";
        }
    }

});