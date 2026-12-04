class Validations{

	constructor(){
		
	}
	
	//min_size()
	//@param id Id objeto dom
	//@param minsize tamaño minimo a validar
	
	min_size(id, minsize){
		let elemento = document.getElementById(id);
		switch (elemento.tagName){
			case 'INPUT':
				switch (elemento.type){
					case 'number':
					case 'email':
					case 'text':
						let valorelemento = elemento.value;
						if (valorelemento.length<minsize){
							return false;
						}
						else{
							return true;
						}
						break;
					case 'file':
						break;
					default:
						break;
				
				}
				break;
			case 'SELECT':
				break;
			default:
				break;
		}

	}

	//max_size()
	//@param id Id objeto dom
	//@param minsize tamaño maximo a validar
	
	max_size(id, maxsize){
		let elemento = document.getElementById(id);
		switch (elemento.tagName){
			case 'INPUT':
				switch (elemento.type){
					case 'number':
					case 'email':
					case 'text':
						let valorelemento = elemento.value;
						if (valorelemento.length>maxsize){
							return false;
						}
						else{
							return true;
						}
						break;
					case 'file':
						break;
					default:
						break;
				
				}
				break;
			case 'SELECT':
				break;
			default:
				break;
		}

	}

	/**
	@param {string} id of html element
	@param {string} regular expression to testing id html element value
	@return {bool} result of regular expression testing  
	*/
	format(id, exprreg){
		let expresionregular = new RegExp(exprreg);
		let valor = document.getElementById(id).value;
		return expresionregular.test(valor);
	}

	/**
	 * 
	 */
	exist_file(id){
		let objfile = document.getElementById(id);
		if (objfile.files.length == 0){
			return false;
		}
		return true;
	}
	/**
	@param {string} id of html file element
	@param {number} maxsize max size allowed for fiel
	@return {bool} result of size comparison
	*/
	max_size_file(id, maxsize){
		let objfile = document.getElementById(id);
		if (objfile.files[0].size>maxsize){
			return false;
		}
		return true;
	}

	type_file(id, array_tipos){
		let objfile = document.getElementById(id);
		if (!(array_tipos.includes(objfile.files[0].type))){
			return false;
		}
		return true;
	}

	format_name_file(id, exprreg){
		let objfile = document.getElementById(id);
		let expresionregular = new RegExp(exprreg);
		let valor = objfile.files[0].name;
		return expresionregular.test(valor);
	}

	/* ================================================================== */
	/* Validación por valor a partir de la estructura (ET3)                */
	/* Las reglas de la estructura tienen la forma regla: [parámetro, código_error] */
	/* ================================================================== */

	/**
	 * Orden en que se comprueban las reglas de un atributo.
	 * @returns {string[]} Nombres de las reglas
	 */
	get orden() {
		return ['min_size', 'max_size', 'exp_reg', 'exist_file', 'max_size_file', 'type_file', 'format_name_file', 'personalized'];
	}

	/**
	 * Parámetro de una regla de la estructura. Admite dos formatos:
	 *  - [parámetro, código]                                   → parámetro
	 *  - [{max_size_file: n}, {type_file: t}, …, código]       → el valor de la clave de la regla
	 * @param {string} regla Nombre de la regla
	 * @param {Array|*} definicion Definición de la regla
	 * @returns {*} Parámetro
	 */
	parametroRegla(regla, definicion) {
		if (!Array.isArray(definicion)) {
			return definicion;
		}
		const conClave = definicion.find((d) => d !== null && typeof d === 'object' && !Array.isArray(d) && regla in d);
		return conClave ? conClave[regla] : definicion[0];
	}

	/**
	 * Código de error de una regla de la estructura (el último elemento de la definición).
	 * @param {Array|*} definicion Definición de la regla
	 * @returns {string} Código de error
	 */
	codigoRegla(definicion) {
		return Array.isArray(definicion) ? String(definicion[definicion.length - 1]) : String(definicion);
	}

	/**
	 * Comprueba un valor con una expresión regular (como format, pero sin buscar el elemento por id).
	 * @param {string} valor Valor a comprobar
	 * @param {string} exprreg Expresión regular
	 * @returns {boolean} true si cumple la expresión
	 */
	formatoValor(valor, exprreg) {
		return new RegExp(exprreg).test(String(valor ?? ''));
	}

	/**
	 * Ejecuta una regla estándar de la estructura sobre un valor.
	 * Para las reglas de fichero, valor es la lista de ficheros del input.
	 * @param {string} regla min_size, max_size, exp_reg, exist_file, max_size_file, type_file o format_name_file
	 * @param {Array|*} definicion Definición de la regla ([parámetro, código])
	 * @param {string|File[]} valor Valor del campo o ficheros
	 * @returns {boolean} true si el valor cumple la regla
	 */
	ejecutarRegla(regla, definicion, valor) {
		const parametro = this.parametroRegla(regla, definicion);
		const ficheros = Array.isArray(valor) ? valor : [];
		switch (regla) {
			case 'min_size':
				return String(valor ?? '').length >= Number(parametro);
			case 'max_size':
				return String(valor ?? '').length <= Number(parametro);
			case 'exp_reg':
				return this.formatoValor(valor, parametro);
			case 'exist_file':
				return ficheros.length > 0;
			case 'max_size_file':
				return ficheros.length === 0 || ficheros[0].size <= Number(parametro);
			case 'type_file':
				return ficheros.length === 0 || [].concat(parametro).includes(ficheros[0].type);
			case 'format_name_file':
				return ficheros.length === 0 || this.formatoValor(ficheros[0].name, parametro);
			default:
				console.warn('Regla de validación desconocida: ' + regla);
				return true;
		}
	}

}
