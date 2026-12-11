/**
 * Clase general que se instancia en el onload de index.html.
 *
 * Responsabilidades:
 *  - Mostrar los datos de los alumnos leídos de def_datos_IU262711 (ET3_Datos_IU262711.js).
 *  - Recorrer los directorios de ./app/ y crear el menú con una opción por entidad
 *    (cada entidad está en app/ENTIDAD/ con ENTIDAD_estructura.js y, opcionalmente,
 *    ENTIDAD_Class.js y ENTIDAD_tests.js).
 *  - Cargar dinámicamente (sin declararlos en el head) los ficheros de la entidad elegida, comprobando
 *    antes de ejecutarlos que no tienen errores; si los tienen, modal de error.
 *  - Comprobar que el nombre del fichero de estructura y su entity coinciden con el del directorio; si no, modal de error.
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
		/** Ficheros de cada entidad (estructuraErronea: fichero de estructura con otro nombre, si falta el correcto). @type {Map<string, {estructura:string, estructuraErronea:(string|null), clase:(string|null), tests:(string|null)}>} */
		this.entidades = new Map();
		/** Error de cada fichero de app/ que no se puede ejecutar (ruta → descripción). @type {Map<string, string>} */
		this.erroresFicheros = new Map();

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
	 * Lee el listado HTML de un directorio que genera el servidor web (Live Server) y
	 * devuelve los nombres de sus subdirectorios y ficheros (solo los hijos directos).
	 * @param {string} ruta Ruta del directorio (acabada en /)
	 * @returns {Promise<{directorios:string[], ficheros:string[]}>} Contenido del directorio
	 * @throws {Error} Si el servidor no devuelve el listado (construirMenu muestra el aviso)
	 */
	async listarDirectorio(ruta) {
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
	 * Recorre ./app/ y localiza las entidades: cada directorio app/ENTIDAD/ es una entidad del menú
	 * (con ENTIDAD_Class.js y ENTIDAD_tests.js si existen). Los ficheros sueltos en app/ se ignoran.
	 * Si a un directorio le falta ENTIDAD_estructura.js (o tiene otro nombre), cargarEntidad muestra el modal de error al elegirlo.
	 * @returns {Promise<void>} Rellena this.entidades
	 */
	async descubrirEntidades() {
		this.entidades.clear();
		const raiz = await this.listarDirectorio(this.rutaApp);

		for (const directorio of raiz.directorios) {
			const ruta = this.rutaApp + directorio + '/';
			const ficheros = (await this.listarDirectorio(ruta)).ficheros;
			const estructura = directorio + '_estructura.js';
			this.entidades.set(directorio, {
				estructura: ruta + estructura,
				estructuraErronea: ficheros.includes(estructura) ? null : (ficheros.find((f) => f.endsWith('_estructura.js')) || null),
				clase: ficheros.includes(directorio + '_Class.js') ? ruta + directorio + '_Class.js' : null,
				tests: ficheros.includes(directorio + '_tests.js') ? ruta + directorio + '_tests.js' : null
			});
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
	 * Dibuja las opciones del menú para las entidades descubiertas. El texto de cada opción es el
	 * nombre del directorio de app/ tal cual: no se traduce ni depende de `entity` de la estructura.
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
	 * Carga un fichero JS (una sola vez). Antes de ejecutarlo comprueba que no tiene errores de
	 * sintaxis (comprobarFichero); si los tiene, no lo ejecuta. Si falla la comprobación o la
	 * ejecución, muestra el modal de error con el fichero, la línea y el error.
	 * @param {string} ruta Ruta relativa del fichero
	 * @returns {Promise<boolean>} true si está cargado, false si no existe o tiene errores (los errores quedan en this.erroresFicheros)
	 */
	async cargarScript(ruta) {
		if (!document.querySelector('script[data-ruta="' + CSS.escape(ruta) + '"]')) {
			this.erroresFicheros.delete(ruta);
			const error = await this.comprobarFichero(ruta);
			if (error) {
				this.erroresFicheros.set(ruta, error);
			} else if (!(await this.ejecutarFichero(ruta))) {
				return false;
			}
		}
		if (this.erroresFicheros.has(ruta)) {
			new dom_fields().abrirModalError('text_error_fichero', [this.erroresFicheros.get(ruta)]);
			return false;
		}
		return true;
	}

	/**
	 * Comprueba la sintaxis de un fichero JS sin ejecutarlo: se analiza su código precedido de un
	 * throw, así que si la sintaxis es correcta se para antes de la primera instrucción.
	 * @param {string} ruta Ruta relativa del fichero
	 * @returns {Promise<string|null>} Descripción del error (ruta:línea → error) o null si es correcto o no se puede leer
	 */
	async comprobarFichero(ruta) {
		let codigo;
		try {
			const respuesta = await fetch(ruta, { cache: 'no-store' });
			if (!respuesta.ok) {
				return null;
			}
			codigo = await respuesta.text();
		} catch (error) {
			return null;
		}
		try {
			// el eval va dentro de una función para que sus variables no pasen al ámbito global
			new Function('codigo', 'eval(codigo)')('throw null;' + codigo);
		} catch (error) {
			if (error !== null) {
				const linea = this.lineaErrorSintaxis(codigo);
				return ruta + (linea ? ':' + linea : '') + ' → ' + error.name + ': ' + error.message;
			}
		}
		return null;
	}

	/**
	 * Busca la línea de un error de sintaxis. El error que lanza eval no la incluye en todos los
	 * navegadores, pero el evento error de un script sí: el código se mete en una función que no se llama.
	 * @param {string} codigo Código con un error de sintaxis
	 * @returns {number} Línea del error (0 si no se puede saber)
	 */
	lineaErrorSintaxis(codigo) {
		let linea = 0;
		const alFallar = (evento) => {
			linea = evento.lineno || 0;
			evento.preventDefault();
		};
		const script = document.createElement('script');
		script.textContent = '(function () {' + codigo + '\n});';
		window.addEventListener('error', alFallar);
		document.head.append(script);
		window.removeEventListener('error', alFallar);
		script.remove();
		return Math.min(linea, codigo.trimEnd().split('\n').length);
	}

	/**
	 * Ejecuta un fichero JS añadiendo un elemento script al head. Si al ejecutarse da un error
	 * (p. ej. usa una variable que no existe), lo guarda en this.erroresFicheros.
	 * @param {string} ruta Ruta relativa del fichero
	 * @returns {Promise<boolean>} true si se ha cargado (con o sin errores), false si no existe
	 */
	ejecutarFichero(ruta) {
		return new Promise((resolve) => {
			const script = document.createElement('script');
			script.src = ruta;
			script.dataset.ruta = ruta;
			const alFallar = (evento) => {
				if (evento.filename === script.src) {
					this.erroresFicheros.set(ruta, ruta + ':' + evento.lineno + ' → ' + evento.message.replace(/^Uncaught /, ''));
				}
			};
			window.addEventListener('error', alFallar);
			script.onload = () => {
				window.removeEventListener('error', alFallar);
				resolve(true);
			};
			script.onerror = () => {
				window.removeEventListener('error', alFallar);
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
	 * Si la estructura no se puede cargar, o el nombre de su fichero o su `entity` no coinciden con
	 * el nombre del directorio, o la estructura o la clase tienen errores, muestra el modal de error
	 * y la entidad no se abre.
	 * @param {string} nombre Nombre de la entidad (el de su directorio en app/)
	 * @returns {Promise<void>}
	 */
	async cargarEntidad(nombre) {
		const ficheros = this.entidades.get(nombre);
		const dom = new dom_fields();
		if (ficheros && ficheros.estructuraErronea) {
			dom.abrirModalError('text_error_nombre_fichero', ['app/' + nombre + '/', ficheros.estructuraErronea]);
			return;
		}
		if (!ficheros || !(await this.cargarScript(ficheros.estructura))) {
			// si el fichero tiene errores, cargarScript ya ha mostrado el modal
			if (!ficheros || !this.erroresFicheros.has(ficheros.estructura)) {
				dom.abrirModalError('text_error_estructura', [nombre]);
			}
			return;
		}
		const estructura = await this.localizarEstructura(nombre, ficheros.estructura);
		if (!estructura) {
			dom.abrirModalError('text_error_estructura', [nombre]);
			return;
		}

		if (estructura.entity !== nombre) {
			dom.abrirModalError('text_error_nombre_estructura', ['app/' + nombre + '/', 'entity: ' + estructura.entity]);
			return;
		}

		let Clase = AbstractEntidad;
		if (ficheros.clase && await this.cargarScript(ficheros.clase)) {
			const ClaseEntidad = this.obtenerGlobal(nombre);
			if (typeof ClaseEntidad === 'function' && ClaseEntidad.prototype instanceof AbstractEntidad) {
				Clase = ClaseEntidad;
			}
		} else if (this.erroresFicheros.has(ficheros.clase)) {
			return;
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
	 * @param {string[]} faltan Métodos specialized_test_ATRIBUTO que faltan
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