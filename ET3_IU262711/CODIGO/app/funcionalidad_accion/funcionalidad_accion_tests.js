/**
 * Definiciones de test de `funcionalidad_accion`. Fila: [entidad, campo, tipo de campo, id, descripción, test, acción, código de error o `true`, mensaje mostrado].
 * @type {Array<Array<string|number|boolean>>}
 */
var funcionalidad_accion_def_tests = [
    ['funcionalidad_accion', 'id_funcionalidad', 'select', 1, 'Sin id_funcionalidad elegido (ADD)', 'min_size', 'ADD', 'id_funcionalidad_min_size_KO', 'Hay que elegir id_funcionalidad'],
	['funcionalidad_accion', 'id_funcionalidad', 'select', 2, 'id_funcionalidad elegido (ADD)', 'min_size', 'ADD', true, 'Correcto'],
	['funcionalidad_accion', 'id_accion', 'select', 3, 'Sin id_accion elegido (ADD)', 'min_size', 'ADD', 'id_accion_min_size_KO', 'Hay que elegir id_accion'],
	['funcionalidad_accion', 'id_accion', 'select', 4, 'id_accion elegido (ADD)', 'min_size', 'ADD', true, 'Correcto']
];

/**
 * Pruebas de `funcionalidad_accion`. Fila: [entidad, campo, id de la definición, id de la prueba, acción, datos de entrada, resultado esperado].
 * @type {Array<Array<string|number|boolean|Object>>}
 */
var funcionalidad_accion_pruebas = [
    ['funcionalidad_accion', 'id_funcionalidad', 1, 1, 'ADD', {id_funcionalidad: ''}, 'id_funcionalidad_min_size_KO'],
	['funcionalidad_accion', 'id_funcionalidad', 2, 2, 'ADD', {id_funcionalidad: '1'}, true],
	['funcionalidad_accion', 'id_accion', 3, 3, 'ADD', {id_accion: ''}, 'id_accion_min_size_KO'],
	['funcionalidad_accion', 'id_accion', 4, 4, 'ADD', {id_accion: '1'}, true]
];
