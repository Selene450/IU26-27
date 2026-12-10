/**
 * Estructura de la entidad `usuario`: atributos, datos de la BD y validaciones por acción.
 * @type {Object}
 */
const estructura_usuario = {

	entity: 'usuario',

	attributes: {

		dni: {
			html: {
				tag: 'input',
				type: 'text',
				component_visible_size: 9
			},
			db: {
				is_pk: true,
				is_null: {
					SEARCH: true
				},
				type: 'string'
			},
			rules: {
				validations: {
					ADD: {
						min_size: [9, 'dni_min_size_KO'],
						max_size: [9, 'dni_max_size_KO'],
						exp_reg: ['^[0-9]{8}[A-Z]$', 'dni_format_KO'],
						personalized: [true, 'dni_personalized_validate_dni_KO']
					},
					SEARCH: {
						max_size: [9, 'dni_max_size_KO'],
						exp_reg: ['^(?:[0-9]{0,9}|[0-9]{1,8}[A-Za-z])$', 'dni_format_KO']
					}
				}
			}
		},

		usuario: {
			html: {
				tag: 'input',
				type: 'text',
				component_visible_size: 45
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
						min_size: [5, 'usuario_min_size_KO'],
						max_size: [45, 'usuario_max_size_KO'],
						exp_reg: ['^[A-Za-z]+$', 'usuario_format_KO']
					},
					EDIT: {
						min_size: [5, 'usuario_min_size_KO'],
						max_size: [45, 'usuario_max_size_KO'],
						exp_reg: ['^[A-Za-z]+$', 'usuario_format_KO']
					},
					SEARCH: {
						max_size: [45, 'usuario_max_size_KO'],
						exp_reg: ['^[A-Za-z]*$', 'usuario_format_KO']
					}
				}
			}
		},

		contrasena: {
			html: {
				tag: 'input',
				type: 'password',
				component_visible_size: 45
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
						min_size: [8, 'contrasena_min_size_KO'],
						max_size: [45, 'contrasena_max_size_KO'],
						exp_reg: ['^[A-Za-z]+$', 'contrasena_format_KO']
					},
					EDIT: {
						min_size: [8, 'contrasena_min_size_KO'],
						max_size: [45, 'contrasena_max_size_KO'],
						exp_reg: ['^[A-Za-z]+$', 'contrasena_format_KO']
					},
					SEARCH: {
						max_size: [45, 'contrasena_max_size_KO'],
						exp_reg: ['^[A-Za-z]*$', 'contrasena_format_KO']
					}
				}
			}
		},

		id_rol: {
			html: {
				tag: 'select',
				// clave foránea: los valores salen de la entidad rol en tiempo de ejecución
				options: []
			},
			db: {
				is_null: {
					SEARCH: true
				},
				type: 'int',
				// opciones del select: registros de rol (valor id_rol, texto rol_name)
				foreign_key: { entity: 'rol', attribute: 'id_rol', show: 'rol_name' }
			},
			rules: {
				validations: {
					// obligatorio en ADD y EDIT: hay que elegir un rol (en SEARCH puede ir vacío)
					ADD: {
						min_size: [1, 'id_rol_min_size_KO']
					},
					EDIT: {
						min_size: [1, 'id_rol_min_size_KO']
					}
				}
			}
		}

	}

};
