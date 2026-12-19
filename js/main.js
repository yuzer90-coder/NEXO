document.addEventListener('DOMContentLoaded', () => {
    const header = document.querySelector('.header');

    if (!header) return;

    window.addEventListener('scroll', () => {
        if (window.innerWidth <= 600) {
            header.classList.toggle('compact', window.scrollY > 50);
        } else {
            header.classList.remove('compact');
        }
    });
});