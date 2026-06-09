let lastStatus = null;
let lastOrderId = null;

const statusMessages = {
    placed: { msg: "✅Order placed successfully!", color: "#2ecc71" },
    preparing: { msg: "👨‍🍳 Restaurant is preparing your order", color: "#f39c12" },
    out_for_delivery: { msg: "🚴 Your order is on the way!", color: "#3498db" },
    delivered: { msg: "🎉 Order delivered! Enjoy your meal", color: "#27ae60" }
};

async function checkOrderStatus(orderId) {
    try {
        const res = await fetch("/cart/orders/status");
        if (!res.ok) return;

        const orders = await res.json();
        if (!orders || !orders.length) return;

        const order = orders.find(o => o._id === orderId);
        if (!order) return;

        // Only show if changed
        if (order.status !== lastStatus || order._id !== lastOrderId) {
            showNotification(order.status);

            lastStatus = order.status;
            lastOrderId = order._id;
        }

    } catch (err) {
        console.log("Track error:", err);
    }
}

function showNotification(status) {
    const box = document.getElementById("notification-box");
    if (!box) return;

    const info = statusMessages[status];
    if (!info) return;

    box.textContent = info.msg;
    box.style.background = info.color;
    box.classList.remove("hidden");
    box.classList.add("show");

    // Clear any existing timeout
    if (box._hideTimeout) clearTimeout(box._hideTimeout);

    box._hideTimeout = setTimeout(() => {
        box.classList.remove("show");
        box.classList.add("hidden");
    }, 4000);
}

function trackOrder(orderId){
    checkOrderStatus(orderId);
}
