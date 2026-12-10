// ==========================================
// 1. HTML PARTIAL LOADER
// ==========================================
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

// ==========================================
// 2. PORTFOLIO EVENT INITIALIZER
// ==========================================
function initPortfolioEvents() {
  // --- Mobile Menu ---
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

  // --- Navbar Scroll Hide / Show ---
  const navbar = document.getElementById("navbar");
  if (navbar) {
    let lastScrollY = window.scrollY;
    const scrollThreshold = 8;

    window.addEventListener(
      "scroll",
      () => {
        const currentScrollY = window.scrollY;
        const isMobileMenuOpen =
          mobileMenu && !mobileMenu.classList.contains("hidden");

        // Keep navbar visible near top or while mobile menu is open
        if (currentScrollY <= 50 || isMobileMenuOpen) {
          navbar.classList.remove("-translate-y-full");
          lastScrollY = currentScrollY;
          return;
        }

        const deltaY = currentScrollY - lastScrollY;

        if (deltaY > scrollThreshold) {
          // Scrolling down -> slide navbar up out of view
          navbar.classList.add("-translate-y-full");
          lastScrollY = currentScrollY;
        } else if (deltaY < -scrollThreshold) {
          // Scrolling up -> slide navbar back into view
          navbar.classList.remove("-translate-y-full");
          lastScrollY = currentScrollY;
        }
      },
      { passive: true },
    );
  }

  // --- Scroll Reveal ([data-reveal]) ---
  const revealElements = document.querySelectorAll("[data-reveal]");
  if (revealElements.length > 0 && "IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("opacity-0", "translate-y-4");
            entry.target.classList.add("opacity-100", "translate-y-0");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => {
      el.classList.remove("opacity-0", "translate-y-4");
    });
  }

  // --- Dark Mode Toggle ---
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

  // --- Contact Form (FormSubmit AJAX) ---
  const contactForm = document.getElementById("contactForm");
  const contactSuccess = document.getElementById("contactSuccess");
  const contactError = document.getElementById("contactError");
  const contactErrorText = document.getElementById("contactErrorText");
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
              _captcha: "false",
            }),
          },
        );

        const rawText = await response.text();
        let result = {};
        try {
          result = JSON.parse(rawText);
        } catch (_) {
          throw new Error(rawText || `HTTP ${response.status}`);
        }

        if (
          !response.ok ||
          result.success === false ||
          result.success === "false"
        ) {
          throw new Error(
            result.message || `Failed to send message (${response.status}).`,
          );
        }

        // Show thank-you state
        if (sentReplyEmail) sentReplyEmail.textContent = email;
        contactForm.reset();
        contactForm.classList.add("hidden");
        if (contactSuccess) contactSuccess.classList.remove("hidden");
      } catch (err) {
        console.error("Contact form error:", err);
        if (contactErrorText) {
          contactErrorText.textContent =
            `Could not send message (${err?.message || "network error"}). ` +
            "Please check your email for a FormSubmit activation link or email joshuapayumo203@gmail.com directly.";
        }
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

  // --- Footer Copyright Year ---
  const yearEl = document.getElementById("year");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }
}

// ==========================================
// 3. APP ENTRYPOINT
// ==========================================
document.addEventListener("DOMContentLoaded", async () => {
  try {
    await loadPortfolioLayout();
  } catch (err) {
    console.error("Error loading portfolio partials:", err);
  }
  initPortfolioEvents();
});
