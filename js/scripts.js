document.addEventListener("DOMContentLoaded", () => {

  const toggleScrollLock = (lock) => {
    const value = lock ? "hidden" : "";
    document.documentElement.style.overflow = value;
    document.body.style.overflow = value;
  };

  const nav = document.querySelector("#nav");
  const abrir = document.querySelector("#abrir");
  const cerrar = document.querySelector("#cerrar");
  if (abrir && nav) {
    abrir.addEventListener("click", () => {
      nav.classList.add("visible");
      toggleScrollLock(true);
    });
  }
  if (cerrar && nav) {
    cerrar.addEventListener("click", () => {
      nav.classList.remove("visible");
      toggleScrollLock(false);
    });
  }

  document.querySelectorAll(".nav-list a").forEach(link => {
    link.addEventListener("click", () => {
      if (nav) {
        nav.classList.remove("visible");
        toggleScrollLock(false);
      }
    });
  });

  window.addEventListener("scroll", () => {
    if (!nav) return;
    const header = nav.closest(".header1");
    if (!header) return;
    if (window.scrollY > 50) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  });

  const themeToggleBtn = document.getElementById("theme-toggle");
  const currentTheme = localStorage.getItem("theme");
  if (currentTheme) {
    document.documentElement.setAttribute("data-theme", currentTheme);
    if (themeToggleBtn) themeToggleBtn.textContent = currentTheme === "dark" ? "☀️" : "🌙";
  }
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const theme = document.documentElement.getAttribute("data-theme");
      if (theme === "dark") {
        document.documentElement.setAttribute("data-theme", "light");
        localStorage.setItem("theme", "light");
        themeToggleBtn.textContent = "🌙";
      } else {
        document.documentElement.setAttribute("data-theme", "dark");
        localStorage.setItem("theme", "dark");
        themeToggleBtn.textContent = "☀️";
      }
    });
  }

  const wrapper = document.getElementById("page-wrapper");
  if (wrapper) {
    wrapper.classList.remove("oculto");
    wrapper.classList.add("mostrar-pagina");
  }

  let slideIndex = 0;
  let autoPlayTimer;
  const track = document.getElementById("track");
  const dots = document.getElementsByClassName("dot");
  const totalSlides = dots.length;
  function updateCarousel() {
    if (!track || totalSlides === 0) return;
    if (slideIndex >= totalSlides) slideIndex = 0;
    if (slideIndex < 0) slideIndex = totalSlides - 1;
    track.style.transform = `translateX(-${slideIndex * 100}%)`;
    for (let i = 0; i < dots.length; i++) {
      dots[i].classList.remove("active-dot");
    }
    if (dots[slideIndex]) dots[slideIndex].classList.add("active-dot");
  }
  function startAutoPlay() {
    autoPlayTimer = setInterval(() => {
      slideIndex++;
      updateCarousel();
    }, 4000);
  }
  function resetAutoPlay() {
    clearInterval(autoPlayTimer);
    startAutoPlay();
  }
  window.moveSlide = function(n) {
    resetAutoPlay();
    slideIndex += n;
    updateCarousel();
  };
  window.goToSlide = function(n) {
    resetAutoPlay();
    slideIndex = n;
    updateCarousel();
  };
  if (track && totalSlides > 0) {
    updateCarousel();
    startAutoPlay();
    
    let touchStartX = 0;
    let touchEndX = 0;
    const heroCarousel = document.querySelector(".hero-carousel");
    if (heroCarousel) {
      heroCarousel.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].screenX;
      }, { passive: true });
      heroCarousel.addEventListener("touchend", (e) => {
        touchEndX = e.changedTouches[0].screenX;
        const swipeDistance = touchEndX - touchStartX;
        if (Math.abs(swipeDistance) > 40) {
          if (swipeDistance < 0) moveSlide(1);
          else moveSlide(-1);
        }
      }, { passive: true });
    }
  }
  
  function adaptarImagenesCarousel() {
    const imagenes = document.querySelectorAll(".carousel-img");
    const esMovil = window.innerWidth <= 768;
    imagenes.forEach(img => {
      const rutaCorrecta = esMovil ? img.getAttribute("data-movil") : img.getAttribute("data-pc");
      if (rutaCorrecta && img.getAttribute("src") !== rutaCorrecta) {
        img.setAttribute("src", rutaCorrecta);
      }
    });
  }
  adaptarImagenesCarousel();
  window.addEventListener("load", adaptarImagenesCarousel);
  window.addEventListener("resize", adaptarImagenesCarousel);

  const carrusel = document.getElementById("carruselGestion");
  if (carrusel) {
    const vTrack = carrusel.querySelector(".carrusel-track");
    const vItems = carrusel.querySelectorAll(".carrusel-item");
    let vIndex = 0;
    let vTimer = null;
    function cambiarSlideVert() {
      vIndex = (vIndex + 1) % vItems.length;
      vTrack.style.transform = `translateY(-${vIndex * 100}%)`;
      ejecutarCicloSlide();
    }
    function ejecutarCicloSlide() {
      clearTimeout(vTimer);
      const itemActual = vItems[vIndex];
      if (itemActual.getAttribute("data-type") === "video") {
        const video = itemActual.querySelector("video");
        if (video) {
          video.currentTime = 0;
          video.play().catch(() => {
            vTimer = setTimeout(cambiarSlideVert, 4000);
          });
          video.onended = cambiarSlideVert;
        } else {
          vTimer = setTimeout(cambiarSlideVert, 4000);
        }
      } else {
        const duracion = parseInt(itemActual.getAttribute("data-duration")) || 4000;
        vTimer = setTimeout(cambiarSlideVert, duracion);
      }
    }
    ejecutarCicloSlide();
  }

  const contactForm = document.getElementById("contactForm");
  const statusModal = document.getElementById("statusModal");
  const modalIcon = document.getElementById("modalIcon");
  const modalTitle = document.getElementById("modalTitle");
  const modalMessage = document.getElementById("modalMessage");
  const closeStatusBtn = document.getElementById("closeStatusModalBtn");
  const actionStatusBtn = document.getElementById("actionStatusModalBtn");
  if (contactForm && statusModal) {
    const submitBtn = contactForm.querySelector('button[type="submit"]');
    contactForm.addEventListener("submit", async function(event) {
      event.preventDefault(); 
      const formData = new FormData(contactForm);
      const tipoCedula = document.getElementById("tipoCedula")?.value || "";
      const numeroCedula = document.getElementById("cedula")?.value || "";
      formData.set("cedula_completa", `${tipoCedula}-${numeroCedula}`);
      formData.set("subject", "Nueva consulta - Consejo Comunal Guadalupe II");
      formData.set("from_name", "Portal Guadalupe II");
      if (submitBtn) submitBtn.disabled = true;
      try {
        const response = await fetch("https://api.web3forms.com/submit", {
          method: "POST",
          body: formData
        });
        const data = await response.json();
        if (response.ok && data.success) {
          modalIcon.innerHTML = "✅";
          modalIcon.className = "modal-icon text-success";
          modalTitle.textContent = "¡Mensaje Enviado!";
          modalMessage.textContent = "Listo, tu formulario ha sido enviado con éxito. Nos pondremos en contacto contigo lo antes posible.";
          contactForm.reset();
          if (typeof window.actualizarRestricciones === "function") {
            window.actualizarRestricciones();
          }
        } else {
          throw new Error(data.message || "Respuesta no exitosa del servidor");
        }
      } catch (error) {
        modalIcon.innerHTML = "❌";
        modalIcon.className = "modal-icon text-error";
        modalTitle.textContent = "Error al Enviar";
        modalMessage.textContent = "Hubo un problema de conexión al intentar enviar tus datos. Por favor, inténtalo de nuevo más tarde.";
      } finally {
        if (submitBtn) submitBtn.disabled = false;
        statusModal.classList.add("is-active");
        toggleScrollLock(true);
      }
    });
    const closeStatusModal = () => {
      statusModal.classList.remove("is-active");
      toggleScrollLock(false);
    };
    if (closeStatusBtn) closeStatusBtn.addEventListener("click", closeStatusModal);
    if (actionStatusBtn) actionStatusBtn.addEventListener("click", closeStatusModal);
    statusModal.addEventListener("click", (e) => {
      if (e.target === statusModal) closeStatusModal();
    });
  }

  const inputsTexto = document.querySelectorAll("#nombre, #apellido");
  inputsTexto.forEach(input => {
    input.addEventListener("keypress", (e) => {
      const charCode = e.charCode ? e.charCode : e.keyCode;
      const charStr = String.fromCharCode(charCode);
      const patron = /^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]*$/;
      if (!patron.test(charStr)) {
        e.preventDefault();
        input.classList.add("input-error");
        setTimeout(() => {
          input.classList.remove("input-error");
        }, 400);
      }
    });
  });

  const inputCedula = document.getElementById("cedula");
  if (inputCedula) {
    inputCedula.addEventListener("keypress", (e) => {
      const charCode = e.charCode ? e.charCode : e.keyCode;
      const charStr = String.fromCharCode(charCode);
      const patronNumero = /^[0-9]*$/;
      if (!patronNumero.test(charStr)) {
        e.preventDefault();
        inputCedula.classList.add("input-error");
        setTimeout(() => {
          inputCedula.classList.remove("input-error");
        }, 400);
      }
    });
    inputCedula.addEventListener("input", () => {
      const tipo = document.getElementById("tipoCedula").value;
      const limiteMax = (tipo === "J" || tipo === "G") ? 9 : 8;
      if (inputCedula.value.length > limiteMax) {
        inputCedula.value = inputCedula.value.slice(0, limiteMax);
      }
    });
  }
  

  window.actualizarRestricciones = function() {
    const tipo = document.getElementById("tipoCedula").value;
    const inputCedula = document.getElementById("cedula");
    if (!inputCedula) return;
    inputCedula.value = "";
    if (tipo === "J" || tipo === "G") {
      inputCedula.setAttribute("maxlength", "9");
      inputCedula.setAttribute("placeholder", "Ej. 123456789");
    } else {
      inputCedula.setAttribute("maxlength", "8");
      inputCedula.setAttribute("placeholder", "Ej. 12345678");
    }
  };


  const galleriesData = {
    voceros: {
      title: "Voceros del Consejo Comunal",
      images: [
        { src: "img/voceros/vocero_1.png", caption: "Lisbeth Valera - Toma de Decisiones y UBCH." },
        { src: "img/voceros/vocero_2.png", caption: "Carolina Sanchez - Vocera." },
        { src: "img/voceros/vocero_3.png", caption: "Pedro Castillo - Vocero Ejecutivo." },
        { src: "img/voceros/vocero_4.png", caption: "Jose Guerra - Toma de Desiciones." },
        { src: "img/voceros/vocero_5.png", caption: "Lisbeth Hernandez - Manzanera." },
        { src: "img/voceros/vocero_6.png", caption: "Antolena Garcia - Vocera." },
        { src: "img/voceros/vocero_7.jpeg", caption: "Emilia Colombo - Toma de Desiciones." },
        { src: "img/voceros/vocero_8.jpeg", caption: "Selena Reyes - Listados de Proyectos." }
      ]
    },
    comunidad: {
      title: "Fotos de la Comunidad",
      images: [
        { src: "img/comunidad imagen.jpeg", caption: "Entrega de Bombona de Gas." },
        { src: "img/Comunidad img/comunidad_1.jpeg", caption: "Junta para firma de papeles." },
        { src: "img/Comunidad img/comunidad_2.jpeg", caption: "Reunión de la Voceria." },
        { src: "img/Comunidad img/comunidad_3.jpeg", caption: "Papeleo." },
        { src: "img/Comunidad img/comunidad_4.jpeg", caption: "Voceria." },
        { src: "img/Comunidad img/comunidad_5.jpeg", caption: "Reunión en la casa del Consejo Comunal." },
        { src: "img/Comunidad img/comunidad_6.jpeg", caption: "Reunión de la Comunidad." }
      ]
    },
    asamblea: {
      title: "Asamblea",
      images: [
        { src: "img/Asamblea img/asamblea_1.jpeg", caption: "Junta con la Comunidad." },
        { src: "img/Asamblea img/asamblea_2.jpeg", caption: "Junta en la Casa Consejo Comunal." },
        { src: "img/Asamblea img/asamblea_3.jpeg", caption: "Reunión con la Comunidad." }
      ]
    },
    proyectos: {
      title: "Proyectos Comunitarios",
      images: [
        { src: "img/proyecto comunitario img/proyecto_comunitario_1.jpeg", caption: "Donación de Tanques de Agua." },
        { src: "img/proyecto comunitario img/proyecto_comunitario_2.jpeg", caption: "Conversación sobre los Proyectos en la Comunidad." },
        { src: "img/proyecto comunitario img/proyecto_comunitario_3.jpeg", caption: "Arreglo del tejado." }
      ]
    },
    programas: {
      title: "Programas Sociales",
      images: [
        { src: "img/proyecto social img/proyecto_social_1.jpeg", caption: "Planeando arreglos para el afalto." },
        { src: "img/proyecto social img/proyecto_social_2.jpeg", caption: "Mejora del posta de luz." },
        { src: "img/proyecto social img/proyecto_social_3.jpeg", caption: "Arreglo de techo de vivienda." }
      ]
    }
  };
  let currentCategory = "comunidad";
  let currentIndex = 0;
  const galeriaModal = document.getElementById("galeriaModal");
  const mainImg = document.getElementById("galeriaMainImg");
  const categoryTitle = document.getElementById("galeriaCategoryTitle");
  const captionText = document.getElementById("galeriaText");
  const counterText = document.getElementById("galeriaCounter");
  const nextBtn = document.getElementById("nextBtn");
  const prevBtn = document.getElementById("prevBtn");
  const closeBtn = document.getElementById("closeGaleriaBtn");
  function updateGalleryModal() {
    const gallery = galleriesData[currentCategory];
    const currentItem = gallery.images[currentIndex];
    const currentImgSrc = typeof currentItem === "string" ? currentItem : currentItem.src;
    const currentCaption = (typeof currentItem === "object" && currentItem.caption)
      ? currentItem.caption
      : `${gallery.title} - Foto ${currentIndex + 1}`;
    categoryTitle.textContent = gallery.title;
    mainImg.style.opacity = "0";
    setTimeout(() => {
      mainImg.src = currentImgSrc;
      captionText.textContent = currentCaption;
      counterText.textContent = `${currentIndex + 1} / ${gallery.images.length}`;
      mainImg.style.opacity = "1";
    }, 150);
  }
  function nextGalleryImage() {
    const gallery = galleriesData[currentCategory];
    currentIndex = (currentIndex + 1) % gallery.images.length;
    updateGalleryModal();
  }
  function prevGalleryImage() {
    const gallery = galleriesData[currentCategory];
    currentIndex = (currentIndex - 1 + gallery.images.length) % gallery.images.length;
    updateGalleryModal();
  }
  window.openGallery = function(categoryKey, index = 0) {
    if (!galleriesData[categoryKey] || !galeriaModal) return;
    currentCategory = categoryKey;
    currentIndex = index;
    updateGalleryModal();
    galeriaModal.classList.add("is-active");
    toggleScrollLock(true);
  };
  const closeGaleria = () => {
    if (galeriaModal) {
      galeriaModal.classList.remove("is-active");
      toggleScrollLock(false);
    }
  };
  if (nextBtn) nextBtn.addEventListener("click", (e) => { e.stopPropagation(); nextGalleryImage(); });
  if (prevBtn) prevBtn.addEventListener("click", (e) => { e.stopPropagation(); prevGalleryImage(); });
  if (closeBtn) closeBtn.addEventListener("click", closeGaleria);
  if (galeriaModal) {
    galeriaModal.addEventListener("click", (e) => {
      if (e.target === galeriaModal || e.target.classList.contains("galeria-container")) {
        closeGaleria();
      }
    });
    let galeriaTouchStartX = 0;
    let galeriaTouchEndX = 0;
    galeriaModal.addEventListener("touchstart", (e) => {
      galeriaTouchStartX = e.changedTouches[0].screenX;
    }, { passive: true });
    galeriaModal.addEventListener("touchend", (e) => {
      galeriaTouchEndX = e.changedTouches[0].screenX;
      const swipeDiff = galeriaTouchEndX - galeriaTouchStartX;
      if (Math.abs(swipeDiff) > 40) {
        if (swipeDiff < 0) nextGalleryImage();
        else prevGalleryImage();
      }
    }, { passive: true });
  }
  document.addEventListener("keydown", (e) => {
    if (!galeriaModal || !galeriaModal.classList.contains("is-active")) return;
    if (e.key === "ArrowRight") nextGalleryImage();
    if (e.key === "ArrowLeft") prevGalleryImage();
    if (e.key === "Escape") closeGaleria();
  });
});