/**
 * Entidad débil `funcionalidad_accion`: se presenta como una matriz de casillas
 * funcionalidad × acción. Solo ofrece SEARCH (filtra filas y columnas) y TEST;
 * marcar/desmarcar una casilla hace ADD/DELETE de la relación.
 * @extends AbstractEntidad
 */
class funcionalidad_accion extends AbstractEntidad {

	/**
	 * Una entidad débil no tiene formularios de alta ni de edición.
	 * @param {string} accion Acción
	 * @returns {boolean} true solo para SEARCH
	 */
	accionDisponible(accion) {
		return accion === 'SEARCH';
	}

	/**
	 * Presenta los datos como matriz de casillas en vez de como tabla.
	 * @param {Array<Object>} datos Relaciones recibidas del back
	 * @returns {Promise<void>}
	 */
	async crearTablaDatos(datos) {
		this.dom.hide_element('seleccioncolumnas');
		this.dom.hide_element('label_seleccioncolumnas');
		let funcionalidades;
		let acciones;
		try {
			[funcionalidades, acciones] = await Promise.all([
				this.buscarRegistros('funcionalidad'),
				this.buscarRegistros('accion')
			]);
		} catch (error) {
			this.dom.abrirModalError(error.message);
			return;
		}
		const filtro = this.filtroBusqueda;
		const filas = funcionalidades
			.filter((f) => !filtro.id_funcionalidad || String(f.id_funcionalidad) === String(filtro.id_funcionalidad))
			.map((f) => ({ clave: String(f.id_funcionalidad), texto: f.nombre_funcionalidad }));
		const columnas = acciones
			.filter((a) => !filtro.id_accion || String(a.id_accion) === String(filtro.id_accion))
			.map((a) => ({ clave: String(a.id_accion), texto: a.nombre_accion }));
		if (filas.length === 0 || columnas.length === 0) {
			this.dom.mostrarSinResultados('IU_manage_table');
			return;
		}
		this.dom.crearTablaMatriz('IU_manage_table', {
			claseTituloFilas: 'text_matriz_funcionalidad',
			filas,
			columnas,
			marcado: (f, c) => this.existeTupla({ id_funcionalidad: f.clave, id_accion: c.clave }),
			alCambiar: (f, c, marcado) => this.cambiarRelacion({ id_funcionalidad: f.clave, id_accion: c.clave }, marcado)
		});
	}

	/**
	 * Añade o borra la relación. Antes de desmarcarla borra los permisos de rolaccionfuncionalidad
	 * que dependen de ella.
	 * @param {Object} tupla {id_funcionalidad, id_accion}
	 * @param {boolean} marcado true = ADD, false = DELETE
	 * @returns {Promise<boolean>} true si el back lo aceptó
	 */
	async cambiarRelacion(tupla, marcado) {
		if (!marcado && !(await this.borrarPermisosDependientes(tupla))) {
			return false;
		}
		return super.cambiarRelacion(tupla, marcado);
	}

	/**
	 * Borra los permisos de rolaccionfuncionalidad de la funcionalidad y acción indicadas.
	 * @param {Object} tupla {id_funcionalidad, id_accion}
	 * @returns {Promise<boolean>} false si algún borrado falla (se muestra el error)
	 */
	async borrarPermisosDependientes(tupla) {
		try {
			const permisos = await this.buscarRegistros('rolaccionfuncionalidad', tupla);
			for (const permiso of permisos) {
				const datos = {
					id_rol: this.valorClave('id_rol', permiso.id_rol),
					id_funcionalidad: tupla.id_funcionalidad,
					id_accion: tupla.id_accion
				};
				const respuesta = await this.peticion('DELETE', datos, 'rolaccionfuncionalidad');
				if (!respuesta.ok) {
					this.dom.abrirModalError(respuesta.code);
					return false;
				}
			}
			return true;
		} catch (error) {
			this.dom.abrirModalError(error.message);
			return false;
		}
	}
}
