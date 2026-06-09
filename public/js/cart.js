async function syncCartUI() {
try{
    const res = await fetch("/cart/data");
    const data = await res.json();

    const items = data.items || [];

    document.querySelectorAll(".cart-control").forEach(control => {

        const id = control.dataset.id;

        const qtyText = control.querySelector(".qty");
        const item = items.find(i =>
            i._id === id ||
            i._id?.toString() === id ||
            i.menuItem?.toString() === id ||
            i.menuItem === id
        );

        if (item && qtyText) {
            qtyText.innerText = item.quantity;
        }
    });

} catch (err) {
    console.log("SyncCartUI error: ", err);
}
    
}

async function updateCartBar() {

    const bar = document.getElementById("cart-bar");
    const count = document.getElementById("cart-count");
    const total = document.getElementById("cart-total");

    if (!bar || !count || !total) return;

    try{
        const res = await fetch("/cart/data");
    const data = await res.json();

    const items = data.items ||[];

    if (!items || items.length === 0) {
        bar.classList.add("hidden");
        return;
    }

    bar.classList.remove("hidden");

    let totalItems = 0;
    let totalPrice = 0;

    items.forEach(item => {
        totalItems += item.quantity;
        totalPrice += item.quantity * item.price;
    });

    count.innerText = totalItems + " items";
    total.innerText = "₹" + totalPrice;
    }catch(err){
        console.log("UpdateCartBar error:",err);
    }

    
}

// common function above imported in custMenu 

async function calculateSummary() {
    try {
        const subtotalEl = document.getElementById("subtotal");
        const taxEl = document.getElementById("tax");
        const deliveryEl = document.getElementById("delivery");
        const totalEl = document.getElementById("total");

        if (!subtotalEl || !taxEl || !deliveryEl || !totalEl) return;

        const res = await fetch("/cart/data");
        const data = await res.json();

        let subtotal = 0;

        data.items.forEach(item => {
            subtotal += item.price * item.quantity;
        });

        const tax = Math.round(subtotal * 0.05);

        // 🚚 DELIVERY LOGIC
        let delivery = subtotal > 500 ? 0 : 30;

        const total = subtotal + tax + delivery;

        subtotalEl.innerText = "₹" + subtotal;
        taxEl.innerText = "₹" + tax;
        deliveryEl.innerText = delivery === 0 ? "FREE" : "₹" + delivery;
        totalEl.innerText = "₹" + total;

    } catch (err) {
        console.log("Summary error:", err);
    }
}


document.addEventListener("DOMContentLoaded", async () => {

    await syncCartUI();
    await updateCartBar();
    await calculateSummary();

    const controls = document.querySelectorAll(".cart-card");

    controls.forEach(control => {

        const id = control.dataset.id;

        const plusBtn = control.querySelector(".plus-btn");
        const minusBtn = control.querySelector(".minus-btn");
        const qtyText = control.querySelector(".qty");

        if (!plusBtn || !minusBtn || !qtyText) return;

        // ➕ INCREASE
        plusBtn.addEventListener("click", async () => {
            await fetch(`/cart/increase/${id}`, { method: "POST" });

            qtyText.innerText = parseInt(qtyText.innerText) + 1;

            await updateCartBar();
            await calculateSummary();
        });

        // ➖ DECREASE
        minusBtn.addEventListener("click", async () => {
           const res=await fetch(`/cart/decrease/${id}`,{method:"POST"});
           const data=await res.json();

            await syncCartUI();
            await updateCartBar();
            await calculateSummary();
        });

    });

});

// removing item

async function removeItem(id) {
    try {
        await fetch(`/cart/remove/${id}`, {
            method: "POST"
        });

        // remove from UI
        const el = document.querySelector(`[data-id="${id}"]`);
        if (el) el.remove();

        await updateCartBar();
        await calculateSummary();

    } catch (err) {
        console.log("Remove error:", err);
    }
}

// clear cart

async function clearCart() {
    try {
        const confirmClear = confirm("Are you sure you want to clear your cart?");
        if (!confirmClear) return;

        const res = await fetch("/cart/clear", {
            method: "POST"
        });

        if (!res.ok) {
            throw new Error("Failed to clear cart");
        }

        // Reload page after clearing
        window.location.reload();

    } catch (err) {
        console.log("Clear cart error:", err);
        alert("Something went wrong while clearing the cart.");
    }
}

async function handlePlaceOrder() {
    const payment = document.querySelector('input[name="payment"]:checked')?.value;

    if (payment === "cod") {
        const codForm = document.getElementById("cod-form");
        if (codForm) {
            codForm.submit();
        } else {
            alert("Unable to find the order form. Please refresh the page.");
        }
        return;
    }

    alert("Online payment is not implemented on this page yet. Please choose Cash on Delivery.");
}


//  redirect
function goToCart() {
    window.location.href = "/cart";
}