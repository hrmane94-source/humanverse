const again = document.getElementById('againBtn'), city = document.getElementById('cityBtn');
if (again && city) {
  const sync = () => city.classList.toggle('is-on', again.classList.contains('is-on'));
  new MutationObserver(sync).observe(again, { attributes: true, attributeFilter: ['class'] });
  sync();
}

const pre = document.getElementById('preloader'), preStatus = document.getElementById('preStatus');
if (pre && preStatus) {
  const showSkip = () => {
    if (preStatus.textContent !== 'Could not load' || document.getElementById('preFailSkip')) return;
    const link = document.createElement('a');
    link.id = 'preFailSkip';
    link.className = 'btn-frame btn-frame--center display is-on';
    link.href = 'city.html';
    link.textContent = 'Skip to the city';
    link.style.top = 'calc(50% + var(--u) * 180)';
    pre.append(link);
  };
  new MutationObserver(showSkip).observe(preStatus, { childList: true, characterData: true, subtree: true });
  showSkip();
}
