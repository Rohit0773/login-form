(() => {
  const glassCard = document.getElementById("glass-card");
  const tabSwitcher = document.querySelector(".tab-switcher");
  const tabLogin = document.getElementById("tab-login");
  const tabRegister = document.getElementById("tab-register");
  const panelLogin = document.getElementById("panel-login");
  const panelRegister = document.getElementById("panel-register");

  const authHeading = document.getElementById("auth-heading");
  const authSubtitle = document.getElementById("auth-subtitle");
  const switchPrompt = document.getElementById("switch-prompt");

  const toast = document.getElementById("toast");
  const toastIcon = document.getElementById("toast-icon");
  const toastMessage = document.getElementById("toast-message");

  const forgotModal = document.getElementById("forgot-modal");
  const forgotBtn = document.getElementById("forgot-password-btn");
  const modalClose = document.getElementById("modal-close");
  const forgotForm = document.getElementById("forgot-form");

  let toastTimer = null;

  /* -------------------------------------------------------
     Ambient Card Pointer Glow
     ------------------------------------------------------- */
  glassCard.addEventListener("pointermove", (event) => {
    const rect = glassCard.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    glassCard.style.setProperty("--mouse-x", `${x.toFixed(2)}%`);
    glassCard.style.setProperty("--mouse-y", `${y.toFixed(2)}%`);
  });

  /* -------------------------------------------------------
     Toast Notification Helper
     ------------------------------------------------------- */
  function showToast(message, type = "info") {
    const icons = {
      success:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.3 2.3 4.8-5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      error:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M12 8v4.5M12 16h.01" stroke-linecap="round"/></svg>',
      info:
        '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01" stroke-linecap="round"/></svg>',
    };

    toast.className = `toast ${type} visible`;
    toastIcon.innerHTML = icons[type] || icons.info;
    toastMessage.textContent = message;

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("visible");
    }, 3400);
  }

  /* -------------------------------------------------------
     Mode Switching (Sign In <-> Create Account)
     ------------------------------------------------------- */
  function switchMode(mode) {
    const isRegister = mode === "register";

    tabSwitcher.dataset.active = mode;
    tabLogin.classList.toggle("active", !isRegister);
    tabRegister.classList.toggle("active", isRegister);
    tabLogin.setAttribute("aria-selected", String(!isRegister));
    tabRegister.setAttribute("aria-selected", String(isRegister));

    panelLogin.hidden = isRegister;
    panelRegister.hidden = !isRegister;

    authHeading.textContent = isRegister ? "Create an account" : "Welcome back";
    authSubtitle.textContent = isRegister
      ? "Join Lumora in seconds and start building"
      : "Sign in to continue to your workspace";

    switchPrompt.innerHTML = isRegister
      ? 'Already have an account? <button type="button" class="text-link strong" id="switch-mode-link">Sign in</button>'
      : 'Don\'t have an account? <button type="button" class="text-link strong" id="switch-mode-link">Sign up free</button>';

    document
      .getElementById("switch-mode-link")
      .addEventListener("click", () => switchMode(isRegister ? "login" : "register"));

    clearFormErrors(isRegister ? panelRegister : panelLogin);
  }

  tabLogin.addEventListener("click", () => switchMode("login"));
  tabRegister.addEventListener("click", () => switchMode("register"));
  document
    .getElementById("switch-mode-link")
    .addEventListener("click", () => switchMode("register"));

  /* -------------------------------------------------------
     Password Show / Hide Toggle
     ------------------------------------------------------- */
  document.querySelectorAll(".toggle-password").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.target);
      if (!target) return;
      const isVisible = target.type === "text";
      target.type = isVisible ? "password" : "text";
      btn.setAttribute("aria-pressed", String(!isVisible));
      btn.setAttribute("aria-label", isVisible ? "Show password" : "Hide password");
    });
  });

  /* -------------------------------------------------------
     Password Strength Meter
     ------------------------------------------------------- */
  const regPassword = document.getElementById("reg-password");
  const strengthMeter = document.getElementById("strength-meter");
  const strengthText = document.getElementById("strength-text");

  function evaluateStrength(value) {
    let score = 0;
    if (value.length >= 8) score++;
    if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^A-Za-z0-9]/.test(value)) score++;
    return score;
  }

  regPassword.addEventListener("input", () => {
    const val = regPassword.value;
    if (!val) {
      strengthMeter.classList.remove("visible");
      strengthMeter.removeAttribute("data-level");
      strengthText.textContent = "";
      return;
    }

    const level = Math.max(1, evaluateStrength(val));
    const labels = ["", "Weak", "Fair", "Good", "Strong"];
    strengthMeter.classList.add("visible");
    strengthMeter.dataset.level = String(level);
    strengthText.textContent = labels[level];
  });

  /* -------------------------------------------------------
     Validation Helpers
     ------------------------------------------------------- */
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  function setFieldError(inputEl, errorEl, message) {
    const group = inputEl.closest(".input-group") || inputEl.closest(".form-options");
    if (message) {
      group?.classList.add("has-error");
      errorEl.textContent = message;
      return false;
    }
    group?.classList.remove("has-error");
    errorEl.textContent = "";
    return true;
  }

  function clearFormErrors(form) {
    form.querySelectorAll(".has-error").forEach((el) => el.classList.remove("has-error"));
    form.querySelectorAll(".error-msg").forEach((el) => {
      el.textContent = "";
    });
  }

  function attachLiveClear(inputEl, errorEl) {
    inputEl.addEventListener("input", () => setFieldError(inputEl, errorEl, ""));
  }

  function simulateSubmit(button, callback) {
    button.disabled = true;
    button.classList.add("loading");
    setTimeout(() => {
      button.disabled = false;
      button.classList.remove("loading");
      callback();
    }, 950);
  }

  /* -------------------------------------------------------
     Login Form Submission
     ------------------------------------------------------- */
  const loginEmail = document.getElementById("login-email");
  const loginPassword = document.getElementById("login-password");
  const loginEmailErr = document.getElementById("login-email-error");
  const loginPasswordErr = document.getElementById("login-password-error");
  const loginSubmit = document.getElementById("login-submit");

  attachLiveClear(loginEmail, loginEmailErr);
  attachLiveClear(loginPassword, loginPasswordErr);

  panelLogin.addEventListener("submit", (event) => {
    event.preventDefault();
    let valid = true;

    const email = loginEmail.value.trim();
    if (!email) {
      valid = setFieldError(loginEmail, loginEmailErr, "Email address is required.");
    } else if (!EMAIL_REGEX.test(email)) {
      valid = setFieldError(loginEmail, loginEmailErr, "Enter a valid email address.");
    }

    if (!loginPassword.value) {
      valid =
        setFieldError(loginPassword, loginPasswordErr, "Password is required.") && valid;
    } else if (loginPassword.value.length < 6) {
      valid =
        setFieldError(
          loginPassword,
          loginPasswordErr,
          "Password must be at least 6 characters."
        ) && valid;
    }

    if (!valid) return;

    simulateSubmit(loginSubmit, () => {
      showToast(`Signed in as ${email}`, "success");
      panelLogin.reset();
    });
  });

  /* -------------------------------------------------------
     Register Form Submission
     ------------------------------------------------------- */
  const regName = document.getElementById("reg-name");
  const regEmail = document.getElementById("reg-email");
  const regConfirm = document.getElementById("reg-confirm");
  const acceptTerms = document.getElementById("accept-terms");

  const regNameErr = document.getElementById("reg-name-error");
  const regEmailErr = document.getElementById("reg-email-error");
  const regPasswordErr = document.getElementById("reg-password-error");
  const regConfirmErr = document.getElementById("reg-confirm-error");
  const regTermsErr = document.getElementById("reg-terms-error");
  const regSubmit = document.getElementById("reg-submit");

  attachLiveClear(regName, regNameErr);
  attachLiveClear(regEmail, regEmailErr);
  attachLiveClear(regPassword, regPasswordErr);
  attachLiveClear(regConfirm, regConfirmErr);
  acceptTerms.addEventListener("change", () =>
    setFieldError(acceptTerms, regTermsErr, "")
  );

  panelRegister.addEventListener("submit", (event) => {
    event.preventDefault();
    let valid = true;

    const name = regName.value.trim();
    const email = regEmail.value.trim();

    if (name.length < 2) {
      valid = setFieldError(regName, regNameErr, "Please enter your full name.") && valid;
    }

    if (!email) {
      valid = setFieldError(regEmail, regEmailErr, "Email address is required.") && valid;
    } else if (!EMAIL_REGEX.test(email)) {
      valid = setFieldError(regEmail, regEmailErr, "Enter a valid email address.") && valid;
    }

    if (regPassword.value.length < 8) {
      valid =
        setFieldError(
          regPassword,
          regPasswordErr,
          "Use at least 8 characters for your password."
        ) && valid;
    }

    if (!regConfirm.value) {
      valid =
        setFieldError(regConfirm, regConfirmErr, "Please confirm your password.") && valid;
    } else if (regConfirm.value !== regPassword.value) {
      valid =
        setFieldError(regConfirm, regConfirmErr, "Passwords do not match.") && valid;
    }

    if (!acceptTerms.checked) {
      valid =
        setFieldError(
          acceptTerms,
          regTermsErr,
          "You must agree to the terms to continue."
        ) && valid;
    }

    if (!valid) return;

    simulateSubmit(regSubmit, () => {
      showToast(`Welcome, ${name}! Your account has been created.`, "success");
      panelRegister.reset();
      strengthMeter.classList.remove("visible");
      strengthMeter.removeAttribute("data-level");
      strengthText.textContent = "";
      switchMode("login");
    });
  });

  /* -------------------------------------------------------
     Terms & Privacy Links
     ------------------------------------------------------- */
  document.querySelectorAll(".inline-link").forEach((link) => {
    link.addEventListener("click", (event) => {
      event.preventDefault();
      showToast(`${link.textContent.trim()} preview is not configured in this demo.`, "info");
    });
  });

  /* -------------------------------------------------------
     Social Auth Buttons
     ------------------------------------------------------- */
  document.querySelectorAll(".social-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      showToast(`Continuing with ${btn.dataset.provider}...`, "info");
    });
  });

  /* -------------------------------------------------------
     Forgot Password Modal
     ------------------------------------------------------- */
  const resetEmail = document.getElementById("reset-email");
  const resetEmailErr = document.getElementById("reset-email-error");
  attachLiveClear(resetEmail, resetEmailErr);

  function openModal() {
    forgotModal.hidden = false;
    forgotModal.setAttribute("aria-hidden", "false");
    resetEmail.value = loginEmail.value.trim();
    setTimeout(() => resetEmail.focus(), 50);
  }

  function closeModal() {
    forgotModal.hidden = true;
    forgotModal.setAttribute("aria-hidden", "true");
    clearFormErrors(forgotForm);
  }

  forgotBtn.addEventListener("click", openModal);
  modalClose.addEventListener("click", closeModal);
  forgotModal.addEventListener("click", (event) => {
    if (event.target === forgotModal) closeModal();
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !forgotModal.hidden) closeModal();
  });

  forgotForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const email = resetEmail.value.trim();
    if (!email || !EMAIL_REGEX.test(email)) {
      setFieldError(resetEmail, resetEmailErr, "Enter a valid email address.");
      return;
    }

    const btn = forgotForm.querySelector(".submit-btn");
    simulateSubmit(btn, () => {
      closeModal();
      showToast(`Password reset link sent to ${email}`, "success");
    });
  });
})();
