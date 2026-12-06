
const menuButton = document.getElementById("menuButton");
const navLinks = document.getElementById("navLinks");
const themeButton = document.getElementById("themeButton");
const topButton = document.getElementById("topButton");

// 모바일 메뉴
menuButton.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

// 메뉴를 누르면 모바일 메뉴 닫기
navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

// 다크 모드
themeButton.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  themeButton.textContent = document.body.classList.contains("dark")
    ? "밝은 화면으로 바꾸기"
    : "화면 밝기 바꾸기";
});

// 맨 위로 이동
topButton.addEventListener("click", () => {
  window.scrollTo({
    top: 0,
    behavior: "smooth"
  });
});

// 현재 읽고 있는 항목을 목차에 표시
const sections = document.querySelectorAll(".article section[id]");
const tocLinks = document.querySelectorAll(".toc a");

const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      tocLinks.forEach((link) => {
        link.classList.toggle(
          "active",
          link.getAttribute("href") === `#${entry.target.id}`
        );
      });
    }
  });
}, {
  rootMargin: "-15% 0px -70% 0px"
});

sections.forEach((section) => observer.observe(section));

// FAQ 펼치기 / 접기
document.querySelectorAll(".faq-button").forEach((button) => {
  button.addEventListener("click", () => {
    const answer = button.nextElementSibling;
    const isOpen = button.getAttribute("aria-expanded") === "true";

    button.setAttribute("aria-expanded", String(!isOpen));
    answer.hidden = isOpen;

    const arrow = button.querySelector(".faq-arrow");

    if (arrow) {
      arrow.textContent = isOpen ? "＋" : "－";
    }
  });
});
