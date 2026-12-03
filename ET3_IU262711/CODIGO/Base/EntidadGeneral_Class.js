/**
 * Clase general que gestiona cualquier entidad a partir de su estructura.
 * El Gestor la instancia cuando no existe una clase específica para la entidad.
 * Toda la lógica está en AbstractEntidad; esta clase solo la hace instanciable.
 */
class EntidadGeneral extends AbstractEntidad {

	/**
	 * @param {string} nombreentidad Nombre de la entidad (p. ej. 'persona')
	 * @param {Object} estructura Estructura de la entidad (estructura_<nombre>)
	 */
	constructor(nombreentidad, estructura) {
		super(nombreentidad, estructura);
	}
}