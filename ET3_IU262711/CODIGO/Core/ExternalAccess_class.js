/**
 * Acceso al back: envía las peticiones de las entidades al servidor.
 */
class ExternalAccess{

	/**
	 * No necesita ninguna configuración.
	 */
	constructor(){

	}

    /**
     * Envía por POST (ajax) una petición al back con los datos de un formulario y/o datos sueltos,
     * añadiendo el controlador (entidad) y la acción a realizar.
     * Si la petición falla, muestra un alert con el estado HTTP y la promesa no se resuelve.
     * @param {string} formulario Id del formulario cuyos campos se envían ('' para no enviar ninguno)
     * @param {string} controlador Nombre de la entidad del back (rol, usuario, persona…)
     * @param {string} action Acción a realizar (ADD, EDIT, DELETE, SEARCH…)
     * @param {Object|null} [datosextra=null] Datos adicionales {clave: valor}, incluyendo arrays y ficheros File
     * @returns {Promise<Object>} Respuesta del back ({ok, code, resource})
     */
    peticionBackGeneral(formulario, controlador, action, datosextra=null){

        var datos;
        
        if (formulario === ''){
            datos = new FormData();
        }
        else{
            var formulario = document.getElementById(formulario);
            datos = new FormData(formulario);
        }
    
        datos.append('controlador', controlador);
        datos.append('action', action);
    
        if (datosextra==null){}
        else{
            for(var clave in datosextra){
                const valor = datosextra[clave];
                if (Array.isArray(valor)) {
                    for (const elemento of valor) {
                        datos.append(clave + '[]', elemento);
                    }
                } else {
                    datos.append(clave, valor);
                }
            }
        }
        
        return new Promise(function(resolve) { 
            $.ajax({
                type :"POST",
                url : "http://193.147.87.202/ET2/index.php",
                data : datos,
                processData : false,
                contentType : false,
            })
            .done(res => {
                resolve(res);
            })
            .fail(res => {
                alert('error : '+res.status);
            })
    
        });
    
    }


}