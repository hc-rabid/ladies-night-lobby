const bottomBanner = document.getElementById('bottomBanner');
const rsvpSection = document.querySelector('.rsvp-section');
let scrollingToRsvp = false;
let lastScrollY = window.scrollY;

function updateBannerVisibility() {
    const reachedRsvp = rsvpSection.getBoundingClientRect().top < window.innerHeight;
    if (reachedRsvp || window.scrollY < lastScrollY) {
        scrollingToRsvp = false;
    }
    bottomBanner.hidden = scrollingToRsvp || reachedRsvp;
    lastScrollY = window.scrollY;
}

bottomBanner.addEventListener('click', () => {
    scrollingToRsvp = true;
    bottomBanner.hidden = true;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    rsvpSection.scrollIntoView({ behavior: reduceMotion ? 'instant' : 'smooth', block: 'start' });
});

window.addEventListener('scroll', updateBannerVisibility, { passive: true });
window.addEventListener('resize', updateBannerVisibility);
window.addEventListener('pageshow', updateBannerVisibility);
updateBannerVisibility();
