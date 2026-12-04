/**
 * Entidad `usuario`.
 *
 * La tabla, los formularios y las validaciones estándar salen de la estructura
 * (usuario_estructura.js). El select de id_rol se rellena con los roles del back
 * porque la estructura lo declara como clave foránea de rol.
 * Esta clase solo añade la validación personalized del DNI.
 * @extends AbstractEntidad
 */
class usuario extends AbstractEntidad {

	/**
	 * Validación personalized de `dni`: la letra debe corresponder al número.
	 * @param {string} valor DNI (8 cifras y una letra; el formato ya lo comprueba exp_reg)
	 * @param {string} accion Acción
	 * @returns {boolean} true si la letra es correcta
	 */
	personalized_dni(valor, accion) {
		const letras = 'TRWAGMYFPDXBNJZSQVHLCKE';
		const dni = String(valor).toUpperCase();
		return /^[0-9]{8}[A-Z]$/.test(dni) && letras[Number(dni.slice(0, 8)) % 23] === dni[8];
	}
}
