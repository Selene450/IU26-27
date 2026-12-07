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
