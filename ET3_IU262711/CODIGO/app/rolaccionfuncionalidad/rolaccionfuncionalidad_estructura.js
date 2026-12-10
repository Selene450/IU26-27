/**
 * Estructura de la entidad débil `rolaccionfuncionalidad`: permisos de cada rol sobre una acción de una funcionalidad.
 * @type {Object}
 */
const estructura_rolaccionfuncionalidad = {
  entity: "rolaccionfuncionalidad",

  attributes: {
    id_rol: {
      html: {
        tag: "select",
        // clave foránea: los valores salen de la entidad rol en tiempo de ejecución
        options: [],
      },
      db: {
        is_pk: true,
        is_null: {
          SEARCH: true,
        },
        type: "int",
        foreign_key: { entity: "rol", attribute: "id_rol", show: "rol_name" },
      },
      rules: {
        validations: {
          ADD: {
            min_size: [1, "id_rol_min_size_KO"],
          },
        },
      },
    },

    id_funcionalidad: {
      html: {
        tag: "select",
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
