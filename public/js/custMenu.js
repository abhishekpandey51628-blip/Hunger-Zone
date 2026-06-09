// custMenu.js — requires toast.js and cart.js to be loaded first (see restaurantMenu.ejs)

document.addEventListener("DOMContentLoaded", async () => {

    await updateCartBar();

    let cartItemsByMenuId = {};
    try {
        const res = await fetch("/cart/data");
        const data = await res.json();
        const cartItems = data.items || [];
        cartItemsByMenuId = cartItems.reduce((map, item) => {
            const key = item.menuItem?.toString() || item._id?.toString();
            if (key) map[key] = item;
            return map;
        }, {});
    } catch (err) {
        console.log("Failed to load cart data for menu page:", err);
    }

    document.querySelectorAll(".cart-control").forEach(control => {

        const menuId  = control.dataset.id;
        const addBtn  = control.querySelector(".add-btn");
        const plusBtn = control.querySelector(".plus-btn");
        const minusBtn = control.querySelector(".minus-btn");
        const qtyBox  = control.querySelector(".qty-box");
        const qtyText = control.querySelector(".qty");

        if (!addBtn || !plusBtn || !minusBtn) return;

        // Store the server-side cart item id once we add the item
        let cartItemId = null;
        let localQty   = 0;

        const existingCartItem = cartItemsByMenuId[menuId];
        if (existingCartItem) {
            cartItemId = existingCartItem._id;
            localQty = existingCartItem.quantity;
            addBtn.classList.add("hidden");
            qtyBox.classList.remove("hidden");
            qtyText.innerText = localQty;
        }

        // ADD
        addBtn.addEventListener("click", async () => {
            addBtn.disabled = true;
            addBtn.textContent = "Adding...";

            const res = await fetch("/cart/add", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ menuId })
            });

            const data = await res.json();

            if (!res.ok || data.error) {
                showToast(data.error || "Error adding item", "error");
                addBtn.disabled = false;
                addBtn.textContent = "+ Add";
                return;
            }

            const cartItem = data.cart?.items?.find(i => i.menuItem?.toString() === menuId || i.menuItem === menuId);
            if (cartItem) cartItemId = cartItem._id;

            localQty = 1;
            showToast("Added to cart! 🛒");

            addBtn.classList.add("hidden");
            qtyBox.classList.remove("hidden");
            qtyText.innerText = localQty;

            await updateCartBar();
        });

        // INCREASE
        plusBtn.addEventListener("click", async () => {
            if (cartItemId) {
                const res = await fetch(`/cart/increase/${cartItemId}`, { method: "POST" });
                if (!res.ok) return;
            } else {
                const res = await fetch("/cart/add", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ menuId })
                });
                const data = await res.json();
                if (!res.ok || data.error) return;
                const cartItem = data.cart?.items?.find(i => i.menuItem?.toString() === menuId || i.menuItem === menuId);
                if (cartItem) cartItemId = cartItem._id;
            }
            localQty++;
            qtyText.innerText = localQty;
            await updateCartBar();
        });

        // DECREASE
        minusBtn.addEventListener("click", async () => {
            if (localQty > 1) {
                if (cartItemId) {
                    const res = await fetch(`/cart/decrease/${cartItemId}`, { method: "POST" });
                    if (!res.ok) return;
                }
                localQty--;
                qtyText.innerText = localQty;
            } else {
                if (cartItemId) {
                    const res = await fetch(`/cart/remove/${cartItemId}`, { method: "POST" });
                    if (!res.ok) return;
                }
                localQty = 0;
                cartItemId = null;
                qtyBox.classList.add("hidden");
                addBtn.classList.remove("hidden");
                addBtn.disabled = false;
                addBtn.textContent = "+ Add";
                showToast("Item removed from cart", "warn");
            }
            await updateCartBar();
        });

    });
});
