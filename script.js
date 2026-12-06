const menuButton = document.getElementById("menuButton");
const navLinks = document.getElementById("navLinks");
const themeButton = document.getElementById("themeButton");
const topButton = document.getElementById("topButton");

menuButton.addEventListener("click", () => {
  const isOpen = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

navLinks.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

themeButton.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  themeButton.textContent = document.body.classList.contains("dark")
    ? "밝은 화면으로 바꾸기"
    : "화면 밝기 바꾸기";
});

topButton.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

// 현재 읽고 있는 항목을 목차에 표시합니다.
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
}, { rootMargin: "-15% 0px -70% 0px" });

sections.forEach((section) => observer.observe(section));

// FAQ는 서버 연결 없이 즉시 답변합니다.
const faqAnswers = {
  "준비할 때 가장 먼저 공부하면 좋은 것은 무엇인가요?":
    "먼저 블록 코딩으로 처음 보는 기능도 찾아서 사용할 수 있을 정도로 연습해 보세요. 그다음 Python 같은 텍스트 언어로 기본적인 문제 해결을 연습하고, 대회에서 사용할 교구의 사용법도 미리 익히면 좋겠습니다. 글쓴이는 엔트리·스크래치와 백준·정올을 활용했습니다.",
  "코딩 실력이 부족해도 참가할 수 있나요?":
    "참가 전부터 모든 것을 완벽하게 알 필요는 없습니다. 다만 블록 코딩은 여러 기능을 조합해 작품을 만들 수 있는 정도, 텍스트 코딩은 AI가 작성한 코드를 읽고 필요한 부분을 수정할 수 있는 정도를 목표로 준비하면 좋겠습니다. 직접 만들어 보고 다른 사람의 코드를 살펴보는 연습도 도움이 됩니다.",
  "프로젝트 주제는 어떻게 정하는 것이 좋나요?":
    "처음부터 너무 거창한 주제를 잡기보다는 제한된 시간과 교구로 실제 구현할 수 있는 주제를 고르는 편이 좋습니다. 환경 오염처럼 해결할 문제가 분명한 주제를 정하고, 사용할 교구의 기능과 연결해 보세요. 시간이 남으면 추가 기능을 만드는 방식도 괜찮습니다.",
  "작품이 완성되지 않았을 때는 어떻게 해야 하나요?":
    "실패한 부분을 무조건 감추기보다는 무엇을 시도했고 어떤 문제가 생겼는지, 원인이 무엇이라고 생각하는지, 어떻게 개선할 수 있는지를 정리해 보세요. 실제로 작동하는 기능과 대체 시연 기능은 구분해서 설명하는 것이 좋습니다. 글쓴이 팀도 예선에서 실패한 미션의 시도 과정과 이유를 영상에 담았습니다.",
  "발표와 질의응답은 어떻게 준비하면 좋나요?":
    "작품의 기능만 나열하지 말고 어떤 문제를 발견했고, 왜 이 방법을 선택했으며, 실제로 어떻게 작동하는지 순서대로 설명해 보세요. 예상 질문을 뽑아 팀원끼리 서로 질문하는 연습도 좋습니다. 글쓴이는 다른 팀의 자신감 있는 발표를 보며 발표 태도도 중요하다고 느꼈습니다."
};

const chatMessages = document.getElementById("chatMessages");
const askForm = document.getElementById("askForm");
const questionInput = document.getElementById("questionInput");
const askButton = document.getElementById("askButton");

function addMessage(content, role) {
  const message = document.createElement("div");
  message.className = `chat-message ${role === "user" ? "user-message" : "assistant-message"}`;
  message.textContent = content;
  chatMessages.appendChild(message);
  chatMessages.scrollTop = chatMessages.scrollHeight;
  return message;
}

function answerFaq(question) {
  addMessage(question, "user");
  addMessage(faqAnswers[question], "assistant");
}

document.querySelectorAll(".faq-button").forEach((button) => {
  button.addEventListener("click", () => {
    const question = button.dataset.faq;
    answerFaq(question);
  });
});

askForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const question = questionInput.value.trim();
  if (!question) return;

  addMessage(question, "user");
  questionInput.value = "";
  askButton.disabled = true;
  askButton.textContent = "답변 작성 중...";
  const pending = addMessage("질문을 확인하고 있어요...", "assistant");

  try {
    const response = await fetch("/api/ask", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question })
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || "답변을 가져오지 못했습니다.");
    }
    pending.textContent = data.answer;
  } catch (error) {
    pending.textContent =
      error.message.includes("Failed to fetch") || error.message.includes("NetworkError")
        ? "AI 서버에 연결할 수 없습니다. 먼저 안내된 방법대로 Flask 서버를 실행했는지 확인해 주세요."
        : error.message;
  } finally {
    askButton.disabled = false;
    askButton.innerHTML = '질문 보내기 <span>→</span>';
    questionInput.focus();
  }
});
