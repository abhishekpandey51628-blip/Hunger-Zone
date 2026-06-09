function goToRestaurants(e) {
    e.preventDefault();

    // If already on home page
    if (window.location.pathname === "/") {
        const section = document.getElementById("restaurants");
        if (section) {
            section.scrollIntoView({ behavior: "smooth" });
        }
    } else {
        // If on another page → redirect with hash
        window.location.href = "/#restaurants";
    }
}

function toggleProfileMenu() {
    const menu = document.getElementById("profile-menu");
    menu.classList.toggle("hidden");
}

// close when clicking outside
document.addEventListener("click", function (e) {
    const wrapper = document.querySelector(".profile-wrapper");
    if (wrapper && !wrapper.contains(e.target)) {
        document.getElementById("profile-menu").classList.add("hidden");
    }
});