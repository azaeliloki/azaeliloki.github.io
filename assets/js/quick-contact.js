/* The five-mode quote form (form[data-qf]): Translation / Transcription / Interpreting /
   Training / For an organisation. Used on /contact/, /fr/contact/ and the home pages'
   closing section (Phase 1 step 4, 30 Nov 2026; five modes since 10 Dec 2026).
   script.js leaves it alone (its .cf-form loops skip [data-qf]).

   Without this script the form still works: every panel shows, and the browser posts
   all fields to Web3Forms. With it, only the chosen mode's panels show; the other
   panels are disabled, so their fields are neither validated nor sent. A panel can
   serve several modes: data-mode="translation transcription" (deadline and upload).

   Mode can be set three ways:
   - the radio buttons;
   - ?mode=translation|transcription|interpreting|training|organisation in the URL
     (corporate, the old name, still opens the organisation panel), with
     &doc= (document type), &type= (organisation type), &need= (organisation need) and &goal= (training
     goal), matched against each option's data-key; unknown values are ignored;
   - any link carrying data-quote-mode (same page).

   The email and the WhatsApp message carry only the fields that were filled in,
   each under its label, in the page's language. When the visitor came from a guide,
   the email and the quote events also name that guide.

   Events go through window.siteEvent, which sends nothing without analytics consent:
   - quote_mode_select, when the visitor changes mode;
   - quote_form_start, at the first interaction, with the mode;
   - quote_submit, by mode;
   - contact_form_submit, which already existed and is kept so the history stays
     continuous. */
(function () {
  var MODES = ['translation', 'transcription', 'interpreting', 'training', 'organisation'];
  var ALIAS = { corporate: 'organisation' };
  var SUBJECT = {
    translation: 'Translation quote request',
    transcription: 'Transcription quote request',
    interpreting: 'Interpreting request',
    training: 'Training enquiry',
    organisation: 'Organisation proposal request'
  };
  var WA = 'https://wa.me/22879716258?text=';
  var forms = document.querySelectorAll('form[data-qf]');
  if (!forms.length) return;
  var fr = document.documentElement.lang === 'fr';

  function track(name, params) {
    try { if (typeof window.siteEvent === 'function') window.siteEvent(name, params); } catch (e) {}
  }
  function each(list, fn) { Array.prototype.forEach.call(list, fn); }
  function modesOf(el) { return (el.getAttribute('data-mode') || '').split(/\s+/); }
  function normalise(mode) { return ALIAS[mode] || mode; }
  /* The label a field shows, without "(optional)"; a checkbox or radio group is named by its legend. */
  function labelText(el) {
    var src = (el.type === 'checkbox' || el.type === 'radio') ? el.closest('fieldset').querySelector('legend')
      : (el.id && document.querySelector('label[for="' + el.id + '"]'));
    var t = src ? src.textContent : el.name;
    return t.replace(/\((optional|facultatif)\)/i, '').replace(/\s+/g, ' ').trim();
  }

  each(forms, function (form) {
    var box = form.querySelector('.cf-error');
    var ok = form.querySelector('.cf-success');
    var button = form.querySelector('.cf-submit');
    var wa = form.querySelector('.qf-wa');
    var docType = form.querySelector('#qf-doc-type');
    var spoken = form.querySelector('#qf-spoken');
    var back = form.querySelector('#qf-back');
    var orgType = form.querySelector('#qf-org-type');
    var stampOption = back ? back.querySelector('option[data-stamp-only]') : null;
    var fileStep = form.querySelector('.qf-file');
    var started = false;

    function currentMode() {
      var r = form.querySelector('input[name="mode"]:checked');
      return r ? r.value : 'translation';
    }
    function modeLabel(mode) {
      var lab = form.querySelector('label[for="qf-mode-' + mode + '"]');
      return lab ? lab.textContent.trim() : mode;
    }
    /* The bilingual version under the stamp is offered only for a French or English
       recording: nothing may suggest that a national-language transcript is sworn. */
    function applyStamp() {
      if (!back || !stampOption) return;
      var opt = spoken && spoken.options[spoken.selectedIndex];
      var allowed = !!(opt && opt.hasAttribute('data-stamp'));
      if (allowed && !stampOption.parentNode) back.appendChild(stampOption);
      if (!allowed && stampOption.parentNode) {
        if (stampOption.selected) back.value = '';
        back.removeChild(stampOption);
      }
    }
    /* A file of several documents: two more short questions, shown for that choice only. */
    function applyDoc() {
      if (!fileStep || !docType) return;
      var opt = docType.options[docType.selectedIndex];
      var on = !!opt && opt.getAttribute('data-key') === fileStep.getAttribute('data-doc');
      fileStep.hidden = !on;
      fileStep.disabled = !on;
    }
    /* Organisations see the plan that usually fits their type. */
    function applyOrgStep() {
      var key = '';
      if (orgType && orgType.selectedIndex > 0) key = orgType.options[orgType.selectedIndex].getAttribute('data-key') || '';
      var on = currentMode() === 'organisation';
      each(form.querySelectorAll('.qf-step[data-type]'), function (p) {
        p.hidden = !on || p.getAttribute('data-type').split(/\s+/).indexOf(key) === -1;
      });
    }
    function applyMode(mode) {
      each(form.querySelectorAll('.qf-panel'), function (p) {
        var on = modesOf(p).indexOf(mode) !== -1;
        p.hidden = !on;
        p.disabled = !on;
      });
      each(form.querySelectorAll('.qf-only, .qf-step:not([data-type]), .qf-next'), function (p) {
        p.hidden = modesOf(p).indexOf(mode) === -1;
      });
      applyOrgStep();
      var l = button.getAttribute('data-label-' + mode);
      if (l) button.textContent = l;
    }
    function setMode(mode, focus) {
      mode = normalise(mode);
      if (MODES.indexOf(mode) === -1) return false;
      var r = form.querySelector('#qf-mode-' + mode);
      if (!r) return false;
      r.checked = true;
      applyMode(mode);
      if (focus) r.focus({ preventScroll: true });
      return true;
    }
    /* Picks the option whose data-key matches; anything else is ignored. */
    function preselect(select, key) {
      if (!select || !key) return;
      each(select.options, function (o, n) {
        if (o.getAttribute('data-key') === key) select.selectedIndex = n;
      });
    }

    var params = new URLSearchParams(location.search);
    if (!setMode(params.get('mode') || '')) setMode(currentMode());
    preselect(docType, params.get('doc'));
    preselect(orgType, params.get('type'));
    preselect(form.querySelector('#qf-need'), params.get('need'));
    preselect(form.querySelector('#qf-goal'), params.get('goal'));
    applyDoc();
    applyStamp();
    applyOrgStep();

    form.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === 'mode') {
        applyMode(t.value);
        track('quote_mode_select', { mode: t.value, page: location.pathname });
      } else if (t === docType) {
        applyDoc();
        /* "Audio or video recording" belongs to the Transcription panel. The fields
           already filled in stay: the deadline and the upload are shared, the rest
           is kept (only disabled) in case the visitor comes back. */
        var opt = docType.options[docType.selectedIndex];
        var to = opt && opt.getAttribute('data-switch');
        if (to && setMode(to)) {
          track('quote_mode_select', { mode: to, page: location.pathname, from: 'document_type' });
          var first = form.querySelector('.qf-panel[data-mode="' + to + '"] .cf-input, .qf-panel[data-mode="' + to + '"] .cf-select');
          if (first) first.focus();
        }
      } else if (t === spoken) {
        applyStamp();
      } else if (t === orgType) {
        applyOrgStep();
      }
    });
    function onStart() {
      if (started) return;
      started = true;
      track('quote_form_start', { mode: currentMode(), page: location.pathname });
    }
    form.addEventListener('focusin', onStart);
    form.addEventListener('input', onStart);

    /* Links that open the form in a given mode. The link's own #quote-intake
       does the scrolling (script.js offsets it below the header); the radio
       gets focus once the scroll has started, without a second jump. */
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('a[data-quote-mode]') : null;
      if (!a) return;
      setMode(a.getAttribute('data-quote-mode'));
      setTimeout(function () { setMode(a.getAttribute('data-quote-mode'), true); }, 450);
    });

    /* The guide the visitor came from, if any: only its address on this site, never another site's. */
    var guide = '';
    try {
      var from = document.referrer ? new URL(document.referrer) : null;
      if (from && from.host === location.host && /\/guides\//.test(from.pathname)) guide = from.pathname;
    } catch (e) {}
    function withGuide(params) { if (guide) params.guide = guide; return params; }

    function fields() {
      var out = [];
      each(form.elements, function (el) {
        if (!el.name || el.disabled || el.closest('fieldset[disabled]')) return;
        if (/^(access_key|subject|from_name|website|consent|mode)$/.test(el.name)) return;
        if ((el.type === 'checkbox' || el.type === 'radio') && !el.checked) return;
        var v = (el.value || '').trim();
        if (!v) return;
        var prev = out.filter(function (f) { return f.key === el.name; })[0];
        if (prev) prev.value += ', ' + v;
        else out.push({ key: el.name, label: labelText(el), value: v });
      });
      return out;
    }

    if (wa) {
      wa.addEventListener('click', function () {
        var lines = [(fr ? 'Bonjour Azaël, ' : 'Hello Azaël, ') + (fr ? 'demande : ' : 'request: ') + modeLabel(currentMode())];
        fields().forEach(function (f) { lines.push(f.label + (fr ? ' : ' : ': ') + f.value); });
        wa.href = WA + encodeURIComponent(lines.join('\n'));
        track('quote_whatsapp', withGuide({ mode: currentMode(), page: location.pathname }));
      });
    }

    function clearError(el) {
      el.removeAttribute('aria-invalid');
      if (el.getAttribute('aria-describedby') === box.id) el.removeAttribute('aria-describedby');
    }
    function showError(el, msg) {
      box.textContent = msg;
      box.style.display = 'block';
      el.setAttribute('aria-invalid', 'true');
      if (!el.getAttribute('aria-describedby')) el.setAttribute('aria-describedby', box.id);
      el.focus();
    }
    function firstProblem() {
      var name = form.querySelector('#cf-name');
      var email = form.querySelector('#cf-email');
      var consent = form.querySelector('#cf-consent');
      [name, email, consent].forEach(clearError);
      if (!name.value.trim()) return [name, fr ? 'Indiquez votre nom.' : 'Please enter your name.'];
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.value.trim())) return [email, fr ? 'Indiquez une adresse électronique valide.' : 'Please enter a valid email address.'];
      if (!consent.checked) return [consent, fr ? 'Cochez la case pour que je puisse vous répondre.' : 'Please tick the box so that I can reply to you.'];
      return null;
    }

    /* The email: name and email keep their keys (Web3Forms replies to "email");
       every other field is sent under the label the visitor saw. */
    function payloadFor(mode) {
      var payload = {
        access_key: form.querySelector('[name="access_key"]').value,
        subject: SUBJECT[mode] + ' — Azaël Iloki Website',
        from_name: 'Website Contact Form'
      };
      payload[fr ? 'Demande' : 'Request'] = modeLabel(mode);
      fields().forEach(function (f) {
        if (f.key === 'name' || f.key === 'email') payload[f.key] = f.value;
        else payload[f.label] = f.value;
      });
      payload.page = location.pathname;
      if (guide) payload[fr ? 'Guide consulté' : 'Came from the guide'] = guide;
      payload.consent = 'yes';
      return payload;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var hp = form.querySelector('#cf-website');
      if (hp && hp.value.trim()) return;
      box.style.display = 'none';
      ok.style.display = 'none';
      var problem = firstProblem();
      if (problem) { showError(problem[0], problem[1]); return; }
      var mode = currentMode();
      var payload = payloadFor(mode);
      button.disabled = true;
      fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload)
      }).then(function (res) { return res.json(); }).then(function (data) {
        if (!data.success) throw new Error(data.message || 'Submit failed');
        form.reset();
        setMode(mode);
        applyDoc();
        applyStamp();
        applyOrgStep();
        ok.style.display = 'block';
        ok.focus({ preventScroll: false });
        track('quote_submit', withGuide({ mode: mode, page: location.pathname }));
        track('contact_form_submit', withGuide({ type: 'website', mode: mode, page: location.pathname }));
      }).catch(function () {
        box.textContent = fr
          ? 'L’envoi a échoué. Réessayez, ou écrivez-moi sur WhatsApp — votre message n’est pas perdu.'
          : 'Sending failed. Try again, or message me on WhatsApp — your message is not lost.';
        box.style.display = 'block';
      }).then(function () {
        button.disabled = false;
      });
    });
  });
})();
