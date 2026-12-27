(function () {
  var form = document.getElementById("hire-form");
  if (!form) return;

  var urlInput = document.getElementById("x-url");
  var builtInput = document.getElementById("built");
  var whyInput = document.getElementById("why");
  var msg = document.getElementById("form-msg");
  var fallback = document.getElementById("fallback");
  var fallbackText = document.getElementById("fallback-text");
  var mailtoLink = document.getElementById("mailto-link");
  var copyBtn = document.getElementById("copy-btn");

  function show(text, isError) {
    msg.textContent = text;
    msg.className = isError ? "msg error" : "msg";
  }

  function hostOf(value) {
    try {
      return new URL(value).hostname.toLowerCase();
    } catch (e) {
      return "";
    }
  }

  function parseProfile(raw) {
    var value = (raw || "").trim();
    if (!value) {
      return { error: "enter an X profile URL." };
    }
    if (!/^https?:\/\//i.test(value)) {
      value = "https://" + value;
    }
    var host = hostOf(value);
    if (!host) {
      return { error: "enter a full URL, for example https://x.com/handle." };
    }
    if (host === "linkedin.com" || host.slice(-13) === ".linkedin.com") {
      return { error: "this form accepts an X profile URL. LinkedIn URLs are outside this process." };
    }
    if (host !== "x.com" && host !== "www.x.com" && host !== "twitter.com" && host !== "www.twitter.com" && host !== "mobile.twitter.com" && host !== "mobile.x.com") {
      return { error: "use an x.com or twitter.com profile URL." };
    }
    var path;
    try {
      path = new URL(value).pathname.replace(/\/+$/, "");
    } catch (e) {
      return { error: "enter a full URL, for example https://x.com/handle." };
    }
    var parts = path.split("/").filter(Boolean);
    if (parts.length !== 1) {
      return { error: "use a profile URL, for example https://x.com/handle." };
    }
    var handle = parts[0];
    if (!/^[A-Za-z0-9_]{1,15}$/.test(handle)) {
      return { error: "the X handle in that URL is not valid." };
    }
    return { handle: handle, url: "https://x.com/" + handle };
  }

  function buildBody(profile, built, why) {
    return [
      "X profile: " + profile.url,
      "",
      "what I built:",
      built,
      "",
      "why Conta:",
      why
    ].join("\n");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    fallback.classList.remove("show");

    var profile = parseProfile(urlInput.value);
    if (profile.error) {
      show(profile.error, true);
      urlInput.focus();
      return;
    }

    var built = (builtInput.value || "").trim();
    var why = (whyInput.value || "").trim();
    if (!built) {
      show("add a short note on what you built.", true);
      builtInput.focus();
      return;
    }
    if (!why) {
      show("add a short note on why Conta.", true);
      whyInput.focus();
      return;
    }

    var subject = "Conta application: @" + profile.handle;
    var body = buildBody(profile, built, why);
    var mailto = "mailto:team@conta.ooo?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(body);

    mailtoLink.setAttribute("href", mailto);
    fallbackText.value = "to: team@conta.ooo\nsubject: " + subject + "\n\n" + body;
    fallback.classList.add("show");
    show("the application is ready. open the email link, or copy the plain text below.", false);
    window.location.href = mailto;
  });

  copyBtn.addEventListener("click", function () {
    fallbackText.select();
    fallbackText.setSelectionRange(0, fallbackText.value.length);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(fallbackText.value).then(function () {
        show("plain text copied.", false);
      }).catch(function () {
        show("copy the plain text from the box.", false);
      });
    } else {
      show("copy the plain text from the box.", false);
    }
  });
})();
