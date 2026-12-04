
(function () {

    // =====================================
    // EmailJS Configuration
    // =====================================

    const PUBLIC_KEY = "gwi6eirufmo2K9Sf7";
    const SERVICE_ID = "service_hpsfbqh";
    const TEMPLATE_ID = "template_02kv07h";

    emailjs.init({
        publicKey: PUBLIC_KEY
    });

    // =====================================
    // Elements
    // =====================================

    const $ = (id) => document.getElementById(id);

    const overlay = $("spOverlay");
    const card = overlay.querySelector(".sp-card");

    const form = $("spForm");
    const msg = $("spMsg");
    const email = $("spEmail");

    const err = $("spError");
    const count = $("spCount");

    const sendBtn = $("spSend");
    const sendText = $("spSendText");

    const hp = $("spHp");

    let type = "Bug";
    let lastFocus = null;

    // =====================================
    // Open Modal
    // =====================================

    function open() {
        lastFocus = document.activeElement;

        card.classList.remove("is-done");

        overlay.classList.add("is-open");
        overlay.setAttribute("aria-hidden", "false");

        setTimeout(() => msg.focus(), 50);
    }

    // =====================================
    // Close Modal
    // =====================================

    function close() {
        overlay.classList.remove("is-open");
        overlay.setAttribute("aria-hidden", "true");

        if (lastFocus) {
            lastFocus.focus();
        }
    }

    // =====================================
    // Support Button
    // =====================================

    document.addEventListener("click", (e) => {
        if (e.target.closest("#supportBtn, #supportBtnMobile")) {
            e.preventDefault();
            document.body.classList.remove("menu-open"); // بستن منوی کشویی
            open();
        }
    });

    $("spClose").addEventListener("click", close);
    $("spDoneClose").addEventListener("click", close);

    overlay.addEventListener("mousedown", (e) => {
        if (e.target === overlay) {
            close();
        }
    });

    // =====================================
    // Keyboard Controls
    // =====================================

    document.addEventListener("keydown", (e) => {

        if (!overlay.classList.contains("is-open")) return;

        if (e.key === "Escape") {
            close();
        }

        if (e.key === "Tab") {

            const elements = card.querySelectorAll(
                "button:not([disabled]), input:not([tabindex='-1']), textarea"
            );

            const visible = [...elements].filter(
                (el) => el.offsetParent !== null
            );

            const first = visible[0];
            const last = visible[visible.length - 1];

            if (!first || !last) return;

            if (e.shiftKey && document.activeElement === first) {
                e.preventDefault();
                last.focus();

            } else if (!e.shiftKey && document.activeElement === last) {
                e.preventDefault();
                first.focus();
            }
        }
    });

    // =====================================
    // Problem Type Selection
    // =====================================

    overlay.querySelectorAll(".sp-pill").forEach((pill) => {

        pill.addEventListener("click", () => {

            overlay.querySelectorAll(".sp-pill").forEach((item) => {
                item.setAttribute("aria-pressed", "false");
            });

            pill.setAttribute("aria-pressed", "true");

            type = pill.dataset.type;

        });

    });

    // =====================================
    // Character Counter
    // =====================================

    msg.addEventListener("input", () => {
        count.textContent = `${msg.value.length} / 1000`;
    });

    // =====================================
    // Form Submission
    // =====================================

    form.addEventListener("submit", async (e) => {

        e.preventDefault();

        err.textContent = "";

        msg.removeAttribute("aria-invalid");
        email.removeAttribute("aria-invalid");

        const text = msg.value.trim();
        const mail = email.value.trim();

        // Honeypot anti-spam
        if (hp.value.trim() !== "") {
            return;
        }

        // Validate Message
        if (text.length < 5) {

            msg.setAttribute("aria-invalid", "true");

            err.textContent =
                "Please describe the problem in a few words.";

            msg.focus();
            return;
        }

        // Validate Email
        if (
            mail &&
            !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(mail)
        ) {

            email.setAttribute("aria-invalid", "true");

            err.textContent =
                "That email doesn’t look right.";

            email.focus();
            return;
        }

        // Disable Button
        sendBtn.disabled = true;
        sendText.textContent = "Sending…";

        try {

            // Send Email
            await emailjs.send(
                SERVICE_ID,
                TEMPLATE_ID,
                {
                    name: "Website Support",
                    email: mail || "Not provided",
                    number: "Not provided",

                    message: `
Problem Type: ${type}

User Email: ${mail || "Not provided"}

Problem Description:
${text}
                    `
                }
            );

            // Success
            card.classList.add("is-done");

            form.reset();

            type = "Bug";

            overlay.querySelectorAll(".sp-pill").forEach((pill) => {

                pill.setAttribute(
                    "aria-pressed",
                    pill.dataset.type === "Bug" ? "true" : "false"
                );

            });

            count.textContent = "0 / 1000";

        } catch (error) {

            console.error("EmailJS Error:", error);

            err.textContent =
                "Couldn’t send. Check your connection and try again.";

        } finally {

            sendBtn.disabled = false;
            sendText.textContent = "Send message";

        }

    });

})();
