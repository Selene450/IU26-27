/**
 * Clase que gestiona cualquier entidad a partir de su estructura.
 *
 * Se llama "abstracta" porque es la base de todas las clases de entidad, pero se puede
 * instanciar: el Gestor la usa directamente cuando la entidad no tiene clase propia.
 * Toda la información sale de la estructura (atributos, tipo de campo, claves, validaciones).
 *
 * La estructura sigue exactamente la plantilla de la asignatura (no se le añaden apartados).
 * Lo que no cabe en ella lo declara la clase de la entidad con estos métodos (si no existen,
 * no hay claves foráneas, ni enlaces, ni matriz, y se ven todas las columnas):
 *  - personalized_claves_foraneas(): {atributo: {entity, attribute, show, unused}}: claves foráneas.
 *    El select del formulario se rellena con los registros de `entity` y la tabla muestra `show`.
 *    Con unused: true, en ADD el select solo ofrece los valores que aún no usa ninguna tupla.
 *  - personalized_enlaces(): {atributo: 'ruta/'}: el valor se muestra en la tabla como enlace a ruta + valor
 *  - personalized_columnas_visibles(): ['a', 'b']: columnas visibles al cargar la tabla
 *  - personalized_matriz(): {title, rows, columns, delete_dependents}: la entidad (débil) se presenta
 *    como una matriz de casillas y solo ofrece SEARCH; ver crearMatriz
 *
 * Además, las clases de entidad pueden añadir:
 *  - specialized_test_ATRIBUTO(valor, accion): validación `personalized` de un atributo
 *  - personalized_html_ATRIBUTO(html, accion): cambiar la definición de un campo antes de crearlo
 *  - personalized_form_ATRIBUTO(control, accion, fila): cambiar el campo de un formulario ya creado
 *  - personalized_calendario_ATRIBUTO(calendario, accion): cambiar el calendario de una fecha al abrirlo
 */
class AbstractEntidad {

	/**
	 * @param {string} nombreentidad Nombre de la entidad (el del directorio de app/)
	 * @param {Object} estructura Estructura de la entidad ({entity, attributes})
	 */
	constructor(nombreentidad, estructura) {
		/** Nombre de la entidad (controlador del back). @type {string} */
		this.nombreentidad = nombreentidad;
		/** Estructura de la entidad. @type {Object} */
		this.estructura = estructura;
		/** Creación y manipulación de tablas y formularios. @type {dom_fields} */
		this.dom = new dom_fields();
		/** Validaciones estándar. @type {Validations} */
		this.validaciones = new Validations();
		/** Acceso al back. @type {ExternalAccess} */
		this.access_functions = new ExternalAccess();
		/** Columnas visibles de la tabla (personalized_columnas_visibles() o todas). @type {string[]} */
		this.columnasamostrar = this.columnasVisiblesPorDefecto();
		/** Columnas cuyo valor se transforma con cambiarmostrarespecial. @type {string[]} */
		this.mostrarespecial = this.columnasEspecialesPorDefecto();
		/** Valores de las claves foráneas (para mostrar en la tabla). @type {Object<string, Array<{valor:string, texto:string}>>} */
		this.foraneas = {};
		/** Opciones del formulario abierto. @type {Object<string, Array<{valor:string, texto:string}>>} */
		this.opcionesFormulario = {};
		/** Últimos datos recibidos del back. @type {Array<Object>} */
		this.datos = [];
		/** Filtros de la última búsqueda. @type {Object} */
		this.filtroBusqueda = {};
		/** Acción del formulario abierto. @type {string|null} */
		this.accion = null;
		/** Ruta del fichero de tests de la entidad (la pone el Gestor). @type {string|null} */
		this.rutaTests = null;
	}

	/* ================================================================== */
	/* Lectura de la estructura                                            */
	/* ================================================================== */

	/**
	 * Nombres de los atributos en el orden de la estructura.
	 * @returns {string[]} Atributos
	 */
	nombresAtributos() {
		return Object.keys(this.estructura.attributes || {});
	}

	/**
	 * Definición completa de un atributo (html, db, rules).
	 * @param {string} atributo Nombre del atributo
	 * @returns {{html:Object, db:Object, rules:Object}} Definición (con partes vacías si faltan)
	 */
	definicion(atributo) {
		const def = this.estructura.attributes[atributo] || {};
		return { html: def.html || {}, db: def.db || {}, rules: def.rules || {} };
	}

	/**
	 * Tipo de control de un atributo en una acción, con los cambios que haga la clase de la
	 * entidad en personalized_html_ATRIBUTO.
	 * @param {string} atributo Nombre del atributo
	 * @param {string} [accion] Acción (por defecto la del formulario abierto; si no hay, SHOWCURRENT, que es la de la tabla)
	 * @returns {string} Tipo devuelto por dom.tipoControl
	 */
	tipoCampo(atributo, accion = this.accion || 'SHOWCURRENT') {
		return this.dom.tipoControl(this.htmlCampo(atributo, accion));
	}

	/**
	 * Indica si el atributo es un campo de subida de fichero.
	 * @param {string} atributo Nombre del atributo
	 * @param {string} [accion] Acción (ver tipoCampo)
	 * @returns {boolean} true si es input file
	 */
	esFichero(atributo, accion) {
		return this.tipoCampo(atributo, accion) === 'file';
	}

	/**
	 * Indica si el atributo es una fecha (html.type date): se muestra, valida y envía como dd/mm/aaaa.
	 * @param {string} atributo Nombre del atributo
	 * @param {string} [accion] Acción (ver tipoCampo)
	 * @returns {boolean} true si es una fecha
	 */
	esFecha(atributo, accion) {
		return this.tipoCampo(atributo, accion) === 'date';
	}

	/**
	 * Clave foránea de un atributo, tal como la declara personalized_claves_foraneas() de la
	 * clase de la entidad, o null si no es clave foránea (o la entidad no tiene ese método).
	 * Formato: {entity: 'rol', attribute: 'id_rol', show: 'rol_name', unused: false}
	 * @param {string} atributo Nombre del atributo
	 * @returns {{entity:string, attribute:string, show:string, unused:boolean}|null} Clave foránea
	 */
	claveForanea(atributo) {
		const claves = typeof this.personalized_claves_foraneas === 'function' ? (this.personalized_claves_foraneas() || {}) : {};
		const fk = claves[atributo];
		if (!fk) {
			return null;
		}
		return { entity: fk.entity, attribute: fk.attribute || atributo, show: fk.show || fk.attribute || atributo, unused: fk.unused === true };
	}

	/**
	 * Validaciones de un atributo para una acción.
	 * @param {string} atributo Nombre del atributo
	 * @param {string} accion Acción (ADD, EDIT, SEARCH…)
	 * @returns {Object} Reglas {min_size: [..], …} (vacío si no hay)
	 */
	reglas(atributo, accion) {
		const validaciones = this.definicion(atributo).rules.validations || {};
		return validaciones[accion] || {};
	}

	/**
	 * Indica si el atributo tiene alguna validación en alguna acción.
	 * @param {string} atributo Nombre del atributo
	 * @returns {boolean} true si tiene validaciones
	 */
	tieneValidaciones(atributo) {
		const validaciones = this.definicion(atributo).rules.validations || {};
		return Object.values(validaciones).some((reglas) => Object.keys(reglas || {}).length > 0);
	}

	/**
	 * Indica si el atributo admite valor vacío en la acción (db.is_null[accion]).
	 * @param {string} atributo Nombre del atributo
	 * @param {string} accion Acción
	 * @returns {boolean} true si admite vacío
	 */
	permiteNulo(atributo, accion) {
		const isNull = this.definicion(atributo).db.is_null;
		return isNull === true || (!!isNull && isNull[accion] === true);
	}

	/**
	 * Atributos clave primaria.
	 * @returns {string[]} Atributos con db.is_pk
	 */
	clavesPrimarias() {
		return this.nombresAtributos().filter((a) => this.definicion(a).db.is_pk);
	}

	/**
	 * Columnas de la tabla de datos: todos los atributos salvo los de subida de fichero.
	 * @returns {string[]} Columnas
	 */
	columnasTabla() {
		return this.nombresAtributos().filter((a) => !this.esFichero(a));
	}

	/**
	 * Columnas visibles al cargar la tabla: las que devuelve personalized_columnas_visibles()
	 * de la clase de la entidad (si existe) o todas.
	 * @returns {string[]} Columnas
	 */
	columnasVisiblesPorDefecto() {
		const columnas = this.columnasTabla();
		const visibles = typeof this.personalized_columnas_visibles === 'function' ? this.personalized_columnas_visibles() : null;
		return Array.isArray(visibles) ? visibles.filter((c) => columnas.includes(c)) : columnas;
	}

	/**
	 * Columnas que por defecto se muestran transformadas: claves foráneas, fechas y enlaces.
	 * @returns {string[]} Columnas
	 */
	columnasEspecialesPorDefecto() {
		return this.columnasTabla().filter((a) => this.claveForanea(a) || this.esFecha(a) || this.rutaEnlace(a) !== null);
	}

	/**
	 * Ruta de enlace de un atributo, tal como la declara personalized_enlaces() de la clase de
	 * la entidad, o null.
	 * @param {string} atributo Nombre del atributo
	 * @returns {string|null} Ruta a la que se añade el valor
	 */
	rutaEnlace(atributo) {
		const enlaces = typeof this.personalized_enlaces === 'function' ? (this.personalized_enlaces() || {}) : {};
		const ruta = enlaces[atributo];
		return typeof ruta === 'string' ? ruta : null;
	}

	/**
	 * Decide cómo aparece un atributo en el formulario de una acción (punto de personalización).
	 *  - DELETE y SHOWCURRENT: todo de solo lectura (los input file no se muestran).
	 *  - SEARCH: todo editable salvo los input file.
	 *  - ADD: se ocultan los autoincrementales y los atributos que solo se validan en otras acciones.
	 *  - EDIT: la clave primaria, de solo lectura; también los atributos que solo se validan en SEARCH
	 *    (p. ej. el nombre de un fichero ya subido). El resto, editable.
	 * Un atributo sin ninguna validación se considera editable en ADD/EDIT.
	 * @param {string} atributo Nombre del atributo
	 * @param {string} accion Acción
	 * @returns {'editable'|'lectura'|'oculto'} Modo del campo
	 */
	modoCampo(atributo, accion) {
		const { db } = this.definicion(atributo);
		const fichero = this.esFichero(atributo, accion);
		const conReglas = Object.keys(this.reglas(atributo, accion)).length > 0;
		const sinReglas = !this.tieneValidaciones(atributo);

		switch (accion) {
			case 'DELETE':
			case 'SHOWCURRENT':
				return fichero ? 'oculto' : 'lectura';
			case 'SEARCH':
				return fichero ? 'oculto' : 'editable';
			case 'ADD':
				if (db.is_autoincrement) { return 'oculto'; }
				return (conReglas || sinReglas) ? 'editable' : 'oculto';
			case 'EDIT':
				if (db.is_pk) { return fichero ? 'oculto' : 'lectura'; }
				if (conReglas || sinReglas || Object.keys(this.reglas(atributo, 'ADD')).length > 0) { return 'editable'; }
				return fichero ? 'oculto' : 'lectura';
			default:
				return 'editable';
		}
	}

	/**
	 * Indica si la acción se ofrece. Una entidad que se muestra como matriz (configMatriz) solo ofrece SEARCH (se
	 * añade y borra marcando casillas). Si no, la acción se ofrece si tiene algún campo editable
	 * (p. ej. no hay EDIT en una entidad cuyos atributos son todos clave).
	 * @param {string} accion Acción
	 * @returns {boolean} true si se ofrece
	 */
	accionDisponible(accion) {
		if (this.configMatriz()) {
			return accion === 'SEARCH';
		}
		return this.nombresAtributos().some((a) => this.modoCampo(a, accion) === 'editable');
	}

	/* ================================================================== */
	/* Conversión de valores                                               */
	/* ================================================================== */

	/**
	 * Pasa una fecha aaaa-mm-dd a dd/mm/aaaa (si ya está en dd/mm/aaaa la devuelve igual).
	 * Así la interfaz siempre usa dd/mm/aaaa aunque un back devolviese la fecha en formato ISO.
	 * @param {string} fecha Fecha
	 * @returns {string} Fecha dd/mm/aaaa
	 */
	fechaADDMMAAAA(fecha) {
		const texto = String(fecha ?? '').substring(0, 10);
		const convertida = this.dom.iso_a_fecha(texto);
		return convertida !== '' ? convertida : String(fecha ?? '');
	}

	/**
	 * Valor "clave" de un atributo de una tupla. El back puede devolver una clave foránea
	 * como objeto ({id_rol: 1, rol_name: 'admin'}): en ese caso se toma su atributo clave.
	 * @param {string} atributo Nombre del atributo
	 * @param {*} valor Valor de la tupla
	 * @returns {*} Valor escalar
	 */
	valorClave(atributo, valor) {
		if (valor !== null && typeof valor === 'object') {
			const fk = this.claveForanea(atributo);
			return valor[fk ? fk.attribute : atributo] ?? valor[atributo] ?? '';
		}
		return valor;
	}

	/**
	 * Valor de un atributo tal como se valida y se envía al back
	 * (las fechas ya están en el campo como dd/mm/aaaa).
	 * @param {string} atributo Nombre del atributo
	 * @returns {string|string[]} Valor
	 */
	valorParaValidar(atributo) {
		return this.dom.leerValor(atributo);
	}

	/**
	 * Valor inicial de un campo del formulario a partir de la tupla.
	 * Conserva los arrays para restaurar las selecciones múltiples.
	 * En ADD (sin tupla) usa html.default_value de la estructura, si lo tiene.
	 * @param {string} atributo Nombre del atributo
	 * @param {Object|null} fila Tupla (null en ADD/SEARCH)
	 * @param {string} modo Modo del campo
	 * @returns {*} Valor inicial
	 */
	valorInicial(atributo, fila, modo) {
		if (!fila) {
			const porDefecto = this.definicion(atributo).html.default_value;
			return this.accion === 'ADD' && porDefecto !== undefined ? porDefecto : null;
		}
		const valor = Array.isArray(fila[atributo]) ? fila[atributo] : this.valorClave(atributo, fila[atributo]);
		if (this.esFecha(atributo)) {
			return this.fechaADDMMAAAA(valor);
		}
		return valor;
	}

	/* ================================================================== */
	/* Acceso al back                                                      */
	/* ================================================================== */

	/**
	 * Hace una petición al back para esta entidad.
	 * @param {string} accion Acción
	 * @param {Object} [datos={}] Datos a enviar (valores o File)
	 * @param {string} [entidad=this.nombreentidad] Controlador del back
	 * @returns {Promise<Object>} Respuesta del back ({ok, code, resource})
	 */
	peticion(accion, datos = {}, entidad = this.nombreentidad) {
		return this.access_functions.peticionBackGeneral('', entidad, accion, datos);
	}

	/**
	 * Busca todos los registros (o los filtrados) de una entidad del back.
	 * @param {string} entidad Controlador del back
	 * @param {Object} [filtros={}] Filtros
	 * @returns {Promise<Array<Object>>} Registros (vacío si RECORDSET_VACIO)
	 * @throws {Error} Si el back devuelve otro código (el mensaje es el código)
	 */
	async buscarRegistros(entidad, filtros = {}) {
		const respuesta = await this.peticion('SEARCH', filtros, entidad);
		if (respuesta.code === 'RECORDSET_VACIO') {
			return [];
		}
		if (respuesta.code === 'RECORDSET_DATOS' && Array.isArray(respuesta.resource)) {
			return respuesta.resource;
		}
		throw new Error(respuesta.code || 'SEARCH_KO');
	}

	/**
	 * Recoge los datos del formulario abierto para enviarlos al back.
	 * Multiselección → array de valores; fichero → objeto File; fecha → dd/mm/aaaa.
	 * @param {string} accion Acción del formulario
	 * @returns {Object<string, string|string[]|File>} Datos {atributo: valor}
	 */
	datosFormulario(accion) {
		const datos = {};
		for (const atributo of this.nombresAtributos()) {
			if (this.modoCampo(atributo, accion) === 'oculto' || !document.getElementById(atributo)) {
				continue;
			}
			if (this.esFichero(atributo, accion)) {
				const ficheros = this.dom.leerFicheros(atributo);
				if (ficheros.length > 0) {
					datos[atributo] = ficheros[0];
				}
				continue;
			}
			datos[atributo] = this.valorParaValidar(atributo);
		}
		return datos;
	}

	/**
	 * Busca en el back (con filtros o todo) y muestra el resultado en la tabla.
	 * @param {Object} [filtros={}] Filtros de búsqueda (vacío = todos)
	 * @returns {Promise<void>}
	 */
	async SEARCH(filtros = {}) {
		this.filtroBusqueda = filtros;
		this.cerrarFormulario();
		const respuesta = await this.peticion('SEARCH', filtros);
		if (respuesta.code === 'RECORDSET_DATOS' && Array.isArray(respuesta.resource) && respuesta.resource.length > 0) {
			this.datos = respuesta.resource;
		} else if (respuesta.code === 'RECORDSET_DATOS' || respuesta.code === 'RECORDSET_VACIO') {
			this.datos = [];
		} else {
			this.dom.abrirModalError(respuesta.code);
			return;
		}
		await this.cargarForaneas();
		await this.crearTablaDatos(this.datos);
		idioma.aplicar();
	}

	/**
	 * Envía el alta del formulario abierto.
	 * @returns {Promise<void>}
	 */
	ADD() {
		return this.enviarFormulario('ADD');
	}

	/**
	 * Envía la modificación del formulario abierto.
	 * @returns {Promise<void>}
	 */
	EDIT() {
		return this.enviarFormulario('EDIT');
	}

	/**
	 * Envía el borrado del formulario abierto.
	 * @returns {Promise<void>}
	 */
	DELETE() {
		return this.enviarFormulario('DELETE');
	}

	/**
	 * Envía al back la acción del formulario. Si va bien cierra el formulario y vuelve a
	 * buscar; si no, muestra el código de error del back en el modal.
	 * @param {string} accion ADD, EDIT o DELETE
	 * @returns {Promise<void>}
	 */
	async enviarFormulario(accion) {
		const boton = document.getElementById('submit_button');
		if (boton) { boton.disabled = true; }
		const respuesta = await this.peticion(accion, this.datosFormulario(accion));
		if (boton) { boton.disabled = false; }
		if (respuesta.ok) {
			await this.SEARCH();
		} else {
			this.dom.abrirModalError(respuesta.code);
		}
	}

	/**
	 * Añade (marcado = true) o borra (marcado = false) una tupla sin formulario. Lo usan las
	 * tablas matriz de las entidades débiles. Antes de borrar, borra las tuplas que dependen de
	 * ella (delete_dependents de configMatriz). Si va bien actualiza this.datos; si no, muestra el error.
	 * @param {Object} tupla Valores de la tupla {atributo: valor}
	 * @param {boolean} marcado true = ADD, false = DELETE
	 * @returns {Promise<boolean>} true si el back lo aceptó
	 */
	async cambiarRelacion(tupla, marcado) {
		if (!marcado && !(await this.borrarDependientes(tupla))) {
			return false;
		}
		const respuesta = await this.peticion(marcado ? 'ADD' : 'DELETE', tupla);
		if (!respuesta.ok) {
			this.dom.abrirModalError(respuesta.code);
			return false;
		}
		const misma = (t) => Object.keys(tupla).every((a) => String(this.valorClave(a, t[a])) === String(tupla[a]));
		this.datos = marcado ? [...this.datos, tupla] : this.datos.filter((t) => !misma(t));
		return true;
	}

	/**
	 * Borra en las entidades de delete_dependents (configMatriz) las tuplas que contienen
	 * los valores de la tupla.
	 * @param {Object} tupla Valores {atributo: valor}
	 * @returns {Promise<boolean>} false si algún borrado falla (se muestra el error)
	 */
	async borrarDependientes(tupla) {
		const matriz = this.configMatriz();
		const dependientes = (matriz && matriz.delete_dependents) || [];
		try {
			for (const entidad of dependientes) {
				const registros = await this.buscarRegistros(entidad, tupla);
				for (const registro of registros) {
					const datos = {};
					for (const atributo of Object.keys(registro)) {
						datos[atributo] = this.valorClave(atributo, registro[atributo]);
					}
					const respuesta = await this.peticion('DELETE', { ...datos, ...tupla }, entidad);
					if (!respuesta.ok) {
						this.dom.abrirModalError(respuesta.code);
						return false;
					}
				}
			}
			return true;
		} catch (error) {
			this.dom.abrirModalError(error.message);
			return false;
		}
	}

	/**
	 * Indica si existe en this.datos una tupla con esos valores de atributo.
	 * @param {Object} tupla Valores {atributo: valor}
	 * @returns {boolean} true si existe
	 */
	existeTupla(tupla) {
		return this.datos.some((t) => Object.keys(tupla).every((a) => String(this.valorClave(a, t[a])) === String(tupla[a])));
	}

	/* ================================================================== */
	/* Tabla de datos                                                      */
	/* ================================================================== */

	/**
	 * Crea la tabla de datos. Si la entidad tiene configuración de matriz (configMatriz), la presenta como matriz de casillas
	 * (crearMatriz). Si no, aplica cambiarmostrarespecial a las columnas de mostrarespecial y pone
	 * los iconos EDIT, DELETE y SHOWCURRENT en cada fila.
	 * @param {Array<Object>} datos Tuplas recibidas del back
	 * @returns {Promise<void>|void}
	 */
	crearTablaDatos(datos) {
		if (this.configMatriz()) {
			return this.crearMatriz();
		}
		this.dom.show_element('seleccioncolumnas');
		this.dom.show_element('label_seleccioncolumnas');
		if (datos.length === 0) {
			this.dom.mostrarSinResultados('IU_manage_table');
			return;
		}
		const columnas = this.columnasTabla();
		const filas = datos.map((tupla) => {
			const fila = {};
			for (const columna of columnas) {
				const valor = tupla[columna];
				fila[columna] = this.mostrarespecial.includes(columna)
					? this.cambiarmostrarespecial(columna, valor)
					: this.escaparHTML(valor);
			}
			return fila;
		});
		const acciones = ['EDIT', 'DELETE', 'SHOWCURRENT']
			.filter((accion) => this.accionDisponible(accion) || accion !== 'EDIT')
			.map((accion) => ({ accion, manejador: (tupla) => this.CreateForm(accion, tupla) }));

		this.dom.crearTabla('IU_manage_table', columnas, filas, datos, acciones);
		this.dom.crearSeleccionablecolumnas(this.columnasamostrar, columnas, (seleccion) => {
			this.columnasamostrar = seleccion;
			this.dom.mostrarocultarcolumnas(this.columnasamostrar, columnas);
		});
		this.dom.mostrarocultarcolumnas(this.columnasamostrar, columnas);
	}

	/**
	 * Configuración de la matriz de una entidad débil, o null si se muestra como tabla.
	 * Sale del método personalized_matriz() de la clase de la entidad; sin ese método, null.
	 * Formato: {title, rows: {entity, attributes}, columns: {entity, attributes}, delete_dependents}.
	 * @returns {Object|null} Configuración de la matriz
	 */
	configMatriz() {
		if (typeof this.personalized_matriz === 'function') {
			return this.personalized_matriz() || null;
		}
		return null;
	}

	/**
	 * Matriz de casillas de una entidad débil, según configMatriz():
	 *  - rows / columns: {entity, attributes}: las filas y columnas son los registros de esa entidad;
	 *    de cada uno se toman los atributos indicados, y su texto es el de las claves foráneas de
	 *    esta entidad (el `show` de su clave foránea), unidos con ' / '.
	 *  - title: título de la esquina superior izquierda: clave de traducción o texto literal (no se traduce).
	 * Cada casilla es la tupla fila + columna: marcada si existe; al cambiarla se hace ADD o DELETE.
	 * Los filtros de la búsqueda (this.filtroBusqueda) quitan filas y columnas.
	 * @returns {Promise<void>}
	 */
	async crearMatriz() {
		const matriz = this.configMatriz();
		this.dom.hide_element('seleccioncolumnas');
		this.dom.hide_element('label_seleccioncolumnas');
		let filas;
		let columnas;
		try {
			[filas, columnas] = await Promise.all([this.elementosMatriz(matriz.rows), this.elementosMatriz(matriz.columns)]);
		} catch (error) {
			this.dom.abrirModalError(error.message);
			return;
		}
		if (filas.length === 0 || columnas.length === 0) {
			this.dom.mostrarSinResultados('IU_manage_table');
			return;
		}
		const tupla = (f, c) => ({ ...f.valores, ...c.valores });
		this.dom.crearTablaMatriz('IU_manage_table', {
			claseTituloFilas: matriz.title || '',
			filas,
			columnas,
			marcado: (f, c) => this.existeTupla(tupla(f, c)),
			alCambiar: (f, c, marcado) => this.cambiarRelacion(tupla(f, c), marcado)
		});
	}

	/**
	 * Filas o columnas de la matriz: registros de parte.entity filtrados por this.filtroBusqueda.
	 * @param {{entity:string, attributes:string[]}} parte Definición (rows o columns de personalized_matriz())
	 * @returns {Promise<Array<{clave:string, texto:string, valores:Object}>>} Elementos
	 */
	async elementosMatriz(parte) {
		const filtro = this.filtroBusqueda;
		const registros = await this.buscarRegistros(parte.entity);
		return registros
			.map((r) => {
				const valores = {};
				for (const atributo of parte.attributes) {
					valores[atributo] = String(this.valorClave(atributo, r[atributo]) ?? '');
				}
				return valores;
			})
			.filter((valores) => parte.attributes.every((a) => !filtro[a] || valores[a] === String(filtro[a])))
			.map((valores) => ({
				clave: parte.attributes.map((a) => valores[a]).join('/'),
				texto: parte.attributes.map((a) => this.textoForanea(a, valores[a])).join(' / '),
				valores
			}));
	}

	/**
	 * Texto con el que se muestra el valor de una clave foránea (el `show` de personalized_claves_foraneas()), o el
	 * propio valor si no se encuentra.
	 * @param {string} atributo Nombre del atributo
	 * @param {string} clave Valor de la clave
	 * @returns {string} Texto
	 */
	textoForanea(atributo, clave) {
		const encontrado = (this.foraneas[atributo] || []).find((o) => String(o.valor) === String(clave));
		return encontrado ? encontrado.texto : String(clave);
	}

	/**
	 * Transforma un valor para mostrarlo en la tabla, según el tipo de columna:
	 *  - clave foránea → texto del registro relacionado (`show` de la clave foránea)
	 *  - fecha → dd/mm/aaaa
	 *  - enlace (personalized_enlaces()) → enlace a la ruta + valor, en una pestaña nueva
	 * @param {string} columna Nombre de la columna
	 * @param {*} valor Valor de la tupla
	 * @returns {string} HTML a mostrar
	 */
	cambiarmostrarespecial(columna, valor) {
		const fk = this.claveForanea(columna);
		const ruta = this.rutaEnlace(columna);
		const tipo = fk ? 'foranea' : (this.esFecha(columna) ? 'fecha' : (ruta !== null ? 'enlace' : 'otro'));
		switch (tipo) {
			case 'foranea': {
				if (valor !== null && typeof valor === 'object' && valor[fk.show] !== undefined) {
					return this.escaparHTML(valor[fk.show]);
				}
				return this.escaparHTML(this.textoForanea(columna, this.valorClave(columna, valor) ?? ''));
			}
			case 'fecha':
				return this.escaparHTML(this.fechaADDMMAAAA(valor));
			case 'enlace': {
				if (valor === null || valor === undefined || valor === '') {
					return '';
				}
				const enlace = document.createElement('a');
				enlace.href = ruta + encodeURIComponent(valor);
				enlace.target = '_blank';
				enlace.textContent = String(valor);
				return enlace.outerHTML;
			}
			default:
				return this.escaparHTML(valor);
		}
	}

	/**
	 * Escapa un valor para escribirlo como HTML.
	 * @param {*} valor Valor
	 * @returns {string} Texto escapado
	 */
	escaparHTML(valor) {
		const div = document.createElement('div');
		div.textContent = valor === null || valor === undefined ? '' : (typeof valor === 'object' ? JSON.stringify(valor) : String(valor));
		return div.innerHTML;
	}

	/* ================================================================== */
	/* Claves foráneas y opciones                                          */
	/* ================================================================== */

	/**
	 * Opciones de un atributo de clave foránea: los registros de la entidad relacionada.
	 * Si la clave foránea tiene `unused: true`, en ADD se quitan los valores que ya usa
	 * alguna tupla de esta entidad (p. ej. en persona, los DNI de usuarios que ya son persona).
	 * @param {string} atributo Nombre del atributo
	 * @param {string|null} [accion=null] Acción del formulario (null = para la tabla)
	 * @returns {Promise<Array<{valor:string, texto:string}>>} Opciones
	 */
	async opcionesForaneas(atributo, accion = null) {
		const fk = this.claveForanea(atributo);
		const registros = await this.buscarRegistros(fk.entity);
		const opciones = registros.map((r) => {
			const valor = this.valorClave(fk.attribute, r[fk.attribute]);
			const texto = r[fk.show] ?? valor;
			return { valor: String(valor), texto: String(texto) };
		});
		if (!fk.unused || accion !== 'ADD') {
			return opciones;
		}
		const propios = await this.buscarRegistros(this.nombreentidad);
		const usados = new Set(propios.map((t) => String(this.valorClave(atributo, t[atributo]))));
		return opciones.filter((o) => !usados.has(o.valor));
	}

	/**
	 * Carga los valores de todas las claves foráneas (para mostrar nombres en la tabla).
	 * Si el back falla, se muestran los valores tal cual.
	 * @returns {Promise<void>}
	 */
	async cargarForaneas() {
		for (const atributo of this.nombresAtributos().filter((a) => this.claveForanea(a))) {
			try {
				this.foraneas[atributo] = await this.opcionesForaneas(atributo, null);
			} catch (error) {
				this.foraneas[atributo] = [];
			}
		}
	}

	/**
	 * Opciones estáticas de la estructura (html.options). Admite:
	 * ['a', 'b'], [{value, text}], [{valor, texto}] o {valor: texto}.
	 * @param {string} atributo Nombre del atributo
	 * @param {Object} [html] Parte html del atributo (por defecto, la de la estructura)
	 * @returns {Array<{valor:string, texto:string}>} Opciones normalizadas
	 */
	opcionesEstaticas(atributo, html = this.definicion(atributo).html) {
		const opciones = html.options;
		if (!opciones) {
			return [];
		}
		if (Array.isArray(opciones)) {
			return opciones.map((o) => (o !== null && typeof o === 'object')
				? { valor: String(o.value ?? o.valor), texto: String(o.text ?? o.texto ?? o.value ?? o.valor) }
				: { valor: String(o), texto: String(o) });
		}
		return Object.entries(opciones).map(([valor, texto]) => ({ valor, texto: String(texto) }));
	}

	/* ================================================================== */
	/* Formularios                                                         */
	/* ================================================================== */

	/**
	 * Crea el formulario de una acción a partir de la estructura y lo muestra.
	 * Carga antes las opciones de las claves foráneas.
	 * @param {string} accion ADD, EDIT, DELETE, SHOWCURRENT o SEARCH
	 * @param {Object|null} [fila=null] Tupla (EDIT, DELETE, SHOWCURRENT)
	 * @returns {Promise<void>}
	 */
	async CreateForm(accion, fila = null) {
		this.opcionesFormulario = {};
		for (const atributo of this.nombresAtributos()) {
			if (this.claveForanea(atributo) && this.modoCampo(atributo, accion) === 'editable') {
				try {
					this.opcionesFormulario[atributo] = await this.opcionesForaneas(atributo, accion);
				} catch (error) {
					this.dom.abrirModalError(error.message);
					this.opcionesFormulario[atributo] = [];
				}
			}
		}
		this.construirFormulario(accion, fila, false);
		this.dom.show_element('Div_IU_form');
		idioma.aplicar();
	}

	/**
	 * Construye (sin pedir nada al back) el formulario de una acción.
	 * En modo prueba todos los campos que no son fichero se crean como input text para
	 * poder escribir cualquier valor de test, y no se aplica personalized_form_ATRIBUTO.
	 * @param {string} accion Acción
	 * @param {Object|null} fila Tupla o null
	 * @param {boolean} [modoPrueba=false] true para los tests
	 * @returns {HTMLFormElement} Formulario creado
	 */
	construirFormulario(accion, fila, modoPrueba = false) {
		this.accion = accion;
		const formulario = this.dom.prepararFormulario('text_titulo_form_' + this.nombreentidad + '_' + accion);

		for (const atributo of this.nombresAtributos()) {
			let modo = this.modoCampo(atributo, accion);
			if (modo === 'oculto') {
				continue;
			}
			if (modoPrueba && modo === 'editable') {
				modo = 'prueba';
			}
			const html = this.htmlCampo(atributo, accion);
			const opciones = this.opcionesFormulario[atributo] || this.opcionesEstaticas(atributo, html);
			const control = this.dom.crearCampo(formulario, atributo, html, modo, opciones,
				this.valorInicial(atributo, fila, modo), this.funcionCalendario(atributo, accion));

			const validar = () => this.validarCampo(accion, atributo);
			const conValidacion = modo === 'editable' && !['DELETE', 'SHOWCURRENT'].includes(accion);
			if (conValidacion) {
				this.dom.engancharValidacion(control, validar);
			}
			if (modoPrueba) {
				continue; // los tests prueban las validaciones con cualquier valor, sin los cambios del campo
			}
			this.personalizarCampo(atributo, accion, control, fila);
			// si la clase ha sustituido el control por otro con el mismo id, el nuevo también se valida
			const actual = document.getElementById(atributo);
			if (conValidacion && actual && actual !== control) {
				actual.classList.add('control_formulario');
				this.dom.engancharValidacion(actual, validar);
			}
		}

		if (accion !== 'SHOWCURRENT') {
			this.dom.colocarBotonSubmit(formulario, accion);
			formulario.addEventListener('submit', (evento) => {
				evento.preventDefault();
				this.submit(accion);
			});
		}
		return formulario;
	}

	/**
	 * Definición html con la que se crea el campo en una acción (punto de personalización).
	 * Parte de una copia de la estructura; si la clase de entidad tiene el método
	 * personalized_html_ATRIBUTO(html, accion), lo llama para que la cambie (tag, type,
	 * options, rows, calendario…). La estructura original no se modifica.
	 * @param {string} atributo Nombre del atributo
	 * @param {string} accion Acción
	 * @returns {Object} Parte html con la que se crea el campo
	 */
	htmlCampo(atributo, accion) {
		const html = structuredClone(this.definicion(atributo).html);
		const metodo = 'personalized_html_' + atributo;
		if (typeof this[metodo] === 'function') {
			return this[metodo](html, accion) || html;
		}
		return html;
	}

	/**
	 * Si la clase de entidad tiene el método personalized_calendario_ATRIBUTO(calendario, accion),
	 * devuelve la función que lo llama al abrir el calendario de esa fecha; si no, null.
	 * @param {string} atributo Nombre del atributo
	 * @param {string} accion Acción
	 * @returns {Function|null} Función (calendario) => void o null
	 */
	funcionCalendario(atributo, accion) {
		const metodo = 'personalized_calendario_' + atributo;
		return typeof this[metodo] === 'function' ? (calendario) => this[metodo](calendario, accion) : null;
	}

	/**
	 * Comprueba si la clase de entidad tiene el método personalized_form_ATRIBUTO y, si lo
	 * tiene, lo llama para que cambie el campo (punto de personalización). Puede incluso sustituir el
	 * control por otro con el mismo id: se valida y se envía igual.
	 * @param {string} atributo Nombre del atributo
	 * @param {string} accion Acción
	 * @param {HTMLElement} control Control creado
	 * @param {Object|null} fila Tupla o null
	 * @returns {void}
	 */
	personalizarCampo(atributo, accion, control, fila) {
		const metodo = 'personalized_form_' + atributo;
		if (typeof this[metodo] === 'function') {
			this[metodo](control, accion, fila);
		}
	}

	/**
	 * Submit del formulario: valida todos los campos de la acción y, si son correctos, ejecuta la acción.
	 * @param {string} accion Acción
	 * @returns {Promise<void>}
	 */
	async submit(accion) {
		if (!this.validarSubmit(accion)) {
			return;
		}
		if (accion === 'SEARCH') {
			await this.SEARCH(this.datosFormulario('SEARCH'));
		} else if (typeof this[accion] === 'function') {
			await this[accion]();
		}
	}

	/**
	 * Cierra y vacía el formulario.
	 * @returns {void}
	 */
	cerrarFormulario() {
		this.dom.hide_element('Div_IU_form');
		const contenedor = document.getElementById('contenedor_IU_form');
		if (contenedor) { contenedor.innerHTML = ''; }
		this.accion = null;
	}

	/* ================================================================== */
	/* Validaciones                                                        */
	/* ================================================================== */

	/**
	 * Valida un campo para una acción con las reglas de la estructura, en este orden:
	 * min_size, max_size, exp_reg, exist_file, max_size_file, type_file, format_name_file, personalized.
	 * Si en la estructura `personalized` es la primera regla de la acción, se ejecuta la primera.
	 * Si el campo está vacío y la estructura permite nulo en la acción, es correcto.
	 * El código de error es el de la regla en la estructura, salvo que el método personalized
	 * devuelva uno propio.
	 * @param {string} accion Acción
	 * @param {string} atributo Nombre del atributo
	 * @param {boolean} [marcar=true] Marcar el campo en rojo/verde
	 * @returns {true|string} true si es correcto; si no, el código de error
	 */
	validarCampo(accion, atributo, marcar = true) {
		const reglas = this.reglas(atributo, accion);
		const fichero = this.esFichero(atributo, accion);
		const valor = fichero ? this.dom.leerFicheros(atributo) : this.valorParaValidar(atributo);
		const vacio = fichero ? valor.length === 0 : String(valor).trim() === '';

		if (!(vacio && this.permiteNulo(atributo, accion))) {
			let nombres = [...this.validaciones.orden, ...Object.keys(reglas).filter((r) => !this.validaciones.orden.includes(r))];
			// personalized va al final, salvo que la estructura la declare la primera de la acción
			if (Object.keys(reglas)[0] === 'personalized') {
				nombres = ['personalized', ...nombres.filter((r) => r !== 'personalized')];
			}
			for (const regla of nombres) {
				if (!(regla in reglas)) {
					continue;
				}
				const definicion = reglas[regla];
				const resultado = regla === 'personalized'
					? this.ejecutarPersonalizada(atributo, valor, accion)
					: this.validaciones.ejecutarRegla(regla, definicion, valor);
				if (resultado !== true) {
					// un método personalized puede devolver su propio código de error;
					// si devuelve false se usa el código de la estructura
					const codigo = typeof resultado === 'string' ? resultado : this.validaciones.codigoRegla(definicion);
					if (marcar) { this.dom.mostrar_error_campo(atributo, codigo); }
					return codigo;
				}
			}
		}
		if (marcar) { this.dom.mostrar_exito_campo(atributo); }
		return true;
	}

	/**
	 * Ejecuta la validación personalized de un atributo llamando al método
	 * specialized_test_ATRIBUTO(valor, accion) de la clase de entidad.
	 * Si el método no existe, la validación falla (la estructura pide una clase que no está).
	 * @param {string} atributo Nombre del atributo
	 * @param {*} valor Valor (o ficheros)
	 * @param {string} accion Acción
	 * @returns {true|false|string} true si es correcto; false (se usa el código de error de la
	 *   estructura) o un código de error propio devuelto por el método
	 */
	ejecutarPersonalizada(atributo, valor, accion) {
		const metodo = 'specialized_test_' + atributo;
		if (typeof this[metodo] !== 'function') {
			console.error('Falta el método ' + metodo + ' en la clase de la entidad ' + this.nombreentidad);
			return false;
		}
		const resultado = this[metodo](valor, accion);
		return (resultado === true || (typeof resultado === 'string' && resultado !== '')) ? resultado : false;
	}

	/**
	 * Métodos specialized_test_ATRIBUTO que pide la estructura y no existen en la clase.
	 * @returns {string[]} Nombres de los métodos que faltan
	 */
	metodosPersonalizadosNecesarios() {
		const faltan = new Set();
		for (const atributo of this.nombresAtributos()) {
			const validaciones = this.definicion(atributo).rules.validations || {};
			for (const reglas of Object.values(validaciones)) {
				if (reglas && 'personalized' in reglas && typeof this['specialized_test_' + atributo] !== 'function') {
					faltan.add('specialized_test_' + atributo);
				}
			}
		}
		return [...faltan];
	}

	/**
	 * Validación de submit: valida todos los campos editables de la acción.
	 * @param {string} accion Acción
	 * @returns {boolean} true si todos son correctos
	 */
	validarSubmit(accion) {
		let correcto = true;
		for (const atributo of this.nombresAtributos()) {
			if (this.modoCampo(atributo, accion) !== 'editable' || !document.getElementById(atributo)) {
				continue;
			}
			if (this.validarCampo(accion, atributo) !== true) {
				if (correcto) {
					document.getElementById(atributo).focus?.();
				}
				correcto = false;
			}
		}
		idioma.aplicar();
		return correcto;
	}

	/* ================================================================== */
	/* Tests                                                               */
	/* ================================================================== */

	/**
	 * Ejecuta los tests de la entidad (automáticos de validaciones estándar + fichero de tests)
	 * y muestra el resultado.
	 * @returns {Promise<void>}
	 */
	async TEST() {
		const test = new Test_entidad(this);
		await test.ejecutar();
	}
}