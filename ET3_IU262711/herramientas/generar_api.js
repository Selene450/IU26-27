// Genera API.html a partir de los comentarios JSDoc del proyecto.
// Uso: node genapi.js <directorio CODIGO>
const acorn = require('acorn'); const fs = require('fs'), path = require('path');
const R = process.argv[2];
const GRUPOS = [
  ['Clase general', ['Gestor_class.js']],
  ['Base', ['Base/AbstractEntidad_Class.js']],
  ['Core', ['Core/Dom_table_Class.js', 'Core/Dom_Class.js', 'Core/Dom_form_Class.js', 'Core/Dom_fields_Class.js', 'Core/Validations_Class.js', 'Core/ExternalAccess_class.js', 'Core/Test_Entidad_Class.js']],
  ['Idioma', ['locale/Idioma_Class.js']],
  ['Entidades (app)', fs.readdirSync(path.join(R, 'app')).sort().map(e => `app/${e}/${e}_Class.js`).filter(f => fs.existsSync(path.join(R, f)))],
];
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const slug = (s) => s.replace(/[^A-Za-z0-9_]+/g, '_');

/** Lee {tipo} con llaves anidadas al principio de un texto. */
function leerTipo(t) {
  t = t.trimStart(); if (t[0] !== '{') return ['', t];
  let n = 0; for (let i = 0; i < t.length; i++) { if (t[i] === '{') n++; else if (t[i] === '}' && --n === 0) return [t.slice(1, i).trim(), t.slice(i + 1).trimStart()]; }
  return ['', t];
}
function parseDoc(raw) {
  const doc = { desc: '', params: [], returns: null, throws: [], tags: {} };
  if (!raw) return doc;
  const lineas = raw.split('\n').map(l => l.replace(/^\s*\*? ?/, '').replace(/\s+$/, ''));
  const bloques = []; let actual = { tag: null, texto: [] };
  for (const l of lineas) {
    const m = /^\s*@(\w+)\s*(.*)$/.exec(l);
    if (m) { bloques.push(actual); actual = { tag: m[1], texto: [m[2]] }; } else actual.texto.push(l.replace(/^\t+/, ''));
  }
  bloques.push(actual);
  for (const b of bloques) {
    const texto = b.texto.join('\n').trim();
    if (b.tag === null) { doc.desc = texto; continue; }
    if (b.tag === 'param') {
      let [tipo, resto] = leerTipo(texto); let nombre = '', opcional = false, defecto = '';
      const mo = /^\[([^\]=]+)(?:=([^\]]*))?\]\s*(.*)$/s.exec(resto);
      if (mo) { nombre = mo[1].trim(); defecto = (mo[2] ?? '').trim(); opcional = true; resto = mo[3]; }
      else { const mn = /^(\S+)\s*(.*)$/s.exec(resto); if (mn) { nombre = mn[1]; resto = mn[2]; } }
      doc.params.push({ tipo, nombre, opcional, defecto, desc: resto.replace(/^-\s*/, '').trim() });
    } else if (b.tag === 'returns' || b.tag === 'return') {
      const [tipo, resto] = leerTipo(texto); const r = { tipo, desc: resto.trim() };
      if (doc.returns) doc.returns.push(r); else doc.returns = [r];
    } else if (b.tag === 'throws') { const [tipo, resto] = leerTipo(texto); doc.throws.push({ tipo, desc: resto.trim() }); }
    else if (b.tag === 'type') { doc.tags.type = leerTipo(texto)[0]; }
    else if (b.tag === 'name') { /* nombre: ya sale de la declaración */ }
    else { (doc.tags[b.tag] ||= []).push?.(texto); }
  }
  return doc;
}
const firma = (nodoFn, src) => nodoFn.params.map(p => src.slice(p.start, p.end)).join(', ');

function analizar(fichero) {
  const src = fs.readFileSync(path.join(R, fichero), 'utf8'); const comentarios = [];
  const ast = acorn.parse(src, { ecmaVersion: 'latest', onComment: (bloque, texto, ini, fin) => { if (bloque && texto.startsWith('*')) comentarios.push({ texto: texto.slice(1), ini, fin }); } });
  const docDe = (nodo) => { // comentario JSDoc inmediatamente anterior
    const c = comentarios.filter(c => c.fin <= nodo.start && /^\s*$/.test(src.slice(c.fin, nodo.start))).pop();
    return parseDoc(c ? c.texto : '');
  };
  const linea = (pos) => src.slice(0, pos).split('\n').length;
  const unidades = [];
  for (const n of ast.body) {
    if (n.type === 'ClassDeclaration') {
      const u = { tipo: 'clase', nombre: n.id.name, extiende: n.superClass ? src.slice(n.superClass.start, n.superClass.end) : null, fichero, doc: docDe(n), miembros: [] };
      for (const m of n.body.body) {
        if (m.type !== 'MethodDefinition') continue;
        const nombre = m.key.name ?? src.slice(m.key.start, m.key.end);
        u.miembros.push({ nombre, clase: m.kind, estatico: m.static, asincrono: m.value.async, firma: firma(m.value, src), doc: docDe(m), linea: linea(m.start) });
      }
      unidades.push(u);
    } else if (n.type === 'FunctionDeclaration') {
      (unidades.find(u => u.tipo === 'funciones') || unidades[unidades.push({ tipo: 'funciones', nombre: 'Funciones de ' + path.basename(fichero), fichero, doc: parseDoc(''), miembros: [] }) - 1])
        .miembros.push({ nombre: n.id.name, clase: 'function', asincrono: n.async, firma: firma(n, src), doc: docDe(n), linea: linea(n.start) });
    } else if (n.type === 'VariableDeclaration') {
      for (const d of n.declarations) {
        if (d.init && d.init.type === 'ObjectExpression' && d.init.properties.some(p => p.value && /Function/.test(p.value.type))) {
          const u = { tipo: 'objeto', nombre: d.id.name, fichero, doc: docDe(n), miembros: [] };
          for (const p of d.init.properties) if (p.value && /Function/.test(p.value.type)) u.miembros.push({ nombre: p.key.name, clase: 'method', asincrono: p.value.async, firma: firma(p.value, src), doc: docDe(p), linea: linea(p.start) });
          unidades.push(u);
        }
      }
    }
  }
  return unidades;
}

const parrafos = (t) => {
  // respeta listas con " - " y saltos de línea de los comentarios
  const out = []; let lista = null;
  for (const l of t.split('\n')) {
    const m = /^\s*[-·]\s+(.*)$/.exec(l);
    if (m) { if (!lista) { lista = []; out.push(''); } lista.push(esc(m[1])); continue; }
    if (lista && /^\s{2,}\S/.test(l)) { lista[lista.length - 1] += ' ' + esc(l.trim()); continue; }
    if (lista) { out.push('', '<ul>' + lista.map(i => `<li>${i}</li>`).join('') + '</ul>', ''); lista = null; }
    if (l.trim() === '') out.push(''); else out.push(esc(l.trim()));
  }
  if (lista) out.push('', '<ul>' + lista.map(i => `<li>${i}</li>`).join('') + '</ul>');
  return out.join('\n').split(/\n{2,}/).map(p => p.trim()).filter(Boolean).map(p => p.startsWith('<ul>') ? p : `<p>${p.replace(/\n(?!<ul>)/g, ' ')}</p>`).join('\n').replace(/`([^`]+)`/g, '<code>$1</code>');
};
const tipoHtml = (t) => t ? `<code class="api_tipo">${esc(t)}</code>` : '';
const primera = (t) => { const s = t.split(/\n\s*\n|\n\s*[-·]\s/)[0].replace(/\n/g, ' ').trim(); const m = /^(.*?[.:])(\s|$)/.exec(s); return (m ? m[1] : s).replace(/:$/, '.'); };

let total = 0, sinDoc = [];
const grupos = GRUPOS.map(([titulo, ficheros]) => ({ titulo, unidades: ficheros.flatMap(analizar) })).filter(g => g.unidades.length);
const htmlMiembro = (u, m) => {
  total++; const id = slug(u.nombre + '-' + m.nombre); const d = m.doc;
  const vacia = !d.desc && !d.params.length && !d.returns;
  if (vacia && m.nombre !== 'constructor') sinDoc.push(`${u.fichero}:${m.linea} ${u.nombre}.${m.nombre}`);
  const pref = (m.estatico ? 'static ' : '') + (m.asincrono ? 'async ' : '') + (m.clase === 'get' ? 'get ' : m.clase === 'set' ? 'set ' : m.clase === 'function' ? 'function ' : '');
  const nombre = m.nombre === 'constructor' ? `new ${u.nombre}` : m.nombre;
  let h = `<article class="api_metodo" id="${id}">\n<h4><code>${esc(pref)}<span class="api_nombre">${esc(nombre)}</span>(${esc(m.firma)})</code></h4>\n`;
  h += d.desc ? parrafos(d.desc) + '\n' : (m.nombre === 'constructor' ? `<p>Crea una instancia de <code>${esc(u.nombre)}</code>.</p>\n` : '<p class="api_sin_doc">Sin descripción en el código.</p>\n');
  if (d.params.length) {
    h += '<table class="api_tabla">\n<thead><tr><th>Parámetro</th><th>Tipo</th><th>Descripción</th></tr></thead>\n<tbody>\n' + d.params.map(p =>
      `<tr><td><code>${esc(p.nombre)}</code>${p.opcional ? ` <span class="api_opcional">opcional${p.defecto ? ', por defecto <code>' + esc(p.defecto) + '</code>' : ''}</span>` : ''}</td><td>${tipoHtml(p.tipo)}</td><td>${esc(p.desc).replace(/`([^`]+)`/g, '<code>$1</code>')}</td></tr>`).join('\n') + '\n</tbody>\n</table>\n';
  }
  if (d.returns) h += '<p class="api_devuelve"><strong>Devuelve:</strong> ' + d.returns.map(r => `${tipoHtml(r.tipo)} ${esc(r.desc).replace(/`([^`]+)`/g, '<code>$1</code>')}`.trim()).join(' <em>o</em> ') + '</p>\n';
  for (const t of d.throws) h += `<p class="api_devuelve"><strong>Lanza:</strong> ${tipoHtml(t.tipo)} ${esc(t.desc)}</p>\n`;
  return h + '</article>\n';
};
const htmlUnidad = (u) => {
  const id = slug(u.nombre); const publico = u.miembros;
  let h = `<section class="api_clase bordeado" id="${id}">\n<h3>${u.tipo === 'clase' ? 'Clase ' : u.tipo === 'objeto' ? 'Objeto ' : ''}<code>${esc(u.nombre)}</code>${u.extiende ? ` <span class="api_extiende">extiende <a href="#${slug(u.extiende)}"><code>${esc(u.extiende)}</code></a></span>` : ''}</h3>\n<p class="api_fichero">Fichero: <code>${esc(u.fichero)}</code></p>\n`;
  if (u.doc.desc) h += parrafos(u.doc.desc) + '\n';
  if (publico.length) {
    h += '<table class="api_tabla api_resumen">\n<thead><tr><th>Método</th><th>Qué hace</th></tr></thead>\n<tbody>\n' + publico.map(m =>
      `<tr><td><a href="#${slug(u.nombre + '-' + m.nombre)}"><code>${esc(m.nombre)}</code></a></td><td>${esc(primera(m.doc.desc) || (m.nombre === 'constructor' ? 'Crea una instancia de ' + u.nombre + '.' : '')).replace(/`([^`]+)`/g, '<code>$1</code>')}</td></tr>`).join('\n') + '\n</tbody>\n</table>\n';
    h += publico.map(m => htmlMiembro(u, m)).join('');
  } else h += '<p>No define métodos propios: usa los que hereda.</p>\n';
  return h + '</section>\n';
};
const cuerpo = grupos.map(g => `<section class="api_grupo" id="grupo_${slug(g.titulo)}">\n<h2>${esc(g.titulo)}</h2>\n${g.unidades.map(htmlUnidad).join('\n')}</section>\n`).join('\n');
const indice = grupos.map(g => `<li><a href="#grupo_${slug(g.titulo)}">${esc(g.titulo)}</a>\n<ul>\n${g.unidades.map(u => `<li><a href="#${slug(u.nombre)}"><code>${esc(u.nombre)}</code></a> <span class="api_cuenta">${u.miembros.length}</span></li>`).join('\n')}\n</ul>\n</li>`).join('\n');
const nClases = grupos.reduce((n, g) => n + g.unidades.length, 0);

const html = `<!DOCTYPE html>
<html lang="es">

<head>
	<meta charset="UTF-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>API - ET3 - Interfaces de Usuario - IU262711</title>

	<!-- css: todas las reglas de estilo están en IU.css (las de esta página empiezan por api_) -->
	<link rel="stylesheet" type="text/css" href="./Base/css/IU.css" />
</head>

<!-- Página generada a partir de los comentarios JSDoc del código (clases de Core, Base, Gestor, idioma y app). -->
<body class="api_pagina">

	<header id="header_page" class="bordeado">
		<h1>API de la aplicación · ET3 IU262711</h1>
		<div id="iconos_cabecera">
			<a href="./index.html" id="enlace_inicio">Volver a la aplicación</a>
		</div>
	</header>

	<nav id="api_indice" class="bordeado">
		<h2>Índice</h2>
		<p>${nClases} clases y grupos de funciones, ${total} métodos documentados.</p>
		<ul>
${indice}
		</ul>
	</nav>

	<main id="api_contenido">
		<section class="api_grupo bordeado" id="api_intro">
			<h2>Cómo leer esta página</h2>
			<p>Cada clase muestra primero una tabla resumen de sus métodos y después el detalle de cada uno:
			su firma, qué hace, sus parámetros (nombre, tipo y descripción) y lo que devuelve.
			La información sale de los comentarios JSDoc del código.</p>
			<p>Jerarquía de las clases de interfaz: <code>dom_table</code> → <code>dom</code> → <code>dom_form</code> → <code>dom_fields</code>.
			Las clases de entidad de <code>app/</code> extienden <code>AbstractEntidad</code>.</p>
		</section>

		<section class="api_grupo bordeado" id="api_directorios">
			<h2>Estructura de directorios</h2>
			<p>Los ficheros se agrupan según su responsabilidad: lo que es igual para cualquier entidad
			(interfaz, validaciones, acceso al back, idioma) está separado de lo que es propio de cada entidad.
			Así, añadir una entidad nueva no obliga a tocar nada fuera de su propio directorio.</p>
			<pre>CODIGO/
├── index.html                 página de la aplicación (único punto de entrada)
├── API.html                   esta documentación
├── Gestor_class.js            arranque: menú dinámico y carga de entidades
├── ET3_Datos_IU262711.js      datos de los alumnos de la entrega
├── Core/                      clases de uso general, independientes de las entidades
│   ├── Dom_table_Class.js     ┐
│   ├── Dom_Class.js           │ jerarquía de interfaz:
│   ├── Dom_form_Class.js      │ dom_table → dom → dom_form → dom_fields
│   ├── Dom_fields_Class.js    ┘
│   ├── Validations_Class.js   validaciones estándar
│   ├── ExternalAccess_class.js  peticiones al back
│   └── Test_Entidad_Class.js  tests automáticos de una entidad
├── Base/
│   ├── AbstractEntidad_Class.js  clase base de todas las entidades
│   └── css/IU.css             todo el aspecto visual
├── locale/                    internacionalización
│   ├── Idioma_Class.js
│   ├── Textos_ES.js
│   └── Textos_EN.js
├── iconos/                    imágenes de los botones y banderas
└── app/                       una carpeta por entidad
    └── ENTIDAD/
        ├── ENTIDAD_estructura.js  obligatorio
        ├── ENTIDAD_tests.js       opcional
        └── ENTIDAD_Class.js       opcional (solo métodos personalized_*)</pre>

			<h3>Justificación</h3>
			<ul>
				<li><strong>Raíz</strong>: solo lo que arranca la aplicación (<code>index.html</code>, <code>Gestor_class.js</code>)
				y los ficheros que pide la entrega (<code>ET3_Datos_IU262711.js</code>, <code>API.html</code>). Es lo primero que se
				busca al abrir el proyecto.</li>
				<li><strong><code>Core/</code></strong>: clases que no saben nada de ninguna entidad concreta. Trabajan con lo que
				reciben (un id, una definición html, un valor, una regla), por lo que se pueden reutilizar en otro proyecto sin cambios.
				Las cuatro clases de interfaz forman una cadena de herencia y cada una se ocupa de un nivel: tablas, elementos
				sueltos y modales, formularios y campos.</li>
				<li><strong><code>Base/</code></strong>: lo que une <code>Core</code> con las entidades. <code>AbstractEntidad</code>
				lee una estructura y usa las clases de <code>Core</code> para crear la tabla, los formularios, las validaciones y los
				tests; es la base de la que heredan las clases de <code>app/</code>. La hoja de estilos también está aquí porque es
				común a toda la aplicación (y a esta página).</li>
				<li><strong><code>locale/</code></strong>: los textos de cada idioma están separados del código. Añadir un idioma es
				añadir un fichero <code>Textos_XX.js</code>, sin tocar ninguna clase.</li>
				<li><strong><code>iconos/</code></strong>: recursos gráficos separados del código y del CSS.</li>
				<li><strong><code>app/</code></strong>: una carpeta por entidad con un nombre fijo para cada fichero
				(<code>ENTIDAD_estructura.js</code>, <code>ENTIDAD_tests.js</code>, <code>ENTIDAD_Class.js</code>). Gracias a esta
				convención, el <code>Gestor</code> recorre <code>app/</code>, construye el menú y carga cada entidad sin que haya que
				registrarla en ningún sitio: crear la carpeta con su estructura basta para que aparezca. La clase solo hace falta
				cuando la entidad necesita métodos <code>personalized_*</code>; si no existe se usa <code>AbstractEntidad</code>.</li>
			</ul>

			<h3>Orden de carga</h3>
			<p>La estructura también refleja las dependencias. <code>index.html</code> carga primero <code>Core/</code> (de la clase
			padre a la hija), después <code>locale/</code>, luego <code>Base/</code> y <code>Test_Entidad_Class.js</code> (que usan
			las anteriores) y por último el <code>Gestor</code>. Los ficheros de <code>app/</code> no aparecen en
			<code>index.html</code>: el <code>Gestor</code> los carga cuando se elige la entidad en el menú.</p>
		</section>

		<section class="api_grupo bordeado" id="api_flujograma">
			<h2>Flujograma de la aplicación</h2>
			<svg viewBox="0 0 640 430" width="100%" role="img" aria-label="Flujograma de carga de entidades" font-family="sans-serif" font-size="13" text-anchor="middle">
				<defs><marker id="fl" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 z" fill="#333"/></marker></defs>
				<g fill="#eef" stroke="#333">
					<rect x="190" y="5" width="260" height="40" rx="8"/><rect x="190" y="75" width="260" height="40" rx="8"/>
					<rect x="190" y="145" width="260" height="40" rx="8"/><rect x="190" y="215" width="260" height="40" rx="8"/>
					<rect x="20" y="300" width="270" height="40" rx="8"/><rect x="350" y="300" width="270" height="40" rx="8"/>
					<rect x="190" y="385" width="260" height="40" rx="8"/>
				</g>
				<g fill="#333" stroke="none">
					<text x="320" y="30">window.onload crea el Gestor</text>
					<text x="320" y="100">Recorre ./app/ y construye el menú</text>
					<text x="320" y="170">El usuario elige una entidad</text>
					<text x="320" y="240">Carga estructura, clase y tests (script)</text>
					<text x="155" y="325">Hay ENTIDAD_Class.js: new ENTIDAD()</text>
					<text x="485" y="325">No hay clase: new AbstractEntidad()</text>
					<text x="320" y="410">Tabla, formularios, validaciones y tests</text>
				</g>
				<g stroke="#333" fill="none" marker-end="url(#fl)">
					<path d="M320,45 V73"/><path d="M320,115 V143"/><path d="M320,185 V213"/>
					<path d="M260,255 L155,298"/><path d="M380,255 L485,298"/>
					<path d="M155,340 L260,383"/><path d="M485,340 L380,383"/>
				</g>
			</svg>
		</section>

		<section class="api_grupo bordeado" id="api_personalizar">
			<h2>Cómo hacer personalizable tu clase</h2>
			<p>Si no se crea clase, la entidad usa <code>AbstractEntidad</code> con lo que dice la estructura.
			Para cambiar algo, crea <code>app/ENTIDAD/ENTIDAD_Class.js</code> con una clase que extienda <code>AbstractEntidad</code>
			y define solo los métodos que necesites; el gestor detecta cuáles existen:</p>
			<ul>
				<li><code>personalized_ATRIBUTO(valor, accion)</code>: validación de un atributo cuya regla es <code>personalized</code>. Si la estructura la pide y no existe, el gestor avisa y ofrece una plantilla de la clase.</li>
				<li><code>personalized_html_ATRIBUTO(html, accion)</code>: cambia la definición de un campo del formulario antes de crearlo.</li>
				<li><code>personalized_form_ATRIBUTO(control, accion, fila)</code>: cambia un campo del formulario ya creado.</li>
				<li><code>personalized_calendario_ATRIBUTO(calendario, accion)</code>: cambia el calendario de una fecha.</li>
				<li><code>personalized_matriz()</code>: muestra la entidad (débil) como matriz de casillas con la configuración que devuelve.</li>
			</ul>
			<p>Cómo se muestran la tabla y la matriz se configura en la estructura o con <code>personalized_matriz()</code> (ver <a href="#api_tablas">Personalización de tablas y matrices</a>).</p>
			<pre class="plantilla_clase">class persona extends AbstractEntidad {
	personalized_dni(valor, accion) {
		return true; // false o un código de error propio
	}
	personalized_form_foto_persona(control, accion, fila) {
		// modificar el campo ya creado
	}
}</pre>
		</section>

		<section class="api_grupo bordeado" id="api_tablas">
			<h2>Personalización de tablas y matrices</h2>
			<p>Tras cada SEARCH, <code>AbstractEntidad.crearTablaDatos(datos)</code> decide cómo presentar los datos:
			si la estructura tiene <code>matrix</code> crea una matriz de casillas (<code>crearMatriz</code>); si no, una tabla
			(<code>dom_table.crearTabla</code>). Todo sale de la estructura de la entidad o de <code>personalized_matriz()</code>.</p>

			<h3>Tabla de datos</h3>
			<ul>
				<li><strong>Columnas</strong>: todos los atributos salvo los de subida de fichero (<code>columnasTabla</code>).</li>
				<li><strong>Columnas visibles al cargar</strong>: las de <code>visible_columns</code>; si no existe, todas
				(<code>columnasVisiblesPorDefecto</code> → <code>this.columnasamostrar</code>). El usuario puede cambiarlas
				con el selector de columnas (<code>dom.crearSeleccionablecolumnas</code> y <code>dom.mostrarocultarcolumnas</code>).</li>
				<li><strong>Columnas especiales</strong> (<code>this.mostrarespecial</code>, calculado por
				<code>columnasEspecialesPorDefecto</code>): su valor se transforma con <code>cambiarmostrarespecial(columna, valor)</code>:
					<ul>
						<li>clave foránea (<code>db.foreign_key</code>) → texto del registro relacionado (<code>show</code>);</li>
						<li>fecha (<code>html.type: 'date'</code>) → <code>dd/mm/aaaa</code>;</li>
						<li>enlace (<code>html.link: 'ruta/'</code>) → <code>&lt;a href="ruta/valor" target="_blank"&gt;</code>.</li>
					</ul>
				El resto de valores se escapan como texto (<code>escaparHTML</code>).</li>
				<li><strong>Iconos de cada fila</strong>: EDIT, DELETE y SHOWCURRENT; EDIT solo si la acción tiene algún campo
				editable (<code>accionDisponible</code>).</li>
			</ul>
			<pre class="plantilla_clase">const estructura_persona = {
	entity: 'persona',
	visible_columns: ['dni', 'nombre_persona', 'foto_persona'],
	attributes: {
		dni: {
			html: { tag: 'select', options: [] },
			db: { is_pk: true, foreign_key: { entity: 'usuario', attribute: 'dni', show: 'dni', unused: true } }
		},
		foto_persona: {
			html: { tag: 'input', type: 'text', link: 'http://193.147.87.202/ET2/filesuploaded/files_foto_persona/' }
		}
		// ...
	}
};</pre>
			<p><code>foreign_key.unused: true</code> afecta al formulario: en ADD el select solo ofrece los valores que
			todavía no usa ninguna tupla de la entidad (<code>opcionesForaneas</code>).</p>

			<h3>Matriz de una entidad débil</h3>
			<p>Con <code>matrix</code> (o <code>personalized_matriz()</code>) la entidad se muestra como una matriz de casillas y solo ofrece SEARCH (el botón ADD
			y los formularios de alta/edición desaparecen). Cada casilla es la tupla fila + columna: está marcada si existe;
			marcarla hace ADD y desmarcarla DELETE (<code>cambiarRelacion</code>). Los filtros del SEARCH quitan filas y columnas.</p>
			<ul>
				<li><code>title</code>: clave de traducción de la cabecera de las filas.</li>
				<li><code>rows</code> / <code>columns</code>: <code>{entity, attributes}</code>: las filas (o columnas) son los
				registros de <code>entity</code>; de cada uno se toman <code>attributes</code> y su texto es el de las claves
				foráneas de la entidad, unidos con « / » (<code>elementosMatriz</code>, <code>textoForanea</code>).</li>
				<li><code>delete_dependents</code> (opcional): entidades cuyas tuplas con esos valores se borran antes de
				desmarcar una casilla (<code>borrarDependientes</code>).</li>
			</ul>
			<pre class="plantilla_clase">// ejemplo: funcionalidad × acción; al desmarcar se borran antes los permisos que dependen de ella
matrix: {
	title: 'text_matriz_funcionalidad',
	rows: { entity: 'funcionalidad', attributes: ['id_funcionalidad'] },
	columns: { entity: 'accion', attributes: ['id_accion'] },
	delete_dependents: ['rolaccionfuncionalidad']
}

// ejemplo: filas = parejas funcionalidad/acción, columnas = roles
matrix: {
	title: 'text_matriz_funcionalidad',
	rows: { entity: 'funcionalidad_accion', attributes: ['id_funcionalidad', 'id_accion'] },
	columns: { entity: 'rol', attributes: ['id_rol'] }
}</pre>
			<h3>Matriz desde la clase de la entidad: <code>personalized_matriz()</code></h3>
			<p>En lugar de poner <code>matrix</code> en la estructura, la clase de la entidad puede definir
			<code>personalized_matriz()</code> y devolver la misma configuración. <code>AbstractEntidad.configMatriz()</code>
			usa primero ese método y, si no existe, <code>estructura.matrix</code>; la matriz la sigue creando
			<code>crearMatriz</code> (con <code>elementosMatriz</code>, <code>existeTupla</code>, <code>cambiarRelacion</code> y
			<code>borrarDependientes</code>), así que la clase no repite código. Es lo que hacen las entidades débiles de esta aplicación:</p>
			<pre class="plantilla_clase">class funcionalidad_accion extends AbstractEntidad {
	personalized_matriz() {
		return {
			title: 'text_matriz_funcionalidad',
			rows: { entity: 'funcionalidad', attributes: ['id_funcionalidad'] },
			columns: { entity: 'accion', attributes: ['id_accion'] },
			delete_dependents: ['rolaccionfuncionalidad']
		};
	}
}

class rolaccionfuncionalidad extends AbstractEntidad {
	personalized_matriz() {
		return {
			title: 'text_matriz_funcionalidad',
			rows: { entity: 'funcionalidad_accion', attributes: ['id_funcionalidad', 'id_accion'] },
			columns: { entity: 'rol', attributes: ['id_rol'] }
		};
	}
}</pre>
		</section>

${cuerpo}
	</main>

	<footer class="bordeado"><span>ET3 · Interfaces de Usuario · IU262711</span></footer>

</body>

</html>
`;
fs.writeFileSync(path.join(R, 'API.html'), html);
console.log(`API.html: ${nClases} unidades, ${total} métodos, ${html.length} bytes`);
for (const g of grupos) for (const u of g.unidades) console.log(' ', u.fichero.padEnd(34), u.nombre.padEnd(22), u.miembros.length);
console.log('Sin documentar (' + sinDoc.length + '):'); sinDoc.forEach(s => console.log('  ', s));
