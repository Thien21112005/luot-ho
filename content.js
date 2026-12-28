// Chống tự dừng khi chuyển tab
Object.defineProperty(document, 'hidden', { get: () => false });
Object.defineProperty(document, 'visibilityState', { get: () => 'visible' });
window.addEventListener('visibilitychange', e => e.stopImmediatePropagation(), true);

let enabled = true; // Alt+N để bật/tắt
let last = 0;

window.addEventListener('keydown', e => {
  if (e.altKey && e.code === 'KeyN') {
    enabled = !enabled;
    console.log('[AutoNext]', enabled ? 'bật' : 'tắt');
  }
});

function next() {
  const btn = document.querySelector('button[data-e2e="arrow-right"]');
  if (btn) return btn.click(); // khung xem video mở từ bộ sưu tập
  document.body.dispatchEvent(new KeyboardEvent('keydown',
    { key: 'ArrowDown', code: 'ArrowDown', keyCode: 40, bubbles: true }));
}

// TikTok lặp video nên không chờ 'ended', mà bắt lúc sắp hết
document.addEventListener('timeupdate', e => {
  const v = e.target;
  if (!enabled || v.paused || !v.duration) return;
  if (v.duration - v.currentTime < 0.4 && Date.now() - last > 2000) {
    last = Date.now();
    next();
  }
}, true);
