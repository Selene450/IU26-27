/**
 * Entidad débil `rolaccionfuncionalidad`: se presenta como la matriz de permisos de un rol
 * (funcionalidad × acción). Solo ofrece SEARCH y TEST; marcar/desmarcar una casilla hace
 * ADD/DELETE del permiso. El rol se elige en un selector sobre la matriz.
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
	 * Presenta los permisos del rol elegido como matriz de casillas.
	 * @param {Array<Object>} datos Permisos recibidos del back
	 * @returns {Promise<void>}
	 */
	async crearTablaDatos(datos) {
		this.dom.hide_element('seleccioncolumnas');
		this.dom.hide_element('label_seleccioncolumnas');
		let roles;
		let funcionalidades;
		let acciones;
		try {
			[roles, funcionalidades, acciones] = await Promise.all([
				this.buscarRegistros('rol'),
				this.buscarRegistros('funcionalidad'),
				this.buscarRegistros('accion')
			]);
		} catch (error) {
			this.dom.abrirModalError(error.message);
			return;
		}
		const contenedor = document.getElementById('IU_manage_table');
		contenedor.innerHTML = '';
		contenedor.className = '';
		if (roles.length === 0) {
			this.dom.mostrarSinResultados('IU_manage_table');
			return;
		}

		const filtro = this.filtroBusqueda;
		const rolElegido = String(filtro.id_rol || roles[0].id_rol);
		contenedor.append(this.crearSelectorRol(roles, rolElegido));

		const zona = document.createElement('div');
		zona.id = 'zona_matriz';
		contenedor.append(zona);
		const filas = funcionalidades
			.filter((f) => !filtro.id_funcionalidad || String(f.id_funcionalidad) === String(filtro.id_funcionalidad))
			.map((f) => ({ clave: String(f.id_funcionalidad), texto: f.nombre_funcionalidad }));
		const columnas = acciones
			.filter((a) => !filtro.id_accion || String(a.id_accion) === String(filtro.id_accion))
			.map((a) => ({ clave: String(a.id_accion), texto: a.nombre_accion }));
		if (filas.length === 0 || columnas.length === 0) {
			this.dom.mostrarSinResultados('zona_matriz');
			return;
		}
		const tupla = (f, c) => ({ id_rol: rolElegido, id_funcionalidad: f.clave, id_accion: c.clave });
		this.dom.crearTablaMatriz('zona_matriz', {
			claseTituloFilas: 'text_matriz_funcionalidad',
			filas,
			columnas,
			marcado: (f, c) => this.existeTupla(tupla(f, c)),
			alCambiar: (f, c, marcado) => this.cambiarRelacion(tupla(f, c), marcado)
		});
	}

	/**
	 * Crea el selector de rol; al cambiarlo se vuelve a buscar con ese rol.
	 * @param {Array<Object>} roles Roles del back
	 * @param {string} elegido id_rol seleccionado
	 * @returns {HTMLDivElement} Contenedor con la etiqueta y el selector
	 */
	crearSelectorRol(roles, elegido) {
		const caja = document.createElement('div');
		caja.className = 'selector_rol';
		const etiqueta = document.createElement('label');
		etiqueta.className = 'text_selector_rol';
		etiqueta.htmlFor = 'selector_rol';
		const selector = document.createElement('select');
		selector.id = 'selector_rol';
		for (const rol of roles) {
			const opcion = document.createElement('option');
			opcion.value = String(rol.id_rol);
			opcion.textContent = rol.rol_name;
			selector.append(opcion);
		}
		selector.value = elegido;
		selector.addEventListener('change', () => this.SEARCH({ ...this.filtroBusqueda, id_rol: selector.value }));
		caja.append(etiqueta, selector);
		return caja;
	}
}
