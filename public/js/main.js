document.querySelectorAll('.carousel').forEach((carousel) => {
	const track = carousel.querySelector('.carousel-track');
	const left = carousel.querySelector('.carousel-btn.left');
	const right = carousel.querySelector('.carousel-btn.right');
	if (!track || !left || !right) return;
	left.addEventListener('click', () => track.scrollBy({ left: -300, behavior: 'smooth' }));
	right.addEventListener('click', () => track.scrollBy({ left: 300, behavior: 'smooth' }));
});

// Modal behavior
const openers = document.querySelectorAll('[data-open-modal]');
openers.forEach((btn) => {
	btn.addEventListener('click', () => {
		const target = document.querySelector(btn.getAttribute('data-open-modal'));
		if (target) target.classList.add('open');
	});
});
document.querySelectorAll('[data-close-modal]').forEach((btn) => {
	btn.addEventListener('click', () => btn.closest('.modal').classList.remove('open'));
});

document.querySelectorAll('.modal').forEach((modal) => {
	modal.addEventListener('click', (e) => {
		if (e.target === modal) modal.classList.remove('open');
	});
});