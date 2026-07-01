/*=============== SHOW MENU ===============*/
const navMenu = document.getElementById('nav-menu'),
      navToggle = document.getElementById('nav-toggle'),
      navClose = document.getElementById('nav-close')

/*===== MENU SHOW =====*/
/* Validate if constant exists */
if(navToggle){
    navToggle.addEventListener('click', () =>{
        navMenu.classList.add('show-menu')
    })
}

/*===== MENU HIDDEN =====*/
/* Validate if constant exists */
if(navClose){
    navClose.addEventListener('click', () =>{
        navMenu.classList.remove('show-menu')
    })
}

/*=============== REMOVE MENU MOBILE ===============*/
const navLink = document.querySelectorAll('.nav__link')

function linkAction(){
    const navMenu = document.getElementById('nav-menu')
    // When we click on each nav__link, we remove the show-menu class
    navMenu.classList.remove('show-menu')
}
navLink.forEach(n => n.addEventListener('click', linkAction))
// show
document.addEventListener("DOMContentLoaded", () => {
    const cartIcon = document.getElementById("cart-icon");
    const cart = document.getElementById("cart");
    const cartClose = document.getElementById("cart-close");

    cartIcon.addEventListener("click", () => {
        cart.classList.add("show");
    });

    cartClose.addEventListener("click", () => {
        cart.classList.remove("show");
    });
});
// cart item
let cartItems = JSON.parse(localStorage.getItem("cartItems")) || [];

document.addEventListener("DOMContentLoaded", () => {
    // Combine multiple nav__btns containers into one for perfect alignment
    const navBtns = document.querySelectorAll(".nav__btns");
    if (navBtns.length > 1) {
        const first = navBtns[0];
        const second = navBtns[1];
        while (second.firstChild) {
            first.appendChild(second.firstChild);
        }
        second.remove();
    }

    let addToCartButtons = document.querySelectorAll(".add-to-cart");
    if (addToCartButtons.length === 0) {
        addToCartButtons = document.querySelectorAll(".product__card .product__button");
    }
    const cartContent = document.querySelector(".cart-content");
    const cartTotal = document.getElementById("cart-total");

    addToCartButtons.forEach(button => {
        button.addEventListener("click", () => {
            let name = button.getAttribute("data-name");
            let priceVal = button.getAttribute("data-price");

            if (!name || !priceVal) {
                const card = button.closest(".product__card");
                if (card) {
                    const titleEl = card.querySelector(".product__title");
                    const priceEl = card.querySelector(".product__price");
                    if (titleEl) name = titleEl.textContent.trim();
                    if (priceEl) {
                        priceVal = priceEl.textContent.replace(/[^0-9.]/g, "");
                    }
                }
            }

            const price = parseFloat(priceVal);
            if (name && !isNaN(price)) {
                addToCart(name, price);
            }
        });
    });

    function addToCart(name, price) {
        let existingItem = cartItems.find(item => item.name === name);

        if (existingItem) {
            existingItem.quantity++;
        } else {
            cartItems.push({ name, price, quantity: 1 });
        }

        updateCart();
        showToast(`Added ${name} to cart!`);
    }

    window.addToCart = addToCart;
    window.updateCart = updateCart;
    window.showToast = showToast;

    function updateCart() {
        localStorage.setItem("cartItems", JSON.stringify(cartItems));

        if (cartContent) {
            cartContent.innerHTML = "";
            let total = 0;

            cartItems.forEach(item => {
                let cartItem = document.createElement("div");
                cartItem.classList.add("cart-item");
                cartItem.innerHTML = `
                    <p>${item.name} x${item.quantity} - $${(item.price * item.quantity).toFixed(2)}</p>
                    <button class="remove-item" data-name="${item.name}">Remove</button>
                `;
                cartContent.appendChild(cartItem);
                total += item.price * item.quantity;
            });

            if (cartTotal) {
                cartTotal.innerText = total.toFixed(2);
            }

            document.querySelectorAll(".remove-item").forEach(button => {
                button.addEventListener("click", () => {
                    removeFromCart(button.getAttribute("data-name"));
                });
            });
        }

        updateCartBadge();
    }

    function removeFromCart(name) {
        cartItems = cartItems.filter(item => item.name !== name);
        updateCart();
    }

    function updateCartBadge() {
        const cartIcon = document.getElementById("cart-icon");
        if (!cartIcon) return;

        // Wrap cartIcon in a relative wrapper for precise badge positioning
        let wrapper = cartIcon.parentElement;
        if (!wrapper.classList.contains("cart-icon-wrapper")) {
            wrapper = document.createElement("div");
            wrapper.className = "cart-icon-wrapper";
            wrapper.style.position = "relative";
            wrapper.style.display = "inline-flex";
            wrapper.style.alignItems = "center";
            wrapper.style.justifyContent = "center";
            wrapper.style.cursor = "pointer";

            cartIcon.parentNode.insertBefore(wrapper, cartIcon);
            wrapper.appendChild(cartIcon);
        }

        let badge = document.getElementById("cart-badge");
        if (!badge) {
            badge = document.createElement("span");
            badge.id = "cart-badge";
            badge.className = "cart-badge";
            wrapper.appendChild(badge);
        }

        const totalQty = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        badge.innerText = totalQty;

        if (totalQty === 0) {
            badge.style.display = "none";
        } else {
            badge.style.display = "flex";

            badge.classList.remove("bump");
            void badge.offsetWidth; // trigger reflow
            badge.classList.add("bump");
        }
    }

    function showToast(message) {
        let toast = document.getElementById("cart-toast");
        if (!toast) {
            toast = document.createElement("div");
            toast.id = "cart-toast";
            toast.className = "cart-toast";
            toast.innerHTML = `
                <i class="ri-checkbox-circle-fill"></i>
                <span class="cart-toast-text" id="cart-toast-text"></span>
            `;
            document.body.appendChild(toast);
        }

        document.getElementById("cart-toast-text").innerText = message;
        toast.classList.add("show");

        if (window.toastTimeout) {
            clearTimeout(window.toastTimeout);
        }

        window.toastTimeout = setTimeout(() => {
            toast.classList.remove("show");
        }, 2200);
    }

    // Initialize cart UI on load
    updateCart();
});
// gateway
const checkoutBtn = document.getElementById("checkout");
if (checkoutBtn) {
    checkoutBtn.addEventListener("click", (e) => {
        e.preventDefault();
        fetch("/checkout", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ cartItems })
        })
        .then(response => response.json())
        .then(data => {
            if (data.url) {
                window.location.href = data.url; // Redirect to Stripe Checkout
            }
        })
        .catch(error => console.error("Error:", error));
    });
}



/*=============== CHANGE BACKGROUND HEADER ===============*/
function scrollHeader(){
    const header = document.getElementById('header')
    // When the scroll is greater than 80 viewport height, add the scroll-header class to the header tag
    if(this.scrollY >= 80) header.classList.add('scroll-header'); else header.classList.remove('scroll-header')
}
window.addEventListener('scroll', scrollHeader)

/*=============== QUESTIONS ACCORDION ===============*/
const accordionItems = document.querySelectorAll('.questions__item')

accordionItems.forEach((item) =>{
    const accordionHeader = item.querySelector('.questions__header')

    accordionHeader.addEventListener('click', () =>{
        const openItem = document.querySelector('.accordion-open')

        toggleItem(item)

        if(openItem && openItem!== item){
            toggleItem(openItem)
        }
    })
})

const toggleItem = (item) =>{
    const accordionContent = item.querySelector('.questions__content')

    if(item.classList.contains('accordion-open')){
        accordionContent.removeAttribute('style')
        item.classList.remove('accordion-open')
    }else{
        accordionContent.style.height = accordionContent.scrollHeight + 'px'
        item.classList.add('accordion-open')
    }

}

/*=============== SCROLL SECTIONS ACTIVE LINK ===============*/
const sections = document.querySelectorAll('section[id]')

function scrollActive(){
    const scrollY = window.pageYOffset

    sections.forEach(current =>{
        const sectionHeight = current.offsetHeight,
              sectionTop = current.offsetTop - 58,
              sectionId = current.getAttribute('id')

        if(scrollY > sectionTop && scrollY <= sectionTop + sectionHeight){
            document.querySelector('.nav__menu a[href*=' + sectionId + ']').classList.add('active-link')
        }else{
            document.querySelector('.nav__menu a[href*=' + sectionId + ']').classList.remove('active-link')
        }
    })
}
window.addEventListener('scroll', scrollActive)

/*=============== SHOW SCROLL UP ===============*/ 
function scrollUp(){
    const scrollUp = document.getElementById('scroll-up');
    // When the scroll is higher than 400 viewport height, add the show-scroll class to the a tag with the scroll-top class
    if(this.scrollY >= 400) scrollUp.classList.add('show-scroll'); else scrollUp.classList.remove('show-scroll')
}
window.addEventListener('scroll', scrollUp)

/*=============== DARK LIGHT THEME ===============*/ 
const themeButton = document.getElementById('theme-button')
const darkTheme = 'dark-theme'
const iconTheme = 'ri-sun-line'

// Previously selected topic (if user selected)
const selectedTheme = localStorage.getItem('selected-theme')
const selectedIcon = localStorage.getItem('selected-icon')

// We obtain the current theme that the interface has by validating the dark-theme class
const getCurrentTheme = () => document.body.classList.contains(darkTheme) ? 'dark' : 'light'
const getCurrentIcon = () => themeButton.classList.contains(iconTheme) ? 'ri-moon-line' : 'ri-sun-line'

// We validate if the user previously chose a topic
if (selectedTheme) {
  // If the validation is fulfilled, we ask what the issue was to know if we activated or deactivated the dark
  document.body.classList[selectedTheme === 'dark' ? 'add' : 'remove'](darkTheme)
  themeButton.classList[selectedIcon === 'ri-moon-line' ? 'add' : 'remove'](iconTheme)
}

// Activate / deactivate the theme manually with the button
themeButton.addEventListener('click', () => {
    // Add or remove the dark / icon theme
    document.body.classList.toggle(darkTheme)
    themeButton.classList.toggle(iconTheme)
    // We save the theme and the current icon that the user chose
    localStorage.setItem('selected-theme', getCurrentTheme())
    localStorage.setItem('selected-icon', getCurrentIcon())
})

/*=============== SCROLL REVEAL ANIMATION ===============*/
const sr = ScrollReveal({
    origin: 'top',
    distance: '60px',
    duration: 2500,
    delay: 400,
    // reset: true
})

sr.reveal(`.home__data`)
sr.reveal(`.home__img`, {delay: 500})
sr.reveal(`.home__social`, {delay: 600})
sr.reveal(`.about__img, .contact__box`,{origin: 'left'})
sr.reveal(`.about__data, .contact__form`,{origin: 'right'})
sr.reveal(`.steps__card, .product__card, .questions__group, .footer`,{interval: 100})