(() => {
    const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbxzlavHJr0CCMYylnKT9pl7oA_ZBzzxzD7CEjtnpu3PVeLEsIE7bzNlD6TbSVYWIGUG/exec';
    const form = document.getElementById('christmasRsvpForm');

    if (!form) {
        return;
    }

    const status = document.getElementById('rsvpStatus');
    const submitButton = form.querySelector('button[type="submit"]');
    let activeRequestId = '';

    window.addEventListener('message', (event) => {
        const result = event.data;
        if (!activeRequestId || !result || result.type !== 'lobby-rsvp' || result.requestId !== activeRequestId) {
            return;
        }

        activeRequestId = '';
        submitButton.disabled = false;

        if (result.success) {
            const section = form.closest('.rsvp-section');
            const heading = section.querySelector('h2');
            const attending = form.elements.guests.value;
            form.reset();
            form.hidden = true;
            heading.textContent = "You're confirmed!";
            const subtitle = section.querySelector('.rsvp-subtitle');
            subtitle.textContent = `Number attending: ${attending}.`;
            const calendarLink = document.querySelector('.market-calendar').cloneNode(true);
            subtitle.after(calendarLink);
            heading.tabIndex = -1;
            heading.focus();
            heading.scrollIntoView({ block: 'center' });
        } else {
            status.textContent = result.message || 'We could not save your RSVP. Please try again.';
            status.classList.add('rsvp-status-error');
        }
    });

    form.addEventListener('submit', (event) => {
        event.preventDefault();

        if (WEB_APP_URL.includes('PASTE_DEPLOYED_WEB_APP_URL_HERE')) {
            status.textContent = 'Online RSVPs are not connected yet. Please contact Lobby Hamilton to reserve.';
            status.classList.add('rsvp-status-error');
            return;
        }

        activeRequestId = window.crypto && window.crypto.randomUUID
            ? window.crypto.randomUUID()
            : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        document.getElementById('rsvpRequestId').value = activeRequestId;
        form.action = WEB_APP_URL;
        submitButton.disabled = true;
        status.textContent = 'Sending your RSVP...';
        status.classList.remove('rsvp-status-error');
        form.submit();
    });
})();
