/**
 * Primera clase de la cadena de creación de tablas y formularios
 * (dom_table → dom → dom_form → dom_fields): tablas de datos, selector de
 * columnas y tabla matriz de las entidades débiles.
 */
class dom_table {

	/**
	 * No necesita inicialización.
	 */
	constructor(){

	}

	/**
	 * Recibe datos en un objeto con clave asociativa lo recorre para construir las columnas de la fila
	 * recibe un parametro tag para saber si utilizar un th o un td en el tr
	 * @param {Array} datosfila Valores de la fila
	 * @param {string} tag 'th' o 'td'
	 * @returns {HTMLTableRowElement} Fila creada
	 */
	construyefila(datosfila, tag){

		var trelement = document.createElement('tr');
		
		for (var i=0;i<datosfila.length;i++){
			var colelement = document.createElement(tag);
			colelement.style.border = '1px solid black';
			colelement.innerText = datosfila[i];
			trelement.append(colelement);
		}

		return trelement;
	}

	/**
	 * Muestra en una tabla un array de objetos (una columna por clave).
	 * @param {string} idcomponente id where the table is placed
	 * @param {object} test_result iterable object with object with associatives keys and data
	 * @param {object} marked [to implement] iterable object with information for changing the aspect of a column 
	 * @returns {void}
	 */

	showData(idcomponente, test_result, marked=null){
		
		switch_display_mode(idcomponente,'block','on');
		document.getElementById(idcomponente).innerHTML = '';

		var mitabla = document.createElement('table');
		mitabla.id = 'tablaresultadostest';

		document.getElementById(idcomponente).append(mitabla);
		
		var micabeceratabla = document.createElement('thead');
		//micabeceratabla.id = 'micabeceratabla';
		mitabla.append(micabeceratabla);
		
		var micuerpotabla = document.createElement('tbody');
		mitabla.append(micuerpotabla);
		
		/**
		 * Recibe datos en un objeto con clave asociativa lo recorre para construir las columnas de la fila
		 * recibe un parametro tag para saber si utilizar un th o un td en el tr
		 * @param {object} datosfila datos de la fila
		 * @param {string} tag 'th' o 'td'
		 * @param {object} marked columnas a marcar
		 * @returns {HTMLTableRowElement} fila creada
		 */
		const filadatos = (datosfila,tag, marked) => {


			var trelement = document.createElement('tr');
			
			

			for (let clave in datosfila) {
				var colelement = document.createElement(tag);
				colelement.name = 'columna_'+clave;
				colelement.classList.add('tabla-'+tag+'-'+clave);
				if (tag == 'td'){
					colelement.innerHTML = datosfila[clave];
				}
				else{
					colelement.innerHTML = clave;
					colelement.classList.add(clave);
				}
				if (!(marked === null)){
					var marcados = Object.keys(marked);
					if (marcados.includes(clave)){
						if (marked[clave].value == datosfila[clave])
						{
							colelement.setAttribute('style',marked[clave].style);
						}
					}
				} 
				trelement.append(colelement); 
			};	

			return trelement;
			
		};

		const misdatos = (datos) => {
		
			// incluyo fila cabecera
			micabeceratabla.append(filadatos(datos[0], 'th', {}));
			
			// incluyo filas datos
			for (var i=0;i<datos.length;i++){
				micuerpotabla.append(filadatos(datos[i],'td', marked));
			}
			
		}

		misdatos(test_result);
		idioma.aplicar();

	}

	/**
	 * Crea la tabla de datos.
	 * Las celdas se escriben con innerHTML para admitir los valores transformados por
	 * cambiarmostrarespecial (enlaces, etc.). Cada fila puede llevar iconos de acción que
	 * llaman a su manejador con los datos originales de la fila (sin meter JSON en el HTML).
	 * @param {string} idcontenedor Id del contenedor de la tabla
	 * @param {string[]} columnas Columnas en orden (nombres de atributo)
	 * @param {Array<Object>} filas Filas ya transformadas para mostrar (clave = columna)
	 * @param {Array<Object>} originales Filas originales (se pasan a los manejadores)
	 * @param {Array<{accion:string, manejador:Function}>} [acciones=[]] Iconos de acción por fila
	 * @param {string} [idtabla='tabla_datos'] Id de la tabla
	 * @returns {HTMLTableElement} Tabla creada
	 */
	crearTabla(idcontenedor, columnas, filas, originales, acciones = [], idtabla = 'tabla_datos') {
		const contenedor = document.getElementById(idcontenedor);
		contenedor.innerHTML = '';
		contenedor.className = '';
		const tabla = document.createElement('table');
		tabla.id = idtabla;
		tabla.className = 'tabla_datos';

		const cabecera = document.createElement('thead');
		const filaCabecera = document.createElement('tr');
		for (const columna of columnas) {
			const th = document.createElement('th');
			th.className = 'tabla-th-' + columna;
			th.textContent = columna;
			filaCabecera.append(th);
		}
		for (const { accion } of acciones) {
			const th = document.createElement('th');
			th.className = 'columna_accion';
			filaCabecera.append(th);
		}
		cabecera.append(filaCabecera);

		const cuerpo = document.createElement('tbody');
		filas.forEach((fila, indice) => {
			const tr = document.createElement('tr');
			for (const columna of columnas) {
				const td = document.createElement('td');
				td.className = 'tabla-td-' + columna;
				td.innerHTML = fila[columna] ?? '';
				tr.append(td);
			}
			for (const { accion, manejador } of acciones) {
				const td = document.createElement('td');
				td.className = 'columna_accion';
				const icono = document.createElement('img');
				icono.src = './iconos/' + accion + '.png';
				icono.className = 'icono_fila text_icono_' + accion;
				icono.dataset.accion = accion;
				icono.addEventListener('click', () => manejador(originales[indice]));
				td.append(icono);
				tr.append(td);
			}
			cuerpo.append(tr);
		});

		tabla.append(cabecera, cuerpo);
		contenedor.append(tabla);
		return tabla;
	}

	/**
	 * Crea una tabla matriz de casillas (para entidades débiles): una fila por cada elemento
	 * de `filas`, una columna por cada elemento de `columnas` y un checkbox en cada cruce.
	 * Al marcar/desmarcar se llama a alCambiar; si devuelve false se deshace el cambio.
	 * @param {string} idcontenedor Id del contenedor
	 * @param {Object} config Configuración
	 * @param {string} config.claseTituloFilas Clave de traducción de la cabecera de la primera columna
	 * @param {Array<{clave:*, texto:string}>} config.filas Filas
	 * @param {Array<{clave:*, texto:string}>} config.columnas Columnas
	 * @param {Function} config.marcado (fila, columna) => boolean
	 * @param {Function} config.alCambiar async (fila, columna, marcado) => boolean
	 * @returns {HTMLTableElement} Tabla creada
	 */
	crearTablaMatriz(idcontenedor, config) {
		const contenedor = document.getElementById(idcontenedor);
		contenedor.innerHTML = '';
		contenedor.className = '';

		const ayuda = document.createElement('p');
		ayuda.className = 'text_matriz_ayuda ayuda_matriz';
		contenedor.append(ayuda);

		const tabla = document.createElement('table');
		tabla.id = 'tabla_matriz';
		tabla.className = 'tabla_matriz';
		const cabecera = document.createElement('thead');
		const filaCabecera = document.createElement('tr');
		const esquina = document.createElement('th');
		esquina.className = config.claseTituloFilas + ' matriz_primera_columna';
		filaCabecera.append(esquina);
		for (const columna of config.columnas) {
			const th = document.createElement('th');
			th.textContent = columna.texto;
			filaCabecera.append(th);
		}
		cabecera.append(filaCabecera);

		const cuerpo = document.createElement('tbody');
		for (const fila of config.filas) {
			const tr = document.createElement('tr');
			const th = document.createElement('th');
			th.className = 'matriz_primera_columna';
			th.scope = 'row';
			th.textContent = fila.texto;
			tr.append(th);
			for (const columna of config.columnas) {
				const td = document.createElement('td');
				const casilla = document.createElement('input');
				casilla.type = 'checkbox';
				casilla.checked = !!config.marcado(fila, columna);
				casilla.title = fila.texto + ' / ' + columna.texto;
				casilla.addEventListener('change', async () => {
					casilla.disabled = true;
					const correcto = await config.alCambiar(fila, columna, casilla.checked);
					if (!correcto) {
						casilla.checked = !casilla.checked;
					}
					casilla.disabled = false;
				});
				td.append(casilla);
				tr.append(td);
			}
			cuerpo.append(tr);
		}
		tabla.append(cabecera, cuerpo);
		contenedor.append(tabla);
		return tabla;
	}

	/**
	 * Muestra en el contenedor de la tabla el mensaje de búsqueda sin resultados.
	 * @param {string} idcontenedor Id del contenedor
	 * @returns {void}
	 */
	mostrarSinResultados(idcontenedor) {
		const contenedor = document.getElementById(idcontenedor);
		contenedor.innerHTML = '';
		const aviso = document.createElement('p');
		aviso.className = 'text_sin_resultados aviso';
		contenedor.append(aviso);
	}
}