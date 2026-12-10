(function () {
  'use strict';

  var root = document.documentElement;
  var header = document.getElementById('site-header');
  var menuToggle = document.getElementById('menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');
  var themeToggle = document.getElementById('theme-toggle');
  var copyButton = document.getElementById('copy-email');
  var toast = document.getElementById('toast');
  var navLinks = document.querySelectorAll('.nav-link');

  /* ---------- 스크롤 시 헤더 배경 ---------- */
  function updateHeader() {
    var menuOpen = !mobileMenu.classList.contains('hidden');
    header.classList.toggle('is-scrolled', menuOpen || window.scrollY > 10);
  }
  updateHeader();
  window.addEventListener('scroll', updateHeader, { passive: true });

  /* ---------- 모바일 메뉴 ---------- */
  function setMenuOpen(open) {
    mobileMenu.classList.toggle('hidden', !open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
    menuToggle.querySelector('.icon-open').classList.toggle('hidden', open);
    menuToggle.querySelector('.icon-close').classList.toggle('hidden', !open);
    // 메뉴가 열려 있으면 헤더 배경을 항상 보이게 한다
    updateHeader();
  }

  menuToggle.addEventListener('click', function () {
    setMenuOpen(mobileMenu.classList.contains('hidden'));
  });

  // 메뉴 항목을 누르면 닫는다 (이동은 CSS scroll-behavior: smooth가 처리)
  mobileMenu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function () {
      setMenuOpen(false);
    });
  });

  // 데스크톱 크기로 넓어지면 모바일 메뉴를 닫는다
  window.matchMedia('(min-width: 768px)').addEventListener('change', function (e) {
    if (e.matches) setMenuOpen(false);
  });

  /* ---------- 현재 섹션 메뉴 강조 ---------- */
  function setActive(id) {
    navLinks.forEach(function (link) {
      var isActive = link.dataset.section === id;
      link.classList.toggle('active', isActive);
      if (isActive) link.setAttribute('aria-current', 'page');
      else link.removeAttribute('aria-current');
    });
  }

  var sections = document.querySelectorAll('main section[id]');

  if ('IntersectionObserver' in window) {
    // 화면 세로 중앙선을 지나는 섹션을 현재 섹션으로 본다
    var sectionObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) setActive(entry.target.id);
        });
      },
      { rootMargin: '-50% 0px -50% 0px' }
    );
    sections.forEach(function (section) {
      sectionObserver.observe(section);
    });
  }

  // 페이지 맨 아래에 닿으면 마지막 섹션(Contact)을 강조한다
  window.addEventListener(
    'scroll',
    function () {
      var atBottom = window.innerHeight + window.scrollY >= document.body.scrollHeight - 2;
      if (atBottom && sections.length) setActive(sections[sections.length - 1].id);
    },
    { passive: true }
  );

  /* ---------- 스크롤 등장 애니메이션 ---------- */
  var revealItems = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(
      function (entries, observer) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -40px 0px' }
    );

    revealItems.forEach(function (item) {
      // 같은 부모 안의 요소들은 조금씩 늦게 나타나게 한다
      var siblings = Array.prototype.filter.call(item.parentElement.children, function (el) {
        return el.classList.contains('reveal');
      });
      var index = siblings.indexOf(item);
      if (index > 0) item.style.transitionDelay = index * 100 + 'ms';
      revealObserver.observe(item);
    });
  } else {
    revealItems.forEach(function (item) {
      item.classList.add('is-visible');
    });
  }

  // 등장이 끝난 카드는 지연 시간을 지워 hover 반응이 늦지 않게 한다
  revealItems.forEach(function (item) {
    item.addEventListener('transitionend', function handler(e) {
      if (e.propertyName !== 'opacity') return;
      item.style.transitionDelay = '';
      item.removeEventListener('transitionend', handler);
    });
  });

  /* ---------- 다크모드 ---------- */
  themeToggle.addEventListener('click', function () {
    var isDark = root.classList.toggle('dark');
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
  });

  // 직접 고른 적이 없으면 시스템 설정 변화를 따라간다
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function (e) {
    if (!localStorage.getItem('theme')) root.classList.toggle('dark', e.matches);
  });

  /* ---------- 이메일 복사 ---------- */
  var toastTimer;

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toast.classList.remove('is-show');
    }, 2000);
  }

  // clipboard API를 쓸 수 없는 환경을 위한 대체 방법
  function fallbackCopy(text) {
    var textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    var ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(textarea);
    return ok;
  }

  copyButton.addEventListener('click', function () {
    var email = copyButton.dataset.email;

    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(email).then(
        function () {
          showToast('복사되었습니다');
        },
        function () {
          showToast(fallbackCopy(email) ? '복사되었습니다' : '복사하지 못했습니다');
        }
      );
    } else {
      showToast(fallbackCopy(email) ? '복사되었습니다' : '복사하지 못했습니다');
    }
  });

  /* ---------- 푸터 연도 ---------- */
  document.getElementById('year').textContent = new Date().getFullYear();
})();
