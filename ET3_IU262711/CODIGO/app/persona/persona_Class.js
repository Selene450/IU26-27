/**
 * Entidad `persona`.
 *
 * La tabla, los formularios y las validaciones estándar salen de la estructura
 * (persona_estructura.js). Esta clase añade:
 *  - las columnas visibles por defecto y cómo se muestran la foto y la fecha;
 *  - el select de dni: en ADD solo los usuarios que aún no son persona;
 *  - las validaciones personalized de dni, fechaNacimiento_persona y telefono_persona;
 *  - un enlace a la foto actual en los formularios.
 * @extends AbstractEntidad
 */
class persona extends AbstractEntidad {

	/**
	 * Columnas visibles al principio y columnas que se muestran transformadas.
	 * @returns {void}
	 */
	configurar() {
		/** Ruta del servidor donde están las fotos subidas. @type {string} */
		this.rutaFotos = 'http://193.147.87.202/ET2/filesuploaded/files_foto_persona/';
		/** DNI que se pueden elegir en el formulario abierto (null si no se han cargado). @type {Set<string>|null} */
		this.dnisDisponibles = null;
		this.columnasamostrar = ['dni', 'nombre_persona', 'foto_persona'];
		this.mostrarespecial = [...this.mostrarespecial, 'foto_persona', 'fechaNacimiento_persona'];
	}

	/* ------------------------------------------------------------------ */
	/* Tabla                                                               */
	/* ------------------------------------------------------------------ */

	/**
	 * La foto se muestra como enlace al fichero y la fecha como dd/mm/aaaa.
	 * @param {string} columna Nombre de la columna
	 * @param {*} valor Valor de la tupla
	 * @returns {string} HTML a mostrar
	 */
	cambiarmostrarespecial(columna, valor) {
		switch (columna) {
			case 'foto_persona': {
				if (!valor) {
					return '';
				}
				const enlace = document.createElement('a');
				enlace.href = this.rutaFotos + encodeURIComponent(valor);
				enlace.target = '_blank';
				enlace.textContent = valor;
				return enlace.outerHTML;
			}
			case 'fechaNacimiento_persona':
				return this.escaparHTML(this.fechaADDMMAAAA(valor));
			default:
				return super.cambiarmostrarespecial(columna, valor);
		}
	}

	/* ------------------------------------------------------------------ */
	/* Formularios                                                         */
	/* ------------------------------------------------------------------ */

	/**
	 * La fecha de nacimiento se escribe en el formulario como dd/mm/aaaa aunque el back la devuelva aaaa-mm-dd.
	 * @param {string} atributo Nombre del atributo
	 * @param {Object|null} fila Tupla (null en ADD/SEARCH)
	 * @param {string} modo Modo del campo
	 * @returns {*} Valor inicial
	 */
	valorInicial(atributo, fila, modo) {
		const valor = super.valorInicial(atributo, fila, modo);
		return atributo === 'fechaNacimiento_persona' && valor !== null ? this.fechaADDMMAAAA(valor) : valor;
	}

	/**
	 * Opciones del select de dni: los usuarios del back. En ADD se quitan los que ya son persona.
	 * Guarda los DNI ofrecidos para la validación personalized_dni.
	 * @param {string} atributo Nombre del atributo
	 * @param {string|null} [accion=null] Acción del formulario (null = para la tabla)
	 * @returns {Promise<Array<{valor:string, texto:string}>>} Opciones
	 */
	async opcionesForaneas(atributo, accion = null) {
		const opciones = await super.opcionesForaneas(atributo, accion);
		if (atributo !== 'dni' || accion !== 'ADD') {
			return opciones;
		}
		this.dnisDisponibles = null;
		const personas = await this.buscarRegistros(this.nombreentidad);
		const ocupados = new Set(personas.map((p) => String(p.dni)));
		const libres = opciones.filter((o) => !ocupados.has(o.valor));
		this.dnisDisponibles = new Set(libres.map((o) => o.valor));
		return libres;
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
		enlace.href = this.rutaFotos + encodeURIComponent(fila.foto_persona);
		enlace.target = '_blank';
		enlace.className = 'text_ver_foto';
		enlace.textContent = '📷';
		control.after(enlace);
	}

	/* ------------------------------------------------------------------ */
	/* Validaciones personalized                                           */
	/* ------------------------------------------------------------------ */

	/**
	 * Validación personalized de `dni` (ADD): el DNI debe ser de un usuario que aún no es persona.
	 * Si la lista no se ha cargado (p. ej. en los tests) no se puede comprobar y se da por buena.
	 * @param {string} valor DNI elegido
	 * @param {string} accion Acción
	 * @returns {boolean} true si está disponible
	 */
	personalized_dni(valor, accion) {
		if (this.dnisDisponibles === null) {
			return true;
		}
		return this.dnisDisponibles.has(String(valor));
	}

	/**
	 * Validación personalized de `fechaNacimiento_persona`: la fecha (dd/mm/aaaa) debe
	 * existir y no puede ser futura.
	 * @param {string} valor Fecha dd/mm/aaaa
	 * @param {string} accion Acción
	 * @returns {true|false|string} true; false si la fecha no existe; 'fechaNacimiento_persona_future_KO' si es futura
	 */
	personalized_fechaNacimiento_persona(valor, accion) {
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
	personalized_telefono_persona(valor, accion) {
		return /^[679][0-9]{8}$/.test(String(valor));
	}
}
