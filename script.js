document.getElementById("year").textContent = new Date().getFullYear();

const menuToggle = document.querySelector(".menu-toggle");
const navigation = document.querySelector(".navigation");
menuToggle.addEventListener("click", () => {
  const isOpen = navigation.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});
navigation.querySelectorAll("a").forEach(link => {
  link.addEventListener("click", () => {
    navigation.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

const recipeLink = document.getElementById("recipe-link");
const recipeNote = document.getElementById("recipe-note");
if (typeof RECIPE_APP_URL !== "undefined" && RECIPE_APP_URL.trim()) {
  recipeLink.href = RECIPE_APP_URL;
  recipeLink.target = "_blank";
  recipeLink.rel = "noopener noreferrer";
  recipeNote.textContent = "Opens the family recipe app in a new tab.";
} else {
  recipeLink.addEventListener("click", (event) => {
    event.preventDefault();
    alert("The Recipe Box button is ready. Add the address of your existing recipe app in config.js to connect it.");
  });
}
