/**
 * Entidad `persona`.
 *
 * La tabla, los formularios y las validaciones estándar salen de la estructura
 * (persona_estructura.js). Esta clase añade lo que no cabe en la plantilla de estructura:
 *  - la clave foránea dni → usuario (en ADD solo se ofrecen los usuarios que aún no son persona);
 *  - las columnas visibles al cargar la tabla y el enlace de la foto en la tabla;
 *  - un enlace a la foto actual en los formularios;
 *  - las validaciones personalized de dni, fechaNacimiento_persona, telefono_persona y nuevo_foto_persona.
 * @extends AbstractEntidad
 */
class persona extends AbstractEntidad {

	/**
	 * Claves foráneas de la entidad (dni → usuario; en ADD solo se ofrecen los usuarios que aún no son persona). La estructura sigue la plantilla y no
	 * tiene este apartado, así que se declaran aquí; AbstractEntidad las usa para rellenar los
	 * select de los formularios y para mostrar en la tabla el texto `show` en lugar del valor.
	 * @returns {Object<string, {entity:string, attribute:string, show:string, unused:boolean}>} Claves foráneas por atributo
	 */
	personalized_claves_foraneas() {
		return {
			dni: { entity: 'usuario', attribute: 'dni', show: 'dni', unused: true }
		};
	}

	/**
	 * Columnas visibles al cargar la tabla (el resto se pueden mostrar con el selector de columnas).
	 * @returns {string[]} Columnas visibles
	 */
	personalized_columnas_visibles() {
		return ['dni', 'nombre_persona', 'foto_persona'];
	}

	/**
	 * Enlaces de la tabla: foto_persona se muestra como enlace a esta ruta + nombre del fichero.
	 * @returns {Object<string, string>} Ruta de enlace por atributo
	 */
	personalized_enlaces() {
		return {
			foto_persona: 'http://193.147.87.202/ET2/filesuploaded/files_foto_persona/'
		};
	}

	/**
	 * Añade al campo foto_persona un enlace al fichero actual (EDIT, DELETE, SHOWCURRENT).
	 * @param {HTMLElement} control Campo foto_persona
	 * @param {string} accion Acción
	 * @param {Object|null} fila Tupla
	 * @returns {void}
	 */
	personalized_form_foto_persona(control, accion, fila) {
		if (!fila || !fila.foto_persona) {
			return;
		}
		const enlace = document.createElement('a');
		enlace.id = 'link_foto_persona';
		enlace.href = this.rutaEnlace('foto_persona') + encodeURIComponent(fila.foto_persona);
		enlace.target = '_blank';
		enlace.className = 'text_ver_foto';
		enlace.textContent = '📷';
		control.after(enlace);
	}

	/* ------------------------------------------------------------------ */
	/* Validaciones personalized                                           */
	/* ------------------------------------------------------------------ */

	/**
	 * Validación personalized de `dni` (ADD): el DNI debe ser uno de los que ofrece el select
	 * (usuarios que aún no son persona). Si las opciones no se han cargado (p. ej. en los tests)
	 * no se puede comprobar y se da por bueno.
	 * @param {string} valor DNI elegido
	 * @param {string} accion Acción
	 * @returns {boolean} true si está disponible
	 */
	specialized_test_dni(valor, accion) {
		const opciones = this.opcionesFormulario.dni;
		if (!opciones) {
			return true;
		}
		return opciones.some((o) => o.valor === String(valor));
	}

	/**
	 * Validación personalized de `fechaNacimiento_persona`: la fecha (dd/mm/aaaa) debe
	 * existir y no puede ser futura.
	 * @param {string} valor Fecha dd/mm/aaaa
	 * @param {string} accion Acción
	 * @returns {true|false|string} true; false si la fecha no existe; 'fechaNacimiento_persona_future_KO' si es futura
	 */
	specialized_test_fechaNacimiento_persona(valor, accion) {
		if (accion === 'SEARCH' && String(valor).trim() === '') {
			return true;
		}
		const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(valor));
		if (!partes) {
			return false;
		}
		const [, dia, mes, anio] = partes.map(Number);
		const fecha = new Date(anio, mes - 1, dia);
		if (fecha.getFullYear() !== anio || fecha.getMonth() !== mes - 1 || fecha.getDate() !== dia) {
			return false;
		}
		const hoy = new Date();
		hoy.setHours(0, 0, 0, 0);
		return fecha <= hoy ? true : 'fechaNacimiento_persona_future_KO';
	}

	/**
	 * Validación personalized de `telefono_persona`: número español (empieza por 6, 7 o 9).
	 * @param {string} valor Teléfono (9 cifras; el formato ya lo comprueba exp_reg)
	 * @param {string} accion Acción
	 * @returns {boolean} true si empieza por 6, 7 o 9
	 */
	specialized_test_telefono_persona(valor, accion) {
		return /^[679][0-9]{8}$/.test(String(valor));
	}

	/**
	 * Validación personalized de `nuevo_foto_persona`: longitud del nombre del fichero sin la
	 * extensión (entre 3 y 15 caracteres). Devuelve códigos de error propios. Sin fichero es
	 * correcta (que exista lo comprueba exist_file).
	 * @param {File[]} valor Ficheros elegidos
	 * @param {string} accion Acción
	 * @returns {true|string} true; 'nuevo_foto_persona_min_name_file_KO' o 'nuevo_foto_persona_max_name_file_KO'
	 */
	specialized_test_nuevo_foto_persona(valor, accion) {
		if (!valor || valor.length === 0) {
			return true;
		}
		const nombre = String(valor[0].name).replace(/\.[^.]*$/, '');
		if (nombre.length < 3) {
			return 'nuevo_foto_persona_min_name_file_KO';
		}
		if (nombre.length > 15) {
			return 'nuevo_foto_persona_max_name_file_KO';
		}
		return true;
	}
}