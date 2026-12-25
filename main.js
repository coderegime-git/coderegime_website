// Load Header and Footer Dynamically
document.addEventListener("DOMContentLoaded", () => {
    // Load Header
    fetch("header.html")
        .then(res => res.text())
        .then(data => {
            document.body.insertAdjacentHTML("afterbegin", data);

            // Mobile Menu Toggle
            const mobileToggle = document.querySelector(".mobile-toggle");
            const navMenu = document.querySelector(".nav-menu");

            mobileToggle?.addEventListener("click", () => {
                mobileToggle.classList.toggle("active");
                navMenu.classList.toggle("active");
            });

            // Dropdown toggle for mobile
            document.querySelectorAll(".nav-item").forEach(item => {
                item.addEventListener("click", () => {
                    if (window.innerWidth <= 768) {
                        item.classList.toggle("dropdown-open");
                    }
                });
            });

            // Shared Web Locks API popup session helper (singleton across main.js & footer.js)
            if (!window.CRPopupSession) {
                (function () {
                    const POPUP_KEY = "cr_contact_popup_shown";         // localStorage: shared by all tabs
                    const SUBMITTED_KEY = "cr_contact_popup_submitted"; // localStorage: preserved across visits
                    const TAB_KEY = "cr_tab_active";                    // sessionStorage: survives reload/navigation
                    const LOCK_NAME = "cr_site_open";                   // held by every open tab of the site

                    let ready;

                    function initPopupSession() {
                        if (!ready) ready = init();
                        return ready;
                    }

                    async function init() {
                        // Fallback for very old browsers without Web Locks API
                        if (!navigator.locks || !navigator.locks.query || !navigator.locks.request) {
                            return sessionStorage;
                        }

                        let sameTab = false;
                        try {
                            sameTab = sessionStorage.getItem(TAB_KEY) === "1";
                        } catch (e) {}

                        let otherTabOpen = false;
                        try {
                            const { held = [] } = await navigator.locks.query();
                            otherTabOpen = held.some((lock) => lock.name === LOCK_NAME);
                        } catch (e) {}

                        // Fresh visit: not a reload/navigation, and no other tab of the site is open
                        if (!sameTab && !otherTabOpen) {
                            try {
                                localStorage.removeItem(POPUP_KEY);
                            } catch (e) {}
                        }

                        try {
                            sessionStorage.setItem(TAB_KEY, "1");
                        } catch (e) {}

                        // Hold a shared lock; browser releases it when the tab closes or crashes
                        await new Promise((resolve) => {
                            navigator.locks
                                .request(LOCK_NAME, { mode: "shared" }, () => {
                                    resolve();
                                    return new Promise(() => {}); // never settles
                                })
                                .catch(() => resolve());
                        });

                        return localStorage;
                    }

                    async function claimPopup() {
                        const store = await initPopupSession();
                        try {
                            // no await between check and set, so only one caller can win
                            if (
                                store.getItem(POPUP_KEY) === "true" ||
                                localStorage.getItem(SUBMITTED_KEY) === "true"
                            ) return false;
                            store.setItem(POPUP_KEY, "true");
                            return true;
                        } catch (e) {
                            return false;
                        }
                    }

                    function markPopupShown() {
                        return initPopupSession().then((store) => {
                            try {
                                store.setItem(POPUP_KEY, "true");
                            } catch (e) {}
                        });
                    }

                    window.CRPopupSession = { initPopupSession, claimPopup, markPopupShown };
                })();
            }

            window.CRPopupSession.initPopupSession();

            // Auto-show Contact Modal after 6.5 seconds (once across all open tabs)
            const currentPath = (window.location.pathname || "").toLowerCase();
            const isExcludedPage = currentPath.includes("contact") || currentPath.includes("thank-you");

            if (!isExcludedPage) {
                setTimeout(async () => {
                    const contactPopup = document.getElementById("contactPopup");
                    if (!contactPopup || !window.bootstrap) return;
                    if (!(await window.CRPopupSession.claimPopup())) return;
                    const modal = window.bootstrap.Modal.getOrCreateInstance ? window.bootstrap.Modal.getOrCreateInstance(contactPopup) : new bootstrap.Modal(contactPopup);
                    modal.show();
                }, 6500);
            }
        });

    // Load Footer
    fetch("footer.html")
        .then(res => res.text())
        .then(data => {
            document.body.insertAdjacentHTML("beforeend", data);
        });
});

// Toggle Pricing Table Visibility
const togglePricingButton = document.getElementById("togglePricing");
const pricingTable = document.getElementById("pricingTable");

if (togglePricingButton && pricingTable) {
    togglePricingButton.addEventListener("click", () => {
        pricingTable.classList.toggle("hidden");
        const icon = togglePricingButton.querySelector("i");
        const span = togglePricingButton.querySelector("span");

        if (pricingTable.classList.contains("hidden")) {
            span.textContent = "View Full Pricing Details";
            icon.classList.replace("fa-chevron-up", "fa-chevron-down");
        } else {
            span.textContent = "Hide Pricing Details";
            icon.classList.replace("fa-chevron-down", "fa-chevron-up");
        }
    });
}
