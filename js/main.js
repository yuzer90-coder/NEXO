const header = document.querySelector('.header');

window.addEventListener('scroll', () => {
    if (window.innerWidth <= 600) {
        header.classList.toggle('compact', window.scrollY > 50);
    }
});