/**
 * Entidad débil `rolaccionfuncionalidad`: se presenta como una matriz de permisos con una fila
 * por cada pareja funcionalidad/acción y una columna por cada rol. Solo ofrece SEARCH (filtra
 * filas y columnas) y TEST; marcar/desmarcar una casilla hace ADD/DELETE del permiso.
 * @extends AbstractEntidad
 */
class rolaccionfuncionalidad extends AbstractEntidad {

	/**
	 * Una entidad débil no tiene formularios de alta ni de edición.
	 * @param {string} accion Acción
	 * @returns {boolean} true solo para SEARCH
	 */
	accionDisponible(accion) {
		return accion === 'SEARCH';
	}

	/**
	 * Presenta los permisos como matriz de casillas: filas funcionalidad/acción × columnas rol.
	 * @param {Array<Object>} datos Permisos recibidos del back
	 * @returns {Promise<void>}
	 */
	async crearTablaDatos(datos) {
		this.dom.hide_element('seleccioncolumnas');
		this.dom.hide_element('label_seleccioncolumnas');
		let roles;
		let parejas;
		let funcionalidades;
		let acciones;
		try {
			[roles, parejas, funcionalidades, acciones] = await Promise.all([
				this.buscarRegistros('rol'),
				this.buscarRegistros('funcionalidad_accion'),
				this.buscarRegistros('funcionalidad'),
				this.buscarRegistros('accion')
			]);
		} catch (error) {
			this.dom.abrirModalError(error.message);
			return;
		}
		const filtro = this.filtroBusqueda;
		const nombreFuncionalidad = new Map(funcionalidades.map((f) => [String(f.id_funcionalidad), f.nombre_funcionalidad]));
		const nombreAccion = new Map(acciones.map((a) => [String(a.id_accion), a.nombre_accion]));

		const filas = parejas
			.map((p) => ({
				id_funcionalidad: String(this.valorClave('id_funcionalidad', p.id_funcionalidad)),
				id_accion: String(this.valorClave('id_accion', p.id_accion))
			}))
			.filter((p) => (!filtro.id_funcionalidad || p.id_funcionalidad === String(filtro.id_funcionalidad))
				&& (!filtro.id_accion || p.id_accion === String(filtro.id_accion)))
			.map((p) => ({
				...p,
				clave: p.id_funcionalidad + '/' + p.id_accion,
				texto: (nombreFuncionalidad.get(p.id_funcionalidad) ?? p.id_funcionalidad) + ' / ' + (nombreAccion.get(p.id_accion) ?? p.id_accion)
			}));
		const columnas = roles
			.filter((r) => !filtro.id_rol || String(r.id_rol) === String(filtro.id_rol))
			.map((r) => ({ clave: String(r.id_rol), texto: r.rol_name }));
		if (filas.length === 0 || columnas.length === 0) {
			this.dom.mostrarSinResultados('IU_manage_table');
			return;
		}
		const tupla = (f, c) => ({ id_rol: c.clave, id_funcionalidad: f.id_funcionalidad, id_accion: f.id_accion });
		this.dom.crearTablaMatriz('IU_manage_table', {
			claseTituloFilas: 'text_matriz_funcionalidad',
			filas,
			columnas,
			marcado: (f, c) => this.existeTupla(tupla(f, c)),
			alCambiar: (f, c, marcado) => this.cambiarRelacion(tupla(f, c), marcado)
		});
	}
}
