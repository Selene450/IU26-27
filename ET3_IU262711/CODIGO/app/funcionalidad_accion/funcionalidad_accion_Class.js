/**
 * Entidad débil `funcionalidad_accion`: se presenta como una matriz de casillas
 * funcionalidad × acción. Solo ofrece SEARCH (filtra filas y columnas) y TEST;
 * marcar/desmarcar una casilla hace ADD/DELETE de la relación.
 * La matriz la crea AbstractEntidad (crearMatriz) con la configuración de personalized_matriz.
 * @extends AbstractEntidad
 */
class funcionalidad_accion extends AbstractEntidad {

	/**
	 * Claves foráneas de la entidad (id_funcionalidad → funcionalidad e id_accion → accion). La estructura sigue la plantilla y no
	 * tiene este apartado, así que se declaran aquí; AbstractEntidad las usa para rellenar los
	 * select de los formularios y para mostrar en la tabla el texto `show` en lugar del valor.
	 * @returns {Object<string, {entity:string, attribute:string, show:string, unused:boolean}>} Claves foráneas por atributo
	 */
	personalized_claves_foraneas() {
		return {
			id_funcionalidad: { entity: 'funcionalidad', attribute: 'id_funcionalidad', show: 'nombre_funcionalidad' },
			id_accion: { entity: 'accion', attribute: 'id_accion', show: 'nombre_accion' }
		};
	}

	/**
	 * Configuración de la matriz: filas = funcionalidades, columnas = acciones. Al desmarcar una
	 * casilla se borran antes los permisos de rolaccionfuncionalidad que dependen de ella.
	 * @returns {{title:string, rows:Object, columns:Object, delete_dependents:string[]}} Configuración de la matriz
	 */
	personalized_matriz() {
		return {
			title: 'text_matriz_funcionalidad',
			rows: { entity: 'funcionalidad', attributes: ['id_funcionalidad'] },
			columns: { entity: 'accion', attributes: ['id_accion'] },
			delete_dependents: ['rolaccionfuncionalidad']
		};
	}
}
