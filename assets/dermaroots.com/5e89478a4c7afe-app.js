$('.reviewslider').owlCarousel({
    loop: true,
    margin: 10,
    center: true,
    nav: false,
    dots: true,
    autoplay: true,
    autoplayTimeout: 3000,
    autoplayHoverPause: true,
    responsive: {
        0: {
            items: 1,
            padding: 2,
            margin: 5,
        },
        600: {
            items: 2
        },
        1000: {
            items: 4
        }
    }
});




let questions = document.querySelectorAll(".accordion__question");

questions.forEach((question) => {
    question.addEventListener('click', () => {
        let faqIcon = question.querySelector(".faqclick");
        let container = question.closest(".innerfaq-container");
        let answer = container.querySelector(".accordion__answer");

        if (container.classList.contains("active2")) {
            container.classList.remove("active2");
            faqIcon.classList.remove("fa-minus");
            faqIcon.classList.add("fa-plus");
        } else {
            container.classList.add("active2");
            faqIcon.classList.remove("fa-plus");
            faqIcon.classList.add("fa-minus");
        }
    });
});




$(document).ready(function () {
    $(window).scroll(function () {
        if ($(window).scrollTop() > 0) {
            $('.scroll').fadeIn();
        }
        else {
            $('.scroll').fadeOut();
        }
    })
});

$('.scroll').click(function () {
    $("html,body").animate({
        scrollTop: 0
    }, 10);
    return false;
});


// all booking CTA buttons open the popup form instead of scrolling
$(document).ready(function () {
    $('a[href="#booknow"]').click(function (e) {
        e.preventDefault();
        openFormModal();
    });
});


let openbtn = document.getElementById("whatsappbtn");
let closebtn = document.getElementById("whatsappclosebtn");
let whatsappdiv = document.getElementById("opendiv");

const openme = () => {
    whatsappdiv.style.display = "block";
};

const closeme = () => {
    whatsappdiv.style.display = "none";
};

openbtn.addEventListener("click", openme);
closebtn.addEventListener("click", closeme);




document.addEventListener("DOMContentLoaded", function () {
    const galleryContainer = document.querySelector(".gallery-container");
    const btnLeft1 = document.querySelector(".btn-left");
    const btnRight1 = document.querySelector(".btn-right");
    const scrollAmount = galleryContainer.offsetWidth * 0.85;
    btnLeft1.addEventListener("click", () => {
        galleryContainer.scrollBy({ left: -scrollAmount, behavior: "smooth" });

    });
    btnRight1.addEventListener("click", () => {
        galleryContainer.scrollBy({ left: scrollAmount, behavior: "smooth" });

    });

});




// contact-us form

document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll(".validateform").forEach(form => {
        let submitButton = form.querySelector(".submitBtn");

        form.addEventListener("submit", function (event) {
            let isValid = validateForm(form);

            if (!isValid) {
                event.preventDefault();
            } else {
                submitButton.style.display = "none";
            }
        });

        form.querySelector(".formName").addEventListener("input", function () {
            validateName(form);
        });


        form.querySelector(".formNumber").addEventListener("input", function () {
            validatePhone(form);
        });


        form.querySelector(".serviceForm").addEventListener("change", function () {
            validateService(form);
        });


    });
});



function validateName(form) {
    let name = form.querySelector(".formName");
    let nameError = form.querySelector(".nameerror");
    let nameValue = name.value.trim();

    if (nameValue === "") {
        nameError.innerHTML = "<i class='far fa-times-circle'></i> Enter Your Name.";
        nameError.style.color = "red";
        return false;
    }

    if (!/^[A-Za-z\s]+$/.test(nameValue)) {
        nameError.innerHTML = "<i class='far fa-times-circle'></i> Enter Valid Full Name";
        nameError.style.color = "red";
        return false;
    }

    nameError.innerHTML = '<i class="fa fa-check-circle success"></i> Name Is Valid.';
    nameError.style.color = "green";
    return true;
}


function validatePhone(form) {
    let phone = form.querySelector(".formNumber");
    let phoneError = form.querySelector(".phoneerror");
    let phoneValue = phone.value.trim();

    if (phoneValue === "") {
        phoneError.innerHTML = "<i class='far fa-times-circle'></i> Enter Phone Number";
        phoneError.style.color = "red";
        return false;
    }

    if (!/^\d{10}$/.test(phoneValue)) {
        phoneError.innerHTML = "<i class='far fa-times-circle'></i> Invalid Phone Number (10 digits required)";
        phoneError.style.color = "red";
        return false;
    }

    phoneError.innerHTML = '<i class="fa fa-check-circle success"></i>  Valid 10 digits';
    phoneError.style.color = "green";
    return true;
}

function validateService(form) {
    let serviceDropdown = form.querySelector("select[name='service']");
    let serviceError = form.querySelector(".serviceerrror");

    if (serviceDropdown.value.trim() === "") {
        serviceError.innerHTML = "<i class='far fa-times-circle'></i> Please select a Treatment service";
        serviceError.style.color = "red";
        return false;
    }

    serviceError.innerHTML = '<i class="fa fa-check-circle success"></i> Service Selected';
    serviceError.style.color = "green";
    return true;
}


// form declear

function validateForm(form) {
    let isNameValid = validateName(form);
    let isPhoneValid = validatePhone(form);
    let serviceValid = validateService(form);
    let submitError = form.querySelector(".submiterror");

    if (!isNameValid || !isPhoneValid || !isPhoneValid) {
        submitError.innerHTML = "Please fix errors before submitting.";
        submitError.style.color = "red";
        return false;
    }
    submitError.innerHTML = 'Thank You for Filling the Form.';
    submitError.style.color = "green";
    return true;
}



function validatemainserviceForm(form) {
    let isNameValid = validateName(form);
    let isPhoneValid = validatePhone(form);
    let submitError = form.querySelector(".submiterror");

    if (!isNameValid || !isPhoneValid) {
        submitError.innerHTML = "Please fix errors before submitting.";
        submitError.style.color = "red";
        return false;
    }
    submitError.innerHTML = 'Thank You for Filling the Form.';
    submitError.style.color = "green";
    return true;
}


// ===== Popup booking form =====
const formModal = document.getElementById("formModal");

function openFormModal() {
    if (formModal) {
        formModal.classList.add("active");
        document.body.style.overflow = "hidden";
    }
}

function closeFormModal() {
    if (formModal) {
        formModal.classList.remove("active");
        document.body.style.overflow = "";
    }
}

if (formModal) {
    const formModalClose = document.getElementById("formModalClose");
    if (formModalClose) formModalClose.addEventListener("click", closeFormModal);

    // click on the dark backdrop closes the popup
    formModal.addEventListener("click", function (e) {
        if (e.target === formModal) closeFormModal();
    });

    // auto-open the popup 5 seconds after the page loads
    setTimeout(openFormModal, 5000);
}


