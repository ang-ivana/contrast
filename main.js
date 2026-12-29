// Header and Nav
const body = document.body;
const burgerBtn = document.querySelector(".burger-btn");
const navBar = document.querySelector(".nav-bar");
const navItems = document.querySelectorAll(".nav-item");
const burgerClose = document.querySelector(".burger-close");
const categoriesItems = document.querySelectorAll(".categories-item");
const categoriesBtn = document.querySelector(".categories-btn");
const categories = document.querySelector(".categories");
const header = document.querySelector(".header");

function closeBurger() {
  navBar?.classList.remove("js-navBar");
  body.classList.remove("js-fixed");
  navItems.forEach((item) => item.classList.remove("js-show"));
  categories?.classList.remove("js-categories");
  categoriesBtn?.classList.remove("js-categoriesBtn");
}

burgerBtn?.addEventListener("click", () => {
  navBar?.classList.add("js-navBar");
  body.classList.add("js-fixed");

  navItems.forEach((item, index) => {
    item.classList.remove("js-show");
    setTimeout(() => item.classList.add("js-show"), index * 150);
  });
});

burgerClose?.addEventListener("click", closeBurger);

document.addEventListener("click", (event) => {
  if (
    navBar &&
    burgerBtn &&
    !navBar.contains(event.target) &&
    !burgerBtn.contains(event.target)
  ) {
    closeBurger();
  }
});

navItems.forEach((item) => {
  if (item !== categoriesBtn) item.addEventListener("click", closeBurger);
});
categoriesItems.forEach((item) => item.addEventListener("click", closeBurger));

// Categories dropdown
categoriesBtn?.addEventListener("click", (event) => {
  event.stopPropagation();
  categories?.classList.toggle("js-categories");
  categoriesBtn.classList.toggle("js-categoriesBtn");
});

document.addEventListener("click", (event) => {
  if (
    categories &&
    categoriesBtn &&
    !categories.contains(event.target) &&
    !categoriesBtn.contains(event.target)
  ) {
    categories.classList.remove("js-categories");
    categoriesBtn.classList.remove("js-categoriesBtn");
  }
});

// Hide/Show header on scroll

let lastScroll = 0;
window.addEventListener("scroll", () => {
  if (!header) return;

  categories?.classList.remove("js-categories");
  categoriesBtn?.classList.remove("js-categoriesBtn");

  const currentScroll = window.scrollY;
  if (currentScroll <= 0) {
    header.classList.remove("js-header");
    lastScroll = 0;
    return;
  }

  header.classList.toggle("js-header", currentScroll > lastScroll);
  lastScroll = currentScroll;
});

// Theme & Logo

const logos = document.querySelectorAll(".logo");
function changeLogo() {
  logos.forEach((logo) => {
    logo.src = body.classList.contains("light-mode")
      ? "img/logo-orange.svg"
      : "img/logo-white.svg";
  });
}

document.querySelector(".theme-btn")?.addEventListener("click", () => {
  body.classList.toggle("light-mode");
  changeLogo();
});


// Events

let events = [];

const searchInput = document.getElementById("search");
const searchBtn = document.querySelector(".search-btn");
const searchResults = document.querySelector(".search-resaults");

async function loadEvents() {
  try {
    const response = await fetch("./events.json");
    if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);

    events = await response.json();
    renderAllSections();
    if (searchResults) searchResults.innerHTML = "";
  } catch (error) {
    console.error("Failed to load events:", error);
  }
}
// Event Card

function createEventCard(event) {
  const card = document.createElement("div");
  card.classList.add("event-card");

  card.innerHTML = `
    <div class="event-card-info">
      <h3 class="event-title">${event.title}</h3>
      <span class="event-description">
        <img src="img/message-text.svg" alt="Description">
        ${event.description}
      </span>
      <span class="event-location">
        <img src="img/location.svg" alt="Location">
        ${event.location}
      </span>
      <span class="event-time">
        <img src="img/timer.svg" alt="Time">
        ${event.time}
      </span>
      <button class="btn primary-btn" type="button"><span>Buy Ticket</span></button>
    </div>
  `;
  return card;
}

// Render Section and Slider

function renderSectionEvents(sectionId, sectionEvents) {
  const section = document.getElementById(sectionId);
  if (!section) return;

  const container = section.querySelector(".events-container");
  const dotsContainer = section.querySelector(".slider-dots");
  if (!container || !dotsContainer) return;

  container.innerHTML = "";
  dotsContainer.innerHTML = "";

  if (sectionEvents.length === 0) {
    container.innerHTML = '<p class="no-events">No events available yet.</p>';
    return;
  }

  const sliderTrack = document.createElement("div");
  sliderTrack.classList.add("events-slider-track");

  sectionEvents.forEach((event) => {
    sliderTrack.appendChild(createEventCard(event));
  });

  container.appendChild(sliderTrack);
  createSlider(container, sliderTrack, dotsContainer, sectionEvents.length);
}

function renderAllSections() {
  const curatedSectionIds = ["todaysEvents", "mostPopular", "planAhead"];
  const categorySectionIds = ["bars", "restaurants", "music", "sports", "art", "tech"];

  curatedSectionIds.forEach((sectionId) => {
    const selectedEvents = events.filter((event) =>
      Array.isArray(event.sections) && event.sections.includes(sectionId)
    );
    renderSectionEvents(sectionId, selectedEvents);
  });

  categorySectionIds.forEach((sectionId) => {
    const selectedEvents = events.filter(
      (event) => event.category.toLowerCase() === sectionId
    );
    renderSectionEvents(sectionId, selectedEvents);
  });
}

function createSlider(container, track, dotsContainer, totalCards) {
  let currentSlide = 0;
  let touchStartX = 0;

  const prevBtn = document.createElement("button");
  prevBtn.classList.add("slider-arrow", "slider-prev", "mobile-only");
  prevBtn.innerHTML = "&#10094;";
  prevBtn.setAttribute("aria-label", "Previous slide");

  const nextBtn = document.createElement("button");
  nextBtn.classList.add("slider-arrow", "slider-next", "mobile-only");
  nextBtn.innerHTML = "&#10095;";
  nextBtn.setAttribute("aria-label", "Next slide");

  container.append(prevBtn, nextBtn);

  function getVisibleCards() {
    if (window.innerWidth <= 767) return 1;
    if (window.innerWidth <= 1024) return 2;
    return 3;
  }

  function getTotalSlides() {
    return Math.ceil(totalCards / getVisibleCards());
  }

  function createDots() {
    dotsContainer.innerHTML = "";
    for (let i = 0; i < getTotalSlides(); i++) {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.classList.add("slider-dot");
      dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
      dot.addEventListener("click", () => {
        currentSlide = i;
        updateSlider();
      });
      dotsContainer.appendChild(dot);
    }
  }

  function updateSlider() {
    const totalSlides = getTotalSlides();
    if (totalSlides === 0) return;

    currentSlide = Math.max(0, Math.min(currentSlide, totalSlides - 1));
    track.style.transform = `translateX(-${currentSlide * container.clientWidth}px)`;

    dotsContainer.querySelectorAll(".slider-dot").forEach((dot, index) => {
      dot.classList.toggle("active", index === currentSlide);
    });

    prevBtn.disabled = currentSlide === 0;
    nextBtn.disabled = currentSlide === totalSlides - 1;
    prevBtn.hidden = totalSlides <= 1;
    nextBtn.hidden = totalSlides <= 1;
  }

  prevBtn.addEventListener("click", () => {
    currentSlide = Math.max(0, currentSlide - 1);
    updateSlider();
  });

  nextBtn.addEventListener("click", () => {
    currentSlide = Math.min(getTotalSlides() - 1, currentSlide + 1);
    updateSlider();
  });

  container.addEventListener("touchstart", (event) => {
    touchStartX = event.changedTouches[0].screenX;
  }, { passive: true });

  container.addEventListener("touchend", (event) => {
    const touchEndX = event.changedTouches[0].screenX;
    const distance = touchStartX - touchEndX;
    if (Math.abs(distance) < 50) return;

    if (distance > 0) {
      currentSlide = Math.min(getTotalSlides() - 1, currentSlide + 1);
    } else {
      currentSlide = Math.max(0, currentSlide - 1);
    }
    updateSlider();
  }, { passive: true });

  function handleResize() {
    currentSlide = Math.min(currentSlide, Math.max(0, getTotalSlides() - 1));
    createDots();
    updateSlider();
  }

  createDots();
  updateSlider();
  window.addEventListener("resize", handleResize);
}


// Search
function renderEvents(items) {
  if (!searchResults) return;
  searchResults.innerHTML = "";

  if (items.length === 0) {
    searchResults.innerHTML = '<p class="no-resaults">No events found.</p>';
    return;
  }

  items.forEach((event) => {
    const result = document.createElement("div");
    result.classList.add("search-resaults-item");
    result.innerHTML = `
      <h2 class="event-title">${event.title}</h2>
      <div class="more-info sr-info">
        <span class="event-description">
          <img src="img/message-text.svg" alt="Description">
          ${event.description}
        </span>
        <span class="event-location">
          <img src="img/location.svg" alt="Location">
          ${event.location}
        </span>
        <span class="event-time">
          <img src="img/timer.svg" alt="Time">
          ${event.time}
        </span>
        <span class="event-category">${event.category}</span>
      </div>
      <button class="btn primary-btn" type="button"><span>Buy Ticket</span></button>
      <button class="btn secondary-btn more-info-btn sri-btn" type="button">
        <span>More Info</span>
      </button>
    `;
    searchResults.appendChild(result);
  });
}

function handleSearch() {
  const query = searchInput?.value.toLowerCase().trim();
  if (!query || !searchResults) {
    if (searchResults) searchResults.innerHTML = "";
    return;
  }

  const filteredEvents = events.filter((event) =>
    [event.title, event.description, event.location, event.category, event.time]
      .some((value) => value.toLowerCase().includes(query))
  );
  renderEvents(filteredEvents);
}

searchBtn?.addEventListener("click", (event) => {
  event.preventDefault();
  handleSearch();
});

searchInput?.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    event.preventDefault();
    handleSearch();
  }
});

searchInput?.addEventListener("input", () => {
  if (!searchInput.value.trim() && searchResults) searchResults.innerHTML = "";
});

// Event delegation means More Info works for every search result, including results added later.
searchResults?.addEventListener("click", (event) => {
  const moreInfoBtn = event.target.closest(".sri-btn");
  if (!moreInfoBtn) return;

  const info = moreInfoBtn.closest(".search-resaults-item")?.querySelector(".sr-info");
  if (!info) return;

  const isOpen = info.classList.toggle("js-sr-info");
  moreInfoBtn.querySelector("span").textContent = isOpen ? "Less Info" : "More Info";
});

function closeSearch() {
  if (searchResults) searchResults.innerHTML = "";
}

document.addEventListener("click", (event) => {
  if (!searchResults) return;
  if (event.target.closest(".more-info-btn, .search-btn")) return;

  const clickedInsideSearch = searchResults.contains(event.target);
  if (!clickedInsideSearch) closeSearch();
});


// Footer dropdowns

document.querySelectorAll(".footer-top-item").forEach((item) => {
  const heading = item.querySelector(".arrow-dropdown");
  const links = item.querySelector(".footer-links");
  if (!heading || !links) return;

  heading.addEventListener("click", () => {
    heading.classList.toggle("js-arrow-dropdown");
    links.classList.toggle("js-footer-links");
  });
});


// Newsletter

const newsletterForm = document.querySelector("#newsletterForm");
const newsletterInput = document.querySelector("#newsletter");
const newsletterMessage = document.querySelector("#newsletterMessage");

const scriptURL = "https://script.google.com/macros/s/AKfycbwO6Cde7PPvIKbyLWxT6ueb2MUlT3sGkuRX3FqsuP263TX1eehpQAQKwaEC_3BT_100Mg/exec";

newsletterForm?.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = newsletterInput?.value.trim();

  if (!email) {
    if (newsletterMessage) newsletterMessage.textContent = "Email is required.";
    return;
  }

  const formData = new URLSearchParams();
  formData.append("email", email);

  try {
    if (newsletterMessage) newsletterMessage.textContent = "Submitting...";
    await fetch(scriptURL, {
      method: "POST",
      body: formData,
      mode: "no-cors"
    });

    if (newsletterMessage) newsletterMessage.textContent = "Thank you for subscribing!";
    newsletterForm.reset();
  } catch (error) {
    console.error("Newsletter error:", error);
    if (newsletterMessage) {
      newsletterMessage.textContent = "Something went wrong. Please try again.";
    }
  }
});

// Current year - footer
const yearElement = document.querySelector(".year");
if (yearElement) yearElement.textContent = new Date().getFullYear();

// Load event data after the page is ready
loadEvents();
