export default [
  {
    id: 1,
    title: "Inicio",
    icon: "home",
    color: "#0066cc",
    url: "/",
    open: false
  },
  {
    id: 2,
    title: "Clientes",
    icon: "users",
    color: "#0066cc",
    url: "/clientes",
    open: false
  },
  {
    id: 123,
    title: "Contratos",
    icon: "file-description",
    color: "#0066cc",
    url: "#",
    open: false,
    submenu: [
      {
        id: 1,
        title: "Por documento",
        url: "/contratos/pordocumento"
      },
      {
        id: 2,
        title: "Por código",
        url: "/contratos/porcodigo"
      },
      {
        id: 3,
        title: "Impresos",
        url: "/contratos/impresos-en-farma"
      },
    ]
  },

  {
    id: 3,
    title: "Blupy digital",
    icon: "file-description",
    color: "#0066cc",
    url: "#",
    open: false,
    submenu: [
      { id: 1, title: "Solicitudes", url: "/solicitudes" },
    ]
  },
  {
    id: 29,
    title: "Préstamos",
    icon: "file-description",
    color: "#0066cc",
    url: "#",
    open: false,
    submenu: [
      { id: 1, title: "Solicitudes", url: "/solicitudes-prestamos" },
      { id: 2, title: "Politicas", url: "/prestamos/endeudamiento" }
    ]
  },
  {
    id: 4,
    title: "Farma",
    icon: "building",
    color: "#0066cc",
    url: "#",
    open: false,
    submenu: [
      {
        id: 1,
        title: "Sucursales",
        url: "/farma/info-sucursales"
      },
      {
        id: 2,
        title: "Cliente por doc.",
        url: "/farma/clientes/ficha"
      },
      {
        id: 3,
        title: "Cliente por codigo",
        url: "/farma/clientes/codigo"
      },
      {
        id: 4,
        title: "Movimientos",
        url: "/farma/movimientos"
      },
      {
        id: 5,
        title: "Comisiones",
        url: "/farma/comisiones"
      }
    ]
  },
  {
    id: 28,
    title: "Usuarios",
    icon: "user-scan",
    color: "#0066cc",
    url: "/users",
    open: false
  },
  {
    id: 5,
    title: "Notificaciones",
    icon: "bell",
    color: "#0066cc",
    url: "/reportes",
    open: false,
    submenu: [
      {
        id: 1,
        title: "Validaciones",
        url: "/notificaciones/validaciones"
      },
      {
        id: 2,
        title: "Dispositivos",
        url: "/notificaciones/dispositivos"
      },
      {
        id: 3,
        title: "Cobranzas",
        url: "/notificaciones/cobranzas"
      },
      {
        id: 4,
        title: "Individual",
        url: "/notificaciones/individual"
      },
      {
        id: 5,
        title: "Difusión",
        url: "/notificaciones/difusion"
      },
      {
        id: 6,
        title: "Enviar SMS",
        url: "/notificaciones/sms"
      },
      {
        id: 7,
        title: "Campaña Punto Farma",
        url: "/notificaciones/campana-punto-farma"
      }
    ]
  },
  {
    id: 6,
    title: "Ventas",
    icon: "building-store",
    color: "#0066cc",
    url: "/ventas",
    open: false,
    submenu: [
      {
        id: 123422,
        title: "Por factura",
        url: "/ventas/por-factura"
      },
      {
        id: 1,
        title: "Por petición",
        url: "/ventas/por-peticion"
      },
      {
        id: 34343,
        title: "Comparativa",
        url: "/ventas/comparativa"
      },
      {
        id: 10,
        title: "Por alianzas",
        url: "/ventas/alianzas"
      },
      {
        id: 4,
        title: "Por fecha",
        url: "/ventas/por-fecha"
      },
      {
        id: 5,
        title: "Por mes",
        url: "/ventas/acumuladas-mes"
      },
      {
        id: 6,
        title: "Acumuladas",
        url: "/ventas/acumuladas"
      }
    ]
  },
  {
    id: 2423006,
    title: "Actualizaciones",
    icon: "refresh",
    color: "#0066cc",
    url: "/ventas",
    open: false,
    submenu: [
      {
        id: 1,
        title: "Sucursales",
        url: "/actualizaciones/sucursales"
      },
      {
        id: 2,
        title: "Perfiles Farma",
        url: "/actualizaciones/perfiles-farma"
      },
      {
        id: 3,
        title: "Perfiles Alianzas",
        url: "/actualizaciones/perfiles-alianzas"
      },
      {
        id: 4,
        title: "Ventas a fecha",
        url: "/actualizaciones/ventas-fecha"
      },
      {
        id: 5,
        title: "Clientes digitales",
        url: "/actualizaciones/clientes-digitales"
      }
    ]
  }
];
