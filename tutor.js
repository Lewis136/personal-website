(() => {
  const demo = document.querySelector(".tutor-demo");
  if (!demo) return;
  const prompt = demo.querySelector("fieldset p");
  const choices = [...demo.querySelectorAll("[data-node]")];
  const hint = demo.querySelector("[data-hint]");
  const feedback = demo.querySelector(".tutor-feedback");
  const review = demo.querySelector("[data-review]");
  const tasks = [
    {
      question: prompt.textContent,
      options: ["C", "D", "E"],
      hint: "Which node was waiting in the queue before B added its children?",
      answer: "C",
      explanation: "C was already waiting when B added D and E. The queue is C, D, E.",
    },
    {
      question: "Now A has three children in order, B, C and G. B still has children D and E. In breadth-first search, which node is expanded immediately before D?",
      options: ["B", "C", "G"],
      hint: "Keep all of A’s children ahead of the new nodes added by B.",
      answer: "G",
      explanation: "After B, the queue is C, G, D, E. G is the last node at the previous level.",
    },
  ];
  let step = 0;
  function showQuestion() {
    const task = tasks[step];
    prompt.textContent = task.question;
    choices.forEach((button, i) => {
      button.textContent = button.dataset.node = task.options[i];
      button.removeAttribute("aria-pressed");
    });
    feedback.textContent = "";
    hint.disabled = false;
    review.hidden = true;
    demo.querySelector("legend").textContent = step ? "Review question" : "Try a sample question";
  }
  hint.addEventListener("click", () => {
    feedback.textContent = tasks[step].hint;
  });
  choices.forEach((button) => button.addEventListener("click", () => {
    const task = tasks[step];
    choices.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
    const verdict = button.dataset.node === task.answer ? "Correct. " : "Check the queue. ";
    feedback.textContent = verdict + task.explanation;
    hint.disabled = true;
    review.textContent = step ? "Start over" : "Try a follow-up";
    review.hidden = false;
  }));
  review.addEventListener("click", () => {
    step = (step + 1) % tasks.length;
    showQuestion();
    choices[0].focus();
  });
  demo.hidden = false;
})();
