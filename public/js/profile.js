window.openProfileModal = function () {
    document.getElementById("profileModal").style.display = "flex";
};

window.closeProfileModal = function () {
    document.getElementById("profileModal").style.display = "none";
};

window.addEventListener("click", function (e) {
    const modal = document.getElementById("profileModal");
    if (e.target === modal) {
        modal.style.display = "none";
    }
});