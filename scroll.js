// 목차
const tocBtn = document.getElementById('tocBtn');
const tocPopup = document.getElementById('tocPopup');

function positionPopup() {
    const rect = tocBtn.getBoundingClientRect();
    tocPopup.style.right = (window.innerWidth - rect.right) + 'px';
    tocPopup.style.bottom = (window.innerHeight - rect.top + 8) + 'px'; // 버튼 위 8px 간격
}

tocBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (tocPopup.style.display === 'none' || !tocPopup.style.display) {
        positionPopup();
        tocPopup.style.display = 'block';
    } else {
        tocPopup.style.display = 'none';
    }
});

document.addEventListener('click', (e) => {
    if (!tocPopup.contains(e.target) && e.target !== tocBtn) {
        tocPopup.style.display = 'none';
    }
});

window.addEventListener('resize', () => {
    if (tocPopup.style.display === 'block') positionPopup();
});

document.getElementById('scrollTopBtn').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});
document.getElementById('scrollBottomBtn').addEventListener('click', () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
});

//스크롤
document.getElementById('scrollTopBtn').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

document.getElementById('scrollBottomBtn').addEventListener('click', () => {
    window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
});