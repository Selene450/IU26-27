/**
 * Manipulación de elementos del DOM: mostrar/ocultar (clase `oculto` de IU.css),
 * marcado de campos con error o correctos, modal de error y columnas visibles de la tabla.
 * @extends dom_table
 */
class dom extends dom_table {

	/**
	 * Llama al constructor de dom_table.
	 */
	constructor(){
		super()
	}


	
	/**
	 * 
	 * Oculta el id y el label_id elementos de un formulario relacionado con un atributo
	 * 
	 * 
	 * @param {String} id id del atributo (se ocultan id y label_id)
	 * @returns {void}
	 */
	hide_element_form(id){
		this.hide_element('label_'+id);
		this.hide_element(id);
	}


	/**
		coloca el contenido html en un contenedor visible inline 
		@param {string} contenido html
		@param {string} idcontenedor id del contenedor donde colocar el contenido
		@returns {void}
	*/
	fillHtmlContent(contenido, idcontenedor){
		document.getElementById(idcontenedor).innerHTML = contenido;
		document.getElementById(idcontenedor).style.display = 'inline';
	}
	/**
		coloca el contenido html en el div 
		@param {string} formdata html
		@param {string} idform id del div donde colocar el contenido
		@returns {void}
	*/
	fillform(formdata, idform){
		document.getElementById(idform).innerHTML = formdata;
		document.getElementById(idform).style.display = 'block';
	}

	/**
	 * se indica el id de un elemento, se pasa un atributo a modificar y el 
	 * valor que quiere que tenga
	 * 
	 * @param {String} id id del elemento
	 * @param {String} propiedad atributo HTML a modificar
	 * @param {String} valor valor del atributo
	 * @returns {void}
	 */
	assign_property_value(id, propiedad, valor){
		document.getElementById(id).setAttribute(propiedad, valor);
	}


		
	/**
	 * vacia el contenido de un div
	 * @param {string} iddiv id del un contenedor div
	 * @returns {void}
	 */
	vaciarDiv(iddiv){
		document.getElementById(iddiv).innerHTML = '';
	}

	/**
	 * coloca el elemento en el contenedor con el div indicado
	 * @param {object} elemento elemento DOM a colocar 
	 * @param {string} divdestino id del contenedor donde se va colocar el elemento
	 * @returns {void}
	 */
	colocarelemento(elemento, divdestino){
		document.getElementById(divdestino).append(elemento);
	}

	/**
	 * Muestra un elemento quitándole la clase `oculto` de IU.css.
	 * @param {string} id Id del elemento
	 * @returns {void}
	 */
	show_element(id){
		document.getElementById(id)?.classList.remove('oculto');
	}

	/**
	 * Oculta un elemento poniéndole la clase `oculto` de IU.css.
	 * @param {string} id Id del elemento
	 * @returns {void}
	 */
	hide_element(id){
		document.getElementById(id)?.classList.add('oculto');
	}

	/**
	 * Marca un campo con error: contorno rojo (clase campo_KO, también en input file) y código de error.
	 * La zona de error tiene altura fija en IU.css para que el formulario no se mueva al aparecer el mensaje.
	 * El texto del código lo pone Idioma (codigo_ES / codigo_EN).
	 * @param {string} atributo Id del campo
	 * @param {string} codigo Código de error
	 * @returns {void}
	 */
	mostrar_error_campo(atributo, codigo) {
		const control = document.getElementById(atributo);
		control?.classList.remove('campo_OK');
		control?.classList.add('campo_KO');
		const texto = document.getElementById('error_' + atributo);
		if (texto) {
			texto.dataset.codigo = codigo;
			texto.textContent = idioma.textoError(codigo);
		}
	}

	/**
	 * Marca un campo como correcto: contorno verde (clase campo_OK) y sin mensaje de error.
	 * @param {string} atributo Id del campo
	 * @returns {void}
	 */
	mostrar_exito_campo(atributo) {
		const control = document.getElementById(atributo);
		control?.classList.remove('campo_KO');
		control?.classList.add('campo_OK');
		const texto = document.getElementById('error_' + atributo);
		if (texto) {
			texto.dataset.codigo = '';
			texto.textContent = '';
		}
	}

	/**
	 * Abre el modal de error. El código se muestra como codigo_ES / codigo_EN.
	 * Opcionalmente añade una lista de detalles (p. ej. métodos que faltan) y un nodo extra (p. ej. un botón).
	 * @param {string} codigo Código de error o clave de traducción de interfaz (si empieza por text_)
	 * @param {string[]} [detalles=[]] Líneas de detalle que se muestran tal cual
	 * @param {HTMLElement|null} [extra=null] Elemento a añadir al final
	 * @returns {void}
	 */
	abrirModalError(codigo, detalles = [], extra = null) {
		const mensaje = document.getElementById('error_action_msg');
		mensaje.innerHTML = '';
		const texto = document.createElement('span');
		if (String(codigo).startsWith('text_')) {
			texto.className = codigo; // texto de interfaz traducible
		} else {
			texto.className = 'codigo_error';
			texto.dataset.codigo = codigo;
		}
		mensaje.append(texto);
		if (detalles.length > 0) {
			const lista = document.createElement('ul');
			for (const linea of detalles) {
				const item = document.createElement('li');
				item.textContent = linea;
				lista.append(item);
			}
			mensaje.append(lista);
		}
		if (extra) {
			mensaje.append(extra);
		}
		this.show_element('error_action_modal');
		this.show_element('modal_action_overlay');
		idioma.aplicar();
	}

	/**
	 * Cierra el modal de error.
	 * @returns {void}
	 */
	cerrarModalError() {
		this.hide_element('error_action_modal');
		this.hide_element('modal_action_overlay');
		document.getElementById('error_action_msg').innerHTML = '';
	}

	/**
	 * Rellena el select múltiple de columnas a mostrar. Al cambiar la selección llama a alCambiar
	 * con la lista de columnas seleccionadas.
	 * @param {string[]} columnasamostrar Columnas visibles
	 * @param {string[]} atributos Todas las columnas
	 * @param {Function} alCambiar Función (columnasSeleccionadas: string[]) => void
	 * @returns {void}
	 */
	crearSeleccionablecolumnas(columnasamostrar, atributos, alCambiar) {
		const select = document.getElementById('seleccioncolumnas');
		select.innerHTML = '';
		for (const columna of atributos) {
			const opcion = new Option(columna, columna, false, columnasamostrar.includes(columna));
			select.append(opcion);
		}
		select.onchange = () => alCambiar(Array.from(select.selectedOptions).map((o) => o.value));
	}

	/**
	 * Muestra solo las columnas visibles de la tabla de datos (clase `oculto` en th y td).
	 * @param {string[]} columnasamostrar Columnas a mostrar
	 * @param {string[]} atributos Todas las columnas
	 * @returns {void}
	 */
	mostrarocultarcolumnas(columnasamostrar, atributos) {
		for (const columna of atributos) {
			const ocultar = !columnasamostrar.includes(columna);
			document.querySelectorAll('.tabla-th-' + CSS.escape(columna) + ', .tabla-td-' + CSS.escape(columna)).forEach((celda) => {
				celda.classList.toggle('oculto', ocultar);
			});
		}
	}
}

	/**
 * if id and mode switch the state of display of html element(id) to 'none' or 'block'/'inline'
 * if 'on'/'off' force html element (id) to show or hide
 * 
 * 
 * @param {string} id  id of html element to show/hide
 * @param {string} mode 'block'/'inline'
 * @param {string} ponerestado 'on'/'off'
 * @returns {void}
 */

	function switch_display_mode(id,mode, ponerestado=null){

	if (ponerestado == 'on'){
		document.getElementById(id).style.display = mode;
	}
	else{
		if (ponerestado == 'off'){
		document.getElementById(id).style.display = 'none';
		}
		else{ 
			if (document.getElementById(id).style.display == 'none'){
				document.getElementById(id).style.display = mode;
			}
			else{
				document.getElementById(id).style.display = 'none';
			}
		}
	}
}