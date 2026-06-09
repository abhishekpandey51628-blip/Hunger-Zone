document.addEventListener("DOMContentLoaded", () => {

    // ── FILTER BAR ───────────────────────────────────────────────────
    const filterBtns = document.querySelectorAll(".filter-btn");
    const cards      = document.querySelectorAll(".order-card");

    filterBtns.forEach(btn => {
        btn.addEventListener("click", () => {
            filterBtns.forEach(b => b.classList.remove("active"));
            btn.classList.add("active");

            const status = btn.dataset.status;

            cards.forEach(card => {
                const cardStatus = card.getAttribute("data-status");
                const show = status === "all" ||
                             (status === "placed" && cardStatus === "placed") ||
                             cardStatus === status;
                card.style.display = show ? "block" : "none";
            });
        });
    });

    // ── ORDER STATUS BUTTONS ─────────────────────────────────────────
    // BUG FIX C: original code ran querySelectorAll(".actions button") OUTSIDE
    // DOMContentLoaded — it fired before the DOM was painted, found 0 buttons,
    // so NO click listener was ever attached and buttons did nothing.
    // Now correctly placed inside DOMContentLoaded.
    cards.forEach(card => attachCardListeners(card));

});

function attachCardListeners(card) {
    const acceptBtn  = card.querySelector(".accept");
    const prepareBtn = card.querySelector(".prepare");

    if (acceptBtn && !acceptBtn.disabled) {
        acceptBtn.addEventListener("click", () => {
            updateStatus(card, "preparing");
        });
    }

    if (prepareBtn && !prepareBtn.disabled) {
        prepareBtn.addEventListener("click", () => {
            updateStatus(card, "out_for_delivery");
        });
    }
}

async function updateStatus(card, newStatus) {
    const orderId = card.dataset.id;

    // Identify which button triggered this
    const triggerClass   = newStatus === "preparing" ? ".accept" : ".prepare";
    const triggerBtn     = card.querySelector(triggerClass);

    // Show loading state
    const originalText   = triggerBtn ? triggerBtn.textContent : "";
    if (triggerBtn) {
        triggerBtn.disabled    = true;
        triggerBtn.textContent = "Updating…";
    }

    try {
        const res  = await fetch(`/owner/order/${orderId}/status`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus })
        });

        const data = await res.json();

        // BUG FIX D: original code never checked res.ok — it updated the UI
        // even when the server returned an error, causing the UI and DB to go out of sync
        if (!res.ok || data.error) {
            showOwnerToast(data.error || "Update failed", "error");
            if (triggerBtn) {
                triggerBtn.disabled    = false;
                triggerBtn.textContent = originalText;
            }
            return;
        }

        // ── Update card UI without reload ──────────────────────────

        // 1. Update data-status attribute (filter buttons depend on this)
        card.dataset.status = newStatus;

        // 2. Update status badge text + color class
        const badge = card.querySelector(".status");
        if (badge) {
            badge.className = `status ${newStatus}`;
            const labels = {
                preparing:        "Preparing",
                out_for_delivery: "On the Way",
                delivered:        "Delivered"
            };
            badge.textContent = labels[newStatus] || newStatus;
        }

        // 3. Update action buttons to reflect new state
        const acceptBtn  = card.querySelector(".accept");
        const prepareBtn = card.querySelector(".prepare");
        const actionsDiv = card.querySelector(".actions");

        if (newStatus === "preparing") {
            // Accept done: disable accept, enable dispatch
            if (acceptBtn)  { acceptBtn.disabled  = true;  acceptBtn.textContent  = "✅ Accepted"; }
            if (prepareBtn) { prepareBtn.disabled  = false; prepareBtn.textContent = "🚀 Dispatch"; }

            // Re-attach listener to newly enabled dispatch button
            prepareBtn.addEventListener("click", () => updateStatus(card, "out_for_delivery"));

            showOwnerToast("Order accepted — now preparing! 🍳");
        }

        if (newStatus === "out_for_delivery") {
            // Dispatch done: lock both action buttons, show "On the Way"
            if (acceptBtn)  acceptBtn.disabled  = true;
            if (prepareBtn) { prepareBtn.disabled = true; prepareBtn.textContent = "🚀 Dispatched"; }

            // Replace any waiting button with "On the Way"
            const oldDeliverBtn = actionsDiv.querySelector(".deliver");
            if (oldDeliverBtn) oldDeliverBtn.remove();

            const onWayBtn = document.createElement("button");
            onWayBtn.className   = "deliver";
            onWayBtn.disabled    = true;
            onWayBtn.textContent = "📍 On the Way";
            actionsDiv.appendChild(onWayBtn);

            showOwnerToast("Order dispatched to delivery partner! 🚴");
        }

    } catch (err) {
        console.error("updateStatus error:", err);
        showOwnerToast("Network error — please try again", "error");
        if (triggerBtn) {
            triggerBtn.disabled    = false;
            triggerBtn.textContent = originalText;
        }
    }
}

function showOwnerToast(message, type = "success") {
    const toast = document.getElementById("owner-toast");
    if (!toast) return;

    toast.textContent  = message;
    toast.className    = `owner-toast toast-${type}`;

    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.add("hidden"), 3000);
}
