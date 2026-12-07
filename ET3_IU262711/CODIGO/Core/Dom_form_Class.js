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
	 * Coloca en el formulario para cada elemento de entrada un evento (dependiente
	 * del tipo de elemento) al cual enlaza la validacion de ese campo para la accion
	 * que se le indica
	 * 
	 * @param {String} idform id del formulario
	 * @param {String} accion  accion a realizar en el formulario
	 * @returns {void}
	 */
	colocarvalidaciones(idform, accion){
		
		let evento;
		//obtener campos del formulario
        	let campos = document.forms[idform].elements;
        	//recorrer todos los campos
        	for (let i=0;i<campos.length;i++) {
			if ((document.getElementById(campos[i].id).tagName == 'INPUT') && 
				(document.getElementById(campos[i].id).type !== 'file')){
		                evento = 'onblur';
			}
			else{
				evento = 'onchange';
			}
			
			if (document.getElementById(campos[i].id).type == 'submit'){}
			else{
				document.getElementById(campos[i].id).setAttribute (evento,'entidad.'+accion+'_'+campos[i].id+'_validation'+'();');
			}		        
		}
	}

	/**
	 * Construye un boton de submit con el icono correspondiente 
	 * 
	 * @param {String} accion accion a realizar
	 * @returns {void}
	 */
	colocarboton(accion){

		let divboton = document.createElement('div');
		divboton.id = 'div_boton';
		//divboton.stype.display = 'block';
		document.getElementById('form_iu').append(divboton);
		let boton = document.createElement('button');
		boton.id = 'submit_button';
		boton.type = 'submit';
		let img = document.createElement('img');
		img.src = './iconos/'+accion+'.png';
		boton.append(img);
		document.getElementById('div_boton').append(boton);

	}

	/**
	 * rellena cada elemento del formulario con el valor que viene en la fila
	 * 
	 * @param {Object} parametros el objeto con la información de la fila
	 * trae por cada atributo su id y su valor
	 * @returns {void}
	 */
	rellenarvaloresform(parametros){
		
		//obtener campos del formulario
        	let campos = document.forms['form_iu'].elements;
        	//recorrer todos los campos
        	for (let i=0;i<campos.length;i++) {
				switch (document.getElementById(campos[i].id).type){
					case 'file':
						break;
					case 'submit':
						break;
					case 'textarea':
						document.getElementById(campos[i].id).innerHTML = parametros[campos[i].id];
					default:
						document.getElementById(campos[i].id).value = parametros[campos[i].id];
				}
        	}
	}

	/**
	 * Pone de solo lectura todos los elementos de un formulario.
	 * @param {String} idform id del formulario en donde se van a colocar todos sus elementos a readlonly true
	 * @returns {void}
	 */
	colocartodosreadonly(idform){
		let campos = document.forms[idform].elements;
        //recorrer todos los campos
        for (let i=0;i<campos.length;i++) {
			document.getElementById(campos[i].id).setAttribute('readonly',true);
		}
	}

	/**
	 * Traduce el resultado de una validación de submit a booleano.
	 * @param {boolean|Object} value true si es correcto u objeto con los errores si no
	 * @returns {boolean} true si value es true; false si es un objeto
	 */
	validarsubmit(value){
		if (typeof value === 'object') {return false} else {return true};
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
	 * blur para input de texto y textarea, change para el resto (select, radio, checkbox, file).
	 * Los campos de fecha validan con los dos (al escribir y al elegir en el calendario).
	 * @param {HTMLElement} control Control del campo
	 * @param {Function} validar Función que valida el campo
	 * @returns {void}
	 */
	engancharValidacion(control, validar) {
		if (control.dataset.fecha) {
			control.addEventListener('blur', validar);
			control.addEventListener('change', validar);
			return;
		}
		const usaBlur = (control.tagName === 'INPUT' && !['file', 'checkbox', 'radio'].includes(control.type)) || control.tagName === 'TEXTAREA';
		control.addEventListener(usaBlur ? 'blur' : 'change', validar);
	}
}