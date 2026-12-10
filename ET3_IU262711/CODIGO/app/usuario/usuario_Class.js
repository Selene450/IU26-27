/**
 * Entidad `usuario`.
 *
 * La tabla, los formularios y las validaciones estándar salen de la estructura
 * (usuario_estructura.js). Esta clase añade:
 *  - la clave foránea id_rol → rol (el select se rellena con los roles del back);
 *  - la validación personalized del DNI.
 * @extends AbstractEntidad
 */
class usuario extends AbstractEntidad {

	/**
	 * Claves foráneas de la entidad (id_rol → rol). La estructura sigue la plantilla y no
	 * tiene este apartado, así que se declaran aquí; AbstractEntidad las usa para rellenar los
	 * select de los formularios y para mostrar en la tabla el texto `show` en lugar del valor.
	 * @returns {Object<string, {entity:string, attribute:string, show:string, unused:boolean}>} Claves foráneas por atributo
	 */
	personalized_claves_foraneas() {
		return {
			id_rol: { entity: 'rol', attribute: 'id_rol', show: 'rol_name' }
		};
	}

	/**
	 * Validación personalized de `dni`: la letra debe corresponder al número.
	 * @param {string} valor DNI (8 cifras y una letra; el formato ya lo comprueba exp_reg)
	 * @param {string} accion Acción
	 * @returns {boolean} true si la letra es correcta
	 */
	specialized_test_dni(valor, accion) {
		const letras = 'TRWAGMYFPDXBNJZSQVHLCKE';
		const dni = String(valor).toUpperCase();
		return /^[0-9]{8}[A-Z]$/.test(dni) && letras[Number(dni.slice(0, 8)) % 23] === dni[8];
	}
}
