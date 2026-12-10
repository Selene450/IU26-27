/**
 * Estructura de la entidad `persona`: atributos, datos de la BD y validaciones por acción.
 * La fecha de nacimiento es un campo de fecha (type date) que se valida y se envía como texto `dd/mm/aaaa`.
 * @type {Object}
 */
const estructura_persona = {

	entity: 'persona',

	// columnas visibles al cargar la tabla (el resto se pueden mostrar con el selector de columnas)
	visible_columns: ['dni', 'nombre_persona', 'foto_persona'],

	attributes: {

		dni: {
			html: {
				tag: 'select',
				// clave foránea: los valores salen de la entidad usuario en tiempo de ejecución
				options: []
			},
			db: {
				is_pk: true,
				is_null: {
					SEARCH: true
				},
				type: 'string',
				// opciones del select: dni de los usuarios; unused: en ADD, solo los que aún no son persona
				foreign_key: { entity: 'usuario', attribute: 'dni', show: 'dni', unused: true }
			},
			rules: {
				validations: {
					ADD: {
						personalized: [true, 'dni_persona_ocupado_KO']
					}
				}
			}
		},

		nombre_persona: {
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
						min_size: [2, 'nombre_persona_min_size_KO'],
						max_size: [45, 'nombre_persona_max_size_KO'],
						exp_reg: ["^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]+$", 'nombre_persona_format_KO']
					},
					EDIT: {
						min_size: [2, 'nombre_persona_min_size_KO'],
						max_size: [45, 'nombre_persona_max_size_KO'],
						exp_reg: ["^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]+$", 'nombre_persona_format_KO']
					},
					SEARCH: {
						max_size: [45, 'nombre_persona_max_size_KO'],
						exp_reg: ["^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]*$", 'nombre_persona_format_KO']
					}
				}
			}
		},

		apellidos_persona: {
			html: {
				tag: 'input',
				type: 'text',
				component_visible_size: 100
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
						min_size: [3, 'apellidos_persona_min_size_KO'],
						max_size: [100, 'apellidos_persona_max_size_KO'],
						exp_reg: ["^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]+$", 'apellidos_persona_format_KO']
					},
					EDIT: {
						min_size: [3, 'apellidos_persona_min_size_KO'],
						max_size: [100, 'apellidos_persona_max_size_KO'],
						exp_reg: ["^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]+$", 'apellidos_persona_format_KO']
					},
					SEARCH: {
						max_size: [100, 'apellidos_persona_max_size_KO'],
						exp_reg: ["^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ .'-]*$", 'apellidos_persona_format_KO']
					}
				}
			}
		},

		fechaNacimiento_persona: {
			html: {
				tag: 'input',
				// campo de fecha: se escribe y se muestra como dd/mm/aaaa y lleva calendario
				type: 'date',
				component_visible_size: 10
			},
			db: {
				is_null: {
					SEARCH: true
				},
				// se guarda y se envía como cadena dd/mm/aaaa
				type: 'string'
			},
			rules: {
				validations: {
					ADD: {
						min_size: [10, 'fechaNacimiento_persona_min_size_KO'],
						max_size: [10, 'fechaNacimiento_persona_max_size_KO'],
						exp_reg: ['^(0[1-9]|[12][0-9]|3[01])\\/(0[1-9]|1[0-2])\\/[0-9]{4}$', 'fechaNacimiento_persona_format_KO'],
						personalized: [true, 'fechaNacimiento_persona_personalized_KO']
					},
					EDIT: {
						min_size: [10, 'fechaNacimiento_persona_min_size_KO'],
						max_size: [10, 'fechaNacimiento_persona_max_size_KO'],
						exp_reg: ['^(0[1-9]|[12][0-9]|3[01])\\/(0[1-9]|1[0-2])\\/[0-9]{4}$', 'fechaNacimiento_persona_format_KO'],
						personalized: [true, 'fechaNacimiento_persona_personalized_KO']
					},
					SEARCH: {
						max_size: [10, 'fechaNacimiento_persona_max_size_KO'],
						exp_reg: ['^((0[1-9]|[12][0-9]|3[01])\\/(0[1-9]|1[0-2])\\/[0-9]{4})?$', 'fechaNacimiento_persona_format_KO'],
						personalized: [true, 'fechaNacimiento_persona_personalized_KO']
					}
				}
			}
		},

		direccion_persona: {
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
						min_size: [10, 'direccion_persona_min_size_KO'],
						max_size: [200, 'direccion_persona_max_size_KO'],
						exp_reg: ['^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ .;,\\-/]+$', 'direccion_persona_format_KO']
					},
					EDIT: {
						min_size: [10, 'direccion_persona_min_size_KO'],
						max_size: [200, 'direccion_persona_max_size_KO'],
						exp_reg: ['^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ .;,\\-/]+$', 'direccion_persona_format_KO']
					},
					SEARCH: {
						max_size: [200, 'direccion_persona_max_size_KO'],
						exp_reg: ['^[A-Za-z0-9ÁÉÍÓÚÜÑáéíóúüñ .;,\\-/]*$', 'direccion_persona_format_KO']
					}
				}
			}
		},

		telefono_persona: {
			html: {
				tag: 'input',
				type: 'text',
				component_visible_size: 9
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
						min_size: [9, 'telefono_persona_min_size_KO'],
						max_size: [9, 'telefono_persona_max_size_KO'],
						exp_reg: ['^[0-9]{9}$', 'telefono_persona_format_KO'],
						personalized: [true, 'telefono_persona_personalized_KO']
					},
					EDIT: {
						min_size: [9, 'telefono_persona_min_size_KO'],
						max_size: [9, 'telefono_persona_max_size_KO'],
						exp_reg: ['^[0-9]{9}$', 'telefono_persona_format_KO'],
						personalized: [true, 'telefono_persona_personalized_KO']
					},
					SEARCH: {
						max_size: [9, 'telefono_persona_max_size_KO'],
						exp_reg: ['^[0-9]{0,9}$', 'telefono_persona_format_KO']
					}
				}
			}
		},

		email_persona: {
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
						min_size: [5, 'email_persona_min_size_KO'],
						max_size: [45, 'email_persona_max_size_KO'],
						exp_reg: ["^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$", 'email_persona_format_KO']
					},
					EDIT: {
						min_size: [5, 'email_persona_min_size_KO'],
						max_size: [45, 'email_persona_max_size_KO'],
						exp_reg: ["^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)+$", 'email_persona_format_KO']
					},
					SEARCH: {
						max_size: [45, 'email_persona_max_size_KO']
					}
				}
			}
		},

		foto_persona: {
			html: {
				tag: 'input',
				type: 'text',
				component_visible_size: 20,
				// en la tabla se muestra como enlace a esta ruta + nombre del fichero
				link: 'http://193.147.87.202/ET2/filesuploaded/files_foto_persona/'
			},
			db: {
				is_null: {
					SEARCH: true
				},
				type: 'string'
			},
			rules: {
				validations: {
					SEARCH: {
						max_size: [20, 'foto_persona_max_size_KO']
					}
				}
			}
		},

		nuevo_foto_persona: {
			html: {
				tag: 'input',
				type: 'file',
				multiple: false
			},
			db: {
				// campo de subida: no es columna; el back guarda el nombre en foto_persona
				is_null: {
					EDIT: true,
					SEARCH: true
				},
				type: 'string'
			},
			rules: {
				validations: {
					// personalized va la primera para que la longitud del nombre (códigos propios
					// nuevo_foto_persona_min_name_file_KO / _max_name_file_KO) se compruebe antes que el formato
					ADD: {
						personalized: [true, 'nuevo_foto_persona_personalized_KO'],
						exist_file: [true, 'nuevo_foto_persona_exist_file_KO'],
						format_name_file: [{max_size_file: 2000000}, {type_file: 'image/jpeg'}, {format_name_file: '^[a-zA-Z]{3,15}\\.(jpg|jpeg)$'}, 'nuevo_foto_persona_format_name_file_KO'],
						max_size_file: [{max_size_file: 2000000}, {type_file: 'image/jpeg'}, {format_name_file: '^[a-zA-Z]{3,15}\\.(jpg|jpeg)$'}, 'nuevo_foto_persona_max_size_file_KO'],
						type_file: [{max_size_file: 2000000}, {type_file: 'image/jpeg'}, {format_name_file: '^[a-zA-Z]{3,15}\\.(jpg|jpeg)$'}, 'nuevo_foto_persona_type_file_KO']
					},
					EDIT: {
						personalized: [true, 'nuevo_foto_persona_personalized_KO'],
						format_name_file: [{max_size_file: 2000000}, {type_file: 'image/jpeg'}, {format_name_file: '^[a-zA-Z]{3,15}\\.(jpg|jpeg)$'}, 'nuevo_foto_persona_format_name_file_KO'],
						max_size_file: [{max_size_file: 2000000}, {type_file: 'image/jpeg'}, {format_name_file: '^[a-zA-Z]{3,15}\\.(jpg|jpeg)$'}, 'nuevo_foto_persona_max_size_file_KO'],
						type_file: [{max_size_file: 2000000}, {type_file: 'image/jpeg'}, {format_name_file: '^[a-zA-Z]{3,15}\\.(jpg|jpeg)$'}, 'nuevo_foto_persona_type_file_KO']
					}
				}
			}
		}

	}

};
