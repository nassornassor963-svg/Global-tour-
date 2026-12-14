const menuButton = document.querySelector(".menu-toggle");
const menu = document.querySelector("#primary-menu");

function setMenuOpen(isOpen) {
  menuButton.setAttribute("aria-expanded", String(isOpen));
  menuButton.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
  menu.classList.toggle("is-open", isOpen);
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  setMenuOpen(!isOpen);
});

menu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenuOpen(false));
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") setMenuOpen(false);
});

document.querySelector("#current-year").textContent = new Date().getFullYear();

const installButton = document.querySelector("#install-app");
const installDialog = document.querySelector("#install-dialog");
const installSteps = document.querySelector("#install-steps");
const installDescription = document.querySelector("#install-description");
const installAction = document.querySelector("#install-action");
let deferredInstallPrompt = null;

function updateInstallButtonForInstalledApp() {
  installButton.querySelector("span:last-child").textContent = "App installed";
  installButton.setAttribute("aria-label", "Global Tour app is installed");
  installButton.disabled = true;
}

if (window.matchMedia("(display-mode: standalone)").matches ||
    window.navigator.standalone === true) {
  updateInstallButtonForInstalledApp();
}

window.addEventListener("beforeinstallprompt", (event) => {
  event.preventDefault();
  deferredInstallPrompt = event;
});

function platformInstructions() {
  const userAgent = navigator.userAgent || navigator.vendor || "";
  const isIOS =
    /iPhone|iPad|iPod/i.test(userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isAndroid = /Android/i.test(userAgent);

  if (isIOS) {
    installDescription.textContent = "Add Global Tour to your iPhone or iPad home screen.";
    installSteps.replaceChildren();
    ["Open this page in Safari.", "Tap the Share button.", "Choose \"Add to Home Screen\", then tap Add."]
      .forEach((text) => {
        const item = document.createElement("li");
        item.textContent = text;
        installSteps.append(item);
      });
  } else if (isAndroid) {
    installDescription.textContent = "Install Global Tour on this Android device.";
    installSteps.replaceChildren();
    ["Open the browser menu.", "Choose \"Install app\" or \"Add to Home screen\"."]
      .forEach((text) => {
        const item = document.createElement("li");
        item.textContent = text;
        installSteps.append(item);
      });
  } else {
    installDescription.textContent = "Install Global Tour on your desktop.";
    installSteps.replaceChildren();
    ["Open the browser menu.", "Choose \"Install Global Tour...\" or \"Cast, save, and share > Install page as app\"."]
      .forEach((text) => {
        const item = document.createElement("li");
        item.textContent = text;
        installSteps.append(item);
      });
  }
}

installButton.addEventListener("click", async () => {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    return;
  }

  platformInstructions();
  installDialog.showModal();
});

installDialog.querySelector(".dialog-close").addEventListener("click", () => installDialog.close());
installAction.addEventListener("click", () => installDialog.close());
installDialog.addEventListener("click", (event) => {
  if (event.target === installDialog) installDialog.close();
});

window.addEventListener("appinstalled", () => {
  deferredInstallPrompt = null;
  updateInstallButtonForInstalledApp();
});

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}

if ("IntersectionObserver" in window) {
  const revealItems = document.querySelectorAll(
    ".hero-inner, #destinations > *, .programs-inner > *, #about > *",
  );
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => {
    item.classList.add("reveal");
    observer.observe(item);
  });
}
