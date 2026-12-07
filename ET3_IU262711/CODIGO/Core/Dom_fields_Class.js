/**
 * Clase de creación de campos de formulario (última de la cadena, la que instancia
 * AbstractEntidad): cualquier tipo de campo, lectura y escritura de valores y el
 * calendario de los campos de fecha. Todo el aspecto visual sale de IU.css.
 * @extends dom_form
 */
class dom_fields extends dom_form{

    /**
     * Llama al constructor de dom_form.
     */
    constructor(){
        super();
        /** Función que se ejecuta al abrir el calendario de cada campo de fecha (id → función). @type {Object<string, Function>} */
        this.antesDeAbrirCalendario = {};
    }

/**
	 * crea un elemento del DOM y lo devuelve
	 * 
	 * @param {string} contenedor componente donde esta colocado o debe colocarse el elemento a tratar
	 * @param {string} tag html a crear
	 * @param {string} nombrecampo name e id del tag html a crear
	 * @param {object} valores objeto con los valores a colocar en el tad
	 * @param {object} extra objeto opcional con los valores que se consideren necesarios para crear o manipular
	 *  objetos hmtl
	 * @returns {void}
	 */
	crearElementoHtml(contenedor, tag, nombrecampo, valores, extra=null){

		switch (tag){
			case 'input':
				for (var clave in valores){
					var nombrecampo = clave;
					var valorcampo = valores[nombrecampo];
					var element = this.createInput(nombrecampo, 'text');
					this.fillElementValue(element, valorcampo);
					this.colocarelemento(element, contenedor);			
				}				
				break;
			case 'file':
				element = this.createInput(nombrecampo, 'file');
				this.fillElementFile(element, valores);
				this.colocarelemento(element, contenedor);
				break;
			case 'submit':
				element = this.createInput(nombrecampo, 'input');
				element.type = 'submit';
				this.fillElementFile(element, valores);
				this.colocarelemento(element, contenedor);
				break;
			default: // este lo uso para crear los span y los a de los errores sin valor
				element = document.createElement(tag);
				element.id = nombrecampo;
				this.fillElementValue(element, '');
				this.colocarelemento(element, contenedor);
				break;	
		}

	}

	/**
	 * 
	 * crea un elemento input proporcionandole su nombre y su tipo
	 * @param {string} nombre nombre el elemento input, se usa tambien como id 
	 * @param {string} tipo del input
	 * @returns {HTMLInputElement} elemento input creado
	 */

	createInput(nombre, tipo){
		var newElement = document.createElement('input');
		newElement.type = tipo;
		newElement.id = nombre;
		newElement.name = nombre;
		return newElement;
	}

	/**
	 * rellena el valor de un objeto simple del DOM
	 * @param {object} elemento se le pasa el objeto del DOM 
	 * @param {string} valor valor a colocar en el objeto DOM
	 * @returns {void}
	 */

	fillElementValue(elemento, valor){
		elemento.setAttribute('value', valor);
	}

	/**
	 * Rellena el valor de un objeto file para ponerselo a un elemento DOM input file
	 * @param {*} elemento elemento input file DOM
	 * @param {Object} valores del fichero que se incluye en el elemento.
	 * @returns {void}
	 */
	fillElementFile(elemento, valores){
	
		// creo objeto html sino tengo cargado el formulario (para crear cada elemento dinamicamente dentro del form)
        // construyo objeto file y relleno valor para prueba
        if (Object.values(valores).length > 0){
                              
			var fichero = Object.keys(valores)[0];			
			
			var nombrefichero = valores[fichero].format_name_file;
			var tipomime = valores[fichero].type_file;
			var maxsize = valores[fichero].max_size_file;   

			var file = new File([new ArrayBuffer(maxsize)], nombrefichero ,{type:tipomime, webkitRelativePath:"C:\\fakepath\\"+nombrefichero});
					
			// Create a data transfer object. Similar to what you get from a `drop` event as `event.dataTransfer`
			const dataTransfer = new DataTransfer();

			// Add your file to the file list of the object
			dataTransfer.items.add(file);

			// Save the file list to a new variable
			const fileList = dataTransfer.files;

			// Set your input `files` to the file list
			elemento.files = fileList;

        }
		else{
			const dataTransfer = new DataTransfer();
			const fileList = dataTransfer.files;
			elemento.files = fileList;
		}
	
	}

	/**
	 * Crea la fila de formulario de un atributo: etiqueta, control y zona de error
	 * (span_error_ATRIBUTO con un enlace error_ATRIBUTO donde se escribe el código).
	 *
	 * Tipos soportados (html.tag / html.type de la estructura):
	 *  - input con cualquier type (text, password, number, email, file…)
	 *  - fecha (type date): campo de texto dd/mm/aaaa con botón de calendario
	 *  - textarea (rows, columns)
	 *  - select simple o múltiple (html.multiple)
	 *  - radio y checkbox: tag 'radio'/'checkbox' o input con type radio/checkbox.
	 *    Con varias opciones se crea un grupo; sin opciones, un único control.
	 *
	 * @param {HTMLFormElement} formulario Formulario donde se coloca
	 * @param {string} atributo Nombre del atributo (será name e id del control)
	 * @param {Object} html Parte html de la estructura del atributo
	 * @param {string} modo 'editable', 'lectura' (se muestra como texto de solo lectura) o 'prueba' (input text para los tests)
	 * @param {Array<{valor:string, texto:string}>} opciones Opciones para select/radio/checkbox
	 * @param {*} valor Valor inicial
	 * @param {Function|null} [antesDeAbrirCalendario=null] Solo fechas: función (calendario) que se ejecuta al abrir el calendario
	 * @returns {HTMLElement} Control creado (o contenedor del grupo de opciones)
	 */
	crearCampo(formulario, atributo, html, modo, opciones, valor, antesDeAbrirCalendario = null) {
		const fila = document.createElement('div');
		fila.className = 'fila_formulario';
		fila.id = 'fila_' + atributo;

		const etiqueta = document.createElement('label');
		etiqueta.htmlFor = atributo;
		etiqueta.id = 'label_' + atributo;
		etiqueta.textContent = atributo; // los nombres de atributo no se traducen
		fila.append(etiqueta);

		const tipo = this.tipoControl(html);
		let control;

		if (modo === 'lectura' && tipo !== 'file') {
			control = tipo === 'textarea' ? document.createElement('textarea') : this.createInput(atributo, 'text');
			control.id = atributo;
			control.name = atributo;
			control.readOnly = true;
			control.value = valor ?? '';
		} else if (modo === 'prueba' && tipo !== 'file') {
			control = this.createInput(atributo, 'text');
		} else {
			control = this.crearControl(atributo, html, tipo, opciones);
			this.escribirValor(control, valor);
		}
		control.classList.add('control_formulario');
		fila.append(control);
		if (control.dataset.fecha) {
			// la fila es una rejilla de 2 columnas: el campo y su calendario van juntos
			const grupo = document.createElement('span');
			grupo.className = 'grupo_fecha';
			control.replaceWith(grupo);
			grupo.append(control);
		}

		const spanError = document.createElement('span');
		spanError.id = 'span_error_' + atributo;
		spanError.className = 'span_error';
		const textoError = document.createElement('a');
		textoError.id = 'error_' + atributo;
		textoError.className = 'codigo_error';
		textoError.dataset.codigo = '';
		spanError.append(textoError);
		fila.append(spanError);

		formulario.append(fila);
		if (control.dataset.fecha) {
			// después de colocar la fila: los métodos del calendario buscan sus elementos por id
			this.colocarCalendario(control, html.calendario || {}, antesDeAbrirCalendario);
		}
		return control;
	}

	/**
	 * Deduce el tipo de control a partir de la parte html de la estructura.
	 * @param {Object} html Parte html del atributo
	 * @returns {string} 'textarea', 'select', 'radio', 'checkbox', 'file' u otro type de input
	 */
	tipoControl(html = {}) {
		const tag = (html.tag || 'input').toLowerCase();
		if (tag === 'input') {
			return (html.type || 'text').toLowerCase();
		}
		return tag;
	}

	/**
	 * Crea el control editable de un atributo según su tipo.
	 * @param {string} atributo Nombre del atributo
	 * @param {Object} html Parte html de la estructura
	 * @param {string} tipo Tipo devuelto por tipoControl
	 * @param {Array<{valor:string, texto:string}>} opciones Opciones disponibles
	 * @returns {HTMLElement} Control creado
	 */
	crearControl(atributo, html, tipo, opciones = []) {
		switch (tipo) {
			case 'textarea': {
				const area = document.createElement('textarea');
				area.id = atributo;
				area.name = atributo;
				if (html.rows) { area.rows = html.rows; }
				if (html.columns || html.cols) { area.cols = html.columns || html.cols; }
				return area;
			}
			case 'select': {
				const select = document.createElement('select');
				select.id = atributo;
				select.name = atributo;
				select.multiple = !!html.multiple;
				if (!select.multiple) {
					select.append(new Option('', ''));
				}
				for (const opcion of opciones) {
					select.append(new Option(opcion.texto, opcion.valor));
				}
				return select;
			}
			case 'radio':
			case 'checkbox': {
				if (opciones.length === 0) {
					// control simple (un único radio o checkbox)
					const simple = this.createInput(atributo, tipo);
					simple.value = html.value ?? '1';
					return simple;
				}
				const grupo = document.createElement('div');
				grupo.id = atributo;
				grupo.className = 'grupo_opciones';
				grupo.dataset.tipo = tipo;
				opciones.forEach((opcion, indice) => {
					const etiqueta = document.createElement('label');
					etiqueta.className = 'opcion_grupo';
					const entrada = document.createElement('input');
					entrada.type = tipo;
					entrada.name = atributo;
					entrada.id = atributo + '_' + indice;
					entrada.value = opcion.valor;
					etiqueta.append(entrada, document.createTextNode(' ' + opcion.texto));
					grupo.append(etiqueta);
				});
				return grupo;
			}
			case 'date':
				return this.crearCampoFecha(atributo);
			default: {
				const entrada = this.createInput(atributo, tipo);
				if (html.component_visible_size) { entrada.size = html.component_visible_size; }
				if (tipo === 'file') {
					entrada.multiple = !!html.multiple;
					if (html.accept) { entrada.accept = html.accept; }
				}
				return entrada;
			}
		}
	}

	/**
	 * Crea un campo de fecha que siempre muestra dd/mm/aaaa (el input date nativo muestra el
	 * formato del navegador). Es un input text dd/mm/aaaa con un botón que abre un calendario;
	 * al elegir un día se escribe en dd/mm/aaaa y se lanza change para validarlo.
	 * El botón y el calendario se añaden junto al campo cuando este se coloca en el formulario.
	 * @param {string} atributo Nombre del atributo (id del input text)
	 * @returns {HTMLInputElement} Input text de la fecha
	 */
	crearCampoFecha(atributo) {
		const texto = this.createInput(atributo, 'text');
		texto.size = 10;
		texto.placeholder = 'dd/mm/aaaa';
		texto.dataset.fecha = 'dd/mm/aaaa';
		return texto;
	}

	/**
	 * Añade al lado de un campo de fecha el calendario: un contenedor selector_calendario_ID
	 * (oculto hasta activar_calendario) con el botón boton_calendario_ID y el input date
	 * calendario_ID, que solo se usa para elegir el día (clase selector_fecha de IU.css).
	 * El valor que se valida y se envía es siempre el del campo de texto (dd/mm/aaaa).
	 * Los límites (html.calendario de la estructura) se guardan en data-min y data-max del
	 * calendario: así se pueden cambiar también desde personalized_form_ATRIBUTO.
	 * @param {HTMLInputElement} texto Campo de texto de la fecha
	 * @param {{min:string, max:string}} [config={}] Límites: 'hoy', 'aaaa-mm-dd' o 'dd/mm/aaaa' (vacío = sin límite)
	 * @param {Function|null} [antesDeAbrir=null] Función (calendario) que se ejecuta al abrirlo
	 * @returns {void}
	 */
	colocarCalendario(texto, config = {}, antesDeAbrir = null) {
		const idcampo = texto.id;
		const contenedor = document.createElement('span');
		contenedor.id = 'selector_calendario_' + idcampo;
		contenedor.className = 'calendario oculto';
		const boton = document.createElement('button');
		boton.type = 'button';
		boton.id = 'boton_calendario_' + idcampo;
		boton.className = 'boton_calendario';
		const icono = document.createElement('img');
		icono.src = './iconos/calendario.png';
		icono.alt = '';
		icono.className = 'icono_calendario';
		boton.append(icono);
		boton.addEventListener('click', () => this.abrir_calendario(idcampo));
		const calendario = document.createElement('input');
		calendario.type = 'date';
		calendario.id = 'calendario_' + idcampo;
		calendario.className = 'selector_fecha';
		calendario.tabIndex = -1;
		calendario.dataset.min = config.min || '';
		calendario.dataset.max = config.max || '';
		calendario.addEventListener('change', () => this.elegir_fecha_calendario(idcampo));
		contenedor.append(boton, calendario);
		texto.after(contenedor);
		if (antesDeAbrir) {
			this.antesDeAbrirCalendario[idcampo] = antesDeAbrir;
		} else {
			delete this.antesDeAbrirCalendario[idcampo];
		}
		this.activar_calendario(idcampo);
	}

	// ---------- calendario de los campos de fecha ----------

	/**
	 * dd/mm/aaaa -> aaaa-mm-dd
	 * @param {string} texto fecha d/m/aaaa
	 * @returns {string} fecha aaaa-mm-dd; vacia si no es valida
	 */
	fecha_a_iso(texto){
		let partes = /^([0-9]{1,2})\/([0-9]{1,2})\/([0-9]{4})$/.exec(texto);
		if (partes === null){
			return '';
		}
		let dia = parseInt(partes[1], 10);
		let mes = parseInt(partes[2], 10);
		let anio = parseInt(partes[3], 10);
		let fecha = new Date(anio, mes - 1, dia);
		if (fecha.getFullYear() != anio || fecha.getMonth() != mes - 1 || fecha.getDate() != dia){
			return '';
		}
		return partes[3] + '-' + String(mes).padStart(2,'0') + '-' + String(dia).padStart(2,'0');
	}

	/**
	 * aaaa-mm-dd -> dd/mm/aaaa
	 * @param {string} iso fecha aaaa-mm-dd
	 * @returns {string} fecha dd/mm/aaaa; vacia si no tiene formato aaaa-mm-dd
	 */
	iso_a_fecha(iso){
		let partes = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/.exec(iso);
		return (partes === null) ? '' : partes[3] + '/' + partes[2] + '/' + partes[1];
	}

	/**
	 * Convierte un límite del calendario en fecha aaaa-mm-dd.
	 * @param {string} limite 'hoy', fecha aaaa-mm-dd, fecha dd/mm/aaaa o vacío
	 * @returns {string} fecha aaaa-mm-dd; vacia si no hay límite
	 */
	resolver_limite(limite){
		if (limite === 'hoy'){
			let hoy = new Date();
			return String(hoy.getFullYear()).padStart(4,'0') + '-' + String(hoy.getMonth() + 1).padStart(2,'0') + '-' + String(hoy.getDate()).padStart(2,'0');
		}
		if (/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(limite || '')){
			return limite;
		}
		return this.fecha_a_iso(limite || '');
	}

	/**
	 * muestra el icono del calendario
	 * @param {string} idcampo id del campo de fecha
	 * @returns {void}
	 */
	activar_calendario(idcampo){
		let boton = document.getElementById('boton_calendario_'+idcampo);
		boton.title = (window.traduccion && window.traduccion['text_icono_calendario']) ? window.traduccion['text_icono_calendario'] : '';
		boton.setAttribute('aria-label', boton.title);
		boton.dataset.titulo = 'text_icono_calendario';
		document.getElementById('selector_calendario_'+idcampo).classList.remove('oculto');
	}

	/**
	 * abre el calendario en la fecha del campo, con los límites de data-min y data-max
	 * y, si la clase de la entidad lo personaliza, con sus cambios
	 * @param {string} idcampo id del campo de fecha
	 * @returns {void}
	 */
	abrir_calendario(idcampo){
		let calendario = document.getElementById('calendario_'+idcampo);
		calendario.min = this.resolver_limite(calendario.dataset.min);
		calendario.max = this.resolver_limite(calendario.dataset.max);
		if (typeof this.antesDeAbrirCalendario[idcampo] == 'function'){
			this.antesDeAbrirCalendario[idcampo](calendario);
		}
		calendario.value = this.fecha_a_iso(document.getElementById(idcampo).value);
		if (typeof calendario.showPicker == 'function'){
			calendario.showPicker();
		}
		else{
			calendario.focus();
			calendario.click();
		}
	}

	/**
	 * pasa la fecha elegida al campo y lo valida
	 * @param {string} idcampo id del campo de fecha
	 * @returns {void}
	 */
	elegir_fecha_calendario(idcampo){
		let campo = document.getElementById(idcampo);
		campo.value = this.iso_a_fecha(document.getElementById('calendario_'+idcampo).value);
		campo.dispatchEvent(new Event('blur'));
	}

	/**
	 * Escribe un valor en un control de cualquier tipo. Para grupos y select múltiple
	 * acepta un array o una cadena separada por comas.
	 * @param {HTMLElement} control Control (o contenedor de grupo)
	 * @param {*} valor Valor a escribir
	 * @returns {void}
	 */
	escribirValor(control, valor) {
		if (valor === undefined || valor === null) {
			return;
		}
		const lista = Array.isArray(valor) ? valor.map(String) : String(valor).split(',');
		if (control.classList.contains('grupo_opciones')) {
			control.querySelectorAll('input').forEach((entrada) => {
				entrada.checked = lista.includes(entrada.value);
			});
		} else if (control.tagName === 'SELECT' && control.multiple) {
			Array.from(control.options).forEach((opcion) => {
				opcion.selected = lista.includes(opcion.value);
			});
		} else if (control.type === 'checkbox' || control.type === 'radio') {
			control.checked = lista.includes(control.value);
		} else if (control.type === 'file') {
			// los input file no admiten valor por código (los tests usan escribirFicheroPrueba)
		} else {
			control.value = String(valor);
		}
	}

	/**
	 * Lee el valor de un atributo del formulario sea cual sea su control.
	 *  - grupo o select múltiple: valores marcados separados por comas
	 *  - checkbox/radio simple: su value si está marcado, '' si no
	 *  - file: el nombre del primer fichero ('' si no hay)
	 * @param {string} atributo Id del control
	 * @returns {string} Valor
	 */
	leerValor(atributo) {
		const control = document.getElementById(atributo);
		if (!control) {
			return '';
		}
		if (control.classList.contains('grupo_opciones')) {
			return Array.from(control.querySelectorAll('input:checked')).map((e) => e.value).join(',');
		}
		if (control.tagName === 'SELECT' && control.multiple) {
			return Array.from(control.selectedOptions).map((o) => o.value).join(',');
		}
		if (control.type === 'checkbox' || control.type === 'radio') {
			return control.checked ? control.value : '';
		}
		if (control.type === 'file') {
			return control.files.length > 0 ? control.files[0].name : '';
		}
		return control.value;
	}

	/**
	 * Devuelve los ficheros elegidos en un input file (lista vacía si no es un input file).
	 * @param {string} atributo Id del input file
	 * @returns {FileList|File[]} Ficheros
	 */
	leerFicheros(atributo) {
		const control = document.getElementById(atributo);
		return control && control.type === 'file' ? control.files : [];
	}

	/**
	 * Coloca en un input file un fichero simulado para los tests.
	 * @param {string} atributo Id del input file
	 * @param {{format_name_file:string, type_file:string, max_size_file:number}|null} datos Nombre, tipo y tamaño (null = sin fichero)
	 * @returns {void}
	 */
	escribirFicheroPrueba(atributo, datos) {
		const control = document.getElementById(atributo);
		const transferencia = new DataTransfer();
		if (datos && datos.format_name_file !== undefined) {
			const fichero = new File([new ArrayBuffer(Number(datos.max_size_file) || 0)], datos.format_name_file, { type: datos.type_file || '' });
			transferencia.items.add(fichero);
		}
		control.files = transferencia.files;
	}
}
