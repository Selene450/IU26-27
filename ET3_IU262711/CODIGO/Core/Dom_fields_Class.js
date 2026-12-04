class dom_fields extends dom_form{

    constructor(){
		super();
    }

/**
	 * crea un elemento del DOM y lo devuelve
	 * 
	 * @param {string} contenedor componente donde esta colocado o debe colocarse el elemento a tratar
	 * @param {string} tag html a crear
	 * @param {string} tipo del tag si corresponde 
	 * @param {string} nombrecampo name e id del tag html a crear
	 * @param {object} valores objeto con los valores a colocar en el tad
	 * @param {object} extra objeto opcional con los valores que se consideren necesarios para crear o manipular
	 *  objetos hmtl
	 * @returns void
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
	 * @name createInput
	 * @param {string} nombre nombre el elemento input, se usa tambien como id 
	 * @param {string} tipo del input
	 * @returns elemento input creado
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
	 * @name fillElementValue
	 * @param {object} elemento se le pasa el objeto del DOM 
	 * @param {string} valor valor a colocar en el objeto DOM
	 */

	fillElementValue(elemento, valor){
		elemento.setAttribute('value', valor);
	}

	/**
	 * Rellena el valor de un objeto file para ponerselo a un elemento DOM input file
	 * @name fillElementFile
	 * @param {*} elemento elemento input file DOM
	 * @param {*} valores del fichero que se incluye en el elemento.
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

	/* ================================================================== */
	/* Métodos usados por AbstractEntidad, Gestor y Test_entidad (ET3)     */
	/* ================================================================== */

	/**
	 * Muestra un elemento: le quita la clase 'oculto' y el display en línea.
	 * Si aun así el CSS lo deja oculto, lo pone en block con show_element.
	 * @param {string} id id del elemento
	 * @returns {void}
	 */
	mostrar(id) {
		const elemento = document.getElementById(id);
		if (!elemento) { return; }
		elemento.classList.remove('oculto');
		elemento.style.display = '';
		if (getComputedStyle(elemento).display === 'none') {
			this.show_element(id);
		}
	}

	/**
	 * Oculta un elemento (clase 'oculto' y display none con hide_element).
	 * @param {string} id id del elemento
	 * @returns {void}
	 */
	ocultar(id) {
		const elemento = document.getElementById(id);
		if (!elemento) { return; }
		elemento.classList.add('oculto');
		this.hide_element(id);
	}

	/**
	 * Abre el modal de error con un código de error (clave de traducción).
	 * Si se pasan parámetros, sustituyen {0}, {1}… en el texto traducido.
	 * @param {string} codigo Código de error / clave de traducción
	 * @param {Array<string>} [parametros=[]] Valores para {0}, {1}…
	 * @returns {void}
	 */
	abrirModalError(codigo, parametros = []) {
		const mensaje = document.getElementById('error_action_msg');
		let texto = String(window.traduccion?.[codigo] ?? codigo);
		parametros.forEach((valor, i) => { texto = texto.replaceAll('{' + i + '}', valor); });
		// sin parámetros se deja la clase para que setLang lo traduzca al cambiar de idioma
		mensaje.className = parametros.length === 0 ? codigo : '';
		mensaje.textContent = texto;
		this.mostrar('modal_action_overlay');
		this.mostrar('error_action_modal');
	}

	/**
	 * Tipo de control de un atributo a partir de su definición html de la estructura.
	 * @param {Object} html Definición html ({tag, type, …})
	 * @returns {string} 'select', 'textarea' o el type del input ('text', 'file', 'date'…)
	 */
	tipoControl(html = {}) {
		const tag = String(html.tag || 'input').toLowerCase();
		if (tag === 'select' || tag === 'textarea') {
			return tag;
		}
		return String(html.type || 'text').toLowerCase();
	}

	/**
	 * Valor actual de un campo del formulario (en un select múltiple, valores separados por comas).
	 * @param {string} id id del campo
	 * @returns {string} Valor ('' si el campo no existe)
	 */
	leerValor(id) {
		const elemento = document.getElementById(id);
		if (!elemento) { return ''; }
		if (elemento.tagName === 'SELECT' && elemento.multiple) {
			return [...elemento.selectedOptions].map((o) => o.value).join(',');
		}
		return elemento.value ?? '';
	}

	/**
	 * Ficheros seleccionados en un input file.
	 * @param {string} id id del input file
	 * @returns {File[]} Ficheros (vacío si no hay o no existe)
	 */
	leerFicheros(id) {
		const elemento = document.getElementById(id);
		return elemento && elemento.files ? [...elemento.files] : [];
	}

	/**
	 * Coloca en un input file un fichero de prueba (usa fillElementFile).
	 * @param {string} id id del input file
	 * @param {{format_name_file:string, type_file:string, max_size_file:number}|null} valor Fichero o null para vaciarlo
	 * @returns {void}
	 */
	escribirFicheroPrueba(id, valor) {
		const elemento = document.getElementById(id);
		if (!elemento) { return; }
		this.fillElementFile(elemento, valor ? { [id]: valor } : {});
	}

	/**
	 * Vacía el contenedor y muestra el mensaje de que no hay resultados.
	 * @param {string} idcontenedor id del contenedor de la tabla
	 * @returns {void}
	 */
	mostrarSinResultados(idcontenedor) {
		this.vaciarDiv(idcontenedor);
		const aviso = document.createElement('p');
		aviso.className = 'RECORDSET_VACIO';
		aviso.textContent = 'RECORDSET_VACIO';
		this.colocarelemento(aviso, idcontenedor);
		this.mostrar(idcontenedor);
	}

	/**
	 * Crea la tabla de datos con un icono por acción en cada fila.
	 * Las celdas llevan las clases tabla-th-COLUMNA / tabla-td-COLUMNA que usa mostrarocultarcolumnas.
	 * @param {string} idcontenedor id del contenedor
	 * @param {string[]} columnas Columnas a pintar
	 * @param {Array<Object>} filas Valores a mostrar por columna (HTML ya escapado)
	 * @param {Array<Object>} datos Tuplas originales (se pasan al manejador de cada acción)
	 * @param {Array<{accion:string, manejador:Function}>} acciones Iconos de acción por fila
	 * @returns {void}
	 */
	crearTabla(idcontenedor, columnas, filas, datos, acciones) {
		this.vaciarDiv(idcontenedor);
		const tabla = document.createElement('table');
		tabla.id = 'tabla_datos_entidad';
		tabla.className = 'tabla_datos';

		const filaCabecera = document.createElement('tr');
		for (const columna of columnas) {
			const th = document.createElement('th');
			th.className = columna + ' tabla-th-' + columna;
			th.textContent = columna;
			filaCabecera.append(th);
		}
		for (const { accion } of acciones) {
			const th = document.createElement('th');
			th.className = 'text_columna_' + accion;
			filaCabecera.append(th);
		}
		const thead = document.createElement('thead');
		thead.append(filaCabecera);

		const tbody = document.createElement('tbody');
		filas.forEach((fila, i) => {
			const tr = document.createElement('tr');
			for (const columna of columnas) {
				const td = document.createElement('td');
				td.className = 'tabla-td-' + columna;
				td.innerHTML = fila[columna] ?? '';
				tr.append(td);
			}
			for (const { accion, manejador } of acciones) {
				const td = document.createElement('td');
				const icono = document.createElement('img');
				icono.src = './iconos/' + accion + '.png';
				icono.className = 'icono text_icono_' + accion;
				icono.addEventListener('click', () => manejador(datos[i]));
				td.append(icono);
				tr.append(td);
			}
			tbody.append(tr);
		});

		tabla.append(thead, tbody);
		this.colocarelemento(tabla, idcontenedor);
		this.mostrar(idcontenedor);
	}

	/**
	 * Rellena el select #seleccioncolumnas. Cada clic en una opción la marca/desmarca
	 * y llama a alCambiar con las columnas seleccionadas.
	 * @param {string[]} columnas Todas las columnas
	 * @param {string[]} columnasamostrar Columnas visibles
	 * @param {Function} alCambiar (seleccion: string[]) => void
	 * @returns {void}
	 */
	crearSelectorColumnas(columnas, columnasamostrar, alCambiar) {
		const select = document.getElementById('seleccioncolumnas');
		select.innerHTML = '';
		const seleccion = () => [...select.options].filter((o) => o.selected).map((o) => o.value);
		for (const columna of columnas) {
			const opcion = document.createElement('option');
			opcion.value = columna;
			opcion.className = columna;
			opcion.textContent = columna;
			opcion.selected = columnasamostrar.includes(columna);
			opcion.addEventListener('mousedown', (evento) => {
				evento.preventDefault();
				opcion.selected = !opcion.selected;
				alCambiar(seleccion());
			});
			select.append(opcion);
		}
		select.onchange = () => alCambiar(seleccion());
	}

	/**
	 * Muestra solo las columnas seleccionadas (usa mostrarocultarcolumnas).
	 * @param {string[]} columnas Todas las columnas
	 * @param {string[]} columnasamostrar Columnas visibles
	 * @returns {void}
	 */
	aplicarColumnasVisibles(columnas, columnasamostrar) {
		if (document.querySelector('#IU_manage_table table')) {
			this.mostrarocultarcolumnas(columnasamostrar, columnas);
		}
	}

	/**
	 * Vacía el contenedor del formulario, pone el título y crea un form#form_iu vacío.
	 * @param {string} claveTitulo Clave de traducción del título
	 * @returns {HTMLFormElement} Formulario creado
	 */
	prepararFormulario(claveTitulo) {
		document.getElementById('class_contenido_titulo_form').className = claveTitulo;
		document.getElementById('class_contenido_titulo_form').textContent = claveTitulo;
		this.vaciarDiv('contenedor_IU_form');
		const formulario = document.createElement('form');
		formulario.id = 'form_iu';
		formulario.className = 'formulario';
		formulario.noValidate = true;
		this.colocarelemento(formulario, 'contenedor_IU_form');
		return formulario;
	}

	/**
	 * Crea un campo del formulario: label, control y span de error (span_error_X / error_X,
	 * los que usan mostrar_error_campo y mostrar_exito_campo).
	 * @param {HTMLFormElement} formulario Formulario
	 * @param {string} atributo Nombre del atributo (id y name del control)
	 * @param {Object} html Definición html de la estructura
	 * @param {'editable'|'lectura'|'prueba'} modo Modo del campo ('prueba': input text para los tests)
	 * @param {Array<{valor:string, texto:string}>} opciones Opciones si es un select
	 * @param {*} valor Valor inicial (null = vacío)
	 * @returns {HTMLElement} Control creado
	 */
	crearCampo(formulario, atributo, html, modo, opciones, valor) {
		let tipo = this.tipoControl(html);
		if (modo === 'prueba' && tipo !== 'file') {
			tipo = 'text';
		}

		const contenedor = document.createElement('div');
		contenedor.className = 'campo_form';
		const label = document.createElement('label');
		label.htmlFor = atributo;
		label.className = 'label_' + atributo;
		label.textContent = atributo;

		let control;
		switch (tipo) {
			case 'select':
				control = document.createElement('select');
				control.multiple = !!html.multiple;
				if (!control.multiple) {
					control.append(new Option('', ''));
				}
				for (const opcion of opciones || []) {
					control.append(new Option(opcion.texto, opcion.valor));
				}
				break;
			case 'textarea':
				control = document.createElement('textarea');
				if (html.rows) { control.rows = html.rows; }
				if (html.columns) { control.cols = html.columns; }
				break;
			case 'file':
				control = this.createInput(atributo, 'file');
				break;
			case 'date':
				// las fechas se escriben y se envían como dd/mm/aaaa
				control = this.createInput(atributo, 'text');
				control.placeholder = 'dd/mm/aaaa';
				break;
			default:
				control = this.createInput(atributo, tipo);
				break;
		}
		control.id = atributo;
		control.name = atributo;
		if (html.component_visible_size && control.tagName === 'INPUT') {
			control.size = html.component_visible_size;
		}

		if (valor !== null && valor !== undefined && tipo !== 'file') {
			if (control.tagName === 'SELECT') {
				const valores = String(valor).split(',');
				// si el valor no está entre las opciones (p. ej. campo de solo lectura sin opciones cargadas) se añade
				for (const v of valores) {
					if (v !== '' && ![...control.options].some((o) => o.value === v)) {
						control.append(new Option(v, v));
					}
				}
				for (const opcion of control.options) {
					opcion.selected = valores.includes(opcion.value);
				}
			} else {
				control.value = valor;
			}
		}
		if (modo === 'lectura') {
			if (control.tagName === 'SELECT') {
				control.disabled = true;
			} else {
				control.readOnly = true;
			}
		}

		const spanError = document.createElement('span');
		spanError.id = 'span_error_' + atributo;
		spanError.style.display = 'none';
		const error = document.createElement('a');
		error.id = 'error_' + atributo;
		spanError.append(error);

		contenedor.append(label, control, spanError);
		formulario.append(contenedor);
		return control;
	}

	/**
	 * Engancha la validación de un campo: blur en los input (salvo file) y change en el resto,
	 * igual que colocarvalidaciones.
	 * @param {HTMLElement} control Control del formulario
	 * @param {Function} validar Función de validación
	 * @returns {void}
	 */
	engancharValidacion(control, validar) {
		const evento = (control.tagName === 'INPUT' && control.type !== 'file') ? 'blur' : 'change';
		control.addEventListener(evento, validar);
	}

	/**
	 * Coloca el botón de submit con el icono de la acción (usa colocarboton).
	 * @param {HTMLFormElement} formulario Formulario (debe ser form#form_iu)
	 * @param {string} accion Acción
	 * @returns {void}
	 */
	colocarBotonSubmit(formulario, accion) {
		this.colocarboton(accion);
		const icono = formulario.querySelector('#submit_button img');
		if (icono) {
			icono.className = 'icono text_icono_' + accion;
		}
	}

	/**
	 * Marca un campo como erróneo con el código de error (borde rojo y mensaje).
	 * A diferencia de mostrar_error_campo, sustituye el código anterior en vez de acumularlo
	 * y no mueve el foco (la usan también los tests).
	 * @param {string} id id del campo
	 * @param {string} codigo Código de error
	 * @returns {void}
	 */
	marcarError(id, codigo) {
		const span = document.getElementById('span_error_' + id);
		const error = document.getElementById('error_' + id);
		if (!span || !error) { return; }
		error.className = codigo;
		error.textContent = window.traduccion?.[codigo] ?? codigo;
		span.style.display = 'inline';
		document.getElementById(id).style.borderBlockColor = 'red';
	}

	/**
	 * Marca un campo como correcto (usa mostrar_exito_campo).
	 * @param {string} id id del campo
	 * @returns {void}
	 */
	marcarExito(id) {
		if (!document.getElementById('span_error_' + id) || !document.getElementById('error_' + id)) { return; }
		this.mostrar_exito_campo(id);
		document.getElementById('error_' + id).removeAttribute('class');
	}

}
