/**
 * Entidad débil `rolaccionfuncionalidad`: se presenta como una matriz de permisos con una fila
 * por cada pareja funcionalidad/acción y una columna por cada rol. Solo ofrece SEARCH (filtra
 * filas y columnas) y TEST; marcar/desmarcar una casilla hace ADD/DELETE del permiso.
 * La matriz la crea AbstractEntidad (crearMatriz) con la configuración de personalized_matriz.
 * @extends AbstractEntidad
 */
class rolaccionfuncionalidad extends AbstractEntidad {

	/**
	 * Configuración de la matriz: filas = parejas de funcionalidad_accion, columnas = roles.
	 * @returns {{title:string, rows:Object, columns:Object}} Configuración de la matriz
	 */
	personalized_matriz() {
		return {
			title: 'text_matriz_funcionalidad',
			rows: { entity: 'funcionalidad_accion', attributes: ['id_funcionalidad', 'id_accion'] },
			columns: { entity: 'rol', attributes: ['id_rol'] }
		};
	}
}
