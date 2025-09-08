// Variables globales
let currentSection = "home"
let scene, camera, renderer, cushion
let currentColor = "#F5E6D3"
let currentTexture = "liso"
let currentPattern = "solido"
const THREE = window.THREE // Declare the THREE variable

// Inicialización
document.addEventListener("DOMContentLoaded", () => {
  initNavigation()
  initFilters()
  initCustomizer()
  initContactForm()
  init3DViewer()
})

// Navegación
function initNavigation() {
  const navLinks = document.querySelectorAll(".nav-link")
  const hamburger = document.querySelector(".hamburger")
  const navMenu = document.querySelector(".nav-menu")

  navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault()
      const targetSection = link.getAttribute("href").substring(1)
      showSection(targetSection)
    })
  })

  hamburger.addEventListener("click", () => {
    navMenu.classList.toggle("active")
  })
}

function showSection(sectionName) {
  // Ocultar todas las secciones
  document.querySelectorAll(".section").forEach((section) => {
    section.classList.remove("active")
  })

  // Mostrar la sección seleccionada
  const targetSection = document.getElementById(sectionName)
  if (targetSection) {
    targetSection.classList.add("active")
    currentSection = sectionName

    // Actualizar navegación activa
    document.querySelectorAll(".nav-link").forEach((link) => {
      link.classList.remove("active")
      if (link.getAttribute("href") === `#${sectionName}`) {
        link.classList.add("active")
      }
    })

    // Reinicializar 3D si es necesario
    if (sectionName === "personalizar") {
      setTimeout(() => {
        init3DViewer()
      }, 100)
    }
  }
}

// Filtros
function initFilters() {
  // Filtros del catálogo
  const catalogFilters = document.querySelectorAll("#catalogo .filter-btn")
  catalogFilters.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.getAttribute("data-category")
      filterCatalog(category)

      catalogFilters.forEach((f) => f.classList.remove("active"))
      btn.classList.add("active")
    })
  })

  // Filtros de inspiración
  const inspirationFilters = document.querySelectorAll("#inspiracion .filter-btn")
  inspirationFilters.forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.getAttribute("data-category")
      filterInspiration(category)

      inspirationFilters.forEach((f) => f.classList.remove("active"))
      btn.classList.add("active")
    })
  })
}

function filterCatalog(category) {
  const items = document.querySelectorAll(".catalog-item")
  items.forEach((item) => {
    if (category === "all" || item.getAttribute("data-category") === category) {
      item.classList.remove("hidden")
    } else {
      item.classList.add("hidden")
    }
  })
}

function filterInspiration(category) {
  const items = document.querySelectorAll(".inspiration-item")
  items.forEach((item) => {
    if (category === "all" || item.getAttribute("data-category") === category) {
      item.classList.remove("hidden")
    } else {
      item.classList.add("hidden")
    }
  })
}

// Personalizador
function initCustomizer() {
  // Tabs del personalizador
  const tabBtns = document.querySelectorAll(".tab-btn")
  const tabContents = document.querySelectorAll(".tab-content")

  tabBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetTab = btn.getAttribute("data-tab")

      tabBtns.forEach((t) => t.classList.remove("active"))
      tabContents.forEach((t) => t.classList.remove("active"))

      btn.classList.add("active")
      document.getElementById(targetTab).classList.add("active")
    })
  })

  // Selección de colores
  const colorOptions = document.querySelectorAll(".color-option")
  colorOptions.forEach((option) => {
    option.addEventListener("click", () => {
      colorOptions.forEach((c) => c.classList.remove("active"))
      option.classList.add("active")

      currentColor = option.getAttribute("data-color")
      update3DModel()
    })
  })

  // Selección de texturas
  const textureOptions = document.querySelectorAll(".texture-option")
  textureOptions.forEach((option) => {
    option.addEventListener("click", () => {
      textureOptions.forEach((t) => t.classList.remove("active"))
      option.classList.add("active")

      currentTexture = option.getAttribute("data-texture")
      update3DModel()
    })
  })

  // Selección de patrones
  const patternOptions = document.querySelectorAll(".pattern-option")
  patternOptions.forEach((option) => {
    option.addEventListener("click", () => {
      patternOptions.forEach((p) => p.classList.remove("active"))
      option.classList.add("active")

      currentPattern = option.getAttribute("data-pattern")
      update3DModel()
    })
  })

  // Controles del viewer
  document.getElementById("rotate-left").addEventListener("click", () => {
    if (cushion) {
      cushion.rotation.y -= 0.2
    }
  })

  document.getElementById("rotate-right").addEventListener("click", () => {
    if (cushion) {
      cushion.rotation.y += 0.2
    }
  })

  document.getElementById("zoom-in").addEventListener("click", () => {
    if (camera) {
      camera.position.z = Math.max(camera.position.z - 0.5, 2)
    }
  })

  document.getElementById("zoom-out").addEventListener("click", () => {
    if (camera) {
      camera.position.z = Math.min(camera.position.z + 0.5, 10)
    }
  })

  // Acciones del personalizador
  document.getElementById("save-design").addEventListener("click", saveDesign)
  document.getElementById("request-quote").addEventListener("click", requestQuote)
}

// Visor 3D
function init3DViewer() {
  const container = document.getElementById("canvas-container")
  const canvas = document.getElementById("three-canvas")

  if (!container || !canvas) return

  // Limpiar escena anterior
  if (renderer) {
    renderer.dispose()
  }

  // Configurar escena
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0xf5f5f5)

  // Configurar cámara
  camera = new THREE.PerspectiveCamera(75, container.offsetWidth / container.offsetHeight, 0.1, 1000)
  camera.position.set(0, 0, 5)

  // Configurar renderer
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true })
  renderer.setSize(container.offsetWidth, container.offsetHeight)
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap

  // Crear geometría del almohadón
  const geometry = new THREE.BoxGeometry(2, 0.5, 2)
  const material = new THREE.MeshLambertMaterial({ color: currentColor })

  cushion = new THREE.Mesh(geometry, material)
  cushion.castShadow = true
  scene.add(cushion)

  // Agregar luces
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.6)
  scene.add(ambientLight)

  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8)
  directionalLight.position.set(5, 5, 5)
  directionalLight.castShadow = true
  scene.add(directionalLight)

  // Agregar suelo para sombras
  const floorGeometry = new THREE.PlaneGeometry(10, 10)
  const floorMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff })
  const floor = new THREE.Mesh(floorGeometry, floorMaterial)
  floor.rotation.x = -Math.PI / 2
  floor.position.y = -1
  floor.receiveShadow = true
  scene.add(floor)

  // Iniciar animación
  animate()

  // Manejar redimensionamiento
  window.addEventListener("resize", onWindowResize)
}

function animate() {
  requestAnimationFrame(animate)

  if (cushion) {
    cushion.rotation.y += 0.005 // Rotación automática lenta
  }

  if (renderer && scene && camera) {
    renderer.render(scene, camera)
  }
}

function onWindowResize() {
  const container = document.getElementById("canvas-container")
  if (container && camera && renderer) {
    camera.aspect = container.offsetWidth / container.offsetHeight
    camera.updateProjectionMatrix()
    renderer.setSize(container.offsetWidth, container.offsetHeight)
  }
}

function update3DModel() {
  if (!cushion) return

  // Actualizar color
  cushion.material.color.setHex(currentColor.replace("#", "0x"))

  // Simular texturas y patrones con diferentes propiedades del material
  switch (currentTexture) {
    case "rugoso":
      cushion.material.roughness = 0.8
      break
    case "tejido":
      cushion.material.roughness = 0.6
      break
    default:
      cushion.material.roughness = 0.3
  }

  // Los patrones se podrían implementar con texturas reales en una versión más avanzada
  console.log(`[v0] Modelo actualizado: Color ${currentColor}, Textura ${currentTexture}, Patrón ${currentPattern}`)
}

function saveDesign() {
  const design = {
    color: currentColor,
    texture: currentTexture,
    pattern: currentPattern,
    timestamp: new Date().toISOString(),
  }

  localStorage.setItem("antojas_design", JSON.stringify(design))
  alert("¡Diseño guardado exitosamente!")
}

function requestQuote() {
  const design = {
    color: currentColor,
    texture: currentTexture,
    pattern: currentPattern,
  }

  const message = `Hola! Me interesa solicitar un presupuesto para un almohadón personalizado:
    
Color: ${currentColor}
Textura: ${currentTexture}
Patrón: ${currentPattern}

¿Podrían enviarme información sobre precios y tiempos de entrega?`

  const whatsappUrl = `https://wa.me/5491123456789?text=${encodeURIComponent(message)}`
  window.open(whatsappUrl, "_blank")
}

// Formulario de contacto
function initContactForm() {
  const form = document.getElementById("contact-form")
  if (form) {
    form.addEventListener("submit", handleContactSubmit)
  }
}

function handleContactSubmit(e) {
  e.preventDefault()

  const formData = new FormData(e.target)
  const data = {
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    projectType: formData.get("project-type"),
    message: formData.get("message"),
  }

  // Simular envío del formulario
  console.log("[v0] Formulario enviado:", data)

  // Crear mensaje para WhatsApp
  const whatsappMessage = `Hola! Soy ${data.name} y me interesa solicitar información:

Tipo de proyecto: ${data.projectType}
Email: ${data.email}
Teléfono: ${data.phone}

Mensaje: ${data.message}`

  const whatsappUrl = `https://wa.me/5491123456789?text=${encodeURIComponent(whatsappMessage)}`

  // Mostrar confirmación
  alert("¡Gracias por tu consulta! Te redirigiremos a WhatsApp para continuar la conversación.")

  // Abrir WhatsApp
  window.open(whatsappUrl, "_blank")

  // Limpiar formulario
  e.target.reset()
}

// Utilidades
function debounce(func, wait) {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

// Smooth scrolling para navegación interna
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", function (e) {
    e.preventDefault()
    const target = document.querySelector(this.getAttribute("href"))
    if (target) {
      target.scrollIntoView({
        behavior: "smooth",
      })
    }
  })
})

// Mejoras para la navbar
function initNavbarEnhancements() {
  const navbar = document.querySelector('.navbar');
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  // Efecto de scroll en la navbar
  window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  });

  // Toggle del menú hamburguesa
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('active');
      navMenu.classList.toggle('active');
    });
  }

  // Cerrar menú al hacer click en un enlace
  navLinks.forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu.classList.contains('active')) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
      }
    });
  });

  // Cerrar menú al hacer click fuera
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target) && navMenu.classList.contains('active')) {
      hamburger.classList.remove('active');
      navMenu.classList.remove('active');
    }
  });
}

// Llamar a la función de mejoras de navbar
document.addEventListener("DOMContentLoaded", () => {
  initNavigation()
  initFilters()
  initCustomizer()
  initContactForm()
  init3DViewer()
  initNavbarEnhancements() // Agregar esta línea
})

// Personalizador 3D - Mejoras de Interfaz

// Variables globales mejoradas
let currentDesign = {
  color: "#F5E6D3",
  texture: "liso",
  pattern: "solido",
  model: "cuadrado",
  size: "50x50"
};

let savedDesigns = JSON.parse(localStorage.getItem("antojadas_designs") || "[]");
let designHistory = [];

// Mejorar la inicialización del personalizador
function initCustomizer() {
  // Tabs del personalizador con animaciones
  const tabBtns = document.querySelectorAll(".tab-btn");
  const tabContents = document.querySelectorAll(".tab-content");

  tabBtns.forEach((btn, index) => {
    btn.addEventListener("click", () => {
      const targetTab = btn.getAttribute("data-tab");

      // Animar salida de tab actual
      const currentActive = document.querySelector(".tab-content.active");
      if (currentActive) {
        currentActive.style.animation = "fadeOut 0.3s ease-out forwards";
        setTimeout(() => {
          currentActive.classList.remove("active");
          currentActive.style.animation = "";
        }, 300);
      }

      // Animar entrada de nuevo tab
      setTimeout(() => {
        tabBtns.forEach((t) => t.classList.remove("active"));
        tabContents.forEach((t) => t.classList.remove("active"));

        btn.classList.add("active");
        const newTab = document.getElementById(targetTab);
        newTab.classList.add("active");
        newTab.style.animation = "fadeInUp 0.5s ease-out forwards";
      }, 300);
    });
  });

  // Selección de colores mejorada
  const colorOptions = document.querySelectorAll(".color-option");
  colorOptions.forEach((option) => {
    option.addEventListener("click", () => {
      // Animar deselección
      colorOptions.forEach((c) => {
        c.classList.remove("active");
        c.style.transform = "scale(1)";
      });

      // Animar selección
      option.classList.add("active");
      option.style.transform = "scale(1.15) translateY(-5px)";

      currentDesign.color = option.getAttribute("data-color");
      update3DModel();
      updatePriceDisplay();
    });
  });

  // Selección de texturas mejorada
  const textureOptions = document.querySelectorAll(".texture-option");
  textureOptions.forEach((option) => {
    option.addEventListener("click", () => {
      textureOptions.forEach((t) => t.classList.remove("active"));
      option.classList.add("active");

      currentDesign.texture = option.getAttribute("data-texture");
      update3DModel();
      updatePriceDisplay();
    });
  });

  // Selección de patrones mejorada
  const patternOptions = document.querySelectorAll(".pattern-option");
  patternOptions.forEach((option) => {
    option.addEventListener("click", () => {
      patternOptions.forEach((p) => p.classList.remove("active"));
      option.classList.add("active");

      currentDesign.pattern = option.getAttribute("data-pattern");
      update3DModel();
      updatePriceDisplay();
    });
  });

  // Controles del viewer mejorados
  initViewerControls();

  // Acciones del personalizador mejoradas
  initCustomizerActions();
}

// Controles del viewer 3D mejorados
function initViewerControls() {
  const rotateLeft = document.getElementById("rotate-left");
  const rotateRight = document.getElementById("rotate-right");
  const zoomIn = document.getElementById("zoom-in");
  const zoomOut = document.getElementById("zoom-out");

  if (rotateLeft) {
    rotateLeft.addEventListener("click", () => {
      if (cushion) {
        cushion.rotation.y -= 0.3;
        addRotationFeedback("rotate-left");
      }
    });
  }

  if (rotateRight) {
    rotateRight.addEventListener("click", () => {
      if (cushion) {
        cushion.rotation.y += 0.3;
        addRotationFeedback("rotate-right");
      }
    });
  }

  if (zoomIn) {
    zoomIn.addEventListener("click", () => {
      if (camera) {
        camera.position.z = Math.max(camera.position.z - 0.8, 2);
        addZoomFeedback("zoom-in");
      }
    });
  }

  if (zoomOut) {
    zoomOut.addEventListener("click", () => {
      if (camera) {
        camera.position.z = Math.min(camera.position.z + 0.8, 10);
        addZoomFeedback("zoom-out");
      }
    });
  }
}

// Feedback visual para controles
function addRotationFeedback(direction) {
  const button = document.getElementById(direction);
  if (button) {
    button.style.transform = "scale(0.9)";
    setTimeout(() => {
      button.style.transform = "";
    }, 150);
  }
}

function addZoomFeedback(direction) {
  const button = document.getElementById(direction);
  if (button) {
    button.style.transform = "scale(0.9)";
    setTimeout(() => {
      button.style.transform = "";
    }, 150);
  }
}

// Acciones del personalizador mejoradas
function initCustomizerActions() {
  const saveDesign = document.getElementById("save-design");
  const requestQuote = document.getElementById("request-quote");

  if (saveDesign) {
    saveDesign.addEventListener("click", saveDesignAdvanced);
  }

  if (requestQuote) {
    requestQuote.addEventListener("click", requestQuoteAdvanced);
  }
}

// Guardar diseño avanzado
function saveDesignAdvanced() {
  const designId = Date.now().toString();
  const design = {
    id: designId,
    ...currentDesign,
    timestamp: new Date().toISOString(),
    name: `Diseño ${savedDesigns.length + 1}`
  };

  savedDesigns.push(design);
  localStorage.setItem("antojadas_designs", JSON.stringify(savedDesigns));

  // Feedback visual
  showNotification("¡Diseño guardado exitosamente!", "success");
  
  // Actualizar lista de diseños guardados si existe
  updateSavedDesignsList();
}

// Solicitar presupuesto avanzado
function requestQuoteAdvanced() {
  const design = { ...currentDesign };
  const price = calculatePrice(design);

  const message = `Hola! Me interesa solicitar un presupuesto para un almohadón personalizado:

🎨 Diseño:
• Color: ${getColorName(design.color)}
• Textura: ${design.texture}
• Patrón: ${design.pattern}
• Tamaño: ${design.size}

💰 Precio estimado: $${price.toLocaleString()}

¿Podrían enviarme información sobre tiempos de entrega y opciones de pago?`

  const whatsappUrl = `https://wa.me/5491123456789?text=${encodeURIComponent(message)}`;
  window.open(whatsappUrl, "_blank");

  showNotification("Redirigiendo a WhatsApp...", "info");
}

// Calcular precio dinámico
function calculatePrice(design) {
  let basePrice = 25000;
  
  // Ajustes por textura
  const textureMultipliers = {
    "liso": 1.0,
    "rugoso": 1.2,
    "tejido": 1.5
  };
  
  // Ajustes por patrón
  const patternMultipliers = {
    "solido": 1.0,
    "rayas": 1.3,
    "geometrico": 1.6
  };
  
  const textureMultiplier = textureMultipliers[design.texture] || 1.0;
  const patternMultiplier = patternMultipliers[design.pattern] || 1.0;
  
  return Math.round(basePrice * textureMultiplier * patternMultiplier);
}

// Obtener nombre del color
function getColorName(colorCode) {
  const colorNames = {
    "#F5E6D3": "Beige Claro",
    "#E8D5B7": "Beige Medio",
    "#A0522D": "Marrón Clásico",
    "#8B7355": "Marrón Oscuro",
    "#D2B48C": "Tostado",
    "#CD853F": "Dorado"
  };
  return colorNames[colorCode] || "Personalizado";
}

// Actualizar display de precio
function updatePriceDisplay() {
  const price = calculatePrice(currentDesign);
  let priceDisplay = document.getElementById("price-display");
  
  if (!priceDisplay) {
    priceDisplay = document.createElement("div");
    priceDisplay.id = "price-display";
    priceDisplay.className = "price-display";
    document.querySelector(".customizer-actions").prepend(priceDisplay);
  }
  
  priceDisplay.innerHTML = `
    <div class="price-label">Precio estimado:</div>
    <div class="price-value">$${price.toLocaleString()}</div>
  `;
}

// Notificaciones mejoradas
function showNotification(message, type = "info") {
  const notification = document.createElement("div");
  notification.className = `notification notification-${type}`;
  notification.innerHTML = `
    <div class="notification-content">
      <span class="notification-icon">${getNotificationIcon(type)}</span>
      <span class="notification-message">${message}</span>
    </div>
  `;
  
  document.body.appendChild(notification);
  
  // Animar entrada
  setTimeout(() => {
    notification.classList.add("show");
  }, 100);
  
  // Remover después de 3 segundos
  setTimeout(() => {
    notification.classList.remove("show");
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

function getNotificationIcon(type) {
  const icons = {
    "success": "✓",
    "error": "✗",
    "info": "ℹ",
    "warning": "⚠"
  };
  return icons[type] || "ℹ";
}

// Actualizar modelo 3D mejorado
function update3DModel() {
  if (!cushion) return;

  // Actualizar color con transición suave
  const newColor = currentDesign.color.replace("#", "0x");
  const currentColor = cushion.material.color.getHex();
  
  // Animación de cambio de color
  animateColorChange(currentColor, newColor);

  // Actualizar textura
  updateTexture(currentDesign.texture);
  
  // Actualizar patrón
  updatePattern(currentDesign.pattern);
  
  console.log(`[v1] Modelo actualizado:`, currentDesign);
}

// Animación de cambio de color
function animateColorChange(fromColor, toColor) {
  const steps = 20;
  const stepTime = 50;
  let currentStep = 0;
  
  const animate = () => {
    if (currentStep <= steps) {
      const progress = currentStep / steps;
      const currentColor = fromColor + (toColor - fromColor) * progress;
      cushion.material.color.setHex(Math.round(currentColor));
      currentStep++;
      setTimeout(animate, stepTime);
    }
  };
  
  animate();
}

// Actualizar textura
function updateTexture(texture) {
  switch (texture) {
    case "rugoso":
      cushion.material.roughness = 0.9;
      cushion.material.metalness = 0.1;
      break;
    case "tejido":
      cushion.material.roughness = 0.7;
      cushion.material.metalness = 0.0;
      break;
    default:
      cushion.material.roughness = 0.3;
      cushion.material.metalness = 0.0;
  }
}

// Actualizar patrón
function updatePattern(pattern) {
  // Los patrones se implementarían con texturas reales
  console.log(`Patrón actualizado: ${pattern}`);
}

// Actualizar lista de diseños guardados
function updateSavedDesignsList() {
  // Esta función se implementaría si agregamos una sección de diseños guardados
  console.log("Diseños guardados:", savedDesigns);
}

// Agregar animaciones CSS para las notificaciones
const notificationStyles = `
<style>
.notification {
  position: fixed;
  top: 20px;
  right: 20px;
  background: white;
  border-radius: 12px;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  padding: 15px 20px;
  z-index: 10000;
  transform: translateX(100%);
  transition: transform 0.3s ease;
  border-left: 4px solid var(--color-primary);
}

.notification.show {
  transform: translateX(0);
}

.notification-content {
  display: flex;
  align-items: center;
  gap: 10px;
}

.notification-icon {
  font-size: 1.2rem;
  font-weight: bold;
}

.notification-success {
  border-left-color: #28a745;
}

.notification-error {
  border-left-color: #dc3545;
}

.notification-info {
  border-left-color: #17a2b8;
}

.notification-warning {
  border-left-color: #ffc107;
}

.price-display {
  background: linear-gradient(135deg, 
    rgba(160, 82, 45, 0.1) 0%, 
    rgba(205, 133, 63, 0.05) 100%);
  border-radius: 12px;
  padding: 15px;
  margin-bottom: 15px;
  text-align: center;
  border: 1px solid rgba(160, 82, 45, 0.2);
}

.price-label {
  font-size: 0.9rem;
  color: var(--color-muted-foreground);
  margin-bottom: 5px;
}

.price-value {
  font-size: 1.5rem;
  font-weight: 700;
  color: var(--color-primary);
}

@keyframes fadeOut {
  from {
    opacity: 1;
    transform: translateY(0);
  }
  to {
    opacity: 0;
    transform: translateY(-20px);
  }
}
</style>
`;

// Agregar estilos al head
document.head.insertAdjacentHTML("beforeend", notificationStyles);

// Personalizador 3D - Texturas Reales y Controles Avanzados

// Variables globales para texturas y materiales
let textureLoader, materialLibrary, currentMaterial;
let isMouseDown = false, mouseX = 0, mouseY = 0;
let autoRotate = true, rotationSpeed = 0.005;

// Inicializar texturas y materiales reales
function initRealisticMaterials() {
  textureLoader = new THREE.TextureLoader();
  
  // Biblioteca de materiales PBR
  materialLibrary = {
    // Materiales de tela
    tela_lisa: createFabricMaterial("#F5E6D3", "liso"),
    tela_rugosa: createFabricMaterial("#E8D5B7", "rugoso"),
    tela_tejido: createFabricMaterial("#A0522D", "tejido"),
    
    // Materiales de cuero
    cuero_suave: createLeatherMaterial("#8B7355", "suave"),
    cuero_texturado: createLeatherMaterial("#CD853F", "texturado"),
    
    // Materiales especiales
    lino_natural: createLinenMaterial("#D2B48C"),
    algodon_orgánico: createCottonMaterial("#F5E6D3")
  };
  
  currentMaterial = materialLibrary.tela_lisa;
}

// Crear material de tela con propiedades PBR
function createFabricMaterial(color, textureType) {
  const material = new THREE.MeshStandardMaterial({
    color: color,
    roughness: textureType === "rugoso" ? 0.8 : textureType === "tejido" ? 0.6 : 0.4,
    metalness: 0.0,
    normalScale: new THREE.Vector2(1, 1),
    envMapIntensity: 0.3
  });
  
  // Aplicar textura normal según el tipo
  if (textureType === "rugoso") {
    material.normalMap = createFabricNormalMap();
    material.normalScale.set(0.5, 0.5);
  } else if (textureType === "tejido") {
    material.normalMap = createWeaveNormalMap();
    material.normalScale.set(0.3, 0.3);
  }
  
  // Aplicar textura de rugosidad
  material.roughnessMap = createRoughnessMap(textureType);
  
  return material;
}

// Crear material de cuero
function createLeatherMaterial(color, type) {
  const material = new THREE.MeshStandardMaterial({
    color: color,
    roughness: type === "suave" ? 0.3 : 0.7,
    metalness: 0.1,
    normalScale: new THREE.Vector2(1, 1),
    envMapIntensity: 0.5
  });
  
  material.normalMap = createLeatherNormalMap();
  material.normalScale.set(0.4, 0.4);
  material.roughnessMap = createLeatherRoughnessMap();
  
  return material;
}

// Crear material de lino
function createLinenMaterial(color) {
  const material = new THREE.MeshStandardMaterial({
    color: color,
    roughness: 0.7,
    metalness: 0.0,
    normalScale: new THREE.Vector2(1, 1),
    envMapIntensity: 0.2
  });
  
  material.normalMap = createLinenNormalMap();
  material.normalScale.set(0.2, 0.2);
  
  return material;
}

// Crear material de algodón
function createCottonMaterial(color) {
  const material = new THREE.MeshStandardMaterial({
    color: color,
    roughness: 0.5,
    metalness: 0.0,
    normalScale: new THREE.Vector2(1, 1),
    envMapIntensity: 0.3
  });
  
  material.normalMap = createCottonNormalMap();
  material.normalScale.set(0.1, 0.1);
  
  return material;
}

// Crear texturas procedurales
function createFabricNormalMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  // Crear patrón de tela
  const imageData = ctx.createImageData(512, 512);
  const data = imageData.data;
  
  for (let i = 0; i < data.length; i += 4) {
    const x = (i / 4) % 512;
    const y = Math.floor((i / 4) / 512);
    
    const noise = Math.sin(x * 0.1) * Math.cos(y * 0.1) * 0.5 + 0.5;
    const value = Math.floor(noise * 255);
    
    data[i] = value;     // R
    data[i + 1] = value; // G
    data[i + 2] = 255;   // B
    data[i + 3] = 255;   // A
  }
  
  ctx.putImageData(imageData, 0, 0);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(4, 4);
  
  return texture;
}

function createWeaveNormalMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  // Crear patrón de tejido
  for (let x = 0; x < 512; x++) {
    for (let y = 0; y < 512; y++) {
      const weaveX = Math.sin(x * 0.05) * 0.5 + 0.5;
      const weaveY = Math.cos(y * 0.05) * 0.5 + 0.5;
      const pattern = (weaveX + weaveY) / 2;
      
      const r = Math.floor(pattern * 255);
      const g = Math.floor(pattern * 255);
      const b = 255;
      
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(8, 8);
  
  return texture;
}

function createLeatherNormalMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  // Crear patrón de cuero
  for (let x = 0; x < 512; x++) {
    for (let y = 0; y < 512; y++) {
      const noise1 = Math.sin(x * 0.02) * Math.cos(y * 0.02);
      const noise2 = Math.sin(x * 0.08) * Math.cos(y * 0.08) * 0.3;
      const pattern = (noise1 + noise2) * 0.5 + 0.5;
      
      const r = Math.floor(pattern * 255);
      const g = Math.floor(pattern * 255);
      const b = 255;
      
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  
  return texture;
}

function createLinenNormalMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  // Crear patrón de lino
  for (let x = 0; x < 512; x++) {
    for (let y = 0; y < 512; y++) {
      const linenX = Math.sin(x * 0.1) * 0.3 + 0.5;
      const linenY = Math.cos(y * 0.15) * 0.2 + 0.5;
      const pattern = (linenX + linenY) / 2;
      
      const r = Math.floor(pattern * 255);
      const g = Math.floor(pattern * 255);
      const b = 255;
      
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(6, 6);
  
  return texture;
}

function createCottonNormalMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  // Crear patrón de algodón
  for (let x = 0; x < 512; x++) {
    for (let y = 0; y < 512; y++) {
      const cottonX = Math.sin(x * 0.2) * 0.1 + 0.5;
      const cottonY = Math.cos(y * 0.25) * 0.1 + 0.5;
      const pattern = (cottonX + cottonY) / 2;
      
      const r = Math.floor(pattern * 255);
      const g = Math.floor(pattern * 255);
      const b = 255;
      
      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(10, 10);
  
  return texture;
}

// Crear mapas de rugosidad
function createRoughnessMap(textureType) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  let roughness = 0.5;
  if (textureType === "rugoso") roughness = 0.8;
  else if (textureType === "tejido") roughness = 0.6;
  else if (textureType === "liso") roughness = 0.3;
  
  const value = Math.floor(roughness * 255);
  ctx.fillStyle = `rgb(${value}, ${value}, ${value})`;
  ctx.fillRect(0, 0, 512, 512);
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  
  return texture;
}

function createLeatherRoughnessMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  // Crear variación de rugosidad para cuero
  for (let x = 0; x < 512; x++) {
    for (let y = 0; y < 512; y++) {
      const variation = Math.sin(x * 0.05) * Math.cos(y * 0.05) * 0.2 + 0.6;
      const value = Math.floor(variation * 255);
      
      ctx.fillStyle = `rgb(${value}, ${value}, ${value})`;
      ctx.fillRect(x, y, 1, 1);
    }
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  
  return texture;
}

// Inicializar controles interactivos
function initInteractiveControls() {
  const canvas = document.getElementById("three-canvas");
  if (!canvas) return;
  
  // Orbit controls con mouse
  canvas.addEventListener('mousedown', onMouseDown);
  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('wheel', onMouseWheel);
  
  // Touch controls para móviles
  canvas.addEventListener('touchstart', onTouchStart);
  canvas.addEventListener('touchmove', onTouchMove);
  canvas.addEventListener('touchend', onTouchEnd);
  
  // Doble clic para reset
  canvas.addEventListener('dblclick', resetView);
  
  // Botón de reset
  const resetBtn = document.getElementById("reset-view");
  if (resetBtn) {
    resetBtn.addEventListener('click', resetView);
  }
}

// Eventos de mouse
function onMouseDown(event) {
  isMouseDown = true;
  mouseX = event.clientX;
  mouseY = event.clientY;
  autoRotate = false;
}

function onMouseMove(event) {
  if (!isMouseDown || !cushion) return;
  
  const deltaX = event.clientX - mouseX;
  const deltaY = event.clientY - mouseY;
  
  cushion.rotation.y += deltaX * 0.01;
  cushion.rotation.x += deltaY * 0.01;
  
  // Limitar rotación X
  cushion.rotation.x = Math.max(-Math.PI/2, Math.min(Math.PI/2, cushion.rotation.x));
  
  mouseX = event.clientX;
  mouseY = event.clientY;
}

function onMouseUp(event) {
  isMouseDown = false;
  // Reanudar rotación automática después de un tiempo
  setTimeout(() => {
    if (!isMouseDown) {
      autoRotate = true;
    }
  }, 2000);
}

function onMouseWheel(event) {
  event.preventDefault();
  
  if (!camera) return;
  
  const zoomSpeed = 0.1;
  const newZ = camera.position.z + (event.deltaY > 0 ? zoomSpeed : -zoomSpeed);
  camera.position.z = Math.max(2, Math.min(10, newZ));
  
  // Actualizar cámara
  camera.updateProjectionMatrix();
}

// Eventos de touch
let lastTouchDistance = 0;

function onTouchStart(event) {
  event.preventDefault();
  autoRotate = false;
  
  if (event.touches.length === 1) {
    mouseX = event.touches[0].clientX;
    mouseY = event.touches[0].clientY;
    isMouseDown = true;
  } else if (event.touches.length === 2) {
    const touch1 = event.touches[0];
    const touch2 = event.touches[1];
    lastTouchDistance = Math.sqrt(
      Math.pow(touch2.clientX - touch1.clientX, 2) +
      Math.pow(touch2.clientY - touch1.clientY, 2)
    );
  }
}

function onTouchMove(event) {
  event.preventDefault();
  
  if (event.touches.length === 1 && isMouseDown && cushion) {
    const touch = event.touches[0];
    const deltaX = touch.clientX - mouseX;
    const deltaY = touch.clientY - mouseY;
    
    cushion.rotation.y += deltaX * 0.01;
    cushion.rotation.x += deltaY * 0.01;
    
    // Limitar rotación X
    cushion.rotation.x = Math.max(-Math.PI/2, Math.min(Math.PI/2, cushion.rotation.x));
    
    mouseX = touch.clientX;
    mouseY = touch.clientY;
  } else if (event.touches.length === 2 && camera) {
    const touch1 = event.touches[0];
    const touch2 = event.touches[1];
    const distance = Math.sqrt(
      Math.pow(touch2.clientX - touch1.clientX, 2) +
      Math.pow(touch2.clientY - touch1.clientY, 2)
    );
    
    if (lastTouchDistance > 0) {
      const zoomSpeed = 0.01;
      const newZ = camera.position.z + (lastTouchDistance - distance) * zoomSpeed;
      camera.position.z = Math.max(2, Math.min(10, newZ));
      camera.updateProjectionMatrix();
    }
    
    lastTouchDistance = distance;
  }
}

function onTouchEnd(event) {
  event.preventDefault();
  isMouseDown = false;
  lastTouchDistance = 0;
  
  // Reanudar rotación automática
  setTimeout(() => {
    if (!isMouseDown) {
      autoRotate = true;
    }
  }, 2000);
}

// Reset view
function resetView() {
  if (!cushion || !camera) return;
  
  // Animación suave hacia la posición inicial
  animateToPosition({
    rotation: { x: 0, y: 0, z: 0 },
    camera: { x: 0, y: 0, z: 5 }
  });
  
  autoRotate = true;
  showNotification("Vista restablecida", "info");
}

// Animación suave hacia una posición
function animateToPosition(target) {
  const duration = 1000; // 1 segundo
  const startTime = Date.now();
  
  const startRotation = {
    x: cushion.rotation.x,
    y: cushion.rotation.y,
    z: cushion.rotation.z
  };
  
  const startCamera = {
    x: camera.position.x,
    y: camera.position.y,
    z: camera.position.z
  };
  
  function animate() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Easing function (ease-out)
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    
    // Interpolar rotación
    cushion.rotation.x = startRotation.x + (target.rotation.x - startRotation.x) * easeProgress;
    cushion.rotation.y = startRotation.y + (target.rotation.y - startRotation.y) * easeProgress;
    cushion.rotation.z = startRotation.z + (target.rotation.z - startRotation.z) * easeProgress;
    
    // Interpolar cámara
    camera.position.x = startCamera.x + (target.camera.x - startCamera.x) * easeProgress;
    camera.position.y = startCamera.y + (target.camera.y - startCamera.y) * easeProgress;
    camera.position.z = startCamera.z + (target.camera.z - startCamera.z) * easeProgress;
    
    if (progress < 1) {
      requestAnimationFrame(animate);
    }
  }
  
  animate();
}

// Actualizar modelo 3D con materiales reales
function update3DModelWithMaterials() {
  if (!cushion) return;
  
  // Determinar material basado en selecciones
  let materialKey = "tela_lisa";
  
  if (currentDesign.texture === "rugoso") {
    materialKey = "tela_rugosa";
  } else if (currentDesign.texture === "tejido") {
    materialKey = "tela_tejido";
  }
  
  // Aplicar material
  const newMaterial = materialLibrary[materialKey].clone();
  newMaterial.color.setHex(currentDesign.color.replace("#", "0x"));
  
  // Aplicar patrón si es necesario
  if (currentDesign.pattern !== "solido") {
    applyPattern(newMaterial, currentDesign.pattern);
  }
  
  cushion.material = newMaterial;
  
  // Actualizar precio
  updatePriceDisplay();
}

// Aplicar patrones
function applyPattern(material, pattern) {
  switch (pattern) {
    case "rayas":
      material.map = createStripesPattern(material.color);
      break;
    case "geometrico":
      material.map = createGeometricPattern(material.color);
      break;
  }
}

// Crear patrón de rayas
function createStripesPattern(baseColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  const color = new THREE.Color(baseColor);
  const lighterColor = color.clone().multiplyScalar(1.2);
  
  for (let x = 0; x < 512; x++) {
    const stripe = Math.floor(x / 20) % 2;
    const currentColor = stripe === 0 ? color : lighterColor;
    
    ctx.fillStyle = `rgb(${Math.floor(currentColor.r * 255)}, ${Math.floor(currentColor.g * 255)}, ${Math.floor(currentColor.b * 255)})`;
    ctx.fillRect(x, 0, 1, 512);
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 2);
  
  return texture;
}

// Crear patrón geométrico
function createGeometricPattern(baseColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  
  const color = new THREE.Color(baseColor);
  const darkerColor = color.clone().multiplyScalar(0.8);
  
  ctx.fillStyle = `rgb(${Math.floor(color.r * 255)}, ${Math.floor(color.g * 255)}, ${Math.floor(color.b * 255)})`;
  ctx.fillRect(0, 0, 512, 512);
  
  ctx.fillStyle = `rgb(${Math.floor(darkerColor.r * 255)}, ${Math.floor(darkerColor.g * 255)}, ${Math.floor(darkerColor.b * 255)})`;
  
  for (let x = 0; x < 512; x += 64) {
    for (let y = 0; y < 512; y += 64) {
      if ((x + y) % 128 === 0) {
        ctx.fillRect(x, y, 32, 32);
      }
    }
  }
  
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 1);
  
  return texture;
}

// Función de animación mejorada
function animate() {
  requestAnimationFrame(animate);
  
  if (cushion) {
    // Rotación automática suave
    if (autoRotate) {
      cushion.rotation.y += rotationSpeed;
    }
    
    // Animación sutil de flotación
    cushion.position.y = Math.sin(Date.now() * 0.001) * 0.05;
  }
  
  if (renderer && scene && camera) {
    renderer.render(scene, camera);
  }
}

// Inicializar iluminación mejorada
function initAdvancedLighting() {
  // Luz ambiental suave
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
  scene.add(ambientLight);
  
  // Luz direccional principal
  const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
  directionalLight.position.set(5, 5, 5);
  directionalLight.castShadow = true;
  directionalLight.shadow.mapSize.width = 2048;
  directionalLight.shadow.mapSize.height = 2048;
  scene.add(directionalLight);
  
  // Luz de relleno
  const fillLight = new THREE.DirectionalLight(0xffffff, 0.3);
  fillLight.position.set(-5, 3, -5);
  scene.add(fillLight);
  
  // Luz de acento
  const accentLight = new THREE.PointLight(0xffd700, 0.5, 10);
  accentLight.position.set(0, 3, 3);
  scene.add(accentLight);
  
  // Configurar sombras
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}

// Actualizar función de inicialización del 3D
function init3DViewer() {
  const container = document.getElementById("canvas-container");
  const canvas = document.getElementById("three-canvas");

  if (!container || !canvas) return;

  // Limpiar escena anterior
  if (renderer) {
    renderer.dispose();
  }

  // Configurar escena
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0xf8f9fa);

  // Configurar cámara
  camera = new THREE.PerspectiveCamera(75, container.offsetWidth / container.offsetHeight, 0.1, 1000);
  camera.position.set(0, 0, 5);

  // Configurar renderer
  renderer = new THREE.WebGLRenderer({ canvas: canvas, antialias: true });
  renderer.setSize(container.offsetWidth, container.offsetHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;

  // Inicializar materiales reales
  initRealisticMaterials();

  // Crear geometría del almohadón
  const geometry = new THREE.BoxGeometry(2, 0.5, 2);
  cushion = new THREE.Mesh(geometry, currentMaterial);
  cushion.castShadow = true;
  cushion.receiveShadow = true;
  scene.add(cushion);

  // Inicializar iluminación avanzada
  initAdvancedLighting();

  // Agregar suelo para sombras
  const floorGeometry = new THREE.PlaneGeometry(10, 10);
  const floorMaterial = new THREE.MeshLambertMaterial({ color: 0xffffff });
  const floor = new THREE.Mesh(floorGeometry, floorMaterial);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -1;
  floor.receiveShadow = true;
  scene.add(floor);

  // Inicializar controles interactivos
  initInteractiveControls();

  // Iniciar animación
  animate();

  // Manejar redimensionamiento
  window.addEventListener("resize", onWindowResize);
}

// Actualizar función de actualización del modelo
function update3DModel() {
  update3DModelWithMaterials();
}

// Sistema de Notificaciones Elegantes
class NotificationSystem {
  constructor() {
    this.container = document.getElementById('notification-container');
    this.notifications = new Map();
    this.maxNotifications = 5;
    this.defaultDuration = 4000;
  }

  // Crear notificación
  create(type, title, message, options = {}) {
    const id = this.generateId();
    const notification = this.buildNotification(id, type, title, message, options);
    
    // Limitar número de notificaciones
    if (this.notifications.size >= this.maxNotifications) {
      this.removeOldest();
    }
    
    this.container.appendChild(notification);
    this.notifications.set(id, notification);
    
    // Mostrar con animación
    setTimeout(() => {
      notification.classList.add('show');
    }, 10);
    
    // Auto-remover si tiene duración
    if (options.duration !== false) {
      const duration = options.duration || this.defaultDuration;
      setTimeout(() => {
        this.remove(id);
      }, duration);
    }
    
    return id;
  }

  // Construir elemento de notificación
  buildNotification(id, type, title, message, options) {
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.dataset.id = id;
    
    // Icono según el tipo
    const icon = this.getIcon(type);
    
    // Contenido
    notification.innerHTML = `
      <div class="notification-icon">${icon}</div>
      <div class="notification-content">
        <div class="notification-title">${title}</div>
        <div class="notification-message">${message}</div>
        ${options.progress ? this.buildProgressBar() : ''}
        ${options.actions ? this.buildActions(options.actions) : ''}
      </div>
      <button class="notification-close" onclick="notificationSystem.remove('${id}')">×</button>
    `;
    
    // Efectos especiales
    if (options.effect) {
      notification.classList.add(options.effect);
    }
    
    return notification;
  }

  // Obtener icono según el tipo
  getIcon(type) {
    const icons = {
      success: '✓',
      error: '✕',
      warning: '⚠',
      info: 'ℹ',
      progress: '⏳',
      action: '⚡'
    };
    return icons[type] || 'ℹ';
  }

  // Construir barra de progreso
  buildProgressBar() {
    return `
      <div class="progress-bar">
        <div class="progress-fill" style="width: 0%"></div>
      </div>
    `;
  }

  // Construir acciones
  buildActions(actions) {
    const actionsHtml = actions.map(action => {
      const className = action.primary ? 'notification-action-btn' : 'notification-action-btn secondary';
      return `<a href="${action.href || '#'}" class="${className}" onclick="${action.onclick || ''}">${action.text}</a>`;
    }).join('');
    
    return `<div class="notification-actions">${actionsHtml}</div>`;
  }

  // Actualizar progreso
  updateProgress(id, progress) {
    const notification = this.notifications.get(id);
    if (notification) {
      const progressFill = notification.querySelector('.progress-fill');
      if (progressFill) {
        progressFill.style.width = `${Math.min(100, Math.max(0, progress))}%`;
      }
    }
  }

  // Remover notificación
  remove(id) {
    const notification = this.notifications.get(id);
    if (notification) {
      notification.classList.add('hide');
      setTimeout(() => {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
        this.notifications.delete(id);
      }, 400);
    }
  }

  // Remover la más antigua
  removeOldest() {
    const oldestId = this.notifications.keys().next().value;
    if (oldestId) {
      this.remove(oldestId);
    }
  }

  // Limpiar todas
  clear() {
    this.notifications.forEach((notification, id) => {
      this.remove(id);
    });
  }

  // Generar ID único
  generateId() {
    return 'notification_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  // Métodos de conveniencia
  success(title, message, options = {}) {
    return this.create('success', title, message, options);
  }

  error(title, message, options = {}) {
    return this.create('error', title, message, { ...options, duration: 6000 });
  }

  warning(title, message, options = {}) {
    return this.create('warning', title, message, options);
  }

  info(title, message, options = {}) {
    return this.create('info', title, message, options);
  }

  progress(title, message, options = {}) {
    return this.create('progress', title, message, { ...options, duration: false });
  }

  action(title, message, actions, options = {}) {
    return this.create('action', title, message, { ...options, actions, duration: 8000 });
  }
}

// Instancia global del sistema de notificaciones
const notificationSystem = new NotificationSystem();

// Funciones de conveniencia globales
function showNotification(message, type = 'info', options = {}) {
  const title = options.title || getDefaultTitle(type);
  return notificationSystem[type](title, message, options);
}

function getDefaultTitle(type) {
  const titles = {
    success: '¡Éxito!',
    error: 'Error',
    warning: 'Advertencia',
    info: 'Información',
    progress: 'Procesando...',
    action: 'Acción requerida'
  };
  return titles[type] || 'Notificación';
}

// Notificaciones específicas para el personalizador
function showCustomizerNotification(type, message, options = {}) {
  const titles = {
    success: '¡Diseño guardado!',
    error: 'Error al guardar',
    warning: 'Atención',
    info: 'Personalizador',
    progress: 'Cargando...',
    action: 'Acción requerida'
  };
  
  return notificationSystem[type](titles[type], message, options);
}

// Notificaciones de producto
function showProductNotification(type, message, options = {}) {
  const titles = {
    success: '¡Producto agregado!',
    error: 'Error en el producto',
    warning: 'Stock limitado',
    info: 'Información del producto',
    progress: 'Procesando pedido...',
    action: 'Completar pedido'
  };
  
  return notificationSystem[type](titles[type], message, options);
}

// Notificaciones de contacto
function showContactNotification(type, message, options = {}) {
  const titles = {
    success: '¡Mensaje enviado!',
    error: 'Error al enviar',
    warning: 'Campos requeridos',
    info: 'Información de contacto',
    progress: 'Enviando mensaje...',
    action: 'Verificar datos'
  };
  
  return notificationSystem[type](titles[type], message, options);
}

// Ejemplos de uso y demostración
function demonstrateNotifications() {
  // Notificación de éxito
  setTimeout(() => {
    showCustomizerNotification('success', 'Tu diseño personalizado ha sido guardado correctamente', {
      effect: 'bounce'
    });
  }, 1000);

  // Notificación de información
  setTimeout(() => {
    showCustomizerNotification('info', 'Puedes rotar el modelo arrastrando con el mouse', {
      duration: 6000
    });
  }, 3000);

  // Notificación de progreso
  setTimeout(() => {
    const progressId = showCustomizerNotification('progress', 'Aplicando textura realista...', {
      duration: false
    });
    
    // Simular progreso
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      notificationSystem.updateProgress(progressId, progress);
      
      if (progress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          notificationSystem.remove(progressId);
          showCustomizerNotification('success', 'Textura aplicada correctamente');
        }, 500);
      }
    }, 200);
  }, 5000);

  // Notificación de acción
  setTimeout(() => {
    showCustomizerNotification('action', '¿Quieres guardar tu diseño actual?', [
      {
        text: 'Guardar',
        primary: true,
        onclick: 'saveDesign()'
      },
      {
        text: 'Cancelar',
        primary: false,
        onclick: 'notificationSystem.clear()'
      }
    ]);
  }, 8000);

  // Notificación de error
  setTimeout(() => {
    showCustomizerNotification('error', 'No se pudo conectar con el servidor. Intenta nuevamente.', {
      effect: 'shake'
    });
  }, 12000);
}

// Integrar con funciones existentes
function updateSaveDesign() {
  try {
    // Simular guardado
    const designData = {
      color: currentDesign.color,
      texture: currentDesign.texture,
      pattern: currentDesign.pattern,
      timestamp: new Date().toISOString()
    };
    
    localStorage.setItem('savedDesign', JSON.stringify(designData));
    
    showCustomizerNotification('success', 'Diseño guardado en tu dispositivo', {
      effect: 'bounce'
    });
    
  } catch (error) {
    showCustomizerNotification('error', 'Error al guardar el diseño: ' + error.message);
  }
}

function updateRequestQuote() {
  try {
    const designData = {
      color: currentDesign.color,
      texture: currentDesign.texture,
      pattern: currentDesign.pattern,
      price: calculatePrice()
    };
    
    const message = `Hola! Me interesa personalizar un almohadón con las siguientes características:
    
Color: ${currentDesign.color}
Textura: ${currentDesign.texture}
Patrón: ${currentDesign.pattern}
Precio estimado: $${designData.price}

¿Podrían enviarme más información?`;
    
    const whatsappUrl = `https://wa.me/573001234567?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    
    showContactNotification('success', 'Redirigiendo a WhatsApp...', {
      effect: 'bounce'
    });
    
  } catch (error) {
    showContactNotification('error', 'Error al generar el enlace de WhatsApp: ' + error.message);
  }
}

// Reemplazar funciones existentes
function saveDesign() {
  updateSaveDesign();
}

function requestQuote() {
  updateRequestQuote();
}

// Inicializar sistema de notificaciones
document.addEventListener('DOMContentLoaded', function() {
  // Mostrar notificación de bienvenida
  setTimeout(() => {
    showCustomizerNotification('info', '¡Bienvenido al personalizador 3D! Arrastra para rotar, scroll para zoom', {
      duration: 8000
    });
  }, 2000);
  
  // Demostrar notificaciones (opcional)
  // demonstrateNotifications();
});

// Interacciones Mejoradas - Animaciones y Transiciones

// Variables para control de animaciones
let isTransitioning = false;
let currentTab = 'colores';
let animationQueue = [];

// Inicializar interacciones mejoradas
function initEnhancedInteractions() {
  initTabAnimations();
  initColorTransitions();
  initHoverEffects();
  initTactileFeedback();
  initModelAnimations();
}

// Animaciones de cambio de tab con fade
function initTabAnimations() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');
  
  tabButtons.forEach(button => {
    button.addEventListener('click', function() {
      const targetTab = this.dataset.tab;
      
      if (targetTab === currentTab || isTransitioning) return;
      
      isTransitioning = true;
      
      // Animar salida del tab actual
      const currentContent = document.querySelector(`.tab-content.active`);
      if (currentContent) {
        currentContent.classList.add('fade-out');
        
        setTimeout(() => {
          currentContent.classList.remove('active', 'fade-out');
          
          // Animar entrada del nuevo tab
          const newContent = document.querySelector(`#${targetTab}`);
          if (newContent) {
            newContent.classList.add('active');
            
            // Actualizar botones
            tabButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            currentTab = targetTab;
            isTransitioning = false;
            
            // Efecto de entrada
            animateTabContent(newContent);
          }
        }, 200);
      }
    });
  });
}

// Animar contenido del tab
function animateTabContent(content) {
  const elements = content.querySelectorAll('.color-option, .texture-option, .pattern-option');
  
  elements.forEach((element, index) => {
    element.style.opacity = '0';
    element.style.transform = 'translateY(20px)';
    
    setTimeout(() => {
      element.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
      element.style.opacity = '1';
      element.style.transform = 'translateY(0)';
    }, index * 50);
  });
}

// Transiciones de color suaves en el modelo 3D
function initColorTransitions() {
  const colorOptions = document.querySelectorAll('.color-option');
  
  colorOptions.forEach(option => {
    option.addEventListener('click', function() {
      const color = this.dataset.color;
      
      // Efecto visual en la opción
      this.classList.add('active');
      setTimeout(() => {
        this.classList.remove('active');
      }, 2000);
      
      // Transición suave en el modelo 3D
      if (cushion && cushion.material) {
        // Agregar clase de transición
        cushion.material.class = 'model-color-transition';
        
        // Animar cambio de color
        animateColorChange(color);
      }
    });
  });
}

// Animar cambio de color
function animateColorChange(newColor) {
  if (!cushion || !cushion.material) return;
  
  const startColor = new THREE.Color(cushion.material.color);
  const endColor = new THREE.Color(newColor);
  const duration = 500;
  const startTime = Date.now();
  
  function animate() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Easing function (ease-out)
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    
    // Interpolar color
    const currentColor = startColor.clone().lerp(endColor, easeProgress);
    cushion.material.color = currentColor;
    
    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      // Remover clase de transición
      cushion.material.class = '';
    }
  }
  
  animate();
}

// Efectos hover sofisticados
function initHoverEffects() {
  // Efectos para opciones de color
  const colorOptions = document.querySelectorAll('.color-option');
  colorOptions.forEach(option => {
    option.addEventListener('mouseenter', function() {
      this.style.transform = 'scale(1.1)';
      this.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.2)';
    });
    
    option.addEventListener('mouseleave', function() {
      if (!this.classList.contains('active')) {
        this.style.transform = 'scale(1)';
        this.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
      }
    });
  });
  
  // Efectos para opciones de textura
  const textureOptions = document.querySelectorAll('.texture-option');
  textureOptions.forEach(option => {
    option.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-5px) scale(1.05)';
      this.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.15)';
    });
    
    option.addEventListener('mouseleave', function() {
      if (!this.classList.contains('active')) {
        this.style.transform = 'translateY(0) scale(1)';
        this.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
      }
    });
  });
  
  // Efectos para opciones de patrón
  const patternOptions = document.querySelectorAll('.pattern-option');
  patternOptions.forEach(option => {
    option.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-5px) scale(1.05)';
      this.style.boxShadow = '0 15px 35px rgba(0, 0, 0, 0.15)';
    });
    
    option.addEventListener('mouseleave', function() {
      if (!this.classList.contains('active')) {
        this.style.transform = 'translateY(0) scale(1)';
        this.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
      }
    });
  });
  
  // Efectos para botones
  const buttons = document.querySelectorAll('.btn-primary, .btn-secondary, .btn-outline');
  buttons.forEach(button => {
    button.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-3px)';
      this.style.boxShadow = '0 12px 30px rgba(0, 0, 0, 0.2)';
    });
    
    button.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(0)';
      this.style.boxShadow = '0 4px 15px rgba(0, 0, 0, 0.1)';
    });
  });
  
  // Efectos para controles del viewer
  const viewerControls = document.querySelectorAll('.viewer-controls button');
  viewerControls.forEach(button => {
    button.addEventListener('mouseenter', function() {
      this.style.transform = 'scale(1.1) translateY(-2px)';
    });
    
    button.addEventListener('mouseleave', function() {
      this.style.transform = 'scale(1) translateY(0)';
    });
  });
}

// Feedback táctil en todos los controles
function initTactileFeedback() {
  // Efectos de ripple para botones
  const buttons = document.querySelectorAll('.btn-primary, .btn-secondary, .btn-outline, .viewer-controls button');
  
  buttons.forEach(button => {
    button.addEventListener('click', function(e) {
      // Crear efecto de ripple
      createRippleEffect(e, this);
      
      // Efecto de vibración en dispositivos móviles
      if (navigator.vibrate) {
        navigator.vibrate(50);
      }
    });
  });
  
  // Efectos táctiles para opciones
  const options = document.querySelectorAll('.color-option, .texture-option, .pattern-option');
  
  options.forEach(option => {
    option.addEventListener('click', function(e) {
      // Efecto de ripple
      createRippleEffect(e, this);
      
      // Vibración
      if (navigator.vibrate) {
        navigator.vibrate(30);
      }
      
      // Efecto de selección
      this.style.transform = 'scale(0.95)';
      setTimeout(() => {
        this.style.transform = 'scale(1.1)';
        setTimeout(() => {
          this.style.transform = 'scale(1)';
        }, 150);
      }, 100);
    });
  });
}

// Crear efecto de ripple
function createRippleEffect(event, element) {
  const ripple = document.createElement('span');
  const rect = element.getBoundingClientRect();
  const size = Math.max(rect.width, rect.height);
  const x = event.clientX - rect.left - size / 2;
  const y = event.clientY - rect.top - size / 2;
  
  ripple.style.cssText = `
    position: absolute;
    width: ${size}px;
    height: ${size}px;
    left: ${x}px;
    top: ${y}px;
    background: rgba(255, 255, 255, 0.3);
    border-radius: 50%;
    transform: scale(0);
    animation: ripple 0.6s ease-out;
    pointer-events: none;
    z-index: 1000;
  `;
  
  element.style.position = 'relative';
  element.style.overflow = 'hidden';
  element.appendChild(ripple);
  
  setTimeout(() => {
    ripple.remove();
  }, 600);
}

// Agregar CSS para ripple
const rippleCSS = `
  @keyframes ripple {
    0% {
      transform: scale(0);
      opacity: 1;
    }
    100% {
      transform: scale(1);
      opacity: 0;
    }
  }
`;

const style = document.createElement('style');
style.textContent = rippleCSS;
document.head.appendChild(style);

// Animaciones del modelo 3D
function initModelAnimations() {
  if (!cushion) return;
  
  // Animación de entrada
  cushion.scale.set(0, 0, 0);
  cushion.rotation.set(0, 0, 0);
  
  // Animar entrada del modelo
  animateModelEntrance();
  
  // Efectos de hover en el canvas
  const canvas = document.getElementById('three-canvas');
  if (canvas) {
    canvas.addEventListener('mouseenter', function() {
      if (cushion) {
        cushion.scale.set(1.05, 1.05, 1.05);
      }
    });
    
    canvas.addEventListener('mouseleave', function() {
      if (cushion) {
        cushion.scale.set(1, 1, 1);
      }
    });
  }
}

// Animar entrada del modelo
function animateModelEntrance() {
  if (!cushion) return;
  
  const duration = 1000;
  const startTime = Date.now();
  const startScale = { x: 0, y: 0, z: 0 };
  const endScale = { x: 1, y: 1, z: 1 };
  
  function animate() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Easing function (bounce)
    const easeProgress = 1 - Math.pow(1 - progress, 3);
    
    // Interpolar escala
    cushion.scale.x = startScale.x + (endScale.x - startScale.x) * easeProgress;
    cushion.scale.y = startScale.y + (endScale.y - startScale.y) * easeProgress;
    cushion.scale.z = startScale.z + (endScale.z - startScale.z) * easeProgress;
    
    if (progress < 1) {
      requestAnimationFrame(animate);
    }
  }
  
  animate();
}

// Transiciones suaves para cambios de textura
function animateTextureChange(newTexture) {
  if (!cushion || !cushion.material) return;
  
  const duration = 600;
  const startTime = Date.now();
  const startOpacity = cushion.material.opacity || 1;
  const endOpacity = 0;
  
  function animate() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Easing function
    const easeProgress = 1 - Math.pow(1 - progress, 2);
    
    // Animar opacidad
    cushion.material.opacity = startOpacity + (endOpacity - startOpacity) * easeProgress;
    
    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      // Cambiar textura
      update3DModel();
      
      // Animar entrada
      animateTextureEntrance();
    }
  }
  
  animate();
}

// Animar entrada de textura
function animateTextureEntrance() {
  if (!cushion || !cushion.material) return;
  
  const duration = 600;
  const startTime = Date.now();
  const startOpacity = 0;
  const endOpacity = 1;
  
  function animate() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Easing function
    const easeProgress = 1 - Math.pow(1 - progress, 2);
    
    // Animar opacidad
    cushion.material.opacity = startOpacity + (endOpacity - startOpacity) * easeProgress;
    
    if (progress < 1) {
      requestAnimationFrame(animate);
    }
  }
  
  animate();
}

// Transiciones suaves para cambios de patrón
function animatePatternChange(newPattern) {
  if (!cushion || !cushion.material) return;
  
  const duration = 700;
  const startTime = Date.now();
  const startRotation = cushion.rotation.y;
  const endRotation = startRotation + Math.PI;
  
  function animate() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Easing function
    const easeProgress = 1 - Math.pow(1 - progress, 2);
    
    // Animar rotación
    cushion.rotation.y = startRotation + (endRotation - startRotation) * easeProgress;
    
    if (progress < 1) {
      requestAnimationFrame(animate);
    } else {
      // Aplicar patrón
      update3DModel();
      
      // Animar entrada
      animatePatternEntrance();
    }
  }
  
  animate();
}

// Animar entrada de patrón
function animatePatternEntrance() {
  if (!cushion || !cushion.material) return;
  
  const duration = 700;
  const startTime = Date.now();
  const startScale = { x: 0.8, y: 0.8, z: 0.8 };
  const endScale = { x: 1, y: 1, z: 1 };
  
  function animate() {
    const elapsed = Date.now() - startTime;
    const progress = Math.min(elapsed / duration, 1);
    
    // Easing function
    const easeProgress = 1 - Math.pow(1 - progress, 2);
    
    // Animar escala
    cushion.scale.x = startScale.x + (endScale.x - startScale.x) * easeProgress;
    cushion.scale.y = startScale.y + (endScale.y - startScale.y) * easeProgress;
    cushion.scale.z = startScale.z + (endScale.z - startScale.z) * easeProgress;
    
    if (progress < 1) {
      requestAnimationFrame(animate);
    }
  }
  
  animate();
}

// Efectos de hover para el canvas 3D
function initCanvasHoverEffects() {
  const canvas = document.getElementById('three-canvas');
  if (!canvas) return;
  
  canvas.addEventListener('mouseenter', function() {
    this.style.transform = 'scale(1.02)';
    this.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.1)';
  });
  
  canvas.addEventListener('mouseleave', function() {
    this.style.transform = 'scale(1)';
    this.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.1)';
  });
}

// Efectos de hover para el precio
function initPriceHoverEffects() {
  const priceElement = document.getElementById('current-price');
  if (!priceElement) return;
  
  priceElement.addEventListener('mouseenter', function() {
    this.style.transform = 'scale(1.05)';
    this.style.color = 'var(--color-primary)';
  });
  
  priceElement.addEventListener('mouseleave', function() {
    this.style.transform = 'scale(1)';
    this.style.color = '';
  });
}

// Inicializar todas las interacciones mejoradas
document.addEventListener('DOMContentLoaded', function() {
  initEnhancedInteractions();
  initCanvasHoverEffects();
  initPriceHoverEffects();
  
  // Mostrar notificación de bienvenida con efecto
  setTimeout(() => {
    showCustomizerNotification('info', '¡Bienvenido al personalizador 3D! Arrastra para rotar, scroll para zoom', {
      effect: 'bounce',
      duration: 8000
    });
  }, 2000);
});

// Responsive Design - JavaScript Mejorado

// Variables para responsive
let isMobile = false;
let isTablet = false;
let isDesktop = false;
let currentBreakpoint = 'desktop';

// Detectar tipo de dispositivo
function detectDevice() {
  const width = window.innerWidth;
  
  if (width <= 480) {
    isMobile = true;
    isTablet = false;
    isDesktop = false;
    currentBreakpoint = 'mobile-small';
  } else if (width <= 768) {
    isMobile = true;
    isTablet = false;
    isDesktop = false;
    currentBreakpoint = 'mobile';
  } else if (width <= 1024) {
    isMobile = false;
    isTablet = true;
    isDesktop = false;
    currentBreakpoint = 'tablet';
  } else {
    isMobile = false;
    isTablet = false;
    isDesktop = true;
    currentBreakpoint = 'desktop';
  }
  
  // Aplicar estilos específicos del dispositivo
  applyDeviceSpecificStyles();
}

// Aplicar estilos específicos del dispositivo
function applyDeviceSpecificStyles() {
  const body = document.body;
  
  // Remover clases anteriores
  body.classList.remove('mobile', 'tablet', 'desktop', 'mobile-small');
  
  // Agregar clase actual
  body.classList.add(currentBreakpoint);
  
  // Ajustar interacciones según el dispositivo
  adjustInteractionsForDevice();
  
  // Ajustar personalizador 3D
  adjustCustomizerForDevice();
}

// Ajustar interacciones según el dispositivo
function adjustInteractionsForDevice() {
  if (isMobile) {
    // Reducir efectos de hover en móvil
    const hoverElements = document.querySelectorAll('.color-option, .texture-option, .pattern-option');
    hoverElements.forEach(element => {
      element.style.transition = 'all 0.2s ease';
    });
    
    // Ajustar vibración
    if (navigator.vibrate) {
      // Vibración más suave en móvil
      window.vibrationIntensity = 30;
    }
  } else {
    // Efectos completos en desktop
    const hoverElements = document.querySelectorAll('.color-option, .texture-option, .pattern-option');
    hoverElements.forEach(element => {
      element.style.transition = 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)';
    });
    
    // Vibración normal
    window.vibrationIntensity = 50;
  }
}

// Ajustar personalizador 3D según el dispositivo
function adjustCustomizerForDevice() {
  if (!cushion) return;
  
  if (isMobile) {
    // Reducir rotación automática en móvil
    rotationSpeed = 0.002;
    
    // Ajustar escala del modelo
    cushion.scale.set(0.8, 0.8, 0.8);
    
    // Reducir efectos de hover
    const canvas = document.getElementById('three-canvas');
    if (canvas) {
      canvas.removeEventListener('mouseenter', handleCanvasHover);
      canvas.removeEventListener('mouseleave', handleCanvasLeave);
    }
  } else {
    // Efectos completos en desktop
    rotationSpeed = 0.005;
    cushion.scale.set(1, 1, 1);
    
    // Restaurar efectos de hover
    const canvas = document.getElementById('three-canvas');
    if (canvas) {
      canvas.addEventListener('mouseenter', handleCanvasHover);
      canvas.addEventListener('mouseleave', handleCanvasLeave);
    }
  }
}

// Manejar hover del canvas
function handleCanvasHover() {
  if (cushion && !isMobile) {
    cushion.scale.set(1.05, 1.05, 1.05);
  }
}

function handleCanvasLeave() {
  if (cushion && !isMobile) {
    cushion.scale.set(1, 1, 1);
  }
}

// Ajustar notificaciones según el dispositivo
function adjustNotificationsForDevice() {
  if (isMobile) {
    // Notificaciones más pequeñas en móvil
    notificationSystem.defaultDuration = 3000;
  } else {
    // Duración normal en desktop
    notificationSystem.defaultDuration = 4000;
  }
}

// Optimizar para touch en móviles
function optimizeForTouch() {
  if (isMobile) {
    // Aumentar área de toque
    const touchElements = document.querySelectorAll('.btn-primary, .btn-secondary, .color-option, .texture-option, .pattern-option');
    touchElements.forEach(element => {
      element.style.minHeight = '44px';
      element.style.minWidth = '44px';
    });
    
    // Mejorar controles táctiles
    const viewerControls = document.querySelectorAll('.viewer-controls button');
    viewerControls.forEach(button => {
      button.style.minHeight = '44px';
      button.style.minWidth = '44px';
    });
  }
}

// Ajustar menú hamburguesa para móvil
function adjustHamburgerMenu() {
  const hamburger = document.querySelector('.hamburger');
  const navMenu = document.querySelector('.nav-menu');
  
  if (hamburger && navMenu) {
    hamburger.addEventListener('click', function() {
      this.classList.toggle('active');
      navMenu.classList.toggle('active');
      
      // Prevenir scroll del body cuando el menú está abierto
      if (navMenu.classList.contains('active')) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    });
    
    // Cerrar menú al hacer clic en un enlace
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
      link.addEventListener('click', function() {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
    
    // Cerrar menú al hacer clic fuera
    document.addEventListener('click', function(e) {
      if (!hamburger.contains(e.target) && !navMenu.contains(e.target)) {
        hamburger.classList.remove('active');
        navMenu.classList.remove('active');
        document.body.style.overflow = '';
      }
    });
  }
}

// Ajustar personalizador para pantallas pequeñas
function adjustCustomizerForSmallScreens() {
  if (isMobile) {
    // Cambiar layout del personalizador
    const customizerContainer = document.querySelector('.customizer-container');
    if (customizerContainer) {
      customizerContainer.style.flexDirection = 'column';
    }
    
    // Ajustar altura del viewer
    const customizerViewer = document.querySelector('.customizer-viewer');
    if (customizerViewer) {
      customizerViewer.style.height = '300px';
    }
    
    // Ajustar grid de opciones
    const colorGrid = document.querySelector('.color-grid');
    const textureGrid = document.querySelector('.texture-grid');
    const patternGrid = document.querySelector('.pattern-grid');
    
    [colorGrid, textureGrid, patternGrid].forEach(grid => {
      if (grid) {
        if (isMobile && window.innerWidth <= 480) {
          grid.style.gridTemplateColumns = 'repeat(2, 1fr)';
        } else {
          grid.style.gridTemplateColumns = 'repeat(3, 1fr)';
        }
      }
    });
  }
}

// Manejar redimensionamiento de ventana
function handleWindowResize() {
  detectDevice();
  adjustCustomizerForDevice();
  adjustNotificationsForDevice();
  optimizeForTouch();
  adjustCustomizerForSmallScreens();
  
  // Ajustar canvas 3D
  if (renderer && camera) {
    const container = document.getElementById('canvas-container');
    if (container) {
      const width = container.offsetWidth;
      const height = container.offsetHeight;
      
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    }
  }
}

// Inicializar responsive design
function initResponsiveDesign() {
  detectDevice();
  adjustHamburgerMenu();
  optimizeForTouch();
  adjustCustomizerForSmallScreens();
  
  // Escuchar cambios de tamaño
  window.addEventListener('resize', debounce(handleWindowResize, 250));
  
  // Escuchar cambios de orientación
  window.addEventListener('orientationchange', function() {
    setTimeout(handleWindowResize, 100);
  });
}

// Función debounce para optimizar rendimiento
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

// Ajustar vibración según el dispositivo
function adjustVibration() {
  if (navigator.vibrate) {
    if (isMobile) {
      window.vibrationIntensity = 30;
    } else {
      window.vibrationIntensity = 50;
    }
  }
}

// Actualizar función de vibración
function vibrate(duration = null) {
  if (navigator.vibrate) {
    const intensity = window.vibrationIntensity || 50;
    navigator.vibrate(duration || intensity);
  }
}

// Inicializar responsive design al cargar
document.addEventListener('DOMContentLoaded', function() {
  initResponsiveDesign();
  adjustVibration();
  
  // Mostrar notificación de bienvenida adaptada al dispositivo
  setTimeout(() => {
    let message = '¡Bienvenido al personalizador 3D!';
    
    if (isMobile) {
      message += ' Toca para rotar, pellizca para zoom';
    } else {
      message += ' Arrastra para rotar, scroll para zoom';
    }
    
    showCustomizerNotification('info', message, {
      effect: 'bounce',
      duration: isMobile ? 6000 : 8000
    });
  }, 2000);
});

// Función para mostrar/ocultar controles del viewer según la sección
function toggleViewerControls() {
  const viewerControls = document.querySelectorAll('.viewer-controls');
  const personalizarSection = document.getElementById('personalizar');
  
  viewerControls.forEach(controls => {
    if (personalizarSection && personalizarSection.style.display !== 'none') {
      controls.style.display = 'flex';
    } else {
      controls.style.display = 'none';
    }
  });
}

// Modificar la función de navegación para controlar los controles
function showSection(sectionId) {
  // Ocultar todas las secciones
  const sections = document.querySelectorAll('.section');
  sections.forEach(section => {
    section.style.display = 'none';
  });
  
  // Mostrar la sección seleccionada
  const targetSection = document.getElementById(sectionId);
  if (targetSection) {
    targetSection.style.display = 'block';
  }
  
  // Controlar visibilidad de controles del viewer
  toggleViewerControls();
  
  // Inicializar 3D viewer solo si es la sección de personalizar
  if (sectionId === 'personalizar') {
    setTimeout(() => {
      init3DViewer();
    }, 100);
  }
}

// Función para ocultar controles cuando no estemos en personalizar
function hideViewerControls() {
  const viewerControls = document.querySelectorAll('.viewer-controls');
  viewerControls.forEach(controls => {
    controls.style.display = 'none';
  });
}

// Inicializar controles al cargar la página
document.addEventListener('DOMContentLoaded', function() {
  // Ocultar controles inicialmente
  hideViewerControls();
  
  // Mostrar solo la sección de inicio
  showSection('inicio');
});
