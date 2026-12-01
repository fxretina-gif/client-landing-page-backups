(() => {
    "use strict";

    function showTestResult() {
        const host = document.querySelector("dialog[open]") || document.body;
        if (!host) return;
        let status = document.getElementById("backup-form-test-result");
        if (!status) {
            status = document.createElement("div");
            status.id = "backup-form-test-result";
            status.setAttribute("role", "status");
            status.setAttribute("aria-live", "polite");
            Object.assign(status.style, {
                position: "fixed",
                right: "16px",
                bottom: "16px",
                zIndex: "2147483647",
                width: "min(360px, calc(100% - 32px))",
                padding: "15px 16px",
                borderRadius: "8px",
                color: "#fff",
                background: "#183e32",
                font: "15px/1.45 system-ui, sans-serif",
                boxShadow: "0 4px 18px rgba(0, 0, 0, .25)"
            });
        }
        if (status.parentNode !== host) host.append(status);
        status.textContent = "Form test passed. No data was sent.";
    }

    function testForm(form) {
        if (!(form instanceof HTMLFormElement) || !form.reportValidity()) return;
        showTestResult();
    }

    document.addEventListener("submit", (event) => {
        event.preventDefault();
        event.stopImmediatePropagation();
        testForm(event.target);
    }, true);

    HTMLFormElement.prototype.submit = function () {
        testForm(this);
    };

    const staticFetch = window.fetch.bind(window);
    window.fetch = (input, options) => {
        const method = String(options?.method ?? input?.method ?? "GET").toUpperCase();
        if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
            return staticFetch(input, options);
        }
        showTestResult();
        return Promise.resolve(new Response(JSON.stringify({
            success: true,
            ok: true,
            status: "success",
            preview: true,
            message: "Test submission only. No data was sent."
        }), {status: 200, headers: {"Content-Type": "application/json"}}));
    };

    if ("sendBeacon" in navigator) navigator.sendBeacon = () => false;
})();
