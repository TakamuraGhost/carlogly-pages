// CarLogly web page "Delete account" (Google Play: account deletion
// outside the app). No third-party code. The page talks only to the
// project's Supabase with the public anon key: it signs in with the email
// and password typed here and calls delete_my_account(), the same server
// function the app uses. The password is never stored or sent anywhere
// else; the short web session ends with the account.
(function () {
  "use strict";

  var SUPPORT = "carlogly.support@gmail.com";
  var PLAY = "https://play.google.com/store/account/subscriptions";
  var APPLE = "https://apps.apple.com/account/subscriptions";

  var T = {
    ru: {
      title: "Удаление аккаунта CarLogly",
      intro: "Здесь можно удалить аккаунт CarLogly и данные, сохранённые на нашем сервере. Проще всего это сделать в приложении: «Ещё» → «Аккаунт и синхронизация» → «Удалить аккаунт».",
      deletedH: "Что удаляется сразу",
      deleted: ["аккаунт и адрес почты;", "все записи, сохранённые в облаке для синхронизации (автомобили, расходы, обслуживание, поездки и другие);", "список ваших телефонов и выбор основного автомобиля;", "связь обращений в поддержку с аккаунтом, ваш контакт и технические сведения в них."],
      keptH: "Что остаётся и сколько хранится",
      kept: ["данные на ваших телефонах: остаются в приложении без аккаунта, пока вы не удалите их там или не удалите приложение;", "запись о покупке подписки — без связи с вами, пока подписка действует, и ещё 12 месяцев (возвраты и споры с магазином);", "текст обращений в поддержку — без имени и контакта, до 24 месяцев;", "отметка о выполненном удалении — без почты, 12 месяцев;", "резервные копии сервера, если они есть, — до 7 дней."],
      subH: "Подписка CarLogly PRO",
      sub: "Удаление аккаунта не отменяет подписку в магазине. Отмените её сами: ",
      subOr: " или ",
      play: "Google Play",
      apple: "App Store",
      formH: "Удалить аккаунт",
      email: "Почта аккаунта",
      password: "Пароль",
      agree: "Я понимаю, что аккаунт и данные в облаке будут удалены без возможности восстановления.",
      button: "Удалить аккаунт навсегда",
      forgot: "Не помните пароль? В приложении нажмите «Войти» → «Забыли пароль?». Если войти не получается, напишите с почты аккаунта на ",
      needAgree: "Поставьте отметку, что вы понимаете последствия.",
      wrong: "Неверная почта или пароль.",
      unconfirmed: "Почта этого аккаунта не подтверждена. Подтвердите её по ссылке из письма или напишите в поддержку.",
      many: "Слишком много попыток. Попробуйте позже.",
      failed: "Не удалось удалить аккаунт. Ничего не удалено. Попробуйте позже или напишите в поддержку.",
      network: "Нет связи. Ничего не удалено. Проверьте интернет и попробуйте снова.",
      done: "Аккаунт и данные на сервере удалены. На телефонах приложение продолжит работать без аккаунта. Не забудьте отменить подписку в магазине, если она была."
    },
    uk: {
      title: "Видалення акаунта CarLogly",
      intro: "Тут можна видалити акаунт CarLogly і дані, збережені на нашому сервері. Найпростіше зробити це в застосунку: «Ще» → «Акаунт і синхронізація» → «Видалити акаунт».",
      deletedH: "Що видаляється одразу",
      deleted: ["акаунт і адреса пошти;", "усі записи, збережені в хмарі для синхронізації (автомобілі, витрати, обслуговування, поїздки та інші);", "список ваших телефонів і вибір основного автомобіля;", "зв’язок звернень у підтримку з акаунтом, ваш контакт і технічні відомості в них."],
      keptH: "Що залишається і скільки зберігається",
      kept: ["дані на ваших телефонах: залишаються в застосунку без акаунта, доки ви не видалите їх там або не видалите застосунок;", "запис про покупку підписки — без зв’язку з вами, доки підписка діє, і ще 12 місяців (повернення та спори з магазином);", "текст звернень у підтримку — без імені й контакту, до 24 місяців;", "позначка про виконане видалення — без пошти, 12 місяців;", "резервні копії сервера, якщо вони є, — до 7 днів."],
      subH: "Підписка CarLogly PRO",
      sub: "Видалення акаунта не скасовує підписку в магазині. Скасуйте її самі: ",
      subOr: " або ",
      play: "Google Play",
      apple: "App Store",
      formH: "Видалити акаунт",
      email: "Пошта акаунта",
      password: "Пароль",
      agree: "Я розумію, що акаунт і дані в хмарі буде видалено без можливості відновлення.",
      button: "Видалити акаунт назавжди",
      forgot: "Не пам’ятаєте пароль? У застосунку натисніть «Увійти» → «Забули пароль?». Якщо увійти не вдається, напишіть із пошти акаунта на ",
      needAgree: "Поставте позначку, що ви розумієте наслідки.",
      wrong: "Неправильна пошта або пароль.",
      unconfirmed: "Пошту цього акаунта не підтверджено. Підтвердьте її за посиланням із листа або напишіть у підтримку.",
      many: "Забагато спроб. Спробуйте пізніше.",
      failed: "Не вдалося видалити акаунт. Нічого не видалено. Спробуйте пізніше або напишіть у підтримку.",
      network: "Немає зв’язку. Нічого не видалено. Перевірте інтернет і спробуйте знову.",
      done: "Акаунт і дані на сервері видалено. На телефонах застосунок працюватиме без акаунта. Не забудьте скасувати підписку в магазині, якщо вона була."
    },
    en: {
      title: "Delete your CarLogly account",
      intro: "Here you can delete your CarLogly account and the data stored on our server. The easiest way is in the app: More → Account and sync → Delete account.",
      deletedH: "Deleted at once",
      deleted: ["the account and its email address;", "all records stored in the cloud for sync (vehicles, expenses, service, trips and others);", "the list of your phones and the choice of the main vehicle;", "the link of support messages to the account, your contact and technical details in them."],
      keptH: "What stays and for how long",
      kept: ["data on your phones: it stays in the app without an account until you delete it there or remove the app;", "the record of a subscription purchase, without any link to you, while the subscription runs and 12 more months (refunds and store disputes);", "the text of support messages, without name or contact, up to 24 months;", "a note that the deletion was done, without the email, 12 months;", "server backups, if any, up to 7 days."],
      subH: "CarLogly PRO subscription",
      sub: "Deleting the account does not cancel the store subscription. Cancel it yourself: ",
      subOr: " or ",
      play: "Google Play",
      apple: "App Store",
      formH: "Delete account",
      email: "Account email",
      password: "Password",
      agree: "I understand that the account and the cloud data will be deleted and cannot be restored.",
      button: "Delete account permanently",
      forgot: "Forgot the password? In the app tap Sign in → Forgot password?. If you cannot sign in, write from the account email to ",
      needAgree: "Tick the box to confirm you understand the result.",
      wrong: "Wrong email or password.",
      unconfirmed: "The email of this account is not confirmed. Confirm it with the link from the email or write to support.",
      many: "Too many attempts. Try again later.",
      failed: "The account could not be deleted. Nothing was deleted. Try again later or write to support.",
      network: "No connection. Nothing was deleted. Check the internet and try again.",
      done: "The account and the data on the server are deleted. On your phones the app keeps working without an account. Remember to cancel the store subscription if you had one."
    }
  };
  var lang = (navigator.language || "en").slice(0, 2).toLowerCase();
  var t = T[lang] || T.en;
  document.documentElement.lang = T[lang] ? lang : "en";
  document.title = t.title;

  function $(id) { return document.getElementById(id); }
  function el(tag, text) {
    var e = document.createElement(tag);
    if (text) { e.textContent = text; }
    return e;
  }
  function link(href, text) {
    var a = el("a", text);
    a.href = href;
    a.rel = "noopener noreferrer";
    return a;
  }
  function list(items) {
    var ul = el("ul");
    items.forEach(function (i) { ul.appendChild(el("li", i)); });
    return ul;
  }

  $("title").textContent = t.title;
  var info = $("info");
  info.appendChild(el("p", t.intro));
  info.appendChild(el("h2", t.deletedH));
  info.appendChild(list(t.deleted));
  info.appendChild(el("h2", t.keptH));
  info.appendChild(list(t.kept));
  info.appendChild(el("h2", t.subH));
  var sub = el("p", t.sub);
  sub.appendChild(link(PLAY, t.play));
  sub.appendChild(document.createTextNode(t.subOr));
  sub.appendChild(link(APPLE, t.apple));
  sub.appendChild(document.createTextNode("."));
  info.appendChild(sub);
  info.appendChild(el("h2", t.formH));
  var forgot = el("p", t.forgot);
  forgot.appendChild(link("mailto:" + SUPPORT, SUPPORT));
  forgot.appendChild(document.createTextNode("."));
  info.appendChild(forgot);

  var cfg = window.CARLOGLY || {};
  var form = $("form");
  $("lEmail").textContent = t.email;
  $("lPassword").textContent = t.password;
  $("lAgree").textContent = t.agree;
  $("delete").textContent = t.button;
  form.hidden = false;

  function fail(text) {
    $("error").textContent = text;
    $("delete").disabled = false;
  }

  form.addEventListener("submit", function (ev) {
    ev.preventDefault();
    $("error").textContent = "";
    if (!$("agree").checked) { fail(t.needAgree); return; }
    var email = $("email").value.trim();
    var password = $("password").value;
    $("delete").disabled = true;
    fetch(cfg.supabaseUrl + "/auth/v1/token?grant_type=password", {
      method: "POST",
      headers: { "apikey": cfg.anonKey, "Content-Type": "application/json" },
      body: JSON.stringify({ email: email, password: password }),
      credentials: "omit",
      referrerPolicy: "no-referrer"
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (b) {
        if (r.ok && b.access_token) { return removeAccount(b.access_token); }
        var code = (b && (b.error_code || b.code || b.error)) || "";
        if (code === "email_not_confirmed") { fail(t.unconfirmed); }
        else if (r.status === 429 || code === "over_request_rate_limit") { fail(t.many); }
        else if (r.status === 400 || code === "invalid_credentials" || code === "invalid_grant") { fail(t.wrong); }
        else { fail(t.failed); }
      });
    }).catch(function () { fail(t.network); });
  });

  function removeAccount(token) {
    return fetch(cfg.supabaseUrl + "/rest/v1/rpc/delete_my_account", {
      method: "POST",
      headers: {
        "apikey": cfg.anonKey,
        "Authorization": "Bearer " + token,
        "Content-Type": "application/json"
      },
      body: "{}",
      credentials: "omit",
      referrerPolicy: "no-referrer"
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (b) {
        if (r.ok && b && b.deleted === true) {
          $("password").value = "";
          form.hidden = true;
          $("message").textContent = t.done;
          return;
        }
        fail(t.failed);
      });
    }).catch(function () { fail(t.network); });
  }
})();
