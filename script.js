/* Carrio Motors interactions and JSON-backed content. */
$(function () {
  const dataPath = "data/";
  const $nav = $("#site-nav");
  const $navCollapse = $("#mainNav");
  const $backToTop = $("#back-to-top");
  const $navLinks = $(".navbar .nav-link");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let carRequest = null;
  let searchTimer = null;

  function updateClock() {
    $("#live-clock").text(new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit"
    }).format(new Date()));
  }
  updateClock();
  window.setInterval(updateClock, 1000);
  $("#current-year").text(new Date().getFullYear());

  const visitKey = "carrioMotorsVisitCount";
  let visits = Number.parseInt(localStorage.getItem(visitKey) || "0", 10);
  if (!Number.isFinite(visits) || visits < 0) visits = 0;
  visits += 1;
  localStorage.setItem(visitKey, String(visits));
  $("#visitor-count").text(new Intl.NumberFormat().format(visits));

  function updateScrollState() {
    const scrollY = window.scrollY;
    $nav.toggleClass("scrolled", scrollY > 35);
    $backToTop.toggleClass("visible", scrollY > 500);
  }
  updateScrollState();
  $(window).on("scroll", updateScrollState);

  function scrollToTarget(target) {
    const $target = $(target);
    if (!$target.length) return;
    const offset = $nav.outerHeight() || 76;
    $("html, body").stop().animate(
      { scrollTop: Math.max(0, $target.offset().top - offset + 1) },
      reducedMotion ? 0 : 650
    );
  }

  $('a[href^="#"]').on("click", function (event) {
    const href = $(this).attr("href");
    if (!href || href === "#" || !$(href).length) return;
    event.preventDefault();
    if ($navCollapse.hasClass("show")) {
      bootstrap.Collapse.getOrCreateInstance($navCollapse[0]).hide();
    }
    scrollToTarget(href);
  });

  const sections = $("main section[id]");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    $(".reveal").each(function () { revealObserver.observe(this); });

    const sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        $navLinks.removeClass("active").removeAttr("aria-current");
        $('.navbar .nav-link[href="#' + entry.target.id + '"]')
          .addClass("active")
          .attr("aria-current", "location");
      });
    }, { rootMargin: "-28% 0px -62% 0px", threshold: 0 });
    sections.each(function () { sectionObserver.observe(this); });
  } else {
    $(".reveal").addClass("is-visible");
  }

  $backToTop.on("click", function () { scrollToTarget("#home"); });

  function showLoading($target, message, className) {
    $target.attr("aria-busy", "true").empty().append(
      $("<div>", { class: className || "col-12 text-center content-loading" }).append(
        $("<span>", { class: "spinner-border spinner-border-sm me-2", role: "status" }),
        document.createTextNode(message)
      )
    );
  }

  function showLoadError($target, message, className) {
    $target.removeAttr("aria-busy").empty().append(
      $("<div>", { class: className || "col-12 text-center content-error", role: "alert" }).text(message)
    );
  }

  function registerReveals($items) {
    if (!("IntersectionObserver" in window)) {
      $items.addClass("is-visible");
      return;
    }
    const observer = new IntersectionObserver(function (entries, currentObserver) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          currentObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    $items.each(function () { observer.observe(this); });
  }

  function renderBrands(brands) {
    const $list = $("#brands-list").empty().removeAttr("aria-busy");
    brands.forEach(function (brand) {
      const $logo = $("<img>", {
        class: "brand-logo",
        src: brand.logo,
        alt: brand.name + " logo",
        loading: "lazy"
      });
      $logo.on("error", function () {
        $(this).replaceWith($("<span>", { class: "brand-logo-fallback" }).text(brand.name));
      });
      const $card = $("<article>", { class: "brand-card" })
        .append($("<div>", { class: "brand-emblem" }).append($logo))
        .append($("<h3>").text(brand.name))
        .append($("<p>", { class: "brand-description" }).text(brand.description))
        .append($("<a>", {
          class: "text-link brand-explore",
          href: "#cars",
          "data-brand": brand.name
        }).append(document.createTextNode("Explore range "), $("<i>", { class: "bi bi-arrow-right" })));
      $list.append($("<div>", { class: "col-6 col-md-4 col-lg-3 reveal" }).append($card));
    });
    registerReveals($list.find(".reveal"));
  }

  function renderCars(cars) {
    const $list = $("#car-list").empty().removeAttr("aria-busy");
    if (!cars.length) {
      showLoadError($list, "No cars match your search. Try another make, model or category.");
      return;
    }
    cars.forEach(function (car) {
      const $image = $("<img>", {
        src: car.image,
        alt: car.brand + " " + car.model,
        loading: "lazy"
      });
      const $card = $("<article>", { class: "car-card" })
        .append($("<div>", { class: "car-image-wrap" })
          .append($image, $("<span>", { class: "car-tag" }).text(car.tag)))
        .append($("<div>", { class: "car-card-body" })
          .append($("<div>", { class: "d-flex justify-content-between align-items-start" })
            .append($("<div>")
              .append($("<p>", { class: "car-make" }).text(car.brand.toUpperCase()))
              .append($("<h3>").text(car.model)))
            .append($("<span>", { class: "car-price" }).text("From " + car.price)))
          .append($("<div>", { class: "car-specs" })
            .append($("<span>").append($("<i>", { class: "bi bi-fuel-pump" }), document.createTextNode(" " + car.engine)))
            .append($("<span>").append($("<i>", { class: "bi bi-speedometer" }), document.createTextNode(" " + car.horsepower + " hp")))
            .append($("<span>").append($("<i>", { class: "bi bi-gear" }), document.createTextNode(" " + car.transmission))))
          .append($("<button>", {
            class: "btn btn-outline-dark w-100 car-details-btn",
            type: "button",
            "data-car-id": car.id
          }).append(document.createTextNode("View details "), $("<i>", { class: "bi bi-arrow-up-right ms-1" }))));
      $list.append($("<div>", { class: "col-md-6 col-lg-4 reveal" }).append($card));
    });
    registerReveals($list.find(".reveal"));
  }

  function loadCars() {
    const filters = {
      q: $("#car-search").val().trim(),
      brand: $("#brand-filter").val(),
      category: $("#category-filter").val()
    };
    if (carRequest) carRequest.abort();
    $("#car-results-status").text("");
    showLoading($("#car-list"), "Finding your cars…");
    carRequest = $.ajax({
      url: dataPath + "cars.json",
      method: "GET",
      dataType: "json",
      data: filters
    }).done(function (cars) {
      const query = filters.q.toLocaleLowerCase();
      const matchingCars = cars.filter(function (car) {
        const matchesQuery = !query ||
          car.brand.toLocaleLowerCase().includes(query) ||
          car.model.toLocaleLowerCase().includes(query);
        const matchesBrand = !filters.brand || car.brand === filters.brand;
        const matchesCategory = !filters.category || car.category === filters.category;
        return matchesQuery && matchesBrand && matchesCategory;
      });
      renderCars(matchingCars);
      $("#car-results-status").text(matchingCars.length + (matchingCars.length === 1 ? " vehicle" : " vehicles") + " available");
    }).fail(function (xhr, status) {
      if (status === "abort") return;
      showLoadError($("#car-list"), "We couldn't load the car collection. Please try again.");
      $("#car-results-status").text("Check your connection and make sure the site is running from a local web server.");
      console.error("Car inventory request failed:", status, xhr.status);
    });
  }

  function loadCarDetails(carId) {
    const $modal = $("#carModal");
    $("#car-modal-make").text("CARRIO SELECT");
    $("#carModalTitle").text("Loading vehicle details…");
    $("#car-modal-price, #car-modal-description").text("");
    $("#car-modal-image").removeAttr("src").attr("alt", "");
    $("#car-modal-specs, #car-modal-features").empty();
    bootstrap.Modal.getOrCreateInstance($modal[0]).show();

    $.ajax({
      url: dataPath + "cars.json",
      method: "GET",
      dataType: "json",
      data: { id: carId }
    }).done(function (cars) {
      const car = cars.find(function (item) { return item.id === carId; });
      if (!car) {
        $("#carModalTitle").text("Vehicle not found");
        $("#car-modal-description").text("We couldn't find the specifications for this vehicle.");
        return;
      }
      $("#car-modal-make").text(car.brand.toUpperCase());
      $("#carModalTitle").text(car.model);
      $("#car-modal-price").text("From " + car.price);
      $("#car-modal-description").text(car.description);
      $("#car-modal-image").attr({ src: car.image, alt: car.brand + " " + car.model });
      Object.entries(car.specifications).forEach(function (entry) {
        $("<div>").append($("<dt>").text(entry[0]), $("<dd>").text(entry[1])).appendTo("#car-modal-specs");
      });
      car.features.forEach(function (feature) {
        $("<li>").text(feature).appendTo("#car-modal-features");
      });
    }).fail(function (xhr, status) {
      $("#carModalTitle").text("Vehicle details unavailable");
      $("#car-modal-description").text("We couldn't load these specifications. Please close this window and try again.");
      console.error("Vehicle details request failed:", status, xhr.status);
    });
  }

  function populateBrandFilter(brands) {
    const $filter = $("#brand-filter");
    brands.forEach(function (brand) {
      $("<option>", { value: brand.name }).text(brand.name).appendTo($filter);
    });
  }

  function loadWarranties() {
    const $list = $("#warranty-list");
    showLoading($list, "Loading warranty schemes…");
    $.get(dataPath + "warranty.json", function (schemes) {
      const $cards = $list.empty().removeAttr("aria-busy");
      schemes.forEach(function (scheme) {
        const $card = $("<article>", { class: "warranty-card" })
          .append($("<span>", { class: "warranty-icon" }).append($("<i>", { class: "bi " + scheme.icon })))
          .append($("<p>", { class: "car-make" }).text(scheme.brand.toUpperCase()))
          .append($("<h3>").text(scheme.title))
          .append($("<p>").text(scheme.description))
          .append($("<a>", { href: "#contact", class: "text-link" })
            .append(document.createTextNode("Learn more "), $("<i>", { class: "bi bi-arrow-right" })));
        $cards.append($("<div>", { class: "col-sm-6 reveal" }).append($card));
      });
      registerReveals($cards.find(".reveal"));
    }, "json").fail(function (xhr, status) {
      showLoadError($list, "Warranty schemes could not be loaded. Please try again.");
      console.error("Warranty request failed:", status, xhr.status);
    });
  }

  function renderFinance(plans) {
    const $list = $("#finance-list").empty().removeAttr("aria-busy");
    plans.forEach(function (plan) {
      const $card = $("<article>", { class: "finance-card" + (plan.featured ? " finance-featured" : "") });
      if (plan.badge) $card.append($("<span>", { class: "finance-badge" }).text(plan.badge));
      $card.append($("<p>", { class: "eyebrow" }).text(plan.eyebrow))
        .append($("<h3>").text(plan.title))
        .append($("<div>", { class: "installment" })
          .append($("<small>").text("Illustrative from"))
          .append($("<strong>").append(document.createTextNode(plan.monthly), $("<span>").text("/mo"))))
        .append($("<ul>")
          .append($("<li>").append($("<i>", { class: "bi bi-check2" }), document.createTextNode(" Example down payment: " + plan.downPayment)))
          .append($("<li>").append($("<i>", { class: "bi bi-check2" }), document.createTextNode(" Example APR: " + plan.apr)))
          .append($("<li>").append($("<i>", { class: "bi bi-check2" }), document.createTextNode(" " + plan.for))))
        .append($("<a>", {
          href: "#contact",
          class: "btn " + (plan.featured ? "btn-gold" : "btn-outline-dark") + " w-100"
        }).append(document.createTextNode("Explore this plan "), $("<i>", { class: "bi bi-arrow-right ms-1" })));
      $list.append($("<div>", { class: "col-md-6 col-lg-4 reveal" }).append($card));
    });
    registerReveals($list.find(".reveal"));
  }

  function renderGallery(images) {
    const $list = $("#gallery-list").empty().removeAttr("aria-busy");
    images.forEach(function (item) {
      const $image = $("<img>", { src: item.image, alt: item.alt, loading: "lazy" });
      const $link = $("<a>", {
        href: item.image,
        class: "gallery-item reveal" + (item.tall ? " gallery-tall" : ""),
        "data-gallery-caption": item.caption
      }).append($image, $("<span>").text(item.caption));
      $list.append($link);
    });
    registerReveals($list.find(".reveal"));
  }

  $("#car-search").on("input", function () {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(loadCars, 250);
  });
  $("#brand-filter, #category-filter").on("change", loadCars);
  $("#clear-car-search").on("click", function () {
    $("#car-search").val("");
    loadCars();
  });
  $("#brands-list").on("click", ".brand-explore", function () {
    $("#brand-filter").val($(this).data("brand"));
    $("#category-filter").val("");
    $("#car-search").val("");
    loadCars();
  });
  $(".category-card[data-car-category]").on("click", function () {
    $("#category-filter").val($(this).data("car-category"));
    $("#brand-filter").val("");
    loadCars();
  });
  $("#car-list").on("click", ".car-details-btn", function () {
    loadCarDetails($(this).data("car-id"));
  });
  $("#gallery-list").on("click", ".gallery-item", function (event) {
    event.preventDefault();
    $("#galleryModalTitle").text($(this).data("gallery-caption"));
    $("#gallery-modal-image").attr({
      src: $(this).attr("href"),
      alt: $(this).find("img").attr("alt")
    });
    bootstrap.Modal.getOrCreateInstance($("#galleryModal")[0]).show();
  });

  $.getJSON(dataPath + "brands.json").done(function (brands) {
    renderBrands(brands);
    populateBrandFilter(brands);
  }).fail(function (xhr, status) {
    showLoadError($("#brands-list"), "Brand information could not be loaded. Please try again.");
    console.error("Brand request failed:", status, xhr.status);
  });

  $.getJSON(dataPath + "finance.json").done(renderFinance).fail(function (xhr, status) {
    showLoadError($("#finance-list"), "Finance plans could not be loaded. Please try again.");
    console.error("Finance request failed:", status, xhr.status);
  });

  $.ajax({ url: dataPath + "gallery.json", method: "GET", dataType: "json" })
    .done(renderGallery)
    .fail(function (xhr, status) {
      showLoadError($("#gallery-list"), "The gallery could not be loaded. Please try again.", "gallery-loading content-error");
      console.error("Gallery request failed:", status, xhr.status);
    });

  loadWarranties();
  loadCars();

  $("#contact-form").on("submit", function (event) {
    event.preventDefault();
    const form = this;
    const $feedback = $("#form-feedback");
    $(form).addClass("was-validated");
    if (!form.checkValidity()) {
      const $firstInvalid = $(form).find(":invalid").first();
      if ($firstInvalid.length) $firstInvalid.trigger("focus");
      $feedback.stop(true, true).fadeOut(150, function () { $(this).prop("hidden", true); });
      return;
    }

    const endpoint = $(form).attr("data-endpoint");
    if (!endpoint) {
      $feedback
        .removeClass("alert-success alert-danger")
        .addClass("alert-warning")
        .text("Your enquiry was not sent: online submissions are not configured yet. Please email hello@carriomotors.com or call +1 (310) 555-0184.")
        .prop("hidden", false).stop(true, true).hide().fadeIn(250);
      return;
    }

    const $submit = $("#contact-submit");
    $submit.prop("disabled", true);
    $feedback.stop(true, true).hide().prop("hidden", true);
    $.ajax({
      url: endpoint,
      method: "POST",
      contentType: "application/json",
      dataType: "json",
      data: JSON.stringify({
        name: $("#contact-name").val().trim(),
        email: $("#contact-email").val().trim(),
        phone: $("#contact-phone").val().trim(),
        message: $("#contact-message").val().trim()
      })
    }).done(function () {
      $feedback.removeClass("alert-warning alert-danger").addClass("alert-success")
        .text("Thank you. Your enquiry has been sent to our team.")
        .prop("hidden", false).stop(true, true).hide().fadeIn(250);
      form.reset();
      $(form).removeClass("was-validated");
    }).fail(function (xhr, status) {
      $feedback.removeClass("alert-warning alert-success").addClass("alert-danger")
        .text("We couldn't send your enquiry. Please try again or contact us by phone or email.")
        .prop("hidden", false).stop(true, true).hide().fadeIn(250);
      console.error("Contact form request failed:", status, xhr.status);
    }).always(function () {
      $submit.prop("disabled", false);
    });
  });

  $("#locate-me").on("click", function () {
    const $button = $(this);
    const $result = $("#location-result");
    if (!navigator.geolocation) {
      $result.text("Location services aren't available in this browser. You can still contact us for directions.");
      return;
    }
    $button.prop("disabled", true);
    $result.text("Requesting your location permission…");
    navigator.geolocation.getCurrentPosition(function (position) {
      const latitude = position.coords.latitude;
      const longitude = position.coords.longitude;
      $result.empty().append(
        document.createTextNode("Location found. "),
        $("<a>", {
          href: "https://www.google.com/maps/dir/?api=1&origin=" + encodeURIComponent(latitude + "," + longitude) + "&destination=" + encodeURIComponent("Carrio Motors, 123 Motoring Avenue, Beverly Hills, CA 90210"),
          target: "_blank",
          rel: "noopener noreferrer",
          text: "Open directions"
        })
      );
      $button.prop("disabled", false);
    }, function (error) {
      const messages = {
        1: "Location permission was declined. You can still contact us for directions.",
        2: "Your location couldn't be determined. Please try again or contact us for directions.",
        3: "Location request timed out. Please try again or contact us for directions."
      };
      $result.text(messages[error.code] || "We couldn't access your location. Please contact us for directions.");
      $button.prop("disabled", false);
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
  });
});
