/* Carrio Motors interactions and progressive enhancements. */
$(function () {
  const $nav = $("#site-nav");
  const $navCollapse = $("#mainNav");
  const $backToTop = $("#back-to-top");
  const $navLinks = $(".navbar .nav-link");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function updateClock() {
    const now = new Date();
    $("#live-clock").text(new Intl.DateTimeFormat(undefined, {
      weekday: "short",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit"
    }).format(now));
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

  const cars = {
    bmw530: {
      make: "BMW", name: "5 Series 530i", price: "From $58,400",
      image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=1200&q=85",
      description: "An executive sedan with composed power, intuitive technology and the unmistakable balance of a BMW.",
      specs: { Engine: "2.0L turbocharged inline-4", Power: "255 hp", Transmission: "8-speed automatic", Drivetrain: "Rear-wheel drive", Seating: "5 passengers", Category: "Luxury sedan" },
      features: ["BMW Curved Display", "Driver assistance", "Premium audio", "Connected services"]
    },
    audirs5: {
      make: "Audi", name: "RS 5 Sportback", price: "From $79,900",
      image: "https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=1200&q=85",
      description: "Sculpted Sportback design and thrilling V6 performance come together in a remarkably versatile grand tourer.",
      specs: { Engine: "2.9L twin-turbo V6", Power: "444 hp", Transmission: "8-speed Tiptronic", Drivetrain: "quattro all-wheel drive", Seating: "5 passengers", Category: "Performance coupe" },
      features: ["quattro AWD", "Virtual Cockpit", "Sport differential", "RS sport seats"]
    },
    mercedesgle: {
      make: "Mercedes-Benz", name: "GLE 450 4MATIC", price: "From $69,500",
      image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=1200&q=85",
      description: "An elegant, capable SUV pairing generous comfort and intelligent technology with confident all-wheel-drive performance.",
      specs: { Engine: "3.0L turbo inline-6", Power: "375 hp", Transmission: "9-speed automatic", Drivetrain: "4MATIC all-wheel drive", Seating: "5 passengers", Category: "Luxury SUV" },
      features: ["MBUX multimedia", "Panoramic roof", "Driver assistance", "AIRMATIC available"]
    },
    jeepgrand: {
      make: "Jeep", name: "Grand Cherokee", price: "From $40,800",
      image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1200&q=85",
      description: "Confident capability and everyday comfort make this SUV ready for school runs, road trips and everything between.",
      specs: { Engine: "3.6L V6", Power: "293 hp", Transmission: "8-speed automatic", Drivetrain: "Rear-wheel / 4×4 available", Seating: "5 passengers", Category: "Midsize SUV" },
      features: ["Available 4×4", "Uconnect touchscreen", "Adaptive cruise control", "Flexible cargo space"]
    },
    corvette: {
      make: "Chevrolet", name: "Corvette Stingray", price: "From $68,300",
      image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=85",
      description: "A mid-engine icon engineered for an unforgettable connection between driver, road and machine.",
      specs: { Engine: "6.2L V8", Power: "490 hp", Transmission: "8-speed dual-clutch", Drivetrain: "Rear-wheel drive", Seating: "2 passengers", Category: "Sports car" },
      features: ["Mid-engine layout", "Performance data recorder", "Removable roof panel", "Magnetic Selective Ride Control"]
    },
    ioniq5: {
      make: "Hyundai", name: "IONIQ 5 Limited", price: "From $52,600",
      image: "https://images.unsplash.com/photo-1617469767053-d3b523a0b982?auto=format&fit=crop&w=1200&q=85",
      description: "Distinctive electric design, quick charging and a spacious lounge-like interior make every journey feel fresh.",
      specs: { Engine: "Dual-motor electric", Power: "320 hp", Transmission: "Single-speed", Drivetrain: "All-wheel drive", Seating: "5 passengers", Category: "Electric crossover" },
      features: ["Ultra-fast charging", "Vehicle-to-load", "Panoramic vision roof", "Highway Driving Assist"]
    }
  };

  $(".car-details-btn").on("click", function () {
    const car = cars[$(this).data("car-id")];
    if (!car) {
      console.error("No vehicle details are configured for this selection.");
      return;
    }
    $("#car-modal-make").text(car.make.toUpperCase());
    $("#carModalTitle").text(car.name);
    $("#car-modal-price").text(car.price);
    $("#car-modal-description").text(car.description);
    $("#car-modal-image").attr({ src: car.image, alt: car.make + " " + car.name });
    const $specs = $("#car-modal-specs").empty();
    Object.entries(car.specs).forEach(function (entry) {
      $("<div>").append($("<dt>").text(entry[0]), $("<dd>").text(entry[1])).appendTo($specs);
    });
    const $features = $("#car-modal-features").empty();
    car.features.forEach(function (feature) {
      $("<li>").text(feature).appendTo($features);
    });
  });

  $("#contact-form").on("submit", function (event) {
    event.preventDefault();
    const form = this;
    $(form).addClass("was-validated");
    if (!form.checkValidity()) {
      const $firstInvalid = $(form).find(":invalid").first();
      if ($firstInvalid.length) $firstInvalid.trigger("focus");
      $("#form-feedback").prop("hidden", true).stop(true, true).hide();
      return;
    }

    const subject = encodeURIComponent("Carrio Motors enquiry — " + $("#contact-name").val().trim());
    const body = encodeURIComponent(
      "Name: " + $("#contact-name").val().trim() +
      "\nEmail: " + $("#contact-email").val().trim() +
      "\nPhone: " + ($("#contact-phone").val().trim() || "Not provided") +
      "\n\nEnquiry:\n" + $("#contact-message").val().trim()
    );
    const mailto = "mailto:hello@carriomotors.com?subject=" + subject + "&body=" + body;
    const $feedback = $("#form-feedback");
    $feedback.prop("hidden", false).stop(true, true).hide().fadeIn(250);
    window.location.href = mailto;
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
    }, function (error) {
      const messages = {
        1: "Location permission was declined. You can still contact us for directions.",
        2: "Your location couldn't be determined. Please try again or contact us for directions.",
        3: "Location request timed out. Please try again or contact us for directions."
      };
      $result.text(messages[error.code] || "We couldn't access your location. Please contact us for directions.");
    }, { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 });
    window.setTimeout(function () { $button.prop("disabled", false); }, 10500);
  });
});
