let selectedRating = 0;

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const commentsInput = document.getElementById("comments");
const submitBtn = document.getElementById("submitBtn");
const stars = document.querySelectorAll(".stars span");

function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function showToast(message, type = "success") {
    const toast = document.getElementById("toast");
    toast.textContent = message;
    toast.className = `toast show ${type}`;

    setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

function highlightStars(count){
    stars.forEach((star, index) =>{
        star.classList.toggle("active", index<count)
    });
}

stars.forEach((star, index) =>{
    star.addEventListener("mouseover",()=>{
        highlightStars(index+1);
    });
    star.addEventListener("mouseleave", ()=>{
        highlightStars(selectedRating);
    });
    star.addEventListener("click", ()=>{
        selectedRating = index+1;
        highlightStars(selectedRating);
        checkFormValidity();
    });
});

function checkFormValidity() {
    const isNameValid = nameInput.value.trim().length > 0;
    const isEmailValid = isValidEmail(emailInput.value.trim());
    const isRatingValid = selectedRating > 0;

    if (isNameValid && isEmailValid && isRatingValid) {
        submitBtn.disabled = false;
        submitBtn.style.opacity = "1";
    } else {
        submitBtn.disabled = true;
        submitBtn.style.opacity = "0";
    }
}

nameInput.addEventListener("input", checkFormValidity);
emailInput.addEventListener("input", checkFormValidity);

function submitFeedback() {
    const name = nameInput.value.trim();
    const email = emailInput.value.trim();
    const comments = commentsInput.value.trim();

    if (!name || !email || selectedRating === 0) {
        showToast("Please complete all required fields", "error");
        return;
    }

    if (!isValidEmail(email)) {
        showToast("Please enter a valid email address", "error");
        return;
    }

    fetch("/submit-feedback", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            name,
            email,
            rating: selectedRating,
            comments
        })
    })
    .then(res => {
        if (!res.ok) {
            return res.json().then(err => {
                throw new Error(err.message || "Submission failed");
            });
        }
        return res.json();
    })
    .then(data => {
        showToast(data.message, "success");

        nameInput.value = "";
        emailInput.value = "";
        commentsInput.value = "";
        selectedRating = 0;

        stars.forEach(star => star.classList.remove("active"));
        submitBtn.disabled = true;
        submitBtn.style.opacity = "0";
    })
    .catch(err => {
        showToast(err.message || "Server error occurred", "error");
    });
}