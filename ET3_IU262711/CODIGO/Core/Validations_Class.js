/**
 * Clase de validaciones generales.
 *
 * Las validaciones trabajan sobre el valor (o la lista de ficheros) y no sobre el id de un
 * elemento del DOM. Así sirven igual para cualquier tipo de campo (input, textarea, select,
 * radio, checkbox) y para los tests. Son las validaciones estándar que aparecen en las estructuras.
 *
 * Cada validación devuelve true si el valor es correcto y false si no.
 */
class Validations {

	/**
	 * Define el orden en que se aplican las validaciones.
	 */
	constructor() {
		/**
		 * Orden en que se aplican las validaciones estándar de una acción.
		 * `personalized` va al final y la ejecuta AbstractEntidad (necesita la clase de entidad).
		 * @type {string[]}
		 */
		this.orden = ['min_size', 'max_size', 'exp_reg', 'exist_file', 'max_size_file', 'type_file', 'format_name_file', 'personalized'];
	}

	/**
	 * Comprueba la longitud mínima.
	 * @param {*} valor Valor del campo
	 * @param {number} minsize Longitud mínima
	 * @returns {boolean} true si la longitud es >= minsize
	 */
	min_size(valor, minsize) {
		return String(valor ?? '').length >= Number(minsize);
	}

	/**
	 * Comprueba la longitud máxima.
	 * @param {*} valor Valor del campo
	 * @param {number} maxsize Longitud máxima
	 * @returns {boolean} true si la longitud es <= maxsize
	 */
	max_size(valor, maxsize) {
		return String(valor ?? '').length <= Number(maxsize);
	}

	/**
	 * Comprueba una expresión regular (en la estructura se llama exp_reg).
	 * @param {*} valor Valor del campo
	 * @param {string} exprreg Expresión regular
	 * @returns {boolean} true si el valor cumple la expresión
	 */
	format(valor, exprreg) {
		return new RegExp(exprreg).test(String(valor ?? ''));
	}

	/**
	 * Alias de format con el nombre de la regla de la estructura.
	 * @param {*} valor Valor del campo
	 * @param {string} exprreg Expresión regular
	 * @returns {boolean} true si el valor cumple la expresión
	 */
	exp_reg(valor, exprreg) {
		return this.format(valor, exprreg);
	}

	/**
	 * Comprueba que se ha elegido al menos un fichero.
	 * @param {FileList|File[]} ficheros Ficheros del input file
	 * @returns {boolean} true si hay fichero
	 */
	exist_file(ficheros) {
		return !!ficheros && ficheros.length > 0;
	}

	/**
	 * Comprueba el tamaño máximo del fichero.
	 * @param {FileList|File[]} ficheros Ficheros del input file
	 * @param {number} maxsize Tamaño máximo en bytes
	 * @returns {boolean} true si no hay fichero o si su tamaño es <= maxsize
	 */
	max_size_file(ficheros, maxsize) {
		return !this.exist_file(ficheros) || ficheros[0].size <= Number(maxsize);
	}

	/**
	 * Comprueba el tipo MIME del fichero.
	 * @param {FileList|File[]} ficheros Ficheros del input file
	 * @param {string|string[]} tipos Tipo o lista de tipos permitidos
	 * @returns {boolean} true si no hay fichero o si su tipo está permitido
	 */
	type_file(ficheros, tipos) {
		const permitidos = Array.isArray(tipos) ? tipos : [tipos];
		return !this.exist_file(ficheros) || permitidos.includes(ficheros[0].type);
	}

	/**
	 * Comprueba el nombre del fichero con una expresión regular.
	 * @param {FileList|File[]} ficheros Ficheros del input file
	 * @param {string} exprreg Expresión regular del nombre
	 * @returns {boolean} true si no hay fichero o si el nombre cumple la expresión
	 */
	format_name_file(ficheros, exprreg) {
		return !this.exist_file(ficheros) || new RegExp(exprreg).test(ficheros[0].name);
	}

	/**
	 * Devuelve el código de error de una regla de la estructura (el último elemento del array).
	 * @param {Array} definicion Definición de la regla, p. ej. [45, 'nombre_max_size_KO']
	 * @returns {string} Código de error
	 */
	codigoRegla(definicion) {
		return Array.isArray(definicion) ? definicion[definicion.length - 1] : String(definicion);
	}

	/**
	 * Devuelve el parámetro de una regla de la estructura. Admite los dos formatos usados:
	 *  - simple: [valor, codigo]
	 *  - de ficheros: [{max_size_file: n}, {type_file: t}, {format_name_file: r}, codigo]
	 *    (se toma el objeto cuya clave coincide con la regla)
	 * @param {string} regla Nombre de la regla (min_size, type_file…)
	 * @param {Array} definicion Definición de la regla
	 * @returns {*} Parámetro de la regla
	 */
	parametroRegla(regla, definicion) {
		if (!Array.isArray(definicion)) {
			return definicion;
		}
		const parametros = definicion.slice(0, -1);
		const objeto = parametros.find((p) => p !== null && typeof p === 'object' && !Array.isArray(p) && regla in p);
		return objeto ? objeto[regla] : parametros[0];
	}

	/**
	 * Ejecuta una regla estándar sobre un valor.
	 * @param {string} regla Nombre de la regla
	 * @param {Array} definicion Definición de la regla en la estructura
	 * @param {*} valor Valor del campo (texto) o lista de ficheros (para reglas *_file)
	 * @returns {boolean} true si se cumple
	 */
	ejecutarRegla(regla, definicion, valor) {
		if (typeof this[regla] !== 'function') {
			return true;
		}
		return this[regla](valor, this.parametroRegla(regla, definicion));
	}
}
