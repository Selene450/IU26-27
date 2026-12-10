/**
 * Manipulación de formularios: crear el formulario, su botón de submit y enganchar
 * la validación de cada campo.
 * @extends dom
 */
class dom_form extends dom{

    /**
     * Llama al constructor de dom.
     */
    constructor(){
		super();
    }

	/**
	 * Vacía el contenedor del formulario, pone el título (clave de traducción) y crea el form.
	 * @param {string} claveTitulo Clave de traducción del título (text_titulo_form_ENTIDAD_ACCION)
	 * @param {string} [idcontenedor='contenedor_IU_form'] Contenedor donde se crea el formulario
	 * @returns {HTMLFormElement} Formulario creado (id form_iu)
	 */
	prepararFormulario(claveTitulo, idcontenedor = 'contenedor_IU_form') {
		const titulo = document.getElementById('class_contenido_titulo_form');
		if (titulo) {
			titulo.className = claveTitulo;
			titulo.textContent = claveTitulo;
		}
		const contenedor = document.getElementById(idcontenedor);
		contenedor.innerHTML = '';
		const formulario = document.createElement('form');
		formulario.id = 'form_iu';
		formulario.name = 'form_iu';
		formulario.className = 'formulario';
		formulario.noValidate = true;
		formulario.enctype = 'multipart/form-data';
		contenedor.append(formulario);
		return formulario;
	}

	/**
	 * Añade el botón de submit con el icono de la acción.
	 * @param {HTMLFormElement} formulario Formulario
	 * @param {string} accion Acción (ADD, EDIT, DELETE, SEARCH)
	 * @returns {void}
	 */
	colocarBotonSubmit(formulario, accion) {
		const div = document.createElement('div');
		div.id = 'div_boton';
		const boton = document.createElement('button');
		boton.id = 'submit_button';
		boton.type = 'submit';
		const icono = document.createElement('img');
		icono.src = './iconos/' + accion + '.png';
		icono.className = 'text_icono_' + accion;
		boton.append(icono);
		div.append(boton);
		formulario.append(div);
	}

	/**
	 * Engancha la validación de un campo al evento adecuado:
	 * blur para input de texto y textarea, change para el resto (radio, checkbox, file).
	 * Los campos de fecha y los select validan con los dos: el select, al elegir una opción y
	 * también al salir de él sin elegir nada (así un select obligatorio vacío muestra el error
	 * en ese momento y no solo al enviar el formulario).
	 * @param {HTMLElement} control Control del campo
	 * @param {Function} validar Función que valida el campo
	 * @returns {void}
	 */
	engancharValidacion(control, validar) {
		if (control.dataset.fecha || control.tagName === 'SELECT') {
			control.addEventListener('blur', validar);
			control.addEventListener('change', validar);
			return;
		}
		const usaBlur = (control.tagName === 'INPUT' && !['file', 'checkbox', 'radio'].includes(control.type)) || control.tagName === 'TEXTAREA';
		control.addEventListener(usaBlur ? 'blur' : 'change', validar);
	}
}