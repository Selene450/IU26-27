/**
 * Entidad débil `rolaccionfuncionalidad`: se presenta como una matriz de permisos con una fila
 * por cada pareja funcionalidad/acción y una columna por cada rol. Solo ofrece SEARCH (filtra
 * filas y columnas) y TEST; marcar/desmarcar una casilla hace ADD/DELETE del permiso.
 * La matriz la crea AbstractEntidad (crearMatriz) con la configuración de personalized_matriz.
 * @extends AbstractEntidad
 */
class rolaccionfuncionalidad extends AbstractEntidad {

	/**
	 * Claves foráneas de la entidad (id_rol → rol, id_funcionalidad → funcionalidad e id_accion → accion). La estructura sigue la plantilla y no
	 * tiene este apartado, así que se declaran aquí; AbstractEntidad las usa para rellenar los
	 * select de los formularios y para mostrar en la tabla el texto `show` en lugar del valor.
	 * @returns {Object<string, {entity:string, attribute:string, show:string, unused:boolean}>} Claves foráneas por atributo
	 */
	personalized_claves_foraneas() {
		return {
			id_rol: { entity: 'rol', attribute: 'id_rol', show: 'rol_name' },
			id_funcionalidad: { entity: 'funcionalidad', attribute: 'id_funcionalidad', show: 'nombre_funcionalidad' },
			id_accion: { entity: 'accion', attribute: 'id_accion', show: 'nombre_accion' }
		};
	}

	/**
	 * Configuración de la matriz: filas = parejas de funcionalidad_accion, columnas = roles.
	 * @returns {{title:string, rows:Object, columns:Object}} Configuración de la matriz
	 */
	personalized_matriz() {
		return {
			title: 'funcionalidad_accion / rol',
			rows: { entity: 'funcionalidad_accion', attributes: ['id_funcionalidad', 'id_accion'] },
			columns: { entity: 'rol', attributes: ['id_rol'] }
		};
	}
}
