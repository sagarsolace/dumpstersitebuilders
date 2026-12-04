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
