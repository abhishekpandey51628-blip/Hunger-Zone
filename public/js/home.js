 const slides = document.querySelectorAll('.slide');
        const titleLines = document.querySelectorAll('.title-line');
        const subLines = document.querySelectorAll('.sub-line');
        const dots = document.querySelectorAll('.dot');

        let current = 0;

       function goTo(index) {
    if (
        !slides[index] ||
        !titleLines[index] ||
        !subLines[index] ||
        !dots[index]
    ) return;

    slides[current].classList.remove('active');
    titleLines[current].classList.remove('active');
    subLines[current].classList.remove('active');
    dots[current].classList.remove('active');

    current = index;

    slides[current].classList.add('active');
    titleLines[current].classList.add('active');
    subLines[current].classList.add('active');
    dots[current].classList.add('active');
}

        dots.forEach(dot => {
            dot.addEventListener('click', () => goTo(parseInt(dot.dataset.index)));
        });

        setInterval(() => {
            goTo((current + 1) % slides.length);
        }, 4000);



async function addToCart(id) {
    try {
        const res = await fetch("/cart/add", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ menuId: id })
        });

        const data = await res.json();

        if (!res.ok) {
            alert(data.error || "Failed to add item");
            return;
        }

        alert("Added to cart ");

        // 🔥 refresh cart UI
        await updateCartBar();
        await syncCartUI();

    } catch (err) {
        console.log("Add to cart error:", err);
    }
} 