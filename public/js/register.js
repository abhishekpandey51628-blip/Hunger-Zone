// Elements
const roleSelect = document.getElementById("role");
const ownerDiv = document.getElementById("owner");
const deliveryDiv = document.getElementById("delivery");

const ownerInput = ownerDiv.querySelector("input");
const deliveryInput = deliveryDiv.querySelector("input");

const form = document.querySelector("form");
const error = document.getElementById("error");
const passwordInput=document.querySelector("input[name='passowrd']");

if(error.innerText.trim()){
    error.classList.add("show");
}

function handleRoleChange() {
    hideRoleFields();

    if (roleSelect.value === "owner") {
        showField(ownerDiv, ownerInput);
    } 
    else if (roleSelect.value === "delivery") {
        showField(deliveryDiv, deliveryInput);
    }
}

function hideRoleFields(){
     ownerDiv.style.display = "none";
    deliveryDiv.style.display = "none";

    ownerInput.required = false;
    deliveryInput.required = false;

    ownerInput.value = "";
    deliveryInput.value = "";
}

function showField(div,input){
    div.style.display="block";
    input.required=true;
}




function validatePassword(password) {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&]).{8,}$/;
    return regex.test(password);
}


function showError(message) {
    error.classList.add("show")
    error.innerText = message;
}


function hideError() {
    error.classList.remove("show");
    error.innerText = "";
}


function handleSubmit(e) {
    const password = document.querySelector("input[name='password']").value;

    if (!validatePassword(password)) {
        e.preventDefault();
        showError("Password must be strong (8+ chars, uppercase, lowercase, number & special char)");
    } else {
        hideError();
    }
}


roleSelect.addEventListener("change", handleRoleChange);
form.addEventListener("submit", handleSubmit);
passwordInput.addEventListener("input",hideError);

// document.querySelector("input[name='password']")
// .addEventListener("input", hideError);