/**
 * Estructura de la entidad `accion`: atributos, datos de la BD y validaciones por acción.
 * @type {Object}
 */
const estructura_accion = {

	entity: 'accion',

	attributes: {

		id_accion: {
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
						max_size: [11, 'id_accion_max_size_KO'],
						exp_reg: ['^[0-9]*$', 'id_accion_format_KO']
					}
				}
			}
		},

		nombre_accion: {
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
						min_size: [5, 'nombre_accion_min_size_KO'],
						max_size: [48, 'nombre_accion_max_size_KO'],
						exp_reg: ['^[A-Za-zñÑ]+$', 'nombre_accion_format_KO']
					},
					EDIT: {
						min_size: [5, 'nombre_accion_min_size_KO'],
						max_size: [48, 'nombre_accion_max_size_KO'],
						exp_reg: ['^[A-Za-zñÑ]+$', 'nombre_accion_format_KO']
					},
					SEARCH: {
						max_size: [48, 'nombre_accion_max_size_KO'],
						exp_reg: ['^[A-Za-zñÑ]*$', 'nombre_accion_format_KO']
					}
				}
			}
		},

		descrip_accion: {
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
						min_size: [5, 'descrip_accion_min_size_KO'],
						max_size: [200, 'descrip_accion_max_size_KO'],
						exp_reg: ['^[A-Za-záéíóúÁÉÍÓÚñÑ.,\\-\\s]+$', 'descrip_accion_format_KO']
					},
					EDIT: {
						min_size: [5, 'descrip_accion_min_size_KO'],
						max_size: [200, 'descrip_accion_max_size_KO'],
						exp_reg: ['^[A-Za-záéíóúÁÉÍÓÚñÑ.,\\-\\s]+$', 'descrip_accion_format_KO']
					},
					SEARCH: {
						max_size: [200, 'descrip_accion_max_size_KO'],
						exp_reg: ['^[A-Za-záéíóúÁÉÍÓÚñÑ.,\\-\\s]*$', 'descrip_accion_format_KO']
					}
				}
			}
		}

	}

};
