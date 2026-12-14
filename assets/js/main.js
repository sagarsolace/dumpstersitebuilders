document.addEventListener("DOMContentLoaded", function () {
  // Mobile navigation
  const toggle = document.querySelector(".menu-toggle");
  const links = document.getElementById("nav-links");

  if (toggle && links) {
    toggle.addEventListener("click", function () {
      const open = links.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Copyright year
  const year = document.getElementById("year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  // Contact form submission
  const forms = document.querySelectorAll("form.form-card");

  forms.forEach(function (form) {
    form.addEventListener("submit", async function (event) {
      event.preventDefault();

      const button = form.querySelector('button[type="submit"]');
      const originalText = button.textContent;

      button.disabled = true;
      button.textContent = "Sending...";

      try {
        const data = Object.fromEntries(new FormData(form));

        data._url = window.location.href;

        console.log("Submitting contact form...");

        const response = await fetch(
          form.action.replace(
            "https://formsubmit.co/",
            "https://formsubmit.co/ajax/"
          ),
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Accept": "application/json"
            },
            body: JSON.stringify(data)
          }
        );

        const result = await response.json();

        console.log("FormSubmit response:", result);

        if (
          response.ok &&
          (result.success === true || result.success === "true")
        ) {
          form.reset();

          window.location.href = "thank-you.html";
        } else {
          alert(result.message || "Form submission failed.");
        }

      } catch (error) {
        console.error("FormSubmit error:", error);

        alert(
          "Unable to submit your enquiry. Please try again."
        );
      } finally {
        button.disabled = false;
        button.textContent = originalText;
      }
    });
  });
});
function addSocialIcons() {
  const footer = document.querySelector(".site-footer .footer-grid > div:first-child");

  if (!footer || footer.querySelector(".footer-social")) return;

  const socialLinks = [
    {
      name: "Reddit",
      url: "https://www.reddit.com/user/DumpsterSiteBuilders/",
      icon: "reddit"
    },
    {
      name: "Facebook",
      url: "https://www.facebook.com/people/DumpsterSite-Builders/pfbid07AZjLyEPG8cTGU1TaGKdFsZacXGEtwktFQW6VvZSF5GGCRFGBviAiiBv2e2wvWZSl/",
      icon: "facebook"
    },
    {
      name: "YouTube",
      url: "https://www.youtube.com/@DumpsterSiteBuilders",
      icon: "youtube"
    },
    {
      name: "X",
      url: "https://x.com/dumpsterbuilder",
      icon: "x"
    }
  ];

  const socialNav = document.createElement("nav");
  socialNav.className = "footer-social";
  socialNav.setAttribute("aria-label", "Social media");

  socialNav.innerHTML = socialLinks.map(({ name, url, icon }) => `
    <a href="${url}"
       target="_blank"
       rel="noopener noreferrer"
       aria-label="${name}"
       title="${name}">
      <img
        src="https://cdn.jsdelivr.net/npm/simple-icons@v14/icons/${icon}.svg"
        alt=""
        width="20"
        height="20">
    </a>
  `).join("");

  footer.appendChild(socialNav);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", addSocialIcons);
} else {
  addSocialIcons();
}