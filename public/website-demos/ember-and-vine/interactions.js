const settings = {
    "kind": "reservation",
    "prefix": "EV",
    "fields": [
        [
            "experience",
            "Experience",
            "select",
            [
                "Dinner reservation",
                "Chef tasting",
                "Private dining inquiry"
            ]
        ],
        [
            "date",
            "Date",
            "date"
        ],
        [
            "time",
            "Preferred time",
            "select",
            [
                "5:00 PM",
                "5:30 PM",
                "6:00 PM",
                "6:30 PM",
                "7:00 PM",
                "7:30 PM",
                "8:00 PM",
                "8:30 PM",
                "9:00 PM"
            ]
        ],
        [
            "guests",
            "Guests",
            "select",
            [
                "1",
                "2",
                "3",
                "4",
                "5",
                "6",
                "7",
                "8"
            ]
        ],
        [
            "name",
            "Full name",
            "text"
        ],
        [
            "email",
            "Email address",
            "email"
        ],
        [
            "note",
            "Occasion or special request (optional)",
            "textarea"
        ]
    ]
};
const conf = settings;
function dollar(n) { return "$" + Math.round(n).toLocaleString("en-US"); }
(() => {
    const root = document.getElementById("project-root");
    const dlg = document.getElementById("request-dialog");
    const track = document.getElementById("track-dialog");
    const form = document.getElementById("request-form");
    const status = document.getElementById("request-status");
    const message = document.getElementById("form-error");
    const submit = form.querySelector("button[type=submit]");
    const formFields = document.getElementById("form-fields");
    const title = document.getElementById("request-title");
    const defaultTitle = title.textContent;
    let cart = {};
    try {
        cart = JSON.parse(localStorage.getItem(conf.kind + "-cart") || "{}");
    }
    catch { }
    let freight = null;
    const safeCart = () => Object.entries(cart).filter(([id, qty]) => conf.products?.[id] && Number.isInteger(qty) && qty > 0 && qty <= 20);
    const showToast = (text) => { const t = document.getElementById("toast"); t.textContent = text; t.hidden = false; window.setTimeout(() => { t.hidden = true; }, 2200); };
    function syncCart() {
        if (conf.kind !== "order")
            return;
        try {
            localStorage.setItem(conf.kind + "-cart", JSON.stringify(cart));
        }
        catch { }
        const count = safeCart().reduce((sum, [, q]) => sum + q, 0);
        const badge = document.getElementById("bag-count");
        if (badge)
            badge.textContent = String(count);
        const content = document.getElementById("cart-list");
        content.replaceChildren();
        for (const [id, qty] of safeCart()) {
            const product = conf.products[id];
            const row = document.createElement("div");
            row.className = "cart-line";
            const details = document.createElement("div");
            const name = document.createElement("strong");
            name.textContent = product.name;
            const p = document.createElement("p");
            p.textContent = dollar(product.price) + " each";
            details.appendChild(name);
            details.appendChild(p);
            const controls = document.createElement("div");
            controls.className = "quantity";
            const minus = document.createElement("button");
            minus.type = "button";
            minus.dataset.qty = id;
            minus.dataset.change = "-1";
            minus.textContent = "−";
            minus.setAttribute("aria-label", "Remove one " + product.name);
            const n = document.createElement("span");
            n.textContent = String(qty);
            const plus = document.createElement("button");
            plus.type = "button";
            plus.dataset.qty = id;
            plus.dataset.change = "1";
            plus.textContent = "+";
            plus.setAttribute("aria-label", "Add one " + product.name);
            controls.appendChild(minus);
            controls.appendChild(n);
            controls.appendChild(plus);
            row.appendChild(details);
            row.appendChild(controls);
            content.appendChild(row);
        }
        const total = safeCart().reduce((sum, [id, q]) => sum + conf.products[id].price * q, 0);
        document.getElementById("cart-total").textContent = dollar(total);
        const pageCart = document.getElementById("page-cart-list");
        if (pageCart) {
            pageCart.innerHTML = safeCart().map(([id, qty]) => { const product = conf.products[id]; return `<div class="page-cart-row"><img src="/website-demos/ember-and-vine/assets/p-${id}.jpg" alt=""><div><strong>${product.name}</strong><p>${dollar(product.price)} each · ${dollar(product.price * qty)}</p></div><div class="quantity"><button type="button" data-qty="${id}" data-change="-1" aria-label="Remove one">−</button><span>${qty}</span><button type="button" data-qty="${id}" data-change="1" aria-label="Add one">+</button></div></div>`; }).join("");
        }
        const pageTotal = document.getElementById("page-cart-total");
        if (pageTotal)
            pageTotal.textContent = dollar(total);
        const pageEmpty = document.getElementById("page-cart-empty");
        if (pageEmpty)
            pageEmpty.hidden = count > 0;
        const checkout = document.getElementById("checkout-link");
        if (checkout) {
            checkout.setAttribute("aria-disabled", String(!count));
            if (count)
                checkout.setAttribute("href", "/website-demos/ember-and-vine/checkout.html");
            else
                checkout.removeAttribute("href");
        }
        formFields.hidden = count === 0;
        submit.disabled = count === 0;
        document.getElementById("cart-empty").hidden = count > 0;
    }
    function calcFreight() {
        const dist = document.getElementById("distance");
        if (!dist)
            return;
        const weight = document.getElementById("weight");
        const service = document.getElementById("service").value;
        const route = document.getElementById("route").value;
        const miles = Number(dist.value), lbs = Number(weight.value);
        const valid = Number.isFinite(miles) && miles >= 50 && miles <= 4000 && Number.isFinite(lbs) && lbs >= 1 && lbs <= 45000;
        const rate = service === "ftl" ? 2.1 : service === "express" ? 2.8 : .85;
        const estimate = valid ? Math.round((130 + miles * rate + lbs * (service === "ltl" ? .075 : .009)) * (route === "cross" ? 1.18 : 1)) : 0;
        freight = valid ? { miles, lbs, service, route, estimate } : null;
        document.getElementById("freight-total").textContent = valid ? dollar(estimate) : "—";
        const btn = document.querySelector("[data-freight-quote]");
        btn.disabled = !valid;
    }
    function calcTrip() {
        const el = document.getElementById("trip-estimate");
        if (!el)
            return;
        const trip = form.elements.namedItem("trip").value;
        const guests = Number(form.elements.namedItem("guests").value);
        const price = conf.tripPrices?.[trip];
        el.textContent = price ? "Indicative trip total: " + dollar(price * guests) + " CAD (before taxes)" : "Custom itinerary pricing on request.";
    }
    function open(value) {
        form.reset();
        form.hidden = false;
        status.hidden = true;
        message.textContent = "";
        title.textContent = defaultTitle;
        submit.disabled = false;
        for (const e of [...form.querySelectorAll('input[type=date]')]) {
            const now = new Date();
            e.min = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
        }
        if (value) {
            const selection = [...form.querySelectorAll("select")].find(s => [...s.options].some(o => o.value === value));
            if (selection)
                selection.value = value;
        }
        if (conf.kind === "order")
            syncCart();
        const freightEl = document.getElementById("freight-summary");
        if (freightEl) {
            freightEl.hidden = !freight;
            if (freight)
                freightEl.textContent = "Indicative estimate " + dollar(freight.estimate) + " USD · " + freight.miles + " mi · " + freight.lbs + " lb";
        }
        calcTrip();
        if (!dlg.open)
            dlg.showModal();
    }
    const click = (e) => {
        const t = e.target.closest("button,a[data-jump]");
        if (!t)
            return;
        const d = t.dataset;
        if ("menu" in d) {
            const nav = root.querySelector("nav");
            nav.classList.toggle("open");
            t.setAttribute("aria-expanded", String(nav.classList.contains("open")));
        }
        if ("open" in d)
            open();
        if (d.select)
            open(d.select);
        if (d.jump)
            document.getElementById(d.jump)?.scrollIntoView({ behavior: "smooth" });
        if ("close" in d) {
            t.closest("dialog")?.close();
        }
        if ("trackOpen" in d) {
            document.getElementById("track-form").reset();
            document.getElementById("track-result").textContent = "";
            track.showModal();
        }
        if (d.filter) {
            const group = t.closest(".filters");
            group.querySelectorAll("button").forEach(x => x.classList.toggle("active", x === t));
            root.querySelectorAll("[data-category]").forEach(x => { x.hidden = d.filter !== "all" && x.dataset.category !== d.filter; });
        }
        if (d.menuTab) {
            const group = t.closest(".filters");
            group.querySelectorAll("button").forEach(x => x.classList.toggle("active", x === t));
            root.querySelectorAll("[data-menu-content]").forEach(x => x.hidden = x.dataset.menuContent !== d.menuTab);
        }
        if (d.add) {
            const q = root.querySelector(`[data-product-qty="${d.add}"]`);
            cart[d.add] = Math.min(20, (cart[d.add] || 0) + (q ? Math.max(1, Number(q.value) || 1) : 1));
            syncCart();
            showToast(conf.products[d.add].name + " added to your bag");
        }
        if (d.photo) {
            const gallery = root.querySelector(".product-gallery > img");
            if (gallery)
                gallery.src = d.photo;
        }
        if (d.qty) {
            cart[d.qty] = Math.max(0, Math.min(20, (cart[d.qty] || 0) + Number(d.change)));
            syncCart();
        }
        if ("travelFilter" in d) {
            const season = document.getElementById("season").value;
            const activity = document.getElementById("activity").value;
            let available = 0;
            root.querySelectorAll("[data-season]").forEach(x => { x.hidden = (season !== "all" && x.dataset.season !== season) || (activity !== "all" && x.dataset.activity !== activity); if (!x.hidden)
                available++; });
            root.querySelector("[data-empty]").hidden = available > 0;
            document.getElementById("trips")?.scrollIntoView({ behavior: "smooth" });
        }
        if ("freightQuote" in d) {
            calcFreight();
            if (freight)
                open({ ltl: "Less than truckload", ftl: "Full truckload", express: "Expedited freight" }[freight.service]);
        }
    };
    const change = () => { calcFreight(); calcTrip(); };
    const tf = document.getElementById("track-form");
    const tr = document.getElementById("track-result");
    const contactForm = document.getElementById("contact-form");
    const noSubmit = "This is a local portfolio preview. No information has been sent or stored. Open the original private site from the project case study to try its request workflow.";
    function send(e) { e.preventDefault(); message.textContent = noSubmit; }
    function trackReq(e) { e.preventDefault(); tr.textContent = "Reference lookup is available in the original private site only. No request was made."; }
    function sendContact(e) { e.preventDefault(); const err = document.getElementById("contact-error"); if (err)
        err.textContent = noSubmit;
    else
        showToast(noSubmit); }
    contactForm?.addEventListener("submit", sendContact);
    const filter = new URLSearchParams(window.location.search).get("category");
    if (filter) {
        const filterButton = [...root.querySelectorAll("[data-filter]")].find(el => el.dataset.filter === filter);
        if (filterButton) {
            root.querySelectorAll("[data-filter]").forEach(x => x.classList.toggle("active", x === filterButton));
            root.querySelectorAll("[data-category]").forEach(x => { x.hidden = filter !== "all" && x.dataset.category !== filter; });
        }
    }
    root.addEventListener("click", click);
    root.addEventListener("input", change);
    root.addEventListener("change", change);
    form.addEventListener("submit", send);
    tf.addEventListener("submit", trackReq);
    syncCart();
    calcFreight();
})();
