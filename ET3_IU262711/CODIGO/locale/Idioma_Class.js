/**
 * Clase de gestión de idiomas.
 *
 * - Guarda el idioma elegido en una cookie.
 * - Traduce en tiempo real los textos de interfaz: cualquier elemento cuya clase coincida
 *   con una clave del diccionario (textos_ES, textos_EN) recibe el texto traducido.
 * - Genera en tiempo real los textos de cada entidad (menú, título de página y títulos de
 *   formulario) a partir de las plantillas `plantilla_*` de los ficheros de textos, porque
 *   desde JS no se pueden escribir ficheros de traducción.
 * - No traduce nombres de atributo ni mensajes de error: los códigos de error se muestran
 *   con sufijo `_ES` o `_EN` según el idioma actual.
 */
class Idioma {

	/**
	 * Lee el idioma de la cookie (ES por defecto) y prepara el almacén de textos generados.
	 */
	constructor() {
		/** Idiomas disponibles (debe existir una variable textos_XX por cada uno). @type {string[]} */
		this.disponibles = ['ES', 'EN'];
		/** Idioma actual. @type {string} */
		this.lang = this.leerCookie('lang') || 'ES';
		if (!this.disponibles.includes(this.lang)) {
			this.lang = 'ES';
		}
		/** Textos generados en tiempo real por idioma. @type {Object<string, Object<string, string>>} */
		this.generados = {};
		for (const lang of this.disponibles) {
			this.generados[lang] = {};
		}
	}

	/**
	 * Devuelve el idioma actual.
	 * @returns {string} Código del idioma ('ES' o 'EN')
	 */
	actual() {
		return this.lang;
	}

	/**
	 * Devuelve el diccionario completo de un idioma: textos fijos + textos generados.
	 * @param {string} [lang=this.lang] Código de idioma (ES, EN)
	 * @returns {Object<string, string>} Diccionario clave → texto
	 */
	diccionario(lang = this.lang) {
		const fijos = window['textos_' + lang] || {};
		return Object.assign({}, fijos, this.generados[lang] || {});
	}

	/**
	 * Genera en tiempo real los textos de interfaz de una entidad a partir de las plantillas
	 * de cada idioma: text_menu_X, text_titulo_page_X y text_titulo_form_X_ACCION.
	 * Si falta una plantilla se usa el nombre de la entidad.
	 * @param {string} entidad Nombre de la entidad
	 * @returns {void}
	 */
	registrarEntidad(entidad) {
		const acciones = ['ADD', 'EDIT', 'DELETE', 'SHOWCURRENT', 'SEARCH'];
		for (const lang of this.disponibles) {
			const fijos = window['textos_' + lang] || {};
			const nombre = fijos['text_entidad_' + entidad] || entidad;
			const rellenar = (plantilla) => (fijos[plantilla] || '{entidad}').replaceAll('{entidad}', nombre);
			this.generados[lang]['text_menu_' + entidad] = rellenar('plantilla_menu');
			this.generados[lang]['text_titulo_page_' + entidad] = rellenar('plantilla_titulo_page');
			for (const accion of acciones) {
				this.generados[lang]['text_titulo_form_' + entidad + '_' + accion] = rellenar('plantilla_titulo_form_' + accion);
			}
		}
	}

	/**
	 * Devuelve el texto de un código de error en el idioma actual: el propio código seguido de -ES o -EN.
	 * (los mensajes de error no se traducen).
	 * @param {string} codigo Código de error (p. ej. dni_format_KO)
	 * @returns {string} Código con sufijo de idioma (p. ej. dni_format_KO-ES)
	 */
	textoError(codigo) {
		return String(codigo).replace(/_(ES|EN)$/, '') + '-' + this.lang;
	}

	/**
	 * Cambia (si se indica) el idioma y traduce toda la página:
	 *  - elementos con clase = clave: IMG recibe title y alt; INPUT, placeholder y title; el resto, el texto;
	 *  - elementos con atributo data-titulo = clave: reciben el title (p. ej. el botón del calendario);
	 *  - elementos con clase codigo_error y atributo data-codigo: muestran codigo_IDIOMA.
	 * @param {string} [lang=''] Idioma (ES, EN). Si está vacío se mantiene el actual.
	 * @returns {void}
ET3 · Interfaces de Usuario · IU262711
	 */
	aplicar(lang = '') {
		if (lang !== '' && this.disponibles.includes(lang)) {
			this.lang = lang;
		}
		this.escribirCookie('lang', this.lang, 30);
		document.documentElement.lang = this.lang.toLowerCase();

		const dic = this.diccionario();
		window.traduccion = dic;

		document.querySelectorAll('[class]').forEach((elemento) => {
			for (const clase of elemento.classList) {
				if (!Object.prototype.hasOwnProperty.call(dic, clase)) {
					continue;
				}
				if (elemento.tagName === 'IMG') {
					elemento.title = dic[clase];
					elemento.alt = dic[clase];
				} else if (elemento.tagName === 'INPUT') {
					elemento.placeholder = dic[clase];
					elemento.title = dic[clase];
				} else {
					elemento.textContent = dic[clase];
				}
			}
		});

		document.querySelectorAll('[data-titulo]').forEach((elemento) => {
			if (Object.prototype.hasOwnProperty.call(dic, elemento.dataset.titulo)) {
				elemento.title = dic[elemento.dataset.titulo];
				elemento.setAttribute('aria-label', elemento.title);
			}
		});

		document.querySelectorAll('.codigo_error[data-codigo]').forEach((elemento) => {
			elemento.textContent = elemento.dataset.codigo === '' ? '' : this.textoError(elemento.dataset.codigo);
		});
	}

	/**
	 * Guarda una cookie.
	 * @param {string} nombre Nombre de la cookie
	 * @param {string} valor Valor
	 * @param {number} dias Días de validez
	 * @returns {void}
	 */
	escribirCookie(nombre, valor, dias) {
		const caduca = new Date(Date.now() + dias * 24 * 60 * 60 * 1000).toUTCString();
		document.cookie = nombre + '=' + encodeURIComponent(valor) + '; expires=' + caduca + '; path=/; SameSite=Lax';
	}

	/**
	 * Lee una cookie.
	 * @param {string} nombre Nombre de la cookie
	 * @returns {string|null} Valor de la cookie o null si no existe
	 */
	leerCookie(nombre) {
		const par = document.cookie.split(';').map((c) => c.trim()).find((c) => c.startsWith(nombre + '='));
		return par ? decodeURIComponent(par.substring(nombre.length + 1)) : null;
	}
}

/** Instancia única de la gestión de idiomas (la usan Core, Gestor y AbstractEntidad). @type {Idioma} */
var idioma = new Idioma();
