async function injectHtml(targetId, url) {
  const target = document.getElementById(targetId);
  if (!target) return;

  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to load ${url} (${response.status})`);
  }
  target.innerHTML = await response.text();
}

async function loadPortfolioLayout() {
  await injectHtml("home-root", "./resources/js/pages/Home.html");

  await Promise.all([
    injectHtml("slot-navbar", "./resources/js/components/Navbar.html"),
    injectHtml("slot-banner", "./resources/js/components/Banner.html"),
    injectHtml("slot-about", "./resources/js/components/About.html"),
    injectHtml("slot-skills", "./resources/js/components/Skill.html"),
    injectHtml("slot-services", "./resources/js/components/Service.html"),
    injectHtml("slot-projects", "./resources/js/components/Project.html"),
    injectHtml("slot-approach", "./resources/js/components/Approach.html"),
    injectHtml("slot-contact", "./resources/js/components/Contact.html"),
    injectHtml("slot-footer", "./resources/js/components/Footer.html"),
  ]);
}

function initPortfolioEvents() {
  // Mobile menu
  const menuBtn = document.getElementById("menuBtn");
  const mobileMenu = document.getElementById("mobileMenu");

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener("click", () => {
      mobileMenu.classList.toggle("hidden");
    });

    mobileMenu.querySelectorAll("a").forEach((a) => {
      a.addEventListener("click", () => {
        mobileMenu.classList.add("hidden");
      });
    });
  }

  // Dark mode (remembers choice)
  const root = document.documentElement;
  const icon = document.getElementById("themeIcon");
  const themeToggle = document.getElementById("themeToggle");

  function applyTheme(dark) {
    root.classList.toggle("dark", dark);
    if (icon) {
      icon.classList.remove("fa-sun", "fa-moon");
      icon.classList.add(dark ? "fa-sun" : "fa-moon");
    }
  }

  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch (e) {}

  applyTheme(
    saved
      ? saved === "dark"
      : window.matchMedia("(prefers-color-scheme: dark)").matches,
  );

  if (themeToggle) {
    themeToggle.addEventListener("click", () => {
      const dark = !root.classList.contains("dark");
      applyTheme(dark);
      try {
        localStorage.setItem("theme", dark ? "dark" : "light");
      } catch (e) {}
    });
  }

  // Direct email submission (no backend required)
  const contactForm = document.getElementById("contactForm");
  const contactSuccess = document.getElementById("contactSuccess");
  const contactError = document.getElementById("contactError");
  const submitBtn = document.getElementById("contactSubmitBtn");
  const submitIcon = document.getElementById("contactSubmitIcon");
  const submitText = document.getElementById("contactSubmitText");
  const sentReplyEmail = document.getElementById("sentReplyEmail");
  const sendAnotherBtn = document.getElementById("sendAnotherBtn");

  let isSending = false;

  if (contactForm) {
    contactForm.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (isSending) return;

      const name = document.getElementById("cName")?.value.trim() || "";
      const email = document.getElementById("cEmail")?.value.trim() || "";
      const message = document.getElementById("cMsg")?.value.trim() || "";

      if (!name || !email || !message) return;

      isSending = true;
      if (contactError) contactError.classList.add("hidden");
      if (submitBtn) submitBtn.disabled = true;
      if (submitIcon) {
        submitIcon.className = "fa-solid fa-spinner fa-spin text-sm";
      }
      if (submitText) submitText.textContent = "Sending...";

      try {
        const response = await fetch(
          "https://formsubmit.co/ajax/joshuapayumo203@gmail.com",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              name,
              email,
              message,
              _subject: `Portfolio Inquiry from ${name}`,
              _replyto: email,
              _template: "table",
            }),
          },
        );

        const result = await response.json();

        if (!response.ok || result.success === "false") {
          throw new Error(result.message || "Failed to send message.");
        }

        // Show thank-you state
        if (sentReplyEmail) sentReplyEmail.textContent = email;
        contactForm.reset();
        contactForm.classList.add("hidden");
        if (contactSuccess) contactSuccess.classList.remove("hidden");
      } catch (err) {
        if (contactError) contactError.classList.remove("hidden");
      } finally {
        isSending = false;
        if (submitBtn) submitBtn.disabled = false;
        if (submitIcon) {
          submitIcon.className = "fa-regular fa-paper-plane text-sm";
        }
        if (submitText) submitText.textContent = "Send Message";
      }
    });
  }

  if (sendAnotherBtn && contactForm && contactSuccess) {
    sendAnotherBtn.addEventListener("click", () => {
      contactSuccess.classList.add("hidden");
      contactForm.classList.remove("hidden");
    });
  }

  // Footer year
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  try {
    await loadPortfolioLayout();
  } catch (err) {
    console.error("Error loading portfolio partials:", err);
  }
  initPortfolioEvents();
});
