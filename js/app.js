/* CaféSync · inicialización, navegación, diálogo compartido y mapa de las 48 HU. */
(function () {
  'use strict';
  var CS = window.CS, $ = CS.$, $all = CS.$all, esc = CS.esc;

  /* ---------- acciones delegadas ---------- */
  var acciones = {};
  CS.accion = function (nombre, fn) { acciones[nombre] = fn; };
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-accion]');
    if (el && acciones[el.getAttribute('data-accion')]) { e.preventDefault(); acciones[el.getAttribute('data-accion')](el, e); }
  });

  /* ---------- diálogo compartido ---------- */
  var actual = null, ultimoFoco = null;
  CS.abrir = function (fn) {
    actual = fn;
    var dlg = $('#ficha');
    CS.renderDialogo();
    if (!dlg.open) { ultimoFoco = document.activeElement; dlg.showModal(); }
    $('#ficha-titulo').focus();
  };
  CS.renderDialogo = function () {
    if (!actual || !$('#ficha').open && !actual) return;
    var r = actual();
    $('#ficha-titulo').textContent = r.titulo;
    var cuerpo = $('#ficha-cuerpo'), scroll = cuerpo.parentNode.scrollTop;
    cuerpo.innerHTML = r.html;
    if (r.despues) r.despues();
    cuerpo.parentNode.scrollTop = scroll;
  };
  CS.cerrarDialogo = function () { var d = $('#ficha'); if (d.open) d.close(); };
  CS.accion('cerrar-dialogo', function () { CS.cerrarDialogo(); });
  CS.accion('toggle', function (el) {
    var t = document.getElementById(el.getAttribute('data-target')); if (!t) return;
    t.hidden = !t.hidden; el.setAttribute('aria-expanded', String(!t.hidden));
  });

  /* ---------- navegación entre roles y pantallas ---------- */
  var navs = {};
  var rolTabs;
  CS.ir = function (rol, pantalla, opts) {
    opts = opts || {};
    CS.cerrarDialogo();
    rolTabs.seleccionar('tab-' + rol, false);
    var pref = { agricultor: 'a', tecnico: 't', cooperativa: 'c' }[rol];
    if (pantalla && navs[rol]) navs[rol].seleccionar('t-' + pref + '-' + pantalla, false);
    if (rol === 'agricultor' && pantalla === 'registrar') CS.vistas.agricultor.prepararRegistro(opts);
    if (rol === 'agricultor' && pantalla === 'historial') { CS.vistas.agricultor.prepararHistorial(opts.parcela); }
    CS.renderTodo();
    var destino = pantalla ? document.getElementById(pref + '-' + pantalla) : document.getElementById('panel-' + rol);
    var demo = document.getElementById('demo');
    if (demo.getBoundingClientRect().top < -200 || demo.getBoundingClientRect().top > window.innerHeight) demo.scrollIntoView();
    if (destino && opts.foco !== false) destino.focus({ preventScroll: true });
  };
  CS.accion('ir', function (el) {
    CS.ir(el.getAttribute('data-rol'), el.getAttribute('data-pantalla'), { parcela: el.getAttribute('data-parcela'), alerta: el.getAttribute('data-alerta'), reg: el.getAttribute('data-reg') });
  });

  function initNav() {
    var btn = $('.nav-toggle'), menu = $('#menu-principal');
    btn.addEventListener('click', function () {
      var abierto = btn.getAttribute('aria-expanded') === 'true';
      btn.setAttribute('aria-expanded', String(!abierto));
      btn.querySelector('.sr-only').textContent = abierto ? 'Abrir menú' : 'Cerrar menú';
      menu.classList.toggle('open', !abierto);
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) { btn.setAttribute('aria-expanded', 'false'); menu.classList.remove('open'); btn.querySelector('.sr-only').textContent = 'Abrir menú'; }
    });
    $all('a[data-ir]').forEach(function (a) {
      a.addEventListener('click', function () { CS.ir(a.getAttribute('data-ir'), a.getAttribute('data-pantalla'), { foco: false }); });
    });
    rolTabs = CS.tablist($('#tabs-rol'));
    navs.agricultor = CS.tablist($('#nav-agricultor'));
    navs.tecnico = CS.tablist($('#nav-tecnico'));
    navs.cooperativa = CS.tablist($('#nav-cooperativa'));
  }

  /* ---------- mapa de las 48 HU ---------- */
  var HU = [
    ['HU-001', 'Captura de foto de planta sospechosa', 'agricultor', 'Agricultor › Diagnóstico', 'MA-04, MA-05', { p: 'diagnostico' }],
    ['HU-002', 'Nivel de riesgo de una posible plaga', 'agricultor', 'Agricultor › Diagnóstico › Resultado', 'MA-05', { p: 'diagnostico' }],
    ['HU-003', 'Alertas por temperatura y humedad', 'agricultor', 'Agricultor › Alertas › Avisos por notificación', 'MA-07', { p: 'alertas' }],
    ['HU-004', 'Recomendaciones tras detectar un problema', 'agricultor', 'Agricultor › Diagnóstico › Ver recomendaciones', 'MA-06', { p: 'diagnostico' }],
    ['HU-005', 'Estado de la parcela', 'agricultor', 'Agricultor › Inicio y Detalle de parcela', 'MA-01, MA-03', { p: 'inicio', ficha: 'a:pa1' }],
    ['HU-006', 'Visualización sencilla de parcelas', 'agricultor', 'Agricultor › Parcelas', 'MA-02', { p: 'parcelas' }],
    ['HU-007', 'Historial de problemas de la parcela', 'agricultor', 'Agricultor › Historial', 'MA-11', { p: 'historial' }],
    ['HU-008', 'Registro de observación sobre una planta', 'agricultor', 'Agricultor › Registrar › Observación', 'MA-09', { p: 'registrar' }],
    ['HU-009', 'Ubicación de una alerta en la parcela', 'agricultor', 'Agricultor › Alertas › Detalle › Ver ubicación', 'MA-03, MA-08', { p: 'alertas', alerta: 'al1' }],
    ['HU-010', 'Evolución de una alerta', 'agricultor', 'Agricultor › Alertas › Detalle › Ver evolución', 'MA-08', { p: 'alertas', alerta: 'al1' }],
    ['HU-011', 'Explicación sencilla de una posible plaga', 'agricultor', 'Agricultor › Diagnóstico › Más información', 'MA-05', { p: 'diagnostico' }],
    ['HU-012', 'Registro de acciones realizadas ante una alerta', 'agricultor', 'Agricultor › Registrar › Acción realizada', 'MA-08, MA-09', { p: 'registrar', reg: 'accion' }],
    ['HU-013', 'Confirmación de una alerta', 'agricultor', 'Agricultor › Alertas › Detalle › Confirmar / Descartar', 'MA-08', { p: 'alertas', alerta: 'al1' }],
    ['HU-014', 'Condiciones actuales de temperatura y humedad', 'agricultor', 'Agricultor › Monitoreo', 'MA-01, MA-03, MA-10', { p: 'monitoreo' }],
    ['HU-015', 'Alerta por cambios importantes en la parcela', 'agricultor', 'Agricultor › Inicio y Alertas › Notificaciones', 'MA-01, MA-07', { p: 'alertas' }],
    ['HU-016', 'Recomendaciones según el nivel de riesgo', 'agricultor', 'Agricultor › Diagnóstico › Ver recomendaciones', 'MA-06', { p: 'diagnostico' }],
    ['HU-017', 'Visualización de parcelas supervisadas', 'tecnico', 'Técnico › Mis parcelas', 'MT-01, W-03', { p: 'parcelas' }],
    ['HU-018', 'Ordenamiento de parcelas por nivel de riesgo', 'tecnico', 'Técnico › Mis parcelas › Ordenar', 'MT-01, W-03', { p: 'parcelas' }],
    ['HU-019', 'Consulta de alertas por parcela', 'tecnico', 'Técnico › Ficha de parcela › Alertas', 'MT-03, W-07', { p: 'parcelas', ficha: 't:pa1:alertas' }],
    ['HU-020', 'Temperatura y humedad actualizadas', 'tecnico', 'Técnico › Ficha de parcela › Resumen', 'MT-03', { p: 'parcelas', ficha: 't:pa1:resumen' }],
    ['HU-021', 'Historial de problemas de una parcela', 'tecnico', 'Técnico › Ficha de parcela › Historial', 'MT-03, W-05', { p: 'parcelas', ficha: 't:pa1:historial' }],
    ['HU-022', 'Consulta de fotografías de una parcela', 'tecnico', 'Técnico › Ficha de parcela › Fotos', 'MT-03, W-05', { p: 'parcelas', ficha: 't:pa1:fotos' }],
    ['HU-023', 'Registro del resultado de una inspección', 'tecnico', 'Técnico › Ficha › Registrar inspección', 'MT-04', { p: 'parcelas', ficha: 't:pa2:inspeccion' }],
    ['HU-024', 'Registro de plaga o enfermedad identificada', 'tecnico', 'Técnico › Ficha › Registrar inspección', 'MT-04', { p: 'parcelas', ficha: 't:pa2:inspeccion' }],
    ['HU-025', 'Registro del nivel de gravedad de un problema', 'tecnico', 'Técnico › Ficha › Registrar inspección', 'MT-04', { p: 'parcelas', ficha: 't:pa2:inspeccion' }],
    ['HU-026', 'Visualización de parcelas en un mapa', 'tecnico', 'Técnico › Mapa', 'MT-02, W-02', { p: 'mapa' }],
    ['HU-027', 'Identificación de parcelas que requieren visita', 'tecnico', 'Técnico › Mis parcelas › Requieren visita hoy', 'MT-01', { p: 'parcelas' }],
    ['HU-028', 'Condiciones ambientales de una parcela', 'tecnico', 'Técnico › Ficha de parcela › Resumen (7 días)', 'MT-03, W-05', { p: 'parcelas', ficha: 't:pa1:resumen' }],
    ['HU-029', 'Comparación del estado de diferentes parcelas', 'tecnico', 'Técnico › Mis parcelas › seleccionar › Comparar', 'MT-05, W-04', { p: 'parcelas' }],
    ['HU-030', 'Información centralizada de productor y parcela', 'tecnico', 'Técnico › Buscador y Ficha de parcela', 'MT-03, W-06', { p: 'parcelas', ficha: 't:pa1:resumen' }],
    ['HU-031', 'Registro de recomendaciones al productor', 'tecnico', 'Técnico › Ficha › Registrar inspección › Recomendación', 'MT-04', { p: 'parcelas', ficha: 't:pa1:inspeccion' }],
    ['HU-032', 'Consulta de acciones realizadas en una parcela', 'tecnico', 'Técnico › Ficha de parcela › Acciones', 'MT-03, W-05', { p: 'parcelas', ficha: 't:pa1:acciones' }],
    ['HU-033', 'Visualización de parcelas de productores afiliados', 'cooperativa', 'Cooperativa › Parcelas', 'W-03', { p: 'parcelas' }],
    ['HU-034', 'Identificación de parcelas con mayor riesgo', 'cooperativa', 'Cooperativa › Dashboard y Parcelas › filtro Riesgo', 'W-01, W-03', { p: 'parcelas' }],
    ['HU-035', 'Consulta de alertas de los productores', 'cooperativa', 'Cooperativa › Alertas', 'W-07', { p: 'alertas' }],
    ['HU-036', 'Centralización de información de productores y parcelas', 'cooperativa', 'Cooperativa › Productores', 'W-06', { p: 'productores' }],
    ['HU-037', 'Estado actualizado de cada parcela', 'cooperativa', 'Cooperativa › Parcelas (última actualización) y Detalle', 'W-01, W-03, W-05', { p: 'parcelas' }],
    ['HU-038', 'Distribución geográfica de las parcelas', 'cooperativa', 'Cooperativa › Mapa', 'W-02', { p: 'mapa' }],
    ['HU-039', 'Historial de problemas por parcela', 'cooperativa', 'Cooperativa › Detalle de parcela › Historial', 'W-05', { p: 'parcelas', ficha: 'c:pa1:historial' }],
    ['HU-040', 'Evolución de las alertas', 'cooperativa', 'Cooperativa › Alertas › Ver evolución', 'W-05, W-07', { p: 'alertas' }],
    ['HU-041', 'Alertas sobre parcelas de alto riesgo', 'cooperativa', 'Cooperativa › Dashboard › Alertas de riesgo alto', 'W-01, W-07', { p: 'dashboard' }],
    ['HU-042', 'Condiciones ambientales de las parcelas', 'cooperativa', 'Cooperativa › Parcelas (humedad y temperatura) y Detalle', 'W-03, W-05', { p: 'parcelas' }],
    ['HU-043', 'Indicadores generales de los cultivos', 'cooperativa', 'Cooperativa › Dashboard', 'W-01', { p: 'dashboard' }],
    ['HU-044', 'Identificación de productores con parcelas en riesgo', 'cooperativa', 'Cooperativa › Productores › Con parcelas en riesgo', 'W-06', { p: 'productores' }],
    ['HU-045', 'Consulta de intervenciones realizadas', 'cooperativa', 'Cooperativa › Detalle de parcela › Intervenciones', 'W-05', { p: 'parcelas', ficha: 'c:pa1:intervenciones' }],
    ['HU-046', 'Generación de reportes del estado de las parcelas', 'cooperativa', 'Cooperativa › Reportes', 'W-08', { p: 'reportes' }],
    ['HU-047', 'Comparación del nivel de riesgo entre parcelas', 'cooperativa', 'Cooperativa › Parcelas › seleccionar › Comparar', 'W-04', { p: 'parcelas' }],
    ['HU-048', 'Actualización de información de parcelas y alertas', 'cooperativa', 'Cooperativa › Detalle de parcela › Actualizar información', 'W-09', { p: 'parcelas', ficha: 'c:pa1:actualizar' }]
  ];
  CS.HU = HU;
  function renderHU() {
    var seg = $('#hu-segmento').value;
    $('#tabla-hu tbody').innerHTML = HU.filter(function (h) { return !seg || h[2] === seg; }).map(function (h) {
      return '<tr data-hu-fila="' + h[0] + '"><th scope="row" data-label="HU">' + h[0] + '</th><td data-label="Historia">' + esc(h[1]) + '</td><td data-label="Dónde probarla">' + esc(h[3]) + ' <span class="muted small">(' + esc(h[4]) + ')</span></td>' +
        '<td><button type="button" class="btn btn-secondary btn-sm" data-accion="ir-hu" data-id="' + h[0] + '">Ir<span class="sr-only"> a ' + h[0] + '</span></button></td></tr>';
    }).join('');
  }
  CS.irHU = function (id) {
    var h = HU.filter(function (x) { return x[0] === id; })[0]; if (!h) return;
    var o = h[5];
    CS.ir(h[2], o.p, { reg: o.reg });
    if (o.alerta) CS.abrir(function () { return CS.vistas.agricultor.fichaAlerta(o.alerta); });
    if (o.ficha) {
      var f = o.ficha.split(':');
      if (f[0] === 'a') CS.abrir(function () { return CS.vistas.agricultor.fichaParcela(f[1]); });
      else { CS.vistas.tecnico.irPestana(f[2]); CS.abrir(function () { return CS.fichaGestion(f[1], f[0] === 't' ? 'tecnico' : 'cooperativa'); }); }
    }
  };
  CS.accion('ir-hu', function (el) { CS.irHU(el.getAttribute('data-id')); });

  /* ---------- contacto ---------- */
  function initContacto() {
    $('#form-contacto').addEventListener('submit', function (e) {
      e.preventDefault();
      var n = $('#c-nombre'), c = $('#c-correo'), ok = true;
      [n, c].forEach(function (x) { x.removeAttribute('aria-invalid'); $('#' + x.id + '-error').textContent = ''; });
      if (n.value.trim().length < 3) { ok = false; n.setAttribute('aria-invalid', 'true'); n.setAttribute('aria-describedby', 'c-nombre-error'); $('#c-nombre-error').textContent = 'Escribe tu nombre y apellido.'; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(c.value.trim())) { ok = false; c.setAttribute('aria-invalid', 'true'); c.setAttribute('aria-describedby', 'c-correo-error'); $('#c-correo-error').textContent = 'Escribe un correo válido, por ejemplo nombre@correo.com.'; }
      if (!ok) { (n.getAttribute('aria-invalid') ? n : c).focus(); $('#contacto-ok').textContent = ''; return; }
      $('#contacto-ok').textContent = '¡Gracias, ' + n.value.trim().split(' ')[0] + '! Recibimos tu solicitud y te escribiremos a ' + c.value.trim() + '.';
      e.target.reset();
    });
  }

  /* ---------- render global ---------- */
  CS.limpiarMensajes = function () {
    ['#t-comparar-error', '#c-comparar-error', '#reg-error', '#reg-ok', '#rep-error', '#rep-ok', '#lectura-error', '#buscar-coop-msg', '#buscar-tecnico-msg', '#diag-status'].forEach(function (s) { var e = $(s); if (e) e.textContent = ''; });
    var c = $('#c-comparar'); if (c) c.hidden = true;
  };
  CS.renderTodo = function () {
    CS.vistas.agricultor.render();
    CS.vistas.tecnico.render();
    CS.vistas.cooperativa.render();
    if ($('#ficha').open) CS.renderDialogo();
  };

  function init() {
    CS.cargar();
    initNav();
    CS.vistas.agricultor.init();
    CS.vistas.tecnico.init();
    CS.vistas.cooperativa.init();
    initContacto();
    $('#ficha-cerrar').addEventListener('click', CS.cerrarDialogo);
    $('#ficha').addEventListener('close', function () {
      if ($('#ficha').open) return; /* el diálogo ya se volvió a abrir con otro contenido */
      actual = null;
      if (ultimoFoco && ultimoFoco.focus && document.contains(ultimoFoco)) ultimoFoco.focus();
    });
    $('#ficha').addEventListener('click', function (e) { if (e.target === this) CS.cerrarDialogo(); });
    $('#ver-hu').addEventListener('change', function (e) { document.body.classList.toggle('show-hu', e.target.checked); });
    $('#hu-segmento').addEventListener('change', renderHU);
    $('#btn-reset').addEventListener('click', function () {
      CS.reiniciar(); CS.limpiarMensajes();
      CS.vistas.tecnico.state.sel = []; CS.vistas.tecnico.state.orden = 'nombre'; CS.vistas.tecnico.state.busqueda = '';
      CS.vistas.cooperativa.state.sel = []; CS.vistas.cooperativa.state.productor = '';
      $('#buscar-tecnico-input').value = ''; $('#buscar-tecnico-msg').textContent = '';
      CS.renderTodo();
      CS.toast('Se restablecieron los datos de ejemplo.');
    });
    renderHU();
    CS.renderTodo();
  }

  /* Acceso para pruebas automatizadas (escenarios con conjuntos de datos vacíos) */
  window.CafeSync = {
    get datos() { return CS.datos; },
    set datos(v) { CS.datos = v; CS.renderTodo(); },
    renderTodo: function () { CS.renderTodo(); },
    ir: function (r, p) { CS.ir(r, p, { foco: false }); },
    irHU: function (id) { CS.irHU(id); },
    riesgoParcela: function (id) { return CS.riesgoParcela(CS.parcela(id)); },
    estadoParcela: function (id) { return CS.estadoParcela(CS.parcela(id)); },
    reiniciar: function () { CS.reiniciar(); CS.limpiarMensajes(); CS.renderTodo(); }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
