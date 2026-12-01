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


$('.gallerySlider').owlCarousel({
    loop: true,
    margin: 10,
    center: true,
    animateOut: 'fadeOut',
    autoplay: true,
    autoplayTimeout: 3000,
    autoplayHoverPause: true,
    nav: false,
    dots: true,
    responsive: {
        0: {
            items: 1
        },
        500: {
            items: 2,
        },
        600: {
            items: 3
        },
        1000: {
            items: 3
        }
    }
});

$('.imgSlider').owlCarousel({
    loop: true,
    margin: 10,
    center: true,
    animateOut: 'fadeOut',
    autoplay: true,
    autoplayTimeout: 3000,
    autoplayHoverPause: true,
    nav: false,
    dots: true,
    responsive: {
        0: {
            items: 1
        },
        500: {
            items: 2,
        },
        600: {
            items: 3
        },
        1000: {
            items: 2
        }
    }
});


 const adParams = ['utm_source', 'utm_medium', 'utm_campaign', 'gclid', 'fbclid'];
const urlParams = new URLSearchParams(window.location.search);

adParams.forEach(p => {
    if (urlParams.get(p)) {
        let field = document.getElementById(p);
        if (field) {
            field.value = urlParams.get(p);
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


$(document).ready(function () {
    $("a[href^='#']").click(function (e) {
        e.preventDefault();

        var position1 = $($(this).attr("href")).offset().top;
        // var mypos = position1 + 400;

        $("html,body").animate({
            scrollTop: position1
        }, 200);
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


document.querySelectorAll(".formcontainer").forEach(form => {
    let submitbtn1 = form.querySelector(".submitbtn");

    form.addEventListener("submit", function (event) {
        let isValid = validateForm(form);

        if (!isValid) {
            event.preventDefault(); // Prevent form submission if validation fails
        } else {
            submitbtn1.style.display = "none"; // Completely hide the button after submission
        }
    });

    form.querySelector(".contactname").addEventListener("keyup", function () {
        validateName(form);
    });

    form.querySelector(".phone").addEventListener("keyup", function () {
        validatePhone(form);
    });

    form.querySelector(".service").addEventListener("change", function () {
        validateService(form);
    });


});


function updateSubmitButton(form) {
    let submitbtn1 = form.querySelector(".submitbtn");

    if (validateForm(form)) {
        submitbtn1.style.display = "block"; // Show button when form is valid
        submitbtn1.style.opacity = "1"; // Ensure visibility
        submitbtn1.style.pointerEvents = "auto"; // Allow clicking
    } else {
        submitbtn1.style.opacity = "0.5"; // Semi-transparent to indicate disabled
        submitbtn1.style.pointerEvents = "none"; // Prevent clicking
    }
}


function validateName(form) {
    let name = form.querySelector(".contactname");
    let nameerror = form.querySelector(".nameerror");
    let nameValue = name.value.trim();
    let submitbtn1 = form.querySelector(".submitbtn");

    if (nameValue.length === 0) {
        nameerror.innerHTML = "Enter Your Name.";
        name.style.border = "2px solid red";
        return false;
    }

    if (!nameValue.match(/^[A-Za-z\s]+$/)) {  // Fixed validation for only letters & spaces
        nameerror.innerHTML = "Enter Full Name (First & Last)";
        name.style.border = "2px solid red";
        return false;
    }

    nameerror.innerHTML = '<i class="fa fa-check-circle success"></i>';
    name.style.border = "2px solid green";  // Success indicator
    return true;
}

function validatePhone(form) {
    let phone = form.querySelector(".phone");
    let phoneerror = form.querySelector(".phoneerror");
    let phoneValue = phone.value.trim();

    if (phoneValue.length === 0) {
        phoneerror.innerHTML = "Enter Phone Number";
        phone.style.border = "2px solid red";
        return false;
    }

    if (!phoneValue.match(/^\d{10}$/)) {
        phoneerror.innerHTML = "Invalid Phone Number (10 digits required)";
        phone.style.border = "2px solid red";
        return false;
    }

    phoneerror.innerHTML = '<i class="fa fa-check-circle success"></i>';
    phone.style.border = "2px solid green";
    return true;
}

function validateService(form) {
    let serviceDropdown = form.querySelector("select[name='service']");
    let serviceError = form.querySelector(".serviceerrror");

    if (serviceDropdown.value.trim() === "") {
        serviceError.innerHTML = "Please select a Treatment service";
        serviceDropdown.style.border = "2px solid red";
        return false;
    }

    serviceError.innerHTML = '<i class="fa fa-check-circle success"></i>';
    serviceDropdown.style.border = "2px solid green";
    return true;
}



function validateForm(form) {
    let nameValid = validateName(form);
    let phoneValid = validatePhone(form);
    let serviceValid = validateService(form);

    let submiterror = form.querySelector(".submiterror");

    if (!nameValid || !phoneValid || !serviceValid) {
        submiterror.innerHTML = "Please fix errors before submitting.";
        submiterror.style.color = "red";
        return false;
    }

    submiterror.innerHTML = 'Thank You for Form Fill Up.';
    submiterror.style.color = "green";
    return true;
}




function openPopup(videoId) {
    var popup = document.getElementById(`popup${videoId}`);
    if (popup) {
        popup.style.display = 'flex';
        document.body.classList.add("stop-scrolling");
    } else {
        console.error(`Popup element with ID 'popup${videoId}' not found.`);
    }

}

function closePopup1(videoId) {
    var popup = document.getElementById(`popup${videoId}`);
    if (popup) {
        popup.style.display = 'none';
        document.body.classList.remove("stop-scrolling");
    } else {
        console.error(`Popup element with ID 'popup${videoId}' not found.`);
    }
}


document.addEventListener("DOMContentLoaded", function () {
    const flexContainer = document.querySelector(".flex-gallery");
    const btnLeft = document.querySelector(".btn-left1");
    const btnRight = document.querySelector(".btn-right1");
    const scrollAmount1 = flexContainer.offsetWidth * 0.85;

    btnLeft.addEventListener("click", () => {
        flexContainer.scrollBy({ left: -scrollAmount1, behavior: "smooth" });

    });

    btnRight.addEventListener("click", () => {
        flexContainer.scrollBy({ left: scrollAmount1, behavior: "smooth" });

    });

});

// document.addEventListener("DOMContentLoaded", function () {
//     const galleryContainer = document.querySelector(".gallery-container");
//     const btnLeft1 = document.querySelector(".btn-left");
//     const btnRight1 = document.querySelector(".btn-right");
//     const scrollAmount = galleryContainer.offsetWidth * 0.85;
//     btnLeft1.addEventListener("click", () => {
//         galleryContainer.scrollBy({ left: -scrollAmount, behavior: "smooth" });

//     });
//     btnRight1.addEventListener("click", () => {
//         galleryContainer.scrollBy({ left: scrollAmount, behavior: "smooth" });

//     });

// });


const mapFrame = document.getElementById("dynamicMap");

const options = {
    root: document.querySelector(".contacttextbox"),
    rootMargin: "0px",
    threshold: 0.5
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            const mapURL = entry.target.querySelector(".location-btn").getAttribute("data-map");
            mapFrame.src = mapURL;
        }
    });
}, options);

document.querySelectorAll(".map-text-box").forEach(section => observer.observe(section));
