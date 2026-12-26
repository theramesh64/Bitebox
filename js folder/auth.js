(() => {
    "use strict";

    const SESSION_KEY = "bitebox.currentUser.v1";

    function getCurrentUser() {
        try {
            return JSON.parse(sessionStorage.getItem(SESSION_KEY) || "null");
        } catch (error) {
            sessionStorage.removeItem(SESSION_KEY);
            return null;
        }
    }

    function setCurrentUser(user) {
        sessionStorage.setItem(SESSION_KEY, JSON.stringify(user));
    }

    function signOut() {
        sessionStorage.removeItem(SESSION_KEY);
    }

    window.BiteBoxAuth = Object.freeze({ getCurrentUser, setCurrentUser, signOut });
})();
