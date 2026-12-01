/**
 * Estructura de la entidad `rol`: atributos, datos de la BD y validaciones por acción.
 * @type {Object}
 */
const estructura_rol = {

	entity: 'rol',

	attributes: {

		id_rol: {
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
						max_size: [11, 'id_rol_max_size_KO'],
						exp_reg: ['^[0-9]*$', 'id_rol_format_KO']
					}
				}
			}
		},

		rol_name: {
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
						min_size: [5, 'rol_name_min_size_KO'],
						max_size: [48, 'rol_name_max_size_KO'],
						exp_reg: ['^[A-Za-z]+$', 'rol_name_format_KO']
					},
					EDIT: {
						min_size: [5, 'rol_name_min_size_KO'],
						max_size: [48, 'rol_name_max_size_KO'],
						exp_reg: ['^[A-Za-z]+$', 'rol_name_format_KO']
					},
					SEARCH: {
						max_size: [48, 'rol_name_max_size_KO'],
						exp_reg: ['^[A-Za-z]*$', 'rol_name_format_KO']
					}
				}
			}
		},

		rol_description: {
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
						min_size: [5, 'rol_description_min_size_KO'],
						max_size: [200, 'rol_description_max_size_KO'],
						exp_reg: ['^[A-Za-záéíóúüñÁÉÍÓÚÜÑ .,;:!?¡¿\'"()\\-]+$', 'rol_description_format_KO']
					},
					EDIT: {
						min_size: [5, 'rol_description_min_size_KO'],
						max_size: [200, 'rol_description_max_size_KO'],
						exp_reg: ['^[A-Za-záéíóúüñÁÉÍÓÚÜÑ .,;:!?¡¿\'"()\\-]+$', 'rol_description_format_KO']
					},
					SEARCH: {
						max_size: [200, 'rol_description_max_size_KO'],
						exp_reg: ['^[A-Za-záéíóúüñÁÉÍÓÚÜÑ .,;:!?¡¿\'"()\\-]*$', 'rol_description_format_KO']
					}
				}
			}
		}

	}

};
