(() => {
    "use strict";

    const CART_KEY = "bitebox.cart.v1";
    const USERS_KEY = "bitebox.users.v1";
    const currency = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });

    function readJson(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch (error) {
            console.warn(`Could not read ${key} from local storage.`, error);
            return fallback;
        }
    }

    function writeJson(key, value) {
        localStorage.setItem(key, JSON.stringify(value));
    }

    function readCart() {
        const cart = readJson(CART_KEY, []);
        return Array.isArray(cart) ? cart.filter((item) =>
            item && typeof item.id === "string" && Number.isFinite(item.price) &&
            Number.isInteger(item.quantity) && item.quantity > 0
        ) : [];
    }

    function formatPrice(amount) {
        return `Rs. ${currency.format(amount)}`;
    }

    function updateCartCounts() {
        const count = readCart().reduce((sum, item) => sum + item.quantity, 0);
        document.querySelectorAll("[data-cart-count]").forEach((element) => {
            element.textContent = String(count);
            element.setAttribute("aria-label", `${count} items in cart`);
        });
    }

    function currentUser() {
        return window.BiteBoxAuth?.getCurrentUser() || null;
    }

    function updateAccountLinks() {
        const user = currentUser();
        document.querySelectorAll('nav a[href="login.html"]').forEach((link) => {
            if (user) {
                link.href = "#logout";
                link.dataset.logout = "";
                link.textContent = "Log out";
            }
        });
    }

    function showStatus(message, kind = "info") {
        const status = document.querySelector("[data-status]");
        if (!status) return;
        status.textContent = message;
        status.dataset.kind = kind;
    }

    function addToCart(button) {
        const id = button.dataset.productId;
        const name = button.dataset.productName;
        const price = Number(button.dataset.productPrice);
        if (!id || !name || !Number.isFinite(price) || price <= 0) return;

        const cart = readCart();
        const item = cart.find((entry) => entry.id === id);
        if (item) item.quantity += 1;
        else cart.push({ id, name, price, quantity: 1 });
        writeJson(CART_KEY, cart);
        updateCartCounts();

        const oldText = button.textContent;
        button.textContent = "Added";
        button.disabled = true;
        window.setTimeout(() => {
            button.textContent = oldText;
            button.disabled = false;
        }, 900);
        showStatus(`${name} added to your cart.`, "success");
    }

    function makeCell(text, className) {
        const cell = document.createElement("td");
        cell.textContent = text;
        if (className) cell.className = className;
        return cell;
    }

    function renderCart() {
        const container = document.querySelector("[data-cart-view]");
        if (!container) return;

        const cart = readCart();
        container.replaceChildren();
        if (cart.length === 0) {
            const empty = document.createElement("div");
            empty.className = "page-heading compact";
            const message = document.createElement("p");
            message.textContent = "Your cart is empty. Browse the menu to find something delicious.";
            const link = document.createElement("a");
            link.className = "primary-button button-link";
            link.href = "menu.html";
            link.textContent = "Browse the menu";
            empty.append(message, link);
            container.append(empty);
            return;
        }

        const table = document.createElement("table");
        table.className = "cart-table";
        const head = document.createElement("thead");
        const headRow = document.createElement("tr");
        ["Item", "Price", "Quantity", "Total", ""].forEach((label) => {
            const th = document.createElement("th");
            th.scope = "col";
            th.textContent = label;
            headRow.append(th);
        });
        head.append(headRow);

        const body = document.createElement("tbody");
        let total = 0;
        cart.forEach((item) => {
            const row = document.createElement("tr");
            const amount = item.price * item.quantity;
            total += amount;
            const itemCell = document.createElement("td");
            itemCell.className = "item";
            const image = document.createElement("img");
            image.className = "item-thumb";
            image.src = "images/Burger.png";
            image.alt = "";
            image.loading = "lazy";
            const itemName = document.createElement("span");
            itemName.textContent = item.name;
            itemCell.append(image, itemName);
            row.append(itemCell, makeCell(formatPrice(item.price)));

            const quantityCell = document.createElement("td");
            const controls = document.createElement("div");
            controls.className = "qty-box";
            const decrease = document.createElement("button");
            decrease.type = "button";
            decrease.textContent = "−";
            decrease.setAttribute("aria-label", `Decrease ${item.name} quantity`);
            decrease.dataset.cartAction = "decrease";
            decrease.dataset.productId = item.id;
            const quantity = document.createElement("span");
            quantity.textContent = String(item.quantity);
            const increase = document.createElement("button");
            increase.type = "button";
            increase.textContent = "+";
            increase.setAttribute("aria-label", `Increase ${item.name} quantity`);
            increase.dataset.cartAction = "increase";
            increase.dataset.productId = item.id;
            controls.append(decrease, quantity, increase);
            quantityCell.append(controls);
            row.append(quantityCell, makeCell(formatPrice(amount)));

            const actionCell = document.createElement("td");
            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "remove";
            remove.textContent = "Remove";
            remove.dataset.cartAction = "remove";
            remove.dataset.productId = item.id;
            actionCell.append(remove);
            row.append(actionCell);
            body.append(row);
        });

        const foot = document.createElement("tfoot");
        const footRow = document.createElement("tr");
        const totalLabel = makeCell("Grand total");
        totalLabel.colSpan = 3;
        totalLabel.className = "cart-total-label";
        const totalCell = makeCell(formatPrice(total));
        totalCell.dataset.cartTotal = "";
        const checkoutCell = document.createElement("td");
        const checkout = document.createElement("button");
        checkout.type = "button";
        checkout.className = "primary-button";
        checkout.textContent = "Checkout";
        checkout.dataset.checkout = "";
        checkoutCell.append(checkout);
        footRow.append(totalLabel, totalCell, checkoutCell);
        foot.append(footRow);
        table.append(head, body, foot);
        container.append(table);
    }

    function updateCart(action, id) {
        const cart = readCart();
        const item = cart.find((entry) => entry.id === id);
        if (!item) return;
        if (action === "increase") item.quantity += 1;
        if (action === "decrease") item.quantity -= 1;
        const next = action === "remove" || item.quantity <= 0
            ? cart.filter((entry) => entry.id !== id)
            : cart;
        writeJson(CART_KEY, next);
        updateCartCounts();
        renderCart();
    }

    function bytesToBase64(bytes) {
        let binary = "";
        bytes.forEach((byte) => { binary += String.fromCharCode(byte); });
        return btoa(binary);
    }

    function base64ToBytes(value) {
        return Uint8Array.from(atob(value), (character) => character.charCodeAt(0));
    }

    async function hashPassword(password, salt) {
        if (!window.crypto?.subtle) {
            throw new Error("Password protection is unavailable in this browser context. Open the site through localhost.");
        }
        const encoder = new TextEncoder();
        const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
        const bits = await crypto.subtle.deriveBits({
            name: "PBKDF2",
            salt,
            iterations: 120000,
            hash: "SHA-256"
        }, key, 256);
        return new Uint8Array(bits);
    }

    async function handleSignup(form) {
        const name = form.elements.name.value.trim();
        const email = form.elements.email.value.trim().toLowerCase();
        const password = form.elements.password.value;
        const confirm = form.elements.confirm.value;
        if (password !== confirm) {
            showStatus("The passwords do not match.", "error");
            form.elements.confirm.focus();
            return;
        }

        const users = readJson(USERS_KEY, []);
        if (users.some((user) => user.email === email)) {
            showStatus("An account with this email already exists. Please log in.", "error");
            return;
        }

        try {
            const salt = crypto.getRandomValues(new Uint8Array(16));
            const hash = await hashPassword(password, salt);
            users.push({ name, email, salt: bytesToBase64(salt), hash: bytesToBase64(hash) });
            writeJson(USERS_KEY, users);
            window.BiteBoxAuth.setCurrentUser({ name, email });
            window.location.href = "menu.html";
        } catch (error) {
            showStatus(error.message || "Could not create the account.", "error");
        }
    }

    async function handleLogin(form) {
        const email = form.elements.email.value.trim().toLowerCase();
        const password = form.elements.password.value;
        const users = readJson(USERS_KEY, []);
        const user = users.find((entry) => entry.email === email);
        if (!user) {
            showStatus("No account found for this email. Please sign up first.", "error");
            return;
        }

        try {
            const hash = await hashPassword(password, base64ToBytes(user.salt));
            if (bytesToBase64(hash) !== user.hash) {
                showStatus("That password is incorrect.", "error");
                return;
            }
            window.BiteBoxAuth.setCurrentUser({ name: user.name, email: user.email });
            window.location.href = "menu.html";
        } catch (error) {
            showStatus(error.message || "Could not log in.", "error");
        }
    }

    function handleCheckout() {
        const user = currentUser();
        if (!user) {
            window.location.href = "login.html";
            return;
        }
        if (!window.confirm("Place this demo order? No payment will be taken.")) return;
        localStorage.removeItem(CART_KEY);
        updateCartCounts();
        renderCart();
        showStatus("Demo order placed. Thanks for choosing BiteBox!", "success");
    }

    document.addEventListener("click", (event) => {
        const toggle = event.target.closest("[data-nav-toggle]");
        if (toggle) {
            const list = toggle.closest("nav")?.querySelector("ul");
            if (list) {
                const open = list.classList.toggle("open");
                toggle.setAttribute("aria-expanded", String(open));
            }
            return;
        }

        if (event.target.closest("[data-logout]")) {
            event.preventDefault();
            window.BiteBoxAuth.signOut();
            window.location.href = "index.html";
            return;
        }

        const addButton = event.target.closest("[data-add-to-cart]");
        if (addButton) {
            addToCart(addButton);
            return;
        }

        const cartButton = event.target.closest("[data-cart-action]");
        if (cartButton) {
            updateCart(cartButton.dataset.cartAction, cartButton.dataset.productId);
            return;
        }

        if (event.target.closest("[data-checkout]")) handleCheckout();
    });

    document.querySelector("[data-signup-form]")?.addEventListener("submit", (event) => {
        event.preventDefault();
        void handleSignup(event.currentTarget);
    });

    document.querySelector("[data-login-form]")?.addEventListener("submit", (event) => {
        event.preventDefault();
        void handleLogin(event.currentTarget);
    });

    updateCartCounts();
    updateAccountLinks();
    renderCart();
})();
