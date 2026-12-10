/**
 * Estructura de la entidad débil `funcionalidad_accion`: relación entre funcionalidades y acciones.
 * @type {Object}
 */
const estructura_funcionalidad_accion = {
  entity: "funcionalidad_accion",

  attributes: {
    id_funcionalidad: {
      html: {
        tag: "select",
        // clave foránea de funcionalidad: se declara en la clase (personalized_claves_foraneas)
        options: [],
      },
      db: {
        is_pk: true,
        is_null: {
          SEARCH: true,
        },
        type: "int"
      },
      rules: {
        validations: {
          ADD: {
            min_size: [1, "id_funcionalidad_min_size_KO"],
          },
        },
      },
    },

    id_accion: {
      html: {
        tag: "select",
        // clave foránea de accion: se declara en la clase (personalized_claves_foraneas)
        options: [],
      },
      db: {
        is_pk: true,
        is_null: {
          SEARCH: true,
        },
        type: "int"
      },
      rules: {
        validations: {
          ADD: {
            min_size: [1, "id_accion_min_size_KO"],
          },
        },
      },
    },
  },
};