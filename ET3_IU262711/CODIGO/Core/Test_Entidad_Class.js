/**
 * Tests de las validaciones de una entidad.
 *
 * Junta dos fuentes de pruebas:
 *  1. Pruebas automáticas de las validaciones estándar, generadas a partir de la estructura
 *     (min_size, max_size, exp_reg y las de fichero), para que cualquier entidad nueva tenga tests.
 *  2. Pruebas del fichero app/ENTIDAD/ENTIDAD_tests.js, si existe (variables
 *     ENTIDAD_def_tests y ENTIDAD_pruebas, mismo formato que en la ET2).
 *
 * Cada prueba construye el formulario de su acción en modo prueba, escribe el valor,
 * llama a entidad.validarCampo(accion, atributo) y compara con el resultado esperado.
 */
class Test_entidad {

	/**
	 * @param {AbstractEntidad} entidad Entidad a probar
	 */
	constructor(entidad) {
		/** @type {AbstractEntidad} */
		this.entidad = entidad;
		/** Acciones con validaciones de campo. @type {string[]} */
		this.acciones = ['ADD', 'EDIT', 'SEARCH'];
	}

	/**
	 * Genera y ejecuta todas las pruebas y muestra la tabla de resultados. Si el fichero de tests
	 * tiene errores no se ejecuta ninguna (el Gestor muestra el modal de error).
	 * @returns {Promise<Array<Object>>} Resultados
	 */
	async ejecutar() {
		const pruebasFichero = await this.leerFichero();
		if (gestor.erroresFicheros.has(this.entidad.rutaTests)) {
			return [];
		}
		const pruebas = [...this.generarAutomaticas(), ...pruebasFichero];
		const resultados = pruebas.map((prueba, indice) => this.ejecutarPrueba(prueba, indice + 1));
		this.entidad.cerrarFormulario();
		this.mostrar(resultados);
		return resultados;
	}

	/* ------------------------------------------------------------------ */
	/* Generación automática                                               */
	/* ------------------------------------------------------------------ */

	/**
	 * Genera pruebas de las validaciones estándar de cada atributo y acción de la estructura.
	 * @returns {Array<Object>} Pruebas {origen, atributo, accion, regla, valor, esperado}
	 */
	generarAutomaticas() {
		const pruebas = [];
		for (const atributo of this.entidad.nombresAtributos()) {
			for (const accion of this.acciones) {
				if (this.entidad.modoCampo(atributo, accion) !== 'editable') {
					continue;
				}
				const reglas = this.entidad.reglas(atributo, accion);
				if (Object.keys(reglas).length === 0) {
					continue;
				}
				const nuevas = this.entidad.esFichero(atributo, accion)
					? this.pruebasFichero(atributo, accion, reglas)
					: this.pruebasTexto(atributo, accion, reglas);
				pruebas.push(...nuevas.map((p) => Object.assign({ origen: 'text_test_automatico', atributo, accion }, p)));
			}
		}
		return pruebas;
	}

	/**
	 * Pruebas de un campo de texto: tamaño mínimo, tamaño máximo, formato y un valor correcto.
	 * @param {string} atributo Atributo
	 * @param {string} accion Acción
	 * @param {Object} reglas Reglas de la acción
	 * @returns {Array<Object>} Pruebas {regla, valor, esperado}
	 */
	pruebasTexto(atributo, accion, reglas) {
		const v = this.entidad.validaciones;
		const nulo = this.entidad.permiteNulo(atributo, accion);
		const min = 'min_size' in reglas ? Number(v.parametroRegla('min_size', reglas.min_size)) : 0;
		const max = 'max_size' in reglas ? Number(v.parametroRegla('max_size', reglas.max_size)) : Math.max(min, 10);
		const expresion = 'exp_reg' in reglas ? v.parametroRegla('exp_reg', reglas.exp_reg) : null;
		const pruebas = [];

		if ('min_size' in reglas && min > 0 && !(min - 1 === 0 && nulo)) {
			pruebas.push({ regla: 'min_size', valor: 'a'.repeat(min - 1), esperado: v.codigoRegla(reglas.min_size) });
		}
		if ('max_size' in reglas) {
			pruebas.push({ regla: 'max_size', valor: 'a'.repeat(max + 1), esperado: v.codigoRegla(reglas.max_size) });
		}
		if (expresion !== null) {
			const incorrecto = this.buscarValor(min, max, (valor) => !(valor.trim() === '' && nulo) && !v.exp_reg(valor, expresion));
			if (incorrecto !== null) {
				pruebas.push({ regla: 'exp_reg', valor: incorrecto, esperado: v.codigoRegla(reglas.exp_reg) });
			}
		}
		if (!('personalized' in reglas)) {
			const tipo = this.entidad.tipoCampo(atributo, accion);
			const correcto = this.buscarValor(min, max, (valor) => valor.trim() !== '' && (expresion === null || v.exp_reg(valor, expresion)), tipo);
			if (correcto !== null) {
				pruebas.push({ regla: 'valido', valor: correcto, esperado: true });
			}
		}
		return pruebas;
	}

	/**
	 * Busca un valor de longitud entre min y max que cumpla una condición, probando
	 * valores típicos y repeticiones de caracteres habituales.
	 * @param {number} min Longitud mínima
	 * @param {number} max Longitud máxima
	 * @param {Function} condicion (valor) => boolean
	 * @param {string} [tipo='text'] Tipo de control (para probar primero valores típicos)
	 * @returns {string|null} Valor encontrado o null
	 */
	buscarValor(min, max, condicion, tipo = 'text') {
		const tipicos = {
			date: ['01/01/2000', '2000-01-01'],
			email: ['usuario@dominio.es'],
			number: ['1', '10'],
			text: []
		};
		const candidatos = [...(tipicos[tipo] || []), 'usuario@dominio.es', '01/01/2000', '12345678Z', 'Texto de prueba'];
		const caracteres = ['a', 'A', '1', 'b', 'Ab', 'a1', 'A1', 'aB1', '!', '#', ' ', '@', '-'];
		const longitudes = [];
		for (let l = Math.max(min, 1); l <= Math.min(max, Math.max(min, 1) + 5); l++) {
			longitudes.push(l);
		}
		for (const longitud of longitudes) {
			for (const c of caracteres) {
				candidatos.push(c.repeat(Math.ceil(longitud / c.length)).substring(0, longitud));
			}
		}
		return candidatos.find((valor) => valor.length >= min && valor.length <= max && condicion(valor)) ?? null;
	}

	/**
	 * Pruebas de un input file: sin fichero, tamaño, tipo, nombre y un fichero correcto.
	 * @param {string} atributo Atributo
	 * @param {string} accion Acción
	 * @param {Object} reglas Reglas de la acción
	 * @returns {Array<Object>} Pruebas {regla, valor, esperado} (valor: {format_name_file, type_file, max_size_file} o null)
	 */
	pruebasFichero(atributo, accion, reglas) {
		const v = this.entidad.validaciones;
		const parametro = (regla) => (regla in reglas ? v.parametroRegla(regla, reglas[regla]) : undefined);
		const maximo = parametro('max_size_file');
		const tipos = parametro('type_file');
		const formato = parametro('format_name_file');
		const tipoValido = Array.isArray(tipos) ? tipos[0] : (tipos || 'application/octet-stream');
		const nombres = ['foto.jpg', 'abc.jpg', 'fichero.pdf', 'documento.txt', 'imagen.png', 'abc.jpeg'];
		const nombreValido = formato ? (nombres.find((n) => v.exp_reg(n, formato)) ?? null) : 'fichero.txt';
		const tamanoValido = maximo !== undefined ? Math.min(1000, Number(maximo)) : 1000;
		const pruebas = [];

		if ('exist_file' in reglas && !this.entidad.permiteNulo(atributo, accion)) {
			pruebas.push({ regla: 'exist_file', valor: null, esperado: v.codigoRegla(reglas.exist_file) });
		}
		if (nombreValido === null) {
			return pruebas;
		}
		if (maximo !== undefined) {
			pruebas.push({ regla: 'max_size_file', valor: { format_name_file: nombreValido, type_file: tipoValido, max_size_file: Number(maximo) + 1 }, esperado: v.codigoRegla(reglas.max_size_file) });
		}
		if (tipos !== undefined) {
			pruebas.push({ regla: 'type_file', valor: { format_name_file: nombreValido, type_file: 'application/x-prueba', max_size_file: tamanoValido }, esperado: v.codigoRegla(reglas.type_file) });
		}
		if (formato !== undefined) {
			// si personalized va la primera, el nombre de prueba además tiene que superarla
			// (si no, fallaría antes con el código de personalized)
			const personalizadaPrimero = Object.keys(reglas)[0] === 'personalized';
			const superaPersonalizada = (n) => !personalizadaPrimero ||
				this.entidad.ejecutarPersonalizada(atributo, [{ name: n, type: tipoValido, size: tamanoValido }], accion) === true;
			const nombreIncorrecto = ['#.#', '1.x', 'a b.zz', 'fichero#.#', 'foto1.x', 'a b c d.zz']
				.find((n) => !v.exp_reg(n, formato) && superaPersonalizada(n));
			if (nombreIncorrecto) {
				pruebas.push({ regla: 'format_name_file', valor: { format_name_file: nombreIncorrecto, type_file: tipoValido, max_size_file: tamanoValido }, esperado: v.codigoRegla(reglas.format_name_file) });
			}
		}
		if (!('personalized' in reglas)) {
			pruebas.push({ regla: 'valido', valor: { format_name_file: nombreValido, type_file: tipoValido, max_size_file: tamanoValido }, esperado: true });
		}
		return pruebas;
	}

	/* ------------------------------------------------------------------ */
	/* Fichero de tests                                                    */
	/* ------------------------------------------------------------------ */

	/**
	 * Carga (si existe) el fichero de tests de la entidad y convierte sus pruebas.
	 * Formato de ENTIDAD_pruebas: [entidad, atributo, nº def, nº prueba, accion, {atributo: valor}, esperado]
	 * Formato de ENTIDAD_def_tests: [entidad, atributo, tipo, nº def, descripción, regla, accion, esperado, mensaje]
	 * @returns {Promise<Array<Object>>} Pruebas {origen, atributo, accion, regla, valor, esperado}
	 */
	async leerFichero() {
		if (!this.entidad.rutaTests) {
			return [];
		}
		const cargado = await gestor.cargarScript(this.entidad.rutaTests);
		const pruebas = cargado ? gestor.obtenerGlobal(this.entidad.nombreentidad + '_pruebas') : undefined;
		const definiciones = cargado ? (gestor.obtenerGlobal(this.entidad.nombreentidad + '_def_tests') || []) : [];
		if (!Array.isArray(pruebas)) {
			return [];
		}
		return pruebas.map((p) => {
			const definicion = definiciones.find((d) => d[3] === p[2]);
			const valores = p[5] || {};
			return {
				origen: 'text_test_fichero',
				atributo: p[1],
				accion: p[4],
				regla: definicion ? definicion[5] : '',
				valor: Object.prototype.hasOwnProperty.call(valores, p[1]) ? valores[p[1]] : null,
				esperado: p[6]
			};
		});
	}

	/* ------------------------------------------------------------------ */
	/* Ejecución y presentación                                            */
	/* ------------------------------------------------------------------ */

	/**
	 * Ejecuta una prueba: formulario en modo prueba, valor, validación y comparación.
	 * @param {Object} prueba Prueba
	 * @param {number} numero Número de la prueba
	 * @returns {Object} Resultado (prueba + obtenido + estado)
	 */
	ejecutarPrueba(prueba, numero) {
		this.entidad.construirFormulario(prueba.accion, null, true);
		if (!document.getElementById(prueba.atributo)) {
			return Object.assign({ numero, obtenido: 'campo_no_existe', estado: 'INCORRECTO' }, prueba);
		}
		if (this.entidad.esFichero(prueba.atributo, prueba.accion)) {
			this.entidad.dom.escribirFicheroPrueba(prueba.atributo, prueba.valor);
		} else {
			document.getElementById(prueba.atributo).value = prueba.valor ?? '';
		}
		const obtenido = this.entidad.validarCampo(prueba.accion, prueba.atributo, true);
		const estado = String(obtenido) === String(prueba.esperado) ? 'CORRECTO' : 'INCORRECTO';
		return Object.assign({ numero, obtenido, estado }, prueba);
	}

	/**
	 * Presenta los resultados en el modal de tests, Div_IU_test (filas incorrectas en rojo).
	 * @param {Array<Object>} resultados Resultados
	 * @returns {void}
	 */
	mostrar(resultados) {
		const seccion = document.getElementById('IU_test_result');
		seccion.innerHTML = '';
		const titulo = document.createElement('h2');
		titulo.className = 'text_titulo_tests';
		const resumen = document.createElement('p');
		const textoResumen = document.createElement('span');
		textoResumen.className = 'text_test_resumen';
		const cuenta = document.createElement('strong');
		const correctos = resultados.filter((r) => r.estado === 'CORRECTO').length;
		cuenta.textContent = ' ' + correctos + ' / ' + resultados.length;
		resumen.append(textoResumen, cuenta);
		seccion.append(titulo, resumen);

		const columnas = ['numero', 'origen', 'atributo', 'accion', 'regla', 'valor', 'esperado', 'obtenido', 'estado'];
		const cabeceras = {
			numero: 'text_test_numero', origen: 'text_test_origen', atributo: 'text_test_atributo',
			accion: 'text_test_accion', regla: 'text_test_regla', valor: 'text_test_valor',
			esperado: 'text_test_esperado', obtenido: 'text_test_obtenido', estado: 'text_test_estado'
		};
		const tabla = document.createElement('table');
		tabla.id = 'tabla_tests';
		tabla.className = 'tabla_datos';
		const filaCabecera = document.createElement('tr');
		for (const columna of columnas) {
			const th = document.createElement('th');
			th.className = cabeceras[columna];
			filaCabecera.append(th);
		}
		const thead = document.createElement('thead');
		thead.append(filaCabecera);
		const tbody = document.createElement('tbody');
		for (const r of resultados) {
			const tr = document.createElement('tr');
			if (r.estado === 'INCORRECTO') {
				tr.className = 'test_incorrecto';
			}
			for (const columna of columnas) {
				const td = document.createElement('td');
				if (columna === 'origen') {
					td.className = r.origen;
				} else if (columna === 'estado') {
					td.className = 'text_test_' + r.estado;
				} else if (columna === 'valor') {
					td.textContent = this.describirValor(r.valor);
				} else if (columna === 'esperado' || columna === 'obtenido') {
					td.textContent = r[columna] === true ? 'true' : idioma.textoError(String(r[columna]));
					if (r[columna] !== true) {
						td.className = 'codigo_error';
						td.dataset.codigo = String(r[columna]);
					}
				} else {
					td.textContent = r[columna];
				}
				tr.append(td);
			}
			tbody.append(tr);
		}
		tabla.append(thead, tbody);
		seccion.append(this.entidad.dom.envolverTabla(tabla));
		this.entidad.dom.show_element('Div_IU_test');
		idioma.aplicar();
		seccion.parentElement.scrollTop = 0;
	}

	/**
	 * Texto legible del valor de una prueba (los valores largos se resumen).
	 * @param {*} valor Valor de la prueba
	 * @returns {string} Descripción
	 */
	describirValor(valor) {
		if (valor === null || valor === undefined) {
			return '(vacío)';
		}
		if (typeof valor === 'object') {
			return valor.format_name_file + ' · ' + valor.type_file + ' · ' + valor.max_size_file + ' B';
		}
		const texto = String(valor);
		if (texto.length > 30 && /^(.)\1+$/.test(texto)) {
			return texto[0] + ' × ' + texto.length;
		}
		return texto === '' ? '(vacío)' : '"' + texto + '"';
	}
}