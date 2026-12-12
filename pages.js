// CarLogly web pages: "email confirmed" and "new password".
// No third-party code. The page talks only to the project's Supabase Auth
// with the public anon key. Tokens from the link are read once from the
// address fragment, removed from the address bar at once, never stored and
// never sent anywhere else.
(function () {
  "use strict";

  var T = {
    ru: {
      confirmed: "Почта подтверждена. Вернитесь в приложение CarLogly и нажмите «Я подтвердил».",
      expired: "Ссылка устарела или уже использована. Запросите новое письмо в приложении CarLogly.",
      plain: "Эта страница открывается по ссылке из письма CarLogly.",
      setNew: "Задайте новый пароль для CarLogly.",
      p1: "Новый пароль (не короче 8 символов)",
      p2: "Повторите пароль",
      save: "Сохранить пароль",
      short: "Пароль должен быть не короче 8 символов.",
      differ: "Пароли не совпадают.",
      weak: "Пароль слишком простой. Придумайте другой.",
      failed: "Не удалось сохранить пароль. Запросите новое письмо в приложении CarLogly.",
      network: "Нет связи. Проверьте интернет и попробуйте снова.",
      done: "Пароль изменён. Вернитесь в приложение CarLogly и войдите с новым паролем."
    },
    uk: {
      confirmed: "Пошту підтверджено. Поверніться в застосунок CarLogly й натисніть «Я підтвердив».",
      expired: "Посилання застаріло або вже використане. Запросіть новий лист у застосунку CarLogly.",
      plain: "Ця сторінка відкривається за посиланням із листа CarLogly.",
      setNew: "Задайте новий пароль для CarLogly.",
      p1: "Новий пароль (щонайменше 8 символів)",
      p2: "Повторіть пароль",
      save: "Зберегти пароль",
      short: "Пароль має бути щонайменше 8 символів.",
      differ: "Паролі не збігаються.",
      weak: "Пароль занадто простий. Придумайте інший.",
      failed: "Не вдалося зберегти пароль. Запросіть новий лист у застосунку CarLogly.",
      network: "Немає зв’язку. Перевірте інтернет і спробуйте знову.",
      done: "Пароль змінено. Поверніться в застосунок CarLogly й увійдіть із новим паролем."
    },
    en: {
      confirmed: "Your email is confirmed. Go back to the CarLogly app and tap \"I have confirmed\".",
      expired: "The link has expired or was already used. Request a new email in the CarLogly app.",
      plain: "This page opens from a link in a CarLogly email.",
      setNew: "Set a new password for CarLogly.",
      p1: "New password (at least 8 characters)",
      p2: "Repeat the password",
      save: "Save password",
      short: "The password must have at least 8 characters.",
      differ: "The passwords do not match.",
      weak: "The password is too simple. Choose another one.",
      failed: "The password could not be saved. Request a new email in the CarLogly app.",
      network: "No connection. Check the internet and try again.",
      done: "Your password was changed. Go back to the CarLogly app and sign in with it."
    }
  };
  var lang = (navigator.language || "en").slice(0, 2).toLowerCase();
  var t = T[lang] || T.en;
  document.documentElement.lang = T[lang] ? lang : "en";

  function $(id) { return document.getElementById(id); }
  function say(text) { $("message").textContent = text; }

  // Read the fragment once and remove it from the address bar and history.
  var params = {};
  var hash = window.location.hash.replace(/^#/, "");
  hash.split("&").forEach(function (pair) {
    var i = pair.indexOf("=");
    if (i > 0) {
      params[decodeURIComponent(pair.slice(0, i))] =
        decodeURIComponent(pair.slice(i + 1).replace(/\+/g, " "));
    }
  });
  if (hash) {
    history.replaceState(null, "", window.location.pathname);
  }

  var cfg = window.CARLOGLY || {};
  var page = document.body.getAttribute("data-page");

  if (params.error || params.error_code) {
    say(t.expired);
    return;
  }

  // A recovery link that came to the start page goes to the form.
  if (page === "confirm") {
    if (params.type === "recovery" && params.access_token) {
      say(t.setNew);
      showReset(params.access_token);
      return;
    }
    say(params.type === "signup" || params.type === "email_change" ||
        params.access_token ? t.confirmed : t.plain);
    return;
  }

  // page === "reset": only a real recovery link is accepted.
  if (params.type !== "recovery" || !params.access_token) {
    say(params.access_token ? t.expired : t.plain);
    return;
  }
  say(t.setNew);
  showReset(params.access_token);

  function showReset(token) {
    var form = $("form");
    if (!form) {
      window.location.replace("reset.html#" + hash);
      return;
    }
    $("l1").textContent = t.p1;
    $("l2").textContent = t.p2;
    $("save").textContent = t.save;
    form.hidden = false;
    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var p1 = $("p1").value;
      var p2 = $("p2").value;
      $("error").textContent = "";
      if (p1.length < 8) { $("error").textContent = t.short; return; }
      if (p1 !== p2) { $("error").textContent = t.differ; return; }
      $("save").disabled = true;
      fetch(cfg.supabaseUrl + "/auth/v1/user", {
        method: "PUT",
        headers: {
          "apikey": cfg.anonKey,
          "Authorization": "Bearer " + token,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({ password: p1 }),
        credentials: "omit",
        referrerPolicy: "no-referrer"
      }).then(function (r) {
        if (r.ok) {
          // End this short web session; the app signs in on its own.
          fetch(cfg.supabaseUrl + "/auth/v1/logout?scope=local", {
            method: "POST",
            headers: { "apikey": cfg.anonKey, "Authorization": "Bearer " + token },
            credentials: "omit"
          }).catch(function () {});
          token = null;
          form.hidden = true;
          say(t.done);
          return;
        }
        return r.json().catch(function () { return {}; }).then(function (b) {
          $("save").disabled = false;
          var code = (b && (b.error_code || b.code)) || "";
          if (code === "weak_password") {
            $("error").textContent = t.weak;
          } else if (r.status === 401 || r.status === 403) {
            form.hidden = true;
            say(t.expired);
          } else {
            $("error").textContent = t.failed;
          }
        });
      }).catch(function () {
        $("save").disabled = false;
        $("error").textContent = t.network;
      });
    });
  }
})();
