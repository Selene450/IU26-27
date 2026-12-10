/**
 * Entidad débil `funcionalidad_accion`: se presenta como una matriz de casillas
 * funcionalidad × acción. Solo ofrece SEARCH (filtra filas y columnas) y TEST;
 * marcar/desmarcar una casilla hace ADD/DELETE de la relación.
 * La matriz la crea AbstractEntidad (crearMatriz) con la configuración de personalized_matriz.
 * @extends AbstractEntidad
 */
class funcionalidad_accion extends AbstractEntidad {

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
