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
        // clave foránea de rol: se declara en la clase (personalized_claves_foraneas)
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