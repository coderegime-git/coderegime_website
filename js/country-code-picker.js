/**
 * Code Regime - Searchable Country Code Picker
 * ---------------------------------------------
 * Lightweight, zero-dependency country dial-code selector with live search.
 * Public API: window.CRCountryPicker.attach(containerEl, options)
 */
(function (window, document) {
  'use strict';

  if (window.CRCountryPicker) return;

  var COUNTRIES = [
    { name: 'India', iso: 'IN', code: '+91', flag: '🇮🇳' },
    { name: 'United States', iso: 'US', code: '+1', flag: '🇺🇸' },
    { name: 'United Kingdom', iso: 'GB', code: '+44', flag: '🇬🇧' },
    { name: 'United Arab Emirates', iso: 'AE', code: '+971', flag: '🇦🇪' },
    { name: 'Canada', iso: 'CA', code: '+1', flag: '🇨🇦' },
    { name: 'Australia', iso: 'AU', code: '+61', flag: '🇦🇺' },
    { name: 'Singapore', iso: 'SG', code: '+65', flag: '🇸🇬' },
    { name: 'Germany', iso: 'DE', code: '+49', flag: '🇩🇪' },
    { name: 'France', iso: 'FR', code: '+33', flag: '🇫🇷' },
    { name: 'Netherlands', iso: 'NL', code: '+31', flag: '🇳🇱' },
    { name: 'Saudi Arabia', iso: 'SA', code: '+966', flag: '🇸🇦' },
    { name: 'Qatar', iso: 'QA', code: '+974', flag: '🇶🇦' },
    { name: 'Kuwait', iso: 'KW', code: '+965', flag: '🇰🇼' },
    { name: 'Oman', iso: 'OM', code: '+968', flag: '🇴🇲' },
    { name: 'Bahrain', iso: 'BH', code: '+973', flag: '🇧🇭' },
    { name: 'Malaysia', iso: 'MY', code: '+60', flag: '🇲🇾' },
    { name: 'Indonesia', iso: 'ID', code: '+62', flag: '🇮🇩' },
    { name: 'Philippines', iso: 'PH', code: '+63', flag: '🇵🇭' },
    { name: 'Thailand', iso: 'TH', code: '+66', flag: '🇹🇭' },
    { name: 'Vietnam', iso: 'VN', code: '+84', flag: '🇻🇳' },
    { name: 'Japan', iso: 'JP', code: '+81', flag: '🇯🇵' },
    { name: 'South Korea', iso: 'KR', code: '+82', flag: '🇰🇷' },
    { name: 'China', iso: 'CN', code: '+86', flag: '🇨🇳' },
    { name: 'Hong Kong', iso: 'HK', code: '+852', flag: '🇭🇰' },
    { name: 'Taiwan', iso: 'TW', code: '+886', flag: '🇹🇼' },
    { name: 'New Zealand', iso: 'NZ', code: '+64', flag: '🇳🇿' },
    { name: 'Ireland', iso: 'IE', code: '+353', flag: '🇮🇪' },
    { name: 'Switzerland', iso: 'CH', code: '+41', flag: '🇨🇭' },
    { name: 'Sweden', iso: 'SE', code: '+46', flag: '🇸🇪' },
    { name: 'Norway', iso: 'NO', code: '+47', flag: '🇳🇴' },
    { name: 'Denmark', iso: 'DK', code: '+45', flag: '🇩🇰' },
    { name: 'Finland', iso: 'FI', code: '+358', flag: '🇫🇮' },
    { name: 'Spain', iso: 'ES', code: '+34', flag: '🇪🇸' },
    { name: 'Italy', iso: 'IT', code: '+39', flag: '🇮🇹' },
    { name: 'Portugal', iso: 'PT', code: '+351', flag: '🇵🇹' },
    { name: 'Belgium', iso: 'BE', code: '+32', flag: '🇧🇪' },
    { name: 'Austria', iso: 'AT', code: '+43', flag: '🇦🇹' },
    { name: 'Poland', iso: 'PL', code: '+48', flag: '🇵🇱' },
    { name: 'Czech Republic', iso: 'CZ', code: '+420', flag: '🇨🇿' },
    { name: 'Greece', iso: 'GR', code: '+30', flag: '🇬🇷' },
    { name: 'Turkey', iso: 'TR', code: '+90', flag: '🇹🇷' },
    { name: 'Israel', iso: 'IL', code: '+972', flag: '🇮🇱' },
    { name: 'South Africa', iso: 'ZA', code: '+27', flag: '🇿🇦' },
    { name: 'Nigeria', iso: 'NG', code: '+234', flag: '🇳🇬' },
    { name: 'Kenya', iso: 'KE', code: '+254', flag: '🇰🇪' },
    { name: 'Egypt', iso: 'EG', code: '+20', flag: '🇪🇬' },
    { name: 'Morocco', iso: 'MA', code: '+212', flag: '🇲🇦' },
    { name: 'Brazil', iso: 'BR', code: '+55', flag: '🇧🇷' },
    { name: 'Mexico', iso: 'MX', code: '+52', flag: '🇲🇽' },
    { name: 'Argentina', iso: 'AR', code: '+54', flag: '🇦🇷' },
    { name: 'Colombia', iso: 'CO', code: '+57', flag: '🇨🇴' },
    { name: 'Chile', iso: 'CL', code: '+56', flag: '🇨🇱' },
    { name: 'Peru', iso: 'PE', code: '+51', flag: '🇵🇪' },
    { name: 'Bangladesh', iso: 'BD', code: '+880', flag: '🇧🇩' },
    { name: 'Pakistan', iso: 'PK', code: '+92', flag: '🇵🇰' },
    { name: 'Sri Lanka', iso: 'LK', code: '+94', flag: '🇱🇰' },
    { name: 'Nepal', iso: 'NP', code: '+977', flag: '🇳🇵' },
    { name: 'Russia', iso: 'RU', code: '+7', flag: '🇷🇺' },
    { name: 'Ukraine', iso: 'UA', code: '+380', flag: '🇺🇦' },
    { name: 'Romania', iso: 'RO', code: '+40', flag: '🇷🇴' }
  ];

  var STYLE_ID = 'cr-country-picker-styles';
  function injectStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent =
      '.cr-cp-wrap{position:relative;display:inline-flex;align-items:center;flex-shrink:0;}' +
      '.cr-cp-trigger{display:inline-flex;align-items:center;gap:5px;background:transparent;border:none;padding:2px 6px 2px 2px;cursor:pointer;font-family:inherit;font-size:12px;font-weight:600;color:#475569;user-select:none;line-height:1.2;}' +
      '.cr-cp-trigger:focus{outline:none;}' +
      '.cr-cp-flag{font-size:15px;line-height:1;}' +
      '.cr-cp-code{font-weight:600;color:#1e293b;}' +
      '.cr-cp-chevron{font-size:9px;color:#94a3b8;transition:transform .15s ease;}' +
      '.cr-cp-wrap.open .cr-cp-chevron{transform:rotate(180deg);}' +
      '.cr-cp-dropdown{position:absolute;top:calc(100% + 6px);left:0;width:250px;background:#ffffff;border:1px solid #e2e8f0;border-radius:10px;box-shadow:0 12px 30px rgba(15,23,42,.14);z-index:10050;display:none;overflow:hidden;}' +
      '.cr-cp-wrap.open .cr-cp-dropdown{display:block;}' +
      '.cr-cp-search-box{padding:8px;border-bottom:1px solid #f1f5f9;background:#f8fafc;}' +
      '.cr-cp-search{width:100%;box-sizing:border-box;border:1px solid #cbd5e1;border-radius:6px;padding:6px 9px;font-size:12px;color:#1e293b;background:#ffffff;outline:none;font-family:inherit;}' +
      '.cr-cp-search:focus{border-color:#093eb0;}' +
      '.cr-cp-list{max-height:190px;overflow-y:auto;margin:0;padding:4px 0;list-style:none;}' +
      '.cr-cp-item{display:flex;align-items:center;gap:8px;padding:7px 11px;font-size:12px;color:#1e293b;cursor:pointer;transition:background .12s ease;}' +
      '.cr-cp-item:hover,.cr-cp-item.active{background:#eff6ff;color:#093eb0;}' +
      '.cr-cp-item-name{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-align:left;}' +
      '.cr-cp-item-code{font-weight:600;color:#64748b;flex-shrink:0;}' +
      '.cr-cp-empty{padding:12px;text-align:center;font-size:12px;color:#94a3b8;}';
    (document.head || document.documentElement).appendChild(style);
  }

  function findCountry(isoOrCode) {
    var q = (isoOrCode || 'IN').toUpperCase();
    for (var i = 0; i < COUNTRIES.length; i++) {
      if (COUNTRIES[i].iso === q || COUNTRIES[i].code === q) return COUNTRIES[i];
    }
    return COUNTRIES[0];
  }

  function attach(containerEl, options) {
    if (!containerEl) return null;
    injectStyles();
    options = options || {};
    var selected = findCountry(options.defaultCountry || 'IN');

    containerEl.innerHTML = '';
    var wrap = document.createElement('div');
    wrap.className = 'cr-cp-wrap';

    var trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'cr-cp-trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    var flagSpan = document.createElement('span');
    flagSpan.className = 'cr-cp-flag';
    var codeSpan = document.createElement('span');
    codeSpan.className = 'cr-cp-code';
    var chev = document.createElement('i');
    chev.className = 'fas fa-chevron-down cr-cp-chevron';

    trigger.appendChild(flagSpan);
    trigger.appendChild(codeSpan);
    trigger.appendChild(chev);

    var dropdown = document.createElement('div');
    dropdown.className = 'cr-cp-dropdown';

    var searchBox = document.createElement('div');
    searchBox.className = 'cr-cp-search-box';
    var searchInput = document.createElement('input');
    searchInput.type = 'text';
    searchInput.className = 'cr-cp-search';
    searchInput.placeholder = 'Search country or code...';
    searchInput.setAttribute('aria-label', 'Search country code');
    searchBox.appendChild(searchInput);

    var list = document.createElement('ul');
    list.className = 'cr-cp-list';
    list.setAttribute('role', 'listbox');

    dropdown.appendChild(searchBox);
    dropdown.appendChild(list);
    wrap.appendChild(trigger);
    wrap.appendChild(dropdown);
    containerEl.appendChild(wrap);

    function updateTrigger() {
      flagSpan.textContent = selected.flag;
      codeSpan.textContent = selected.code;
      if (typeof options.onChange === 'function') {
        options.onChange(selected);
      }
    }

    function renderList(filter) {
      var q = (filter || '').trim().toLowerCase();
      list.innerHTML = '';
      var matches = COUNTRIES.filter(function (c) {
        if (!q) return true;
        return (
          c.name.toLowerCase().indexOf(q) !== -1 ||
          c.iso.toLowerCase().indexOf(q) !== -1 ||
          c.code.toLowerCase().indexOf(q) !== -1
        );
      });

      if (!matches.length) {
        var empty = document.createElement('li');
        empty.className = 'cr-cp-empty';
        empty.textContent = 'No matching country';
        list.appendChild(empty);
        return;
      }

      matches.forEach(function (c) {
        var li = document.createElement('li');
        li.className = 'cr-cp-item' + (c.iso === selected.iso ? ' active' : '');
        li.setAttribute('role', 'option');
        li.innerHTML =
          '<span class="cr-cp-flag">' + c.flag + '</span>' +
          '<span class="cr-cp-item-name">' + c.name + '</span>' +
          '<span class="cr-cp-item-code">' + c.code + '</span>';
        li.addEventListener('click', function (e) {
          e.stopPropagation();
          selected = c;
          updateTrigger();
          close();
        });
        list.appendChild(li);
      });
    }

    function open() {
      wrap.classList.add('open');
      trigger.setAttribute('aria-expanded', 'true');
      searchInput.value = '';
      renderList('');
      setTimeout(function () { searchInput.focus(); }, 10);
    }

    function close() {
      wrap.classList.remove('open');
      trigger.setAttribute('aria-expanded', 'false');
    }

    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      if (wrap.classList.contains('open')) close();
      else open();
    });

    searchInput.addEventListener('input', function () {
      renderList(searchInput.value);
    });

    searchInput.addEventListener('click', function (e) {
      e.stopPropagation();
    });

    dropdown.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        close();
        trigger.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (!wrap.contains(e.target)) close();
    });

    updateTrigger();

    return {
      getCountry: function () { return selected; },
      getDialCode: function () { return selected.code; },
      setCountry: function (isoOrCode) {
        selected = findCountry(isoOrCode);
        updateTrigger();
      }
    };
  }

  window.CRCountryPicker = {
    attach: attach,
    countries: COUNTRIES.slice()
  };
})(window, document);
