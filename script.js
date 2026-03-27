document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("contactForm");
  const nameInput = document.getElementById("name");
  const emailInput = document.getElementById("email");
  const messageInput = document.getElementById("message");
  const statusEl = document.getElementById("formStatus");
  const visitorCountEl = document.getElementById("visitorCount");
  const carouselTrack = document.querySelector(".carousel-track");
  const slides = document.querySelectorAll(".slide");

  const apiBase = window.location.origin;
  let slideIndex = 0;

  const setStatus = (text, type = "") => {
    statusEl.textContent = text;
    statusEl.className = `form-status ${type}`.trim();
  };

  const loadVisitors = async () => {
    try {
      const response = await fetch(`${apiBase}/api/stats`);
      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Unable to load visitor count");
      }
      visitorCountEl.textContent = data.visitors;
    } catch (error) {
      visitorCountEl.textContent = "N/A";
      console.error("Visitor stats error:", error);
    }
  };

  const startCarousel = () => {
    if (!carouselTrack || slides.length === 0) return;
    setInterval(() => {
      slideIndex = (slideIndex + 1) % slides.length;
      carouselTrack.style.transform = `translateX(-${slideIndex * 100}%)`;
    }, 2200);
  };

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    setStatus("");

    const payload = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      message: messageInput.value.trim()
    };

    if (!payload.name || !payload.email || !payload.message) {
      setStatus("Please fill in all fields.", "error");
      return;
    }

    const submitButton = form.querySelector("button[type='submit']");
    submitButton.disabled = true;
    submitButton.textContent = "Sending...";

    try {
      const response = await fetch(`${apiBase}/api/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();
      if (!response.ok || !data.success) {
        throw new Error(data.error || "Failed to send message");
      }

      setStatus(data.message || "Message sent successfully!", "success");
      form.reset();
    } catch (error) {
      setStatus(error.message || "Could not connect to server on port 5000.", "error");
      console.error("Contact submit error:", error);
    } finally {
      submitButton.disabled = false;
      submitButton.textContent = "Send Message";
    }
  });

  loadVisitors();
  startCarousel();
});