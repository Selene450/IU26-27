/**
 * Estructura de la entidad `funcionalidad`: atributos, datos de la BD y validaciones por acción.
 * @type {Object}
 */
const estructura_funcionalidad = {

	entity: 'funcionalidad',

	attributes: {

		id_funcionalidad: {
			html: {
				tag: 'input',
				type: 'text',
				component_visible_size: 11
			},
			db: {
				is_pk: true,
				is_autoincrement: true,
				is_null: {
					ADD: true,
					SEARCH: true
				},
				type: 'int'
			},
			rules: {
				validations: {
					SEARCH: {
						max_size: [11, 'id_funcionalidad_max_size_KO'],
						exp_reg: ['^[0-9]*$', 'id_funcionalidad_format_KO']
					}
				}
			}
		},

		nombre_funcionalidad: {
			html: {
				tag: 'input',
				type: 'text',
				component_visible_size: 48
			},
			db: {
				is_null: {
					SEARCH: true
				},
				type: 'string'
			},
			rules: {
				validations: {
					ADD: {
						min_size: [5, 'nombre_funcionalidad_min_size_KO'],
						max_size: [48, 'nombre_funcionalidad_max_size_KO'],
						exp_reg: ['^[A-Za-zñÑ]+$', 'nombre_funcionalidad_format_KO']
					},
					EDIT: {
						min_size: [5, 'nombre_funcionalidad_min_size_KO'],
						max_size: [48, 'nombre_funcionalidad_max_size_KO'],
						exp_reg: ['^[A-Za-zñÑ]+$', 'nombre_funcionalidad_format_KO']
					},
					SEARCH: {
						max_size: [48, 'nombre_funcionalidad_max_size_KO'],
						exp_reg: ['^[A-Za-zñÑ]*$', 'nombre_funcionalidad_format_KO']
					}
				}
			}
		},

		descrip_funcionalidad: {
			html: {
				tag: 'textarea',
				rows: 5,
				columns: 33
			},
			db: {
				is_null: {
					SEARCH: true
				},
				type: 'string'
			},
			rules: {
				validations: {
					ADD: {
						min_size: [5, 'descrip_funcionalidad_min_size_KO'],
						max_size: [200, 'descrip_funcionalidad_max_size_KO'],
						exp_reg: ['^[A-Za-záéíóúÁÉÍÓÚñÑ.,\\-\\s]+$', 'descrip_funcionalidad_format_KO']
					},
					EDIT: {
						min_size: [5, 'descrip_funcionalidad_min_size_KO'],
						max_size: [200, 'descrip_funcionalidad_max_size_KO'],
						exp_reg: ['^[A-Za-záéíóúÁÉÍÓÚñÑ.,\\-\\s]+$', 'descrip_funcionalidad_format_KO']
					},
					SEARCH: {
						max_size: [200, 'descrip_funcionalidad_max_size_KO'],
						exp_reg: ['^[A-Za-záéíóúÁÉÍÓÚñÑ.,\\-\\s]*$', 'descrip_funcionalidad_format_KO']
					}
				}
			}
		}

	}

};
