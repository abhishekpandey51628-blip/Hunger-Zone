// public/js/toast.js
// Call showToast("message") or showToast("message", "error") from anywhere

function showToast(message, type = "success", duration = 2500) {
    // Create toast element if it doesn't exist
    let toast = document.getElementById("toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        document.body.appendChild(toast);
    }

    // Set icon based on type
    const icons = {
        success: "✅",
        error: "❌",
        warn: "⚠️"
    };

    toast.className = `toast-${type}`;
    toast.innerHTML = `<span>${icons[type] || "ℹ️"}</span><span>${message}</span>`;

    // Show
    requestAnimationFrame(() => {
        toast.classList.add("show");
    });

    // Auto-hide
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
        toast.classList.remove("show");
    }, duration);
}