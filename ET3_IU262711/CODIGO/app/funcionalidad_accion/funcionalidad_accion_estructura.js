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
        // clave foránea: los valores salen de la entidad funcionalidad en tiempo de ejecución
        options: [],
      },
      db: {
        is_pk: true,
        is_null: {
          SEARCH: true,
        },
        type: "int",
        foreign_key: {
          entity: "funcionalidad",
          attribute: "id_funcionalidad",
          show: "nombre_funcionalidad",
        },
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
        // clave foránea: los valores salen de la entidad accion en tiempo de ejecución
        options: [],
      },
      db: {
        is_pk: true,
        is_null: {
          SEARCH: true,
        },
        type: "int",
        foreign_key: {
          entity: "accion",
          attribute: "id_accion",
          show: "nombre_accion",
        },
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
