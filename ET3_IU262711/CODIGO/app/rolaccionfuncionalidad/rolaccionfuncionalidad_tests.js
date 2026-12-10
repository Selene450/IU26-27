/**
 * Definiciones de test de `rolaccionfuncionalidad`. Fila: [entidad, campo, tipo de campo, id, descripción, test, acción, código de error o `true`, mensaje mostrado].
 * @type {Array<Array<string|number|boolean>>}
 */
var rolaccionfuncionalidad_def_tests = [
    ['rolaccionfuncionalidad', 'id_funcionalidad', 'select', 1, 'Sin id_funcionalidad elegido (ADD)', 'min_size', 'ADD', 'id_funcionalidad_min_size_KO', 'Hay que elegir id_funcionalidad'],
	['rolaccionfuncionalidad', 'id_funcionalidad', 'select', 2, 'id_funcionalidad elegido (ADD)', 'min_size', 'ADD', true, 'Correcto'],
	['rolaccionfuncionalidad', 'id_accion', 'select', 3, 'Sin id_accion elegido (ADD)', 'min_size', 'ADD', 'id_accion_min_size_KO', 'Hay que elegir id_accion'],
	['rolaccionfuncionalidad', 'id_accion', 'select', 4, 'id_accion elegido (ADD)', 'min_size', 'ADD', true, 'Correcto'],
    ['rolaccionfuncionalidad', 'id_rol', 'select', 5, 'Sin id_rol elegido (ADD)', 'min_size', 'ADD', 'id_rol_min_size_KO', 'Hay que elegir id_rol'],
    ['rolaccionfuncionalidad', 'id_rol', 'select', 6, 'id_rol elegido (ADD)', 'min_size', 'ADD', true, 'Correcto']
];

/**
 * Pruebas de `rolaccionfuncionalidad`. Fila: [entidad, campo, id de la definición, id de la prueba, acción, datos de entrada, resultado esperado].
 * @type {Array<Array<string|number|boolean|Object>>}
 */
var rolaccionfuncionalidad_pruebas = [
    ['rolaccionfuncionalidad', 'id_funcionalidad', 1, 1, 'ADD', {id_funcionalidad: ''}, 'id_funcionalidad_min_size_KO'],
	['rolaccionfuncionalidad', 'id_funcionalidad', 2, 2, 'ADD', {id_funcionalidad: '1'}, true],
	['rolaccionfuncionalidad', 'id_accion', 3, 3, 'ADD', {id_accion: ''}, 'id_accion_min_size_KO'],
	['rolaccionfuncionalidad', 'id_accion', 4, 4, 'ADD', {id_accion: '1'}, true],
    ['rolaccionfuncionalidad', 'id_rol', 5, 5, 'ADD', {id_rol: ''}, 'id_rol_min_size_KO'],
    ['rolaccionfuncionalidad', 'id_rol', 6, 6, 'ADD', {id_rol: '1'}, true]
];
