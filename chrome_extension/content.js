/* Tone Neuron Gmail Compose Assistant (Manifest V3 Content Script) */
(function () {
  const BANNER_ID = "tn-gmail-banner";

  function localFallbackAnalyze(text) {
    const risky = /\b(terrible|stupid|useless|fix it immediately|idiot|ridiculous|awful|eod)\b/i.test(text);
    return {
      risk_level: risky ? "high" : "low",
      risk_score: risky ? 78 : 12,
      tone_classification: risky ? "Potentially Harsh / Urgent" : "Clear",
      rewrites: {
        Professional: "I noticed some areas that could be improved. Could you please review them and share an updated version?"
      }
    };
  }

  function ensureBanner(composeEl) {
    let banner = document.getElementById(BANNER_ID);
    if (!banner) {
      banner = document.createElement("div");
      banner.id = BANNER_ID;
      banner.className = "tn-banner";
      composeEl.parentElement?.appendChild(banner);
    }
    return banner;
  }

  async function scanCompose(composeEl) {
    const text = (composeEl.innerText || composeEl.value || "").trim();
    if (!text) return;
    chrome.runtime.sendMessage({ type: "ANALYZE_DRAFT", text }, (resp) => {
      const data = resp?.ok ? resp.data : localFallbackAnalyze(text);
      const banner = ensureBanner(composeEl);
      banner.dataset.risk = data.risk_level;
      banner.innerHTML = `
        <strong>Tone Neuron (${data.risk_level.toUpperCase()} · ${data.risk_score}/100):</strong> ${data.tone_classification}
        ${data.risk_level !== "low" ? `<div class="tn-suggest">${data.rewrites?.Professional || ""}</div><button type="button" class="tn-apply">Apply Rewrite</button>` : ""}
      `;
      const btn = banner.querySelector(".tn-apply");
      if (btn) {
        btn.onclick = () => {
          if ("value" in composeEl) composeEl.value = data.rewrites.Professional;
          else composeEl.innerText = data.rewrites.Professional;
        };
      }
    });
  }

  let timer;
  document.addEventListener("input", (e) => {
    const target = e.target;
    if (target.matches?.('[aria-label="Message Body"], [role="textbox"]')) {
      clearTimeout(timer);
      timer = setTimeout(() => scanCompose(target), 600);
    }
  });
})();
