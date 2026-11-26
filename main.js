// Burger Btn
const burgerBtn = document.querySelector(".burger-btn");
const navBar = document.querySelector(".nav-bar");
const navItem = document.querySelectorAll(".nav-item");
const burgerClose = document.querySelector(".burger-close");
const body = document.body;

burgerBtn.addEventListener("click", () => {
  navBar.classList.add("js-navBar");
  body.classList.add("js-fixed");
  if (navBar.classList.contains("js-navBar")) {
    navItem.forEach((item, index) => {
      item.classList.remove("js-show");
      setTimeout(() => {
        item.classList.add("js-show");
      }, index * 150);
    })
  } else {
    navItem.forEach((item) => {
      item.classList.remove("js-show");
    });
  }
});
burgerClose.addEventListener("click", () => {
  navBar.classList.remove("js-navBar");
  body.classList.remove("js-fixed")
});

// Logo switch
const logos = document.querySelectorAll(".logo")
function changeLogo() {
  logos.forEach((logo) => {
    logo.src = body.classList.contains("light-mode")
      ? "img/logo-orange.svg"
      : "img/logo-white.svg";
  });
}
// Categories
const categoriesBtn = document.querySelector(".categories-btn");
const categories = document.querySelector(".categories");
categoriesBtn.addEventListener("click", (e) => {
  e.stopPropagation();
  categories.classList.toggle("js-categories");
  categoriesBtn.classList.toggle("js-categoriesBtn");
})
document.addEventListener("click", (e) => {
  if (!categories.contains(e.target) && !categoriesBtn.contains(e.target)) {
    categories.classList.remove("js-categories");
    categoriesBtn.classList.remove("js-categoriesBtn");
  }
})


// Header
const header = document.querySelector(".header");
let lastScroll = 0;
window.addEventListener("scroll", () => {
  categories.classList.remove("js-categories");
  categoriesBtn.classList.remove("js-categoriesBtn");
  const currentScroll = window.scrollY;
  if (currentScroll <= 0) {
    header.classList.remove("js-header");
    lastScroll = 0;
    return;
  }
  if (currentScroll > lastScroll) {
    header.classList.add("js-header");
  } else {
    header.classList.remove("js-header")
  }
  lastScroll = currentScroll

})

// Parse JSON Elements
let events = [];
const searchInput = document.getElementById("search");
const searchBtn = document.querySelector(".search-btn");
const searchResaults = document.querySelector(".search-resaults");
const categoryItems = document.querySelectorAll(".categories-item");

async function loadEvents() {
  try {
    const response = await fetch('./events.json');
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    events = await response.json();
    renderCategoryEvents();
    searchResaults.innerHTML = "";
  } catch (error) {
    console.error('Failed to load events:', error);

  }
}
// Category Events
function renderCategoryEvents() {
  const sections = document.querySelectorAll(".events-section");
  sections.forEach((section) => {
    const category = section.id.toLowerCase();
    const container = section.querySelector(".events-container");
    const dotsContainer = section.querySelector(".slider-dots");
    if (!container || !dotsContainer) return;
    container.innerHTML = "";
    dotsContainer.innerHTML = "";
    const sliderTrack = document.createElement("div");
    sliderTrack.classList.add("events-slider-track");
    const categoryEvents = events.filter((event) =>
      event.category.trim().toLowerCase() === category);
    categoryEvents.forEach((event) => {
      const eventCard = document.createElement("div");
      eventCard.classList.add("event-card");
      eventCard.innerHTML += `
        <div class="event-card-info">
         <h3 class="event-title">${event.title}</h3>
         <span class="event-description"><img src="img/message-text.svg" alt="desc">${event.description}</span>
         <span class="event-location"><img src="img/location.svg" alt="location">${event.location}</span>
         <span class="event-time"><img src="img/timer.svg" alt="time">${event.time}</span>
         <button class="btn primary-btn"><span>Buy Ticket</span></button>
        </div>
        `;
      sliderTrack.appendChild(eventCard);
    });
    container.appendChild(sliderTrack);
    createSlider(container, sliderTrack, dotsContainer, categoryEvents.length);
  });
}
function createSlider(container, track, dotsContainer, totalCards) {
  let currentSlide = 0;
  let touchStartX = 0;
  let touchEndX = 0;
  const prevBtn = document.createElement("button");
  prevBtn.classList.add("slider-arrow", "slider-prev");
  prevBtn.innerHTML = "&#10094";
  prevBtn.setAttribute("aria-label", "Previous Slide");

  const nextBtn = document.createElement("button");
  nextBtn.classList.add("slider-arrow", "slider-next");
  nextBtn.innerHTML = "&#10095";
  nextBtn.setAttribute("aria-label", "slider-next");
  container.appendChild(prevBtn);
  container.appendChild(nextBtn);
  function getVisibleCards() {
    if (window.innerWidth <= 767) return 1;
    if (window.innerWidth <= 1024) return 3;
    return 5;
  }
  function getTotalSlides() {
    return Math.ceil(totalCards / getVisibleCards());
  }

  function createDots() {
    dotsContainer.innerHTML = "";
    const totalSlides = getTotalSlides();
    for (let i = 0; i < totalSlides; i++) {
      const dot = document.createElement("span");
      dot.classList.add("slider-dot");
      if (i === currentSlide) {
        dot.classList.add("active");
      }
      dot.addEventListener("click", () => {
        currentSlide = i;
        updateSlider();
      })
      dot.setAttribute("role", "button");
      dot.setAttribute("tabindex", "0");
      dot.setAttribute("aria-label", `Go to slide ${i + 1}`);
      dot.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === "") {
          e.preventDefault();
          currentSlide = i;
          updateSlider();
        }
      });
      dotsContainer.appendChild(dot);
    }
  }
  function updateSlider() {
    const totalSlides = getTotalSlides();
    if (totalSlides === 0) return;
    currentSlide = Math.max(0, Math.min(currentSlide, totalSlides - 1));
    const slideWidth = container.clientWidth;
    track.style.transform = `translateX(-${currentSlide * slideWidth}px)`;
    const dots = dotsContainer.querySelectorAll(".slider-dot");
    dots.forEach((dot, index) => {
      dot.classList.toggle("active", index === currentSlide);
    });
    prevBtn.disabled = currentSlide === 0;
    nextBtn.disabled = currentSlide === totalSlides - 1;

    prevBtn.hidden = totalSlides <= 1;
    nextBtn.hidden = totalSlides <= 1;
  }
  prevBtn.addEventListener('click', () => {
    if (currentSlide > 0) {
      currentSlide--;
      updateSlider();
    }
  });
  nextBtn.addEventListener('click', () => {
    if (currentSlide < getTotalSlides() - 1) {
      currentSlide++;
      updateSlider();
    }
  });
  // Mobile Swipe Functionality
  container.addEventListener("touchstart", (e) => {
    touchStartX = e.changedTouches[0].screenX;
  }, { passive: true });
  container.addEventListener("touchend", (e) => {
    touchEndX = e.changedTouches[0].screenX;
    const swipeDistance = touchStartX - touchEndX;
    if (Math.abs(swipeDistance) < 50) return;
    if (swipeDistance > 0) {
      if (currentSlide < getTotalSlides() - 1) {
        currentSlide++;
      }
    } else {
      if (currentSlide > 0) {
        currentSlide--;
      }
    }
    updateSlider();
  }, { passive: true });

  function handleResize() {
    const totalSlides = getTotalSlides();
    currentSlide = Math.min(currentSlide, Math.max(0, totalSlides - 1));
    createDots();
    updateSlider();
  }
  createDots();
  updateSlider();
  window.addEventListener("resize", handleResize);
}

function renderEvents(items) {
  console.log("items recieved", items);
  if (!searchResaults) return;
  searchResaults.innerHTML = "";
  if (items.length === 0) {
    searchResaults.innerHTML = `<p class="no-resaults">No events found.</p>`
    return;
  }
  items.forEach(event => {
    searchResaults.innerHTML += `
    <div class="search-resaults-item">
    <h2 class="event-title">${event.title}</h2>
    <div class="more-info sr-info">
      <span class="event-description"><img src="img/message-text.svg" alt="desc">${event.description}</span>
      <span class="event-location"><img src="img/location.svg" alt="location">${event.location}</span>
      <span class="event-time"><img src="img/timer.svg" alt="time">${event.time}</span>
      </div>
      <button class="btn primary-btn"><span>Buy Ticket</span></button>
      <button class="btn secondary-btn more-info-btn sri-btn"><span>More Info</span></button>
      </div>
    `;
  })
}

function handleSearch() {
  const query = searchInput.value.toLowerCase().trim();
  if (query === '') {
    searchResaults.innerHTML = "";
    return;
  }
  const filterdEvents = events.filter(event => {
    return (
      event.title.toLowerCase().includes(query) ||
      event.description.toLowerCase().includes(query) ||
      event.location.toLowerCase().includes(query) ||
      event.category.toLowerCase().includes(query) ||
      event.time.toLowerCase().includes(query)
    );
  });
  console.log("Matching events", filterdEvents);
  renderEvents(filterdEvents);
}
if (searchBtn) {
  searchBtn.addEventListener("click", handleSearch);
}
if (searchInput) {
  searchInput.addEventListener("keydown", (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSearch();
    }
  })
}

document.addEventListener('DOMContentLoaded', loadEvents);

// Light & Dark Mode
const themeBtn = document.querySelector(".theme-btn");
themeBtn.addEventListener("click", () => {
  body.classList.toggle("light-mode");
  changeLogo();
})

