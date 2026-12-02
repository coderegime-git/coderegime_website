/**
 * Code Regime - Shared Frontend Form Validation
 * ---------------------------------------------
 * Frontend-only email validation used by every active form on the site:
 *   F1 footer consultation popup, F2 Contact Us, F3 Careers application,
 *   F4 Hire Developer inquiry, F5 product demo modal,
 *   F6 Security Policy contact form, F7 blog newsletter.
 *
 * Public API (window.CRFormValidator):
 *   validateEmail(value)            -> { valid, value, email, domain, error }
 *   isDisposableDomain(domain)      -> boolean
 *   registerField(input, options)   -> wires blur/input validation on an email input
 *   validateField(input, options)   -> boolean, updates the inline error message
 *   showError(input, message)       / clearError(input)
 *   disposableDomains               -> array copy of the blocklist
 *
 * This file performs NO network requests and never calls a backend.
 */
(function (window, document) {
  'use strict';

  if (window.CRFormValidator) return; // already loaded

  /* ---------------------------------------------------------------------
   * Disposable / temporary email domains
   * Add new entries here (lowercase, no "@", no trailing dot). Sub-domains
   * of a listed domain are also blocked, e.g. inbox.mailinator.com.
   * ------------------------------------------------------------------- */
  var DISPOSABLE_DOMAINS = [
    '10minutemail.com', '10minutemail.net', '10minutemail.org', '10minutemail.co.uk',
    '20minutemail.com', '30minutemail.com', '1secmail.com', '1secmail.net', '1secmail.org',
    'guerrillamail.com', 'guerrillamail.net', 'guerrillamail.org', 'guerrillamail.biz',
    'guerrillamail.de', 'guerrillamailblock.com', 'sharklasers.com', 'grr.la', 'spam4.me',
    'mailinator.com', 'mailinator.net', 'mailinator.org', 'mailinator2.com', 'notmailinator.com',
    'reallymymail.com', 'yopmail.com', 'yopmail.fr', 'yopmail.net', 'cool.fr.nf',
    'jetable.org', 'jetable.fr.nf', 'nospam.ze.tc', 'nomail.xl.cx', 'mega.zik.dj',
    'speed.1s.fr', 'courriel.fr.nf', 'moncourrier.fr.nf', 'monemail.fr.nf', 'monmail.fr.nf',
    'tempmail.com', 'tempmail.net', 'tempmailo.com', 'temp-mail.org', 'temp-mail.io',
    'temp-mail.com', 'tempail.com', 'tempr.email', 'temporary-mail.net', 'temporaryemail.net',
    'throwawaymail.com', 'throwaway.email', 'trashmail.com', 'trashmail.net', 'trash-mail.com',
    'trash-mail.de', 'trashemail.de', 'maildrop.cc', 'mailnesia.com', 'fakeinbox.com',
    'fakeinbox.net', 'fakemailgenerator.com', 'generatedemail.com', 'getnada.com', 'nada.email',
    'dispostable.com', 'discard.email', 'discardmail.com', 'discardmail.de', 'mintemail.com',
    'mohmal.com', 'moakt.com', 'emailondeck.com', 'luxusmail.org', 'mvrht.net',
    'mailcatch.com', 'spamgourmet.com', 'spamgourmet.net', 'spamgourmet.org', 'spamfree24.org',
    'spamfree24.de', 'spamfree24.eu', 'spamfree24.info', 'spamfree24.net', 'spamfree24.com',
    'spam.la', 'spamdecoy.net', 'spamex.com', 'mailsac.com', 'mail-temp.com',
    'tempinbox.com', 'tempinbox.co.uk', 'tempemail.co', 'tempemail.com', 'tempemail.net',
    'burnermail.io', 'anonymousemail.me', 'mytemp.email', 'mytemp-mail.com', 'inboxkitten.com',
    'dropmail.me', 'mailpoof.com', 'mailforspam.com', 'emailfake.com', 'crazymailing.com',
    'getairmail.com', 'harakirimail.com', 'inboxalias.com', 'mailnull.com', 'spambox.us',
    'spamspot.com', 'thisisnotmyrealemail.com', 'throwam.com', 'tmail.ws', 'tmpmail.net',
    'tmpmail.org', 'wegwerfemail.de', 'wegwerfmail.de', 'wegwerfmail.net', 'wegwerfmail.org'
  ];

  // Normalised lookup set (built once).
  var DISPOSABLE_SET = Object.create(null);
  for (var i = 0; i < DISPOSABLE_DOMAINS.length; i++) {
    DISPOSABLE_SET[DISPOSABLE_DOMAINS[i]] = true;
  }

  /* ---------------------------------------------------------------------
   * Styling (injected once; no stylesheet files are modified)
   * ------------------------------------------------------------------- */
  var STYLE_ID = 'cr-validation-styles';
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent =
      '.cr-email-invalid{' +
        'border-color:#e5484d !important;' +
        'box-shadow:0 0 0 2px rgba(229,72,77,.14) !important;' +
        'outline:none !important;' +
      '}' +
      '.cr-field-error{' +
        'color:#e5484d;' +
        'font-size:12px;' +
        'line-height:1.45;' +
        'font-weight:500;' +
        'margin:6px 0 0;' +
        'padding:0;' +
        'display:block;' +
        'flex-basis:100%;' +
        'width:100%;' +
        'text-align:left;' +
        'clear:both;' +
      '}';
    (document.head || document.documentElement).appendChild(style);
  }

  /* ---------------------------------------------------------------------
   * Syntax validation
   * Deliberately permissive: accepts gmail/outlook/yahoo/hotmail, business
   * and custom domains, dotted local parts and plus-addressing. It rejects
   * malformed structure, multiple "@", whitespace, bad labels and bad TLDs.
   * ------------------------------------------------------------------- */
  var LOCAL_PART_RE = /^[A-Za-z0-9!#$%&'*+/=?^_`{|}~.-]+$/;
  var DOMAIN_LABEL_RE = /^[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?$/;
  var TLD_RE = /^(?:[A-Za-z]{2,24}|xn--[A-Za-z0-9-]{2,59})$/;

  function fail(error) {
    return { valid: false, value: '', email: '', domain: '', error: error };
  }

  function validateEmail(raw) {
    if (raw === null || raw === undefined) raw = '';
    var trimmed = String(raw).trim();

    if (!trimmed) {
      return fail('Please enter your email address.');
    }

    // Whitespace anywhere inside (including internal tabs/newlines).
    if (/\s/.test(trimmed)) {
      return fail('Email address cannot contain spaces.');
    }

    var atCount = trimmed.split('@').length - 1;
    if (atCount === 0) {
      return fail('Email address must include an "@" symbol (e.g. name@company.com).');
    }
    if (atCount > 1) {
      return fail('Email address can only contain one "@" symbol.');
    }

    var parts = trimmed.split('@');
    var local = parts[0];
    var domain = parts[1];

    if (!local) {
      return fail('Please enter the part before the "@" symbol.');
    }
    if (!domain) {
      return fail('Please enter a domain after the "@" symbol (e.g. company.com).');
    }
    if (local.length > 64) {
      return fail('The part before "@" is too long (maximum 64 characters).');
    }
    if (!LOCAL_PART_RE.test(local)) {
      return fail('Email address contains invalid characters.');
    }
    if (local.charAt(0) === '.' || local.charAt(local.length - 1) === '.' || local.indexOf('..') !== -1) {
      return fail('Email address has an invalid dot placement before "@".');
    }

    var domainLower = domain.toLowerCase();
    if (domainLower.length > 253) {
      return fail('Email domain is too long.');
    }
    if (domainLower.charAt(0) === '.' || domainLower.charAt(domainLower.length - 1) === '.' || domainLower.indexOf('..') !== -1) {
      return fail('Email domain structure is invalid.');
    }

    var labels = domainLower.split('.');
    if (labels.length < 2) {
      return fail('Please include a valid top-level domain (e.g. .com, .in, .org).');
    }
    for (var l = 0; l < labels.length; l++) {
      if (!DOMAIN_LABEL_RE.test(labels[l])) {
        return fail('Email domain "' + labels[l] + '" is invalid.');
      }
    }

    var tld = labels[labels.length - 1];
    if (!TLD_RE.test(tld)) {
      return fail('Please enter a valid top-level domain (e.g. .com, .in, .org).');
    }
    if (labels[labels.length - 2].length < 1) {
      return fail('Email domain structure is invalid.');
    }

    if (isDisposableDomain(domainLower)) {
      return fail('Disposable or temporary email addresses are not accepted. Please use a permanent email address.');
    }

    var normalized = (local + '@' + domainLower);
    return { valid: true, value: normalized, email: normalized, domain: domainLower, error: '' };
  }

  function isDisposableDomain(domain) {
    if (!domain) return false;
    var d = String(domain).trim().toLowerCase().replace(/\.+$/, '');
    if (DISPOSABLE_SET[d]) return true;
    // Block sub-domains of known disposable providers (inbox.mailinator.com).
    var segments = d.split('.');
    for (var i = 1; i < segments.length; i++) {
      if (DISPOSABLE_SET[segments.slice(i).join('.')]) return true;
    }
    return false;
  }

  /* ---------------------------------------------------------------------
   * Inline error UI
   * ------------------------------------------------------------------- */
  var WRAPPER_SELECTOR =
    '.form-group, .hd-form-group, .modal-form-group, .cp-field, .field-group, .form-field';

  function getErrorElement(input) {
    var id = input.getAttribute('data-cr-error-id');
    if (id) {
      var existing = document.getElementById(id);
      if (existing) return existing;
    }
    var wrapper = input.closest ? input.closest(WRAPPER_SELECTOR) : null;
    var anchor = wrapper || input;
    var el = document.createElement('div');
    el.className = 'cr-field-error';
    el.setAttribute('role', 'alert');
    el.id = 'cr-error-' + Math.random().toString(36).slice(2, 9);
    input.setAttribute('data-cr-error-id', el.id);
    if (anchor.parentNode) {
      anchor.parentNode.insertBefore(el, anchor.nextSibling);
    } else {
      return null;
    }
    return el;
  }

  function showError(input, message) {
    if (!input) return;
    injectStyles();
    var el = getErrorElement(input);
    if (el) {
      el.textContent = message;
      el.style.display = 'block';
    }
    input.classList.add('cr-email-invalid');
    input.setAttribute('aria-invalid', 'true');
    if (el) input.setAttribute('aria-describedby', el.id);
  }

  function clearError(input) {
    if (!input) return;
    var el = getErrorElement(input);
    if (el) {
      el.textContent = '';
      el.style.display = 'none';
    }
    input.classList.remove('cr-email-invalid');
    input.removeAttribute('aria-invalid');
  }

  function validateField(input, options) {
    if (!input) return false;
    var opts = options || {};
    var result = validateEmail(input.value);
    var required = opts.required !== false;

    if (!required && !String(input.value || '').trim()) {
      clearError(input);
      return true;
    }
    if (result.valid) {
      clearError(input);
      return true;
    }
    showError(input, result.error);
    return false;
  }

  /**
   * Wire an email input so it validates on blur and clears while corrected.
   */
  function registerField(input, options) {
    if (!input || input.getAttribute('data-cr-bound') === '1') return;
    input.setAttribute('data-cr-bound', '1');
    injectStyles();

    input.addEventListener('blur', function () {
      validateField(input, options);
    });

    input.addEventListener('input', function () {
      if (!input.classList.contains('cr-email-invalid')) return;
      if (validateEmail(input.value).valid) clearError(input);
    });
  }

  window.CRFormValidator = {
    version: '1.0.0',
    validateEmail: validateEmail,
    isDisposableDomain: isDisposableDomain,
    registerField: registerField,
    validateField: validateField,
    showError: showError,
    clearError: clearError,
    disposableDomains: DISPOSABLE_DOMAINS.slice()
  };
})(window, document);
