/**
 * Clase general que se instancia en el onload de index.html.
 *
 * Responsabilidades:
 *  - Construir el menú de entidades a partir de los ficheros *_estructura.js de ./app/
 *  - Cargar dinámicamente (sin declararlos en el head) los ficheros de cada entidad
 *  - Instanciar la clase específica de la entidad si existe, o EntidadGeneral si no
 */
class Gestor {

	/**
	 * Inicializa el gestor y construye el menú de entidades.
	 */
	constructor() {
		/** @type {string} Ruta relativa del directorio de entidades */
		this.rutaApp = './app/';
		/** @type {string[]} Nombres de las entidades encontradas en ./app/ */
		this.entidades = [];
		/** @type {Set<string>} Entidades que tienen clase específica (<entidad>_Class.js) */
		this.clasesEspecificas = new Set();
		/** @type {Promise<void>} Se resuelve cuando el menú está construido */
		this.menuListo = this.construirMenu();
	}

	/**
	 * Obtiene los nombres de entidad a partir de los ficheros *_estructura.js de ./app/
	 * y crea una opción de menú por cada una.
	 * @returns {Promise<void>}
	 */
	async construirMenu() {
		this.entidades = await this.obtenerNombresEntidades();
		const menu = document.getElementById('menu_entidades');
		menu.innerHTML = '';

		for (const nombre of this.entidades) {
			const li = document.createElement('li');
			const enlace = document.createElement('a');
			enlace.href = '#';
			enlace.id = 'menu_' + nombre;
			enlace.className = nombre; // clave de traducción
			enlace.textContent = nombre;
			enlace.addEventListener('click', (evento) => {
				evento.preventDefault();
				this.cargarEntidad(nombre);
			});
			li.append(enlace);
			menu.append(li);
		}
		setLang();
	}

	/**
	 * Lee el listado del directorio ./app/ que genera el servidor web y extrae
	 * los nombres de entidad de los ficheros <entidad>_estructura.js. También anota
	 * qué entidades tienen clase específica (<entidad>_Class.js) en this.clasesEspecificas.
	 * @returns {Promise<string[]>} Nombres de entidad sin repetir, en orden alfabético
	 */
	async obtenerNombresEntidades() {
		try {
			const respuesta = await fetch(this.rutaApp);
			if (!respuesta.ok) {
				throw new Error('HTTP ' + respuesta.status);
			}
			const html = await respuesta.text();
			const nombres = new Set();
			for (const coincidencia of html.matchAll(/([A-Za-z0-9]+)_estructura\.js/g)) {
				nombres.add(coincidencia[1]);
			}
			for (const coincidencia of html.matchAll(/([A-Za-z0-9]+)_Class\.js/g)) {
				this.clasesEspecificas.add(coincidencia[1]);
			}
			return [...nombres].sort();
		} catch (error) {
			console.error('No se pudo leer el directorio ' + this.rutaApp + ': ' + error.message);
			return [];
		}
	}

	/**
	 * Carga un fichero JS añadiendo un elemento script al head.
	 * Si el fichero ya se cargó antes, no lo vuelve a cargar.
	 * @param {string} ruta Ruta relativa del fichero
	 * @returns {Promise<boolean>} true si está cargado, false si no existe o falla
	 */
	cargarScript(ruta) {
		if (document.querySelector(`script[data-ruta="${ruta}"]`)) {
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
	 * Devuelve un identificador global declarado con const/class en un script cargado.
	 * Las declaraciones const y class no quedan en window, por eso se evalúa el nombre.
	 * @param {string} identificador Nombre del identificador global
	 * @returns {*} El valor, o undefined si no existe
	 */
	obtenerGlobal(identificador) {
		if (!/^[A-Za-z_$][A-Za-z0-9_$]*$/.test(identificador)) {
			return undefined;
		}
		try {
			return eval(identificador);
		} catch (error) {
			return undefined;
		}
	}

	/**
	 * Carga la estructura (y la clase de entidad si existe) e instancia la entidad,
	 * dejándola en la variable global `entidad`. Después muestra sus datos.
	 * @param {string} nombre Nombre de la entidad (p. ej. 'persona')
	 * @returns {Promise<void>}
	 */
	async cargarEntidad(nombre) {
		const estructuraCargada = await this.cargarScript(this.rutaApp + nombre + '_estructura.js');
		const estructura = this.obtenerGlobal('estructura_' + nombre);
		if (!estructuraCargada || estructura === undefined) {
			console.error('No existe la estructura de la entidad ' + nombre);
			return;
		}

		if (typeof completarTraducciones === 'function') {
			completarTraducciones(estructura);
		}

		// La clase específica es opcional: si no existe, se usa EntidadGeneral
		let ClaseEspecifica;
		if (this.clasesEspecificas.has(nombre)
			&& await this.cargarScript(this.rutaApp + nombre + '_Class.js')) {
			ClaseEspecifica = this.obtenerGlobal(nombre);
		}
		const Clase = (typeof ClaseEspecifica === 'function' && ClaseEspecifica.prototype instanceof AbstractEntidad)
			? ClaseEspecifica
			: EntidadGeneral;

		entidad = new Clase(nombre, estructura);

		document.getElementById('text_title_page').className = nombre;
		document.getElementById('IU_manage_entity').style.display = 'block';
		document.getElementById('Div_IU_form').style.display = 'none';
		setLang();
		await entidad.SEARCH();
	}
}