function toggleDropdown(){
    const dropdown=document.getElementById("dropdownMenu");
    dropdown.classList.toggle("show");
}

window.addEventListener("click",function(e){
    const avatar = document.querySelector(".avatar");
    const dropdown = document.getElementById("dropdownMenu");

    if (!avatar.contains(e.target) && !dropdown.contains(e.target)) {
        dropdown.classList.remove("show");
    }
})
    