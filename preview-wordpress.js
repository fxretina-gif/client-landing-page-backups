(() => {
    "use strict";

    const templates = new Map([...document.querySelectorAll("[data-preview-popup-template]")]
        .map(element => [element.dataset.previewPopupTemplate, element]));
    const dialogs = new Map();
    const tabWidgets = ".elementor-tabs, .elementor-accordion, .elementor-toggle, .eael-adv-accordion";
    let activeDialog;

    function getDialog(trigger) {
        const id = trigger.dataset.previewPopup;
        if (dialogs.has(id)) return dialogs.get(id);

        const dialog = document.createElement("dialog");
        dialog.className = "preview-wp-popup";
        dialog.id = "elementor-popup-modal-" + id;
        const template = templates.get(id);
        const heading = template?.querySelector("h1, h2, h3, h4")?.textContent.trim();
        dialog.setAttribute("aria-label", heading || "Form preview");

        const surface = document.createElement("div");
        surface.className = "dialog-widget-content";
        const message = document.createElement("div");
        message.className = "dialog-message";
        const close = document.createElement("button");
        close.className = "preview-wp-close";
        close.type = "button";
        close.setAttribute("aria-label", "Close popup");
        close.addEventListener("click", () => dialog.close());
        if (template) {
            template.hidden = false;
            message.append(template);
        } else {
            const notice = document.createElement("p");
            notice.className = "preview-wp-notice";
            notice.textContent = "This popup wasn't included in the original page's HTML. ";
            const live = document.createElement("a");
            live.href = document.body.dataset.previewWpOrigin;
            live.textContent = "Open the original page";
            notice.append(live);
            message.append(notice);
        }
        surface.append(close, message);
        dialog.append(surface);
        document.body.append(dialog);

        dialog.addEventListener("click", event => {
            if (event.target === dialog) dialog.close();
        });
        dialog.addEventListener("close", () => {
            if (dialog !== activeDialog) return;
            activeDialog = undefined;
            dialog.previewTrigger?.focus({ preventScroll: true });
        });
        dialogs.set(id, dialog);
        return dialog;
    }

    function setTab(trigger, panel, visible, alternate) {
        trigger.classList.toggle("elementor-active", visible);
        panel.classList.toggle("elementor-active", visible);
        trigger.setAttribute("aria-expanded", String(visible));
        if (trigger.matches(".eael-accordion-header")) {
            trigger.classList.toggle("active", visible);
            panel.classList.toggle("active", visible);
        }
        if (alternate) {
            alternate.classList.toggle("elementor-active", visible);
            alternate.setAttribute("aria-expanded", String(visible));
        }
        panel.hidden = !visible;
        panel.style.display = visible ? "block" : "none";
    }

    function toggleTab(trigger) {
        const widget = trigger.closest(tabWidgets);
        const panelId = trigger.getAttribute("aria-controls");
        const panel = document.getElementById(panelId);
        if (!widget || !panel) return;
        const tabs = widget.classList.contains("elementor-tabs");
        const next = tabs || (trigger.getAttribute("aria-expanded") !== "true"
            && !trigger.classList.contains("elementor-active"));
        for (const title of widget.querySelectorAll(".elementor-tab-title[aria-controls]")) {
            const id = title.getAttribute("aria-controls");
            if (id === panelId) setTab(trigger, panel, next, title === trigger ? null : title);
            else if (!widget.classList.contains("elementor-toggle")) {
                const other = document.getElementById(id);
                if (other) setTab(title, other, false);
            }
        }
    }

    function elementorCarouselOptions(settings) {
        const slides = Number(settings.slides_to_show || settings.slides_per_view) || 3;
        const step = Number(settings.slides_to_scroll) || 1;
        const gap = Number(settings.image_spacing_custom?.size ?? settings.space_between?.size) || 0;
        return {
            slidesPerView: Number(settings.slides_to_show_mobile || settings.slides_per_view_mobile) || 1,
            slidesPerGroup: Number(settings.slides_to_scroll_mobile) || 1,
            spaceBetween: Number(settings.image_spacing_custom_mobile?.size || settings.space_between_mobile?.size || gap),
            breakpoints: {
                768: {
                    slidesPerView: Number(settings.slides_to_show_tablet || settings.slides_per_view_tablet) || Math.min(slides, 2),
                    slidesPerGroup: Number(settings.slides_to_scroll_tablet) || 1,
                    spaceBetween: Number(settings.image_spacing_custom_tablet?.size || settings.space_between_tablet?.size || gap)
                },
                1025: { slidesPerView: slides, slidesPerGroup: step, spaceBetween: gap }
            },
            speed: settings.speed || 500,
            effect: settings.effect === "fade" ? "fade" : "slide",
            loop: settings.infinite === "yes" || settings.loop === "yes",
            autoplay: settings.autoplay === "yes" && {
                delay: settings.autoplay_speed || 5000,
                pauseOnMouseEnter: settings.pause_on_hover === "yes",
                disableOnInteraction: settings.pause_on_interaction === "yes"
            }
        };
    }

    function initializeCarousels() {
        if (typeof window.Swiper !== "function") return;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const selectors = ".bdt-static-carousel .swiper, .bdt-slider .swiper, .elementor-image-carousel-wrapper, .elementor-widget-testimonial-carousel .elementor-main-swiper";

        for (const container of document.querySelectorAll(selectors)) {
            const track = container.querySelector(":scope > .swiper-wrapper");
            if (container.swiper || !track?.children.length) continue;
            const bdt = container.closest(".bdt-static-carousel, .bdt-slider");
            const widget = container.closest("[data-widget_type]");
            const scope = bdt || widget;
            const settings = JSON.parse(scope?.dataset.settings || "{}");
            const options = bdt ? settings : elementorCarouselOptions(settings);
            const prevEl = scope?.querySelector(".bdt-navigation-prev, .elementor-swiper-button-prev");
            const nextEl = scope?.querySelector(".bdt-navigation-next, .elementor-swiper-button-next");
            const pagination = scope?.querySelector(".swiper-pagination");

            options.effect = options.effect === "carousel" ? "slide" : options.effect;
            options.navigation = prevEl && nextEl ? { prevEl, nextEl } : false;
            options.pagination = pagination ? { el: pagination, clickable: true } : false;
            options.scrollbar = false;
            options.watchSlidesProgress = true;
            if (reducedMotion) {
                options.autoplay = false;
                options.speed = 0;
            }
            new window.Swiper(container, options);
        }
    }

    function playVideo(link) {
        const video = document.createElement("iframe");
        video.src = "https://www.youtube-nocookie.com/embed/" + link.dataset.previewYoutube + "?autoplay=1";
        video.title = link.getAttribute("aria-label");
        video.allow = "autoplay; encrypted-media; picture-in-picture";
        video.allowFullscreen = true;
        video.referrerPolicy = "strict-origin-when-cross-origin";
        link.replaceWith(video);
        video.focus();
    }

    document.addEventListener("click", event => {
        const video = event.target.closest("[data-preview-youtube]");
        if (video && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey) {
            event.preventDefault();
            playVideo(video);
            return;
        }

        const trigger = event.target.closest("[data-preview-popup]");
        if (trigger) {
            event.preventDefault();
            event.stopImmediatePropagation();
            const dialog = getDialog(trigger);
            if (activeDialog && activeDialog !== dialog && activeDialog.open) activeDialog.close();
            dialog.previewTrigger = trigger;
            activeDialog = dialog;
            if (!dialog.open) dialog.showModal();
            return;
        }

        const tab = event.target.closest(".elementor-tab-title[aria-controls]");
        if (tab && tab.closest(tabWidgets)) {
            event.preventDefault();
            event.stopImmediatePropagation();
            toggleTab(tab);
        }
    }, true);

    document.addEventListener("keydown", event => {
        const tab = event.target.closest(".elementor-tab-title[aria-controls]");
        if (!tab?.closest(tabWidgets) || !["Enter", " "].includes(event.key) || tab.matches("a, button")) return;
        event.preventDefault();
        tab.click();
    });

    initializeCarousels();
})();
