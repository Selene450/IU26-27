/**
 * Clase general que se instancia en el onload de index.html.
 *
 * Responsabilidades:
 *  - Mostrar los datos de los alumnos leídos de def_datos_IU262711 (ET3_Datos_IU262711.js).
 *  - Recorrer los directorios de ./app/ y crear el menú con una opción por entidad
 *    (cada entidad está en app/ENTIDAD/ con ENTIDAD_estructura.js y, opcionalmente,
 *    ENTIDAD_Class.js y ENTIDAD_tests.js; también se admite ENTIDAD_estructura.js suelto en app/).
 *  - Cargar dinámicamente (sin declararlos en el head) los ficheros de la entidad elegida.
 *  - Comprobar si existe la clase de la entidad: si existe la instancia; si no, instancia AbstractEntidad.
 *  - Avisar si la estructura usa validaciones personalized sin la clase/métodos necesarios y
 *    ofrecer una plantilla de la clase para rellenar.
 */
class Gestor {

	/**
	 * Muestra los datos del grupo y construye el menú de entidades.
	 */
	constructor() {
		/** Ruta relativa del directorio de entidades. @type {string} */
		this.rutaApp = './app/';
		/** Nombre de la variable con los datos de los alumnos. @type {string} */
		this.variableDatosAlumnos = 'def_datos_IU262711';
		/** Ficheros de cada entidad. @type {Map<string, {estructura:string, clase:(string|null), tests:(string|null)}>} */
		this.entidades = new Map();

		this.mostrarDatosAlumnos();
		/** Se resuelve cuando el menú está construido. @type {Promise<void>} */
		this.menuListo = this.construirMenu();
	}

	/* ------------------------------------------------------------------ */
	/* Datos de los alumnos                                                */
	/* ------------------------------------------------------------------ */

	/**
	 * Pinta la tabla de alumnos a partir de def_datos_IU262711 (array de objetos
	 * {entrega, nombre, dni, horas}). Las cabeceras son claves de traducción text_alumno_CAMPO.
	 * @returns {void}
	 */
	mostrarDatosAlumnos() {
		const datos = this.obtenerGlobal(this.variableDatosAlumnos);
		const tabla = document.getElementById('tabla_info_alumnos');
		const thead = tabla.querySelector('thead');
		const tbody = tabla.querySelector('tbody');
		thead.innerHTML = '';
		tbody.innerHTML = '';
		if (!Array.isArray(datos) || datos.length === 0) {
			return;
		}
		const campos = Object.keys(datos[0]);
		const filaCabecera = document.createElement('tr');
		for (const campo of campos) {
			const th = document.createElement('th');
			th.className = 'text_alumno_' + campo;
			th.textContent = campo;
			filaCabecera.append(th);
		}
		thead.append(filaCabecera);
		for (const alumno of datos) {
			const tr = document.createElement('tr');
			for (const campo of campos) {
				const td = document.createElement('td');
				td.textContent = alumno[campo];
				tr.append(td);
			}
			tbody.append(tr);
		}
	}

	/* ------------------------------------------------------------------ */
	/* Menú y descubrimiento de entidades                                  */
	/* ------------------------------------------------------------------ */

	/**
	 * Lee el listado de un directorio que genera el servidor web y devuelve los nombres
	 * de subdirectorios y ficheros (vale para Apache, nginx, Live Server, python -m http.server…).
	 * @param {string} ruta Ruta del directorio (acabada en /)
	 * @returns {Promise<{directorios:string[], ficheros:string[]}>} Contenido del directorio
	 * @throws {Error} Si el servidor no devuelve el listado
	 */
	async listarDirectorio(ruta) {
		try {
			const listado = await this.listarDirectorioHtml(ruta);
			if (listado.directorios.length + listado.ficheros.length > 0) {
				return listado;
			}
		} catch (error) {
			console.warn('Listado HTML no disponible en ' + ruta + ': ' + error.message);
		}
		// Servidor sin listado de directorios: se usa el script PHP auxiliar
		const respuesta = await fetch('./listar_directorio.php?ruta=' + encodeURIComponent(ruta), { cache: 'no-store' });
		if (!respuesta.ok) {
			throw new Error('HTTP ' + respuesta.status);
		}
		return await respuesta.json();
	}

	/**
	 * Interpreta el listado HTML de directorio que genera el servidor web.
	 * @param {string} ruta Ruta del directorio (acabada en /)
	 * @returns {Promise<{directorios:string[], ficheros:string[]}>} Contenido del directorio
	 */
	async listarDirectorioHtml(ruta) {
		const respuesta = await fetch(ruta, { cache: 'no-store' });
		if (!respuesta.ok) {
			throw new Error('HTTP ' + respuesta.status);
		}
		const html = await respuesta.text();
		const documento = new DOMParser().parseFromString(html, 'text/html');
		const directorios = new Set();
		const ficheros = new Set();
		// URL absoluta del directorio listado (los enlaces se resuelven respecto a ella)
		const base = new URL(respuesta.url);
		if (!base.pathname.endsWith('/')) {
			base.pathname += '/';
		}
		for (const enlace of documento.querySelectorAll('a[href]')) {
			const url = new URL(enlace.getAttribute('href'), base);
			// Solo hijos directos del directorio: se descartan la ruta de migas
			// del servidor (/, /ET3_IU262711/, ...), el padre y otros orígenes
			if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) {
				continue;
			}
			const resto = url.pathname.slice(base.pathname.length);
			const esDirectorio = resto.endsWith('/') || enlace.textContent.trim().endsWith('/');
			const nombre = decodeURIComponent(resto.replace(/\/+$/, ''));
			if (nombre === '' || nombre.includes('/') || nombre.startsWith('.')) {
				continue;
			}
			if (esDirectorio || !nombre.includes('.')) {
				directorios.add(nombre);
			} else {
				ficheros.add(nombre);
			}
		}
		return { directorios: [...directorios], ficheros: [...ficheros] };
	}

	/**
	 * Recorre ./app/ y localiza las entidades:
	 *  - app/ENTIDAD/ENTIDAD_estructura.js (+ ENTIDAD_Class.js, ENTIDAD_tests.js si existen)
	 *  - app/ENTIDAD_estructura.js (+ app/ENTIDAD_Class.js, app/ENTIDAD_tests.js si existen)
	 * @returns {Promise<void>} Rellena this.entidades
	 */
	async descubrirEntidades() {
		this.entidades.clear();
		const raiz = await this.listarDirectorio(this.rutaApp);

		for (const directorio of raiz.directorios) {
			const ruta = this.rutaApp + directorio + '/';
			const ficheros = (await this.listarDirectorio(ruta)).ficheros;
			if (ficheros.includes(directorio + '_estructura.js')) {
				this.entidades.set(directorio, {
					estructura: ruta + directorio + '_estructura.js',
					clase: ficheros.includes(directorio + '_Class.js') ? ruta + directorio + '_Class.js' : null,
					tests: ficheros.includes(directorio + '_tests.js') ? ruta + directorio + '_tests.js' : null
				});
			}
		}

		for (const fichero of raiz.ficheros) {
			const coincidencia = /^(.+)_estructura\.js$/.exec(fichero);
			if (coincidencia && !this.entidades.has(coincidencia[1])) {
				const nombre = coincidencia[1];
				this.entidades.set(nombre, {
					estructura: this.rutaApp + fichero,
					clase: raiz.ficheros.includes(nombre + '_Class.js') ? this.rutaApp + nombre + '_Class.js' : null,
					tests: raiz.ficheros.includes(nombre + '_tests.js') ? this.rutaApp + nombre + '_tests.js' : null
				});
			}
		}

	}

	/**
	 * Construye el menú con una opción por entidad encontrada en ./app/.
	 * @returns {Promise<void>}
	 */
	async construirMenu() {
		const menu = document.getElementById('menu_entidades');
		menu.innerHTML = '';
		try {
			await this.descubrirEntidades();
		} catch (error) {
			console.error('No se pudo descubrir entidades en ' + this.rutaApp + ': ' + error.message);
			const aviso = document.createElement('li');
			aviso.className = 'text_error_directorio_app aviso';
			menu.append(aviso);
			idioma.aplicar();
			return;
		}

		this.mostrarMenuEntidades();
	}

	/**
	 * Dibuja las opciones del menú para las entidades descubiertas.
	 * @returns {void}
	 */
	mostrarMenuEntidades() {
		const menu = document.getElementById('menu_entidades');
		menu.innerHTML = '';
		const nombres = [...this.entidades.keys()].sort();
		for (const nombre of nombres) {
			idioma.registrarEntidad(nombre);
			const li = document.createElement('li');
			const enlace = document.createElement('a');
			enlace.href = '#' + nombre;
			enlace.id = 'menu_' + nombre;
			enlace.className = 'text_menu_' + nombre;
			enlace.textContent = nombre;
			enlace.addEventListener('click', (evento) => {
				evento.preventDefault();
				this.cargarEntidad(nombre);
			});
			li.append(enlace);
			menu.append(li);
		}
		idioma.aplicar();
	}

	/* ------------------------------------------------------------------ */
	/* Carga dinámica                                                      */
	/* ------------------------------------------------------------------ */

	/**
	 * Carga un fichero JS añadiendo un elemento script al head (una sola vez por fichero).
	 * @param {string} ruta Ruta relativa del fichero
	 * @returns {Promise<boolean>} true si está cargado, false si no existe o falla
	 */
	cargarScript(ruta) {
		if (document.querySelector('script[data-ruta="' + CSS.escape(ruta) + '"]')) {
			return Promise.resolve(true);
		}
		return new Promise((resolve) => {
			const script = document.createElement('script');
			script.src = ruta;
			script.dataset.ruta = ruta;
			script.onload = () => resolve(true);
			script.onerror = () => {
				script.remove();
				resolve(false);
			};
			document.head.append(script);
		});
	}

	/**
	 * Devuelve el valor de un identificador global (también los declarados con const/let/class,
	 * que no quedan en window).
	 * @param {string} identificador Nombre del identificador
	 * @returns {*} Valor o undefined si no existe
	 */
	obtenerGlobal(identificador) {
		if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(identificador)) {
			return undefined;
		}
		try {
			// eval indirecto: se evalúa en el ámbito global
			return (0, eval)(identificador);
		} catch (error) {
			return undefined;
		}
	}

	/**
	 * Localiza la variable de estructura de una entidad ya cargada. Prueba los nombres
	 * habituales (estructura_X, X_estructura, estructura) y, si no, busca en el texto del
	 * fichero la primera variable declarada que sea un objeto con `attributes`.
	 * @param {string} nombre Nombre de la entidad
	 * @param {string} ruta Ruta del fichero de estructura
	 * @returns {Promise<Object|undefined>} Estructura o undefined
	 */
	async localizarEstructura(nombre, ruta) {
		const esEstructura = (valor) => valor !== null && typeof valor === 'object' && typeof valor.attributes === 'object';
		for (const candidato of ['estructura_' + nombre, nombre + '_estructura', 'estructura']) {
			const valor = this.obtenerGlobal(candidato);
			if (esEstructura(valor)) {
				return valor;
			}
		}
		try {
			const texto = await (await fetch(ruta, { cache: 'no-store' })).text();
			for (const declaracion of texto.matchAll(/(?:var|let|const)\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=/g)) {
				const valor = this.obtenerGlobal(declaracion[1]);
				if (esEstructura(valor)) {
					return valor;
				}
			}
		} catch (error) {
			console.error(error);
		}
		return undefined;
	}

	/**
	 * Carga la estructura de la entidad y su clase (si existe) e instancia la entidad en la
	 * variable global `entidad`: la clase de la entidad si existe y extiende AbstractEntidad;
	 * si no, AbstractEntidad. Después busca y muestra los datos.
	 * @param {string} nombre Nombre de la entidad
	 * @returns {Promise<void>}
	 */
	async cargarEntidad(nombre) {
		const ficheros = this.entidades.get(nombre);
		const dom = new dom_fields();
		if (!ficheros || !(await this.cargarScript(ficheros.estructura))) {
			dom.abrirModalError('text_error_estructura', [nombre]);
			return;
		}
		const estructura = await this.localizarEstructura(nombre, ficheros.estructura);
		if (!estructura) {
			dom.abrirModalError('text_error_estructura', [nombre]);
			return;
		}

		let Clase = AbstractEntidad;
		if (ficheros.clase && await this.cargarScript(ficheros.clase)) {
			const ClaseEntidad = this.obtenerGlobal(nombre);
			if (typeof ClaseEntidad === 'function' && ClaseEntidad.prototype instanceof AbstractEntidad) {
				Clase = ClaseEntidad;
			}
		}

		entidad = new Clase(nombre, estructura);
		entidad.rutaTests = ficheros.tests;

		document.querySelectorAll('#menu_entidades a').forEach((a) => a.classList.toggle('activo', a.id === 'menu_' + nombre));
		document.getElementById('text_title_page').className = 'text_titulo_page_' + nombre;
		dom.hide_element('Div_IU_test');
		dom.show_element('IU_manage_entity');
		dom.hide_element('Div_IU_form');
		document.getElementById('botonADD').classList.toggle('oculto', !entidad.accionDisponible('ADD'));
		idioma.aplicar();

		const faltan = entidad.metodosPersonalizadosNecesarios();
		await entidad.SEARCH();
		if (faltan.length > 0) {
			this.avisarPersonalizacion(nombre, estructura, faltan);
		}
	}

	/**
	 * Avisa en el modal de error de que la estructura usa validaciones personalized cuyos
	 * métodos no existen en la clase de la entidad, y ofrece una plantilla de la clase para rellenar.
	 * @param {string} nombre Nombre de la entidad
	 * @param {Object} estructura Estructura de la entidad
	 * @param {string[]} faltan Métodos personalized_ATRIBUTO que faltan
	 * @returns {void}
	 */
	avisarPersonalizacion(nombre, estructura, faltan) {
		const metodos = faltan.map((metodo) =>
			'\t/**\n' +
			'\t * @param {*} valor Valor del campo (o ficheros)\n' +
			'\t * @param {string} accion Acción\n' +
			'\t * @returns {true|false|string} true si es correcto; false o un código de error si no\n' +
			'\t */\n' +
			'\t' + metodo + '(valor, accion) {\n\t\treturn true;\n\t}\n').join('\n');
		const plantilla = document.createElement('pre');
		plantilla.className = 'plantilla_clase';
		plantilla.textContent = '// app/' + nombre + '/' + nombre + '_Class.js\n' +
			'class ' + nombre + ' extends AbstractEntidad {\n\n' + metodos + '}\n';
		new dom_fields().abrirModalError('text_error_personalizadas', faltan, plantilla);
	}

}