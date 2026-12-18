const messages = {
  es: {
    translations: {
      date: {
        yesterday: "Ayer"
      },
      common: {
        search: "Buscar",
        filter: "Filtrar",
        edit: "Editar",
        delete: "Eliminar",
        cancel: "Cancelar",
        save: "Guardar",
        new: "Nuevo",
        confirm: "Confirmar",
        confirmation: "Confirmación",
        areyousure: "¿Estás seguro?",
        close: "Cerrar",
        showPassword: "Mostrar contraseña",
        hidePassword: "Ocultar contraseña",
        closed: "Cerrado",
        error: "Error",
        success: "Éxito",
        actions: "Acciones",
        add: "Añadir",
        name: "Nombre",
        email: "Correo electrónico",
        phone: "Teléfono",
        language: "Idioma",
        company: "Empresa",
        user: "Usuario",
        users: "Usuarios",
        connection: "Conexión",
        connections: "Conexiones",
        queue: "Cola",
        queues: "Colas",
        contact: "Contacto",
        messages: "Mensajes",
        whatsappNumber: "Número de WhatsApp",
        dueDate: "Fecha de vencimiento",
        copy: "Copiar",
        paste: "Pegar",
        proceed: "Proceder",
        enabled: "Activado",
        disabled: "Desactivado",
        undefined: "Indefinido",
        yes: "Sí",
        no: "No",
        noqueue: "Sin cola",
        rating: "Calificación",
        transferTo: "Transferir a",
        key: "Clave",
        value: "Valor",
        validations: {
          required: "Este campo es obligatorio",
          short: "Valor demasiado corto",
          long: "Valor demasiado largo",
          invalid: "Valor inválido",
          invalidEmail: "Correo electrónico inválido",
          invalidPhone: "Número de teléfono inválido"
        },
        status: "Estado",
        active: "Activo",
        inactive: "Inactivo",
        all: "Todos",
        serverTime: "Hora del servidor:",
        clientTime: "Hora del cliente:",
        differenceMinutes: "Diferencia: {{count}} minuto(s)"
      },
      signup: {
        title: "Registrarse",
        toasts: {
          success: "Usuario creado con éxito. ¡Inicia sesión ahora!",
          fail: "Error al crear usuario. Verifica los datos proporcionados."
        },
        form: {
          name: "Nombre",
          email: "Correo electrónico",
          password: "Contraseña"
        },
        buttons: {
          submit: "Registrarse",
          login: "¿Ya tienes una cuenta? ¡Inicia sesión!"
        }
      },
      login: {
        title: "Iniciar sesión",
        form: {
          email: "Correo electrónico",
          password: "Contraseña"
        },
        buttons: {
          submit: "Entrar",
          register: "¿No tienes una cuenta? ¡Regístrate!"
        }
      },
      companies: {
        title: "Registrar Empresa",
        form: {
          name: "Nombre de la Empresa",
          plan: "Plan",
          token: "Token",
          submit: "Registrar",
          success: "Empresa creada con éxito"
        }
      },
      companiesManager: {
        status: {
          gracePeriod: "Período de Gracia",
          almostDue: "Casi Vencido"
        },
        section: {
          info: "Información",
          basicInfo: "Información Básica",
          subscription: "Suscripción"
        },
        form: {
          campaigns: "Campañas",
          recurrence: "Recurrencia",
          monthly: "Mensual",
          bimonthly: "Bimestral",
          quarterly: "Trimestral",
          semiannual: "Semestral",
          annual: "Anual"
        },
        buttons: {
          clear: "Limpiar",
          accessAs: "Acceder como",
          incrementDueDate: "+ Vencimiento",
          user: "Usuario",
          users: "Usuarios"
        },
        table: {
          campaigns: "Campañas",
          createdAt: "Creada el"
        },
        toasts: {
          loadError: "No se pudo cargar la lista de registros",
          operationSuccess: "Operación realizada con éxito",
          operationError: "No se pudo realizar la operación",
          operationErrorDuplicate:
            "No se pudo realizar la operación. Verifique si ya existe una empresa con el mismo nombre o si los campos fueron completados correctamente"
        },
        confirmationModal: {
          deleteTitle: "Eliminación de Registro",
          deleteMessage: "¿Realmente desea eliminar este registro?",
          impersonateTitle: "Acceder como",
          impersonateMessage: "¿Desea acceder al sistema como esta empresa?",
          addPeriodTitle: "Agregar Período",
          addPeriodMessage:
            "¿Desea agregar un período a la fecha de vencimiento de esta empresa?"
        },
        modal: {
          newTitle: "Nueva Empresa",
          editTitle: "Editar Empresa"
        }
      },
      auth: {
        toasts: {
          success: "Inicio de sesión exitoso"
        },
        token: "Token"
      },
      dashboard: {
        usersOnline: "Usuarios en línea",
        ticketsOpen: "Atenciones abiertas",
        ticketsDone: "Atenciones resueltas",
        totalTickets: "Total de atenciones",
        newContacts: "Nuevos contactos",
        avgServiceTime: "Tiempo promedio de atención",
        avgWaitTime: "Tiempo promedio de espera",
        ticketsOnPeriod: "Atenciones en el período",
        userCurrentStatus: "Estado (Actual)",
        filter: {
          period: "Período",
          custom: "Personalizado",
          last3days: "Últimos 3 días",
          last7days: "Últimos 7 días",
          last14days: "Últimos 14 días",
          last30days: "Últimos 30 días",
          last90days: "Últimos 90 días"
        },
        date: {
          start: "Fecha de inicio",
          end: "Fecha de fin"
        },
        ticketCountersLabels: {
          created: "Creado",
          closed: "Cerrado"
        },
        blog: {
          title: "El blog de Ticketz",
          loading: "Cargando publicaciones...",
          error: "No se pudieron cargar las publicaciones del blog.",
          empty: "No se encontraron publicaciones.",
          showAll: "Mostrar todas las publicaciones",
          showLess: "Mostrar menos",
          openPost: "Leer publicacion",
          previous: "Publicacion anterior",
          next: "Siguiente publicacion"
        }
      },
      connections: {
        title: "Conexiones",
        toasts: {
          deleted: "Conexión con WhatsApp eliminada con éxito"
        },
        confirmationModal: {
          deleteTitle: "Eliminar",
          deleteMessage: "¿Estás seguro? Esta acción no se puede deshacer.",
          disconnectTitle: "Desconectar",
          disconnectMessage:
            "¿Estás seguro? Tendrás que escanear el código QR nuevamente.",
          closeTickets: "Cerrar todas las atenciones de esta conexión"
        },
        buttons: {
          add: "Agregar WhatsApp",
          disconnect: "Desconectar",
          tryAgain: "Intentar nuevamente",
          qrcode: "CÓDIGO QR",
          newQr: "Nuevo CÓDIGO QR",
          connecting: "Conectando",
          showUnsupported: "Mostrar No Soportados",
          hideUnsupported: "Ocultar No Soportados"
        },
        toolTips: {
          disconnected: {
            title: "Error al iniciar sesión en WhatsApp",
            content:
              "Asegúrate de que tu teléfono esté conectado a internet y vuelve a intentarlo o solicita un nuevo código QR."
          },
          qrcode: {
            title: "Esperando lectura del código QR",
            content:
              "Haz clic en el botón 'CÓDIGO QR' y escanea el código QR con tu teléfono para iniciar la sesión."
          },
          connected: {
            title: "Conexión establecida"
          },
          timeout: {
            title: "Se perdió la conexión con el teléfono",
            content:
              "Asegúrate de que tu teléfono esté conectado a internet y WhatsApp esté abierto, o haz clic en 'Desconectar' para obtener un nuevo código QR."
          },
          passkey: {
            title: "Se requiere autenticación por passkey",
            content:
              "Haz clic en el botón de passkey y usa la extensión del navegador para capturar la sesión autenticada de WhatsApp Web."
          },
          refresh: "Actualizar",
          disconnect: "Desconectar",
          scan: "Escanear",
          newQr: "Nuevo Código QR",
          retry: "Intentar nuevamente",
          resetPasskey: "Restablecer sesión passkey",
          privacy: "Configuración de Privacidad"
        },
        table: {
          name: "Nombre",
          status: "Estado",
          lastUpdate: "Última actualización",
          connectedNumber: "Número conectado",
          default: "Predeterminado",
          actions: "Acciones",
          session: "Sesión"
        },
        status: {
          connected: "Conectado",
          disconnected: "Desconectado",
          opening: "Abriendo",
          qrcode: "Esperando código QR",
          timeout: "Tiempo agotado",
          passkey: "Passkey Requerido",
          pending: "Pendiente",
          unsupported: "No Soportado"
        },
        noConnections: "No se encontraron conexiones"
      },
      internalChat: {
        title: "Chat Interno"
      },
      whatsappModal: {
        title: {
          add: "Agregar WhatsApp",
          edit: "Editar WhatsApp"
        },
        form: {
          name: "Nombre",
          default: "Predeterminado"
        },
        buttons: {
          okAdd: "Agregar",
          okEdit: "Guardar",
          cancel: "Cancelar"
        },
        success: "WhatsApp guardado con éxito."
      },
      qrCode: {
        message: "Lee el código QR para iniciar la sesión",
        extensionHint: "Autenticar a través de WhatsApp Web",
        startCapture: "Capturar sesión de WhatsApp Web",
        installExtension: "Instalar Extensión de Captura"
      },
      passkeyModal: {
        title: "Extensión de Captura de WhatsApp Web",
        instructions:
          "Usa la extensión del navegador para capturar la sesión autenticada de WhatsApp Web y enviarla al servidor.",
        connectorNotFound:
          "Extensión no detectada. Instala la extensión de captura passkey y recarga la página.",
        connectorReady:
          "Extensión detectada. Haz clic abajo para autenticarte a través de WhatsApp Web.",
        startCapture: "Iniciar Captura",
        waitingForCapture: "Esperando la captura de la sesión de WhatsApp Web…",
        existingSession: "WhatsApp Web ya tiene una sesión para {{number}}.",
        captureExisting: "Capturar esta sesión",
        clearAndContinue: "Borrar sesión local y continuar",
        importSent: "Sesión capturada y enviada con éxito.",
        importError: "Error en la captura: {{reason}}.",
        missingToken: "Falta el token de captura. Recarga la página.",
        downloadExtension: "Descargar extensión de captura",
        installInstructions: "Cómo instalar",
        hideInstructions: "Ocultar instrucciones",
        instructionsIntro:
          "Siga los pasos a continuación para instalar la extensión:",
        installStep1: "Descargue el archivo ZIP de la extensión.",
        installStep2:
          "Extraiga el archivo ZIP en una carpeta de su computadora.",
        installStep3: "Abra Google Chrome y vaya a chrome://extensions/.",
        installStep4:
          "Active el Modo de desarrollador con el interruptor de la esquina superior derecha.",
        installStep5: 'Haga clic en "Cargar descomprimida".',
        installStep6:
          "Seleccione la carpeta extraída que contiene los archivos de la extensión.",
        installStep7: "La extensión está instalada y lista para usar.",
        installStep8:
          "Actualice esta página con F5 e intente conectarse de nuevo."
      },
      contacts: {
        title: "Contactos",
        toasts: {
          deleted: "Contacto eliminado con éxito"
        },
        searchPlaceholder: "Buscar...",
        confirmationModal: {
          deleteTitle: "Eliminar ",
          importTitlte: "Importar contactos",
          deleteMessage:
            "¿Estás seguro de que deseas eliminar este contacto? Se perderán todas las conversaciones relacionadas.",
          importMessage: "¿Quieres importar todos los contactos del teléfono?"
        },
        buttons: {
          import: "Importar Contactos",
          add: "Agregar Contacto"
        },
        table: {
          name: "Nombre",
          whatsapp: "WhatsApp",
          email: "Correo electrónico",
          actions: "Acciones"
        }
      },
      contactModal: {
        title: {
          add: "Agregar contacto",
          edit: "Editar contacto"
        },
        form: {
          mainInfo: "Datos del contacto",
          extraInfo: "Información adicional",
          name: "Nombre",
          number: "Número de WhatsApp",
          email: "Correo electrónico",
          extraName: "Nombre del campo",
          extraValue: "Valor",
          disableBot: "Desativar bot de conversa"
        },
        buttons: {
          addExtraInfo: "Agregar información",
          okAdd: "Agregar",
          okEdit: "Guardar",
          cancel: "Cancelar"
        },
        success: "Contacto guardado con éxito."
      },
      queueModal: {
        title: {
          add: "Agregar fila",
          edit: "Editar fila"
        },
        form: {
          name: "Nombre",
          color: "Color",
          greetingMessage: "Mensaje de bienvenida",
          complationMessage: "Mensaje de conclusión",
          outOfHoursMessage: "Mensaje fuera del horario",
          ratingMessage: "Mensaje de calificación",
          transferMessage: "Mensaje de transferencia",
          token: "Token"
        },
        toasts: {
          saved: "Cola guardada exitosamente"
        },
        buttons: {
          okAdd: "Agregar",
          okEdit: "Guardar",
          cancel: "Cancelar",
          attach: "Adjuntar archivo"
        },
        serviceHours: {
          dayWeek: "Día de la semana",
          startTimeA: "Hora de inicio - Turno A",
          endTimeA: "Hora de finalización - Turno A",
          startTimeB: "Hora de inicio - Turno B",
          endTimeB: "Hora de finalización - Turno B",
          monday: "Lunes",
          tuesday: "Martes",
          wednesday: "Miércoles",
          thursday: "Jueves",
          friday: "Viernes",
          saturday: "Sábado",
          sunday: "Domingo"
        }
      },
      userModal: {
        title: {
          add: "Agregar usuario",
          edit: "Editar usuario"
        },
        listItems: {
          adminProfile: "Administrador",
          userProfile: "Usuario"
        },
        form: {
          name: "Nombre",
          email: "Correo electrónico",
          password: "Contraseña",
          profile: "Perfil"
        },
        buttons: {
          okAdd: "Agregar",
          okEdit: "Guardar",
          cancel: "Cancelar"
        },
        success: "Usuario guardado con éxito."
      },
      scheduleModal: {
        title: {
          add: "Nuevo Agendamiento",
          edit: "Editar Agendamiento"
        },
        form: {
          body: "Mensaje",
          contact: "Contacto",
          sendAt: "Fecha de Agendamiento",
          sentAt: "Fecha de Envío",
          saveMessage: "Guardar mensaje en el ticket"
        },
        buttons: {
          okAdd: "Agregar",
          okEdit: "Guardar",
          cancel: "Cancelar"
        },
        success: "Agendamiento guardado con éxito."
      },
      tagModal: {
        title: {
          add: "Nueva Etiqueta",
          edit: "Editar Etiqueta",
          addKanban: "Nueva Columna",
          editKanban: "Editar Columna"
        },
        form: {
          name: "Nombre",
          color: "Color",
          kanban: "Kanban"
        },
        buttons: {
          okAdd: "Agregar",
          okEdit: "Guardar",
          cancel: "Cancelar"
        },
        success: "Etiqueta guardada con éxito.",
        successKanban: "Columna guardada con éxito."
      },
      chat: {
        noTicketMessage: "Selecciona un ticket para empezar a conversar."
      },
      uploads: {
        titles: {
          titleUploadMsgDragDrop:
            "ARRASTRA Y SUELTA ARCHIVOS EN EL CAMPO ABAJO",
          titleFileList: "Lista de archivo(s)"
        }
      },
      todolist: {
        title: "Lista de tareas",
        form: {
          name: "Nombre de la tarea"
        },
        buttons: {
          add: "Añadir",
          save: "Guardar"
        }
      },
      ticketsManager: {
        buttons: {
          newTicket: "Nuevo"
        }
      },
      ticketsQueueSelect: {
        placeholder: "Colas"
      },
      tickets: {
        toasts: {
          deleted: "La atención que estabas siguiendo fue eliminada."
        },
        notification: {
          message: "Mensaje de",
          nomessages: "Ningún mensaje"
        },
        tabs: {
          open: { title: "Abiertas" },
          closed: { title: "Resueltos" },
          groups: { title: "Grupos" },
          search: { title: "Búsqueda" }
        },
        search: {
          placeholder: "Buscar atención y mensajes"
        },
        buttons: {
          showAll: "Todos"
        }
      },
      transferTicketModal: {
        title: "Transferir Ticket",
        fieldLabel: "Escribe para buscar usuarios",
        fieldQueueLabel: "Transferir a cola",
        fieldQueuePlaceholder: "Selecciona una cola",
        noOptions: "Ningún usuario encontrado con ese nombre",
        buttons: {
          ok: "Transferir",
          cancel: "Cancelar"
        }
      },
      ticketsList: {
        pendingHeader: "Esperando",
        assignedHeader: "Atendiendo",
        noTicketsTitle: "¡Nada aquí!",
        noTicketsMessage:
          "No se encontraron atenciones con ese estado o término de búsqueda",
        buttons: {
          accept: "Aceptar"
        }
      },
      newTicketModal: {
        title: "Crear Ticket",
        fieldLabel: "Escribe para buscar el contacto",
        add: "Agregar",
        buttons: {
          ok: "Guardar",
          cancel: "Cancelar"
        }
      },
      mainDrawer: {
        listItems: {
          dashboard: "Tablero",
          connections: "Conexiones",
          tickets: "Atenciones",
          quickMessages: "Respuestas Rápidas",
          contacts: "Contactos",
          queues: "Filas y Chatbot",
          tags: "Etiquetas",
          administration: "Administración",
          service: "Atención",
          users: "Usuarios",
          settings: "Configuraciones",
          helps: "Ayuda",
          messagesAPI: "API",
          schedules: "Agendamientos",
          campaigns: "Campañas",
          annoucements: "Anuncios",
          chats: "Chat Interno",
          financeiro: "Financiero",
          logout: "Cerrar sesión",
          management: "Gerencia",
          kanban: "Kanban",
          tasks: "Tareas"
        },
        appBar: {
          i18n: {
            language: "Español",
            language_short: "ES"
          },
          user: {
            profile: "Perfil",
            subscriptionValidUntilLabel: "Suscripción válida hasta",
            darkmode: "Modo oscuro",
            lightmode: "Modo claro",
            language: "Seleccionar idioma",
            logout: "Cerrar sesión"
          }
        }
      },
      messagesAPI: {
        title: "API",
        textMessage: {
          number: "Número",
          body: "Mensaje",
          token: "Token registrado"
        },
        mediaMessage: {
          number: "Número",
          body: "Nombre del archivo",
          media: "Archivo",
          token: "Token registrado"
        }
      },
      notifications: {
        noTickets: "Ninguna notificación."
      },
      quickMessages: {
        title: "Respuestas Rápidas",
        buttons: {
          add: "Nueva Respuesta"
        },
        dialog: {
          shortcode: "Atajo",
          message: "Respuesta"
        }
      },
      kanban: {
        title: "Kanban",
        searchPlaceholder: "Búsqueda",
        subMenus: {
          list: "Panel",
          tags: "Lanes"
        }
      },
      tagsKanban: {
        title: "Lanes",
        laneDefault: "En abierto",
        confirmationModal: {
          deleteTitle: "¿Estás seguro de que quieres eliminar esta Lane?",
          deleteMessage: "Esta acción no se puede deshacer."
        },
        table: {
          name: "Nombre",
          color: "Color",
          tickets: "Tickets",
          actions: "Acciones"
        },
        buttons: {
          add: "Nueva Lane"
        },
        toasts: {
          deleted: "Lane eliminada con éxito."
        }
      },
      contactLists: {
        title: "Listas de Contactos",
        table: {
          name: "Nombre",
          contacts: "Contactos",
          actions: "Acciones"
        },
        buttons: {
          add: "Nueva Lista"
        },
        dialog: {
          name: "Nombre",
          company: "Empresa",
          okEdit: "Editar",
          okAdd: "Agregar",
          add: "Agregar",
          edit: "Editar",
          cancel: "Cancelar"
        },
        confirmationModal: {
          deleteTitle: "Eliminar",
          deleteMessage: "Esta acción no se puede deshacer."
        },
        toasts: {
          deleted: "Registro eliminado",
          created: "Registro creado"
        }
      },
      contactListItems: {
        title: "Contactos",
        searchPlaceholder: "Buscar",
        buttons: {
          add: "Nuevo",
          lists: "Listas",
          import: "Importar"
        },
        dialog: {
          name: "Nombre",
          number: "Número",
          whatsapp: "Whatsapp",
          email: "Correo electrónico",
          okEdit: "Editar",
          okAdd: "Agregar",
          add: "Agregar",
          edit: "Editar",
          cancel: "Cancelar"
        },
        table: {
          name: "Nombre",
          number: "Número",
          whatsapp: "Whatsapp",
          email: "Correo electrónico",
          actions: "Acciones"
        },
        confirmationModal: {
          deleteTitle: "Eliminar",
          deleteMessage: "Esta acción no se puede deshacer.",
          importMessage:
            "¿Desea importar los contactos de esta hoja de cálculo?",
          importTitlte: "Importar"
        },
        toasts: {
          deleted: "Registro eliminado"
        }
      },
      campaigns: {
        title: "Campañas",
        searchPlaceholder: "Buscar",
        buttons: {
          add: "Nueva Campaña",
          contactLists: "Listas de Contactos"
        },
        table: {
          name: "Nombre",
          whatsapp: "Conexión",
          contactList: "Lista de Contactos",
          status: "Estado",
          scheduledAt: "Agendamiento",
          completedAt: "Completada",
          confirmation: "Confirmación",
          actions: "Acciones"
        },
        dialog: {
          new: "Nueva Campaña",
          update: "Editar Campaña",
          readonly: "Solo Lectura",
          form: {
            name: "Nombre",
            message1: "Mensaje 1",
            message2: "Mensaje 2",
            message3: "Mensaje 3",
            message4: "Mensaje 4",
            message5: "Mensaje 5",
            confirmationMessage1: "Mensaje de Confirmación 1",
            confirmationMessage2: "Mensaje de Confirmación 2",
            confirmationMessage3: "Mensaje de Confirmación 3",
            confirmationMessage4: "Mensaje de Confirmación 4",
            confirmationMessage5: "Mensaje de Confirmación 5",
            messagePlaceholder: "Contenido del mensaje",
            whatsapp: "Conexión",
            status: "Estado",
            scheduledAt: "Agendamiento",
            confirmation: "Confirmación",
            contactList: "Lista de Contacto"
          },
          buttons: {
            add: "Agregar",
            edit: "Actualizar",
            okadd: "Ok",
            cancel: "Cancelar Disparos",
            restart: "Reiniciar Disparos",
            close: "Cerrar",
            attach: "Adjuntar Archivo"
          }
        },
        confirmationModal: {
          deleteTitle: "Eliminar",
          deleteMessage: "Esta acción no se puede deshacer."
        },
        toasts: {
          success: "Operación realizada con éxito",
          cancel: "Campaña cancelada",
          restart: "Campaña reiniciada",
          deleted: "Registro eliminado"
        }
      },
      announcements: {
        markdown: "Markdown",
        unreadOnly: "Solo no leídos",
        download: "Descargar",
        priority1: "Alta",
        priority2: "Media",
        priority3: "Baja",
        admins: "Administradores",
        users: "Agentes",
        header: "Cabecera (PNG/JPEG, hasta 2 MiB)",
        attachment: "Adjunto (PDF, XLSX, PNG o JPEG, hasta 10 MiB)",
        image: "Imagen",
        label: "Etiqueta",
        url: "URL HTTPS",
        moveUp: "Subir",
        addButton: "Añadir botón",
        preview: "Vista previa",
        heading: "Título",
        bold: "Negrita",
        italic: "Cursiva",
        list: "Lista",
        quote: "Cita",
        link: "Enlace",
        title: "Anuncios",
        searchPlaceholder: "Buscar",
        buttons: {
          add: "Nuevo Anuncio",
          contactLists: "Listas de Anuncios"
        },
        table: {
          priority: "Prioridad",
          title: "Título",
          text: "Texto",
          mediaName: "Archivo",
          status: "Estado",
          actions: "Acciones"
        },
        filter: {
          status: "Estado",
          all: "Todos",
          active: "Activos",
          inactive: "Inactivos"
        },
        dialog: {
          edit: "Edición de Anuncio",
          add: "Nuevo Anuncio",
          update: "Editar Anuncio",
          readonly: "Solo Lectura",
          readAt: "Leído en",
          form: {
            targetAudience: "Público",
            scheduledAt: "Publicar (hora local)",
            expiresAt: "Caduca (hora local)",
            footer: "Pie",
            priority: "Prioridad",
            title: "Título",
            text: "Texto",
            mediaPath: "Archivo",
            status: "Estado"
          },
          buttons: {
            add: "Agregar",
            edit: "Actualizar",
            okadd: "Ok",
            cancel: "Cancelar",
            close: "Cerrar",
            markAsRead: "Marcar como leído",
            attach: "Adjuntar Archivo"
          }
        },
        confirmationModal: {
          deleteTitle: "Eliminar",
          deleteMessage: "Esta acción no se puede deshacer."
        },
        toasts: {
          success: "Operación realizada con éxito",
          deleted: "Registro eliminado"
        }
      },
      campaignsConfig: {
        title: "Configuraciones de Campañas",
        intervals: "Intervalos",
        messageInterval: "Intervalo entre mensajes (segundos)",
        longerIntervalAfter: "Intervalo mayor después de (mensajes)",
        longerInterval: "Intervalo mayor (segundos)",
        addVariable: "Agregar variable"
      },
      queues: {
        title: "Colas y Chatbot",
        table: {
          name: "Nombre",
          color: "Color",
          greeting: "Mensaje de bienvenida",
          actions: "Acciones"
        },
        toasts: {
          deleted: "Cola eliminada exitosamente"
        },
        buttons: {
          add: "Agregar cola"
        },
        confirmationModal: {
          deleteTitle: "Eliminar",
          deleteMessage:
            "¿Estás seguro? ¡Esta acción no se puede deshacer! Las atenciones de esta cola seguirán existiendo, pero ya no tendrán ninguna cola asignada."
        }
      },
      queueSelect: {
        inputLabel: "Colas"
      },
      users: {
        title: "Usuarios",
        table: {
          name: "Nombre",
          email: "Correo electrónico",
          profile: "Perfil",
          actions: "Acciones"
        },
        buttons: {
          add: "Agregar usuario"
        },
        toasts: {
          deleted: "Usuario eliminado con éxito."
        },
        confirmationModal: {
          deleteTitle: "Eliminar",
          deleteMessage:
            "Todos los datos del usuario se perderán. Las atenciones abiertas de este usuario se moverán a la cola."
        }
      },
      helps: {
        title: "Centro de Ayuda"
      },
      about: {
        aboutthe: "Acerca de",
        copyright: "© 2024 - Funcionando com ticketz",
        buttonclose: "Cerrar",
        title: "Acerca de ticketz",
        abouttitle: "Origen y Mejoras",
        aboutdetail:
          "El ticketz es derivado indirecto del proyecto Whaticket con mejoras compartidas por los desarrolladores del sistema EquipeChat a través del canal VemFazer en YouTube, posteriormente mejorado por Claudemir Todo Bom.",
        aboutauthorsite: "Sitio del autor",
        aboutwhaticketsite: "Sitio de la Comunidad Whaticket en Github",
        aboutvemfazersite: "Sitio del canal Vem Fazer en Github",
        licenseheading: "Licencia de Código Abierto",
        licensedetail:
          "El ticketz está licenciado bajo la Licencia Pública General Affero de GNU versión 3, lo que significa que cualquier usuario que tenga acceso a esta aplicación tiene derecho a obtener acceso al código fuente. Más información en los siguientes enlaces:",
        licensefulltext: "Texto completo de la licencia",
        licensesourcecode: "Código fuente de ticketz"
      },
      schedules: {
        title: "Agendamentos",
        confirmationModal: {
          deleteTitle: "¿Está seguro de que desea eliminar esta programación?",
          deleteMessage: "Esta acción no se puede deshacer."
        },
        table: {
          contact: "Contacto",
          body: "Mensaje",
          sendAt: "Fecha de Programación",
          sentAt: "Fecha de Envío",
          status: "Estado",
          actions: "Acciones"
        },
        buttons: {
          add: "Nuevo Agendamiento"
        },
        toasts: {
          deleted: "Agendamiento eliminado con éxito."
        }
      },
      tags: {
        title: "Etiquetas",
        confirmationModal: {
          deleteTitle: "¿Está seguro de que quiere eliminar esta etiqueta?",
          deleteMessage: "Esta acción no se puede deshacer."
        },
        table: {
          name: "Nombre",
          color: "Color",
          tickets: "Atenciones",
          contacts: "Contactos",
          actions: "Acciones",
          id: "ID",
          kanban: "Kanban"
        },
        buttons: {
          add: "Nueva Etiqueta"
        },
        toasts: {
          deleted: "Etiqueta eliminada con éxito."
        }
      },
      whitelabel: {
        primaryColorLight: "Color primario claro",
        primaryColorDark: "Color primario oscuro",
        lightLogo: "Logo de la aplicación claro",
        darkLogo: "Logo de la aplicación oscuro",
        favicon: "Favicon de la aplicación",
        appname: "Nombre de la aplicación",
        logoHint: "Prefiera SVG y aspecto de 28:10",
        faviconHint: "Prefiera imagen SVG cuadrada o PNG de 512x512",
        loginLinks: "Enlaces del login",
        loginLinksHint:
          "Agregue pares de título y URL para mostrarlos debajo de la caja de login en escritorio y móvil.",
        linkTitle: "Título del enlace",
        linkUrl: "URL del enlace",
        removeLink: "Eliminar enlace",
        sidePanelImage: "Imagen lateral del login",
        sidePanelImageHint:
          "Se muestra a la izquierda del formulario de login en pantallas de escritorio.",
        backgroundContent: "Contenido de fondo del login",
        backgroundContentHint:
          "Acepta imágenes, archivos SVG y videos MP4 para el fondo de la pantalla de login.",
        noFileSelected: "Todavía no hay archivo seleccionado.",
        buildExtension: "Construir extensión WA Session Capture",
        buildingExtension: "Construyendo extensión…",
        downloadExtension: "Descargar extensión",
        extensionHint:
          "Construye una extensión Chrome personalizada. El ZIP descargado ya contiene los archivos de la extensión: extraiga y cargue la carpeta extraída como extensión desempaquetada.",
        extensionBuildStarted:
          "Construcción de la extensión iniciada. Se le notificará cuando esté lista.",
        extensionBuildFailed:
          "No se pudo iniciar la construcción de la extensión.",
        extensionBuilt: "Extensión construida con éxito.",
        extensionBuildUnknownError: "Error de construcción desconocido."
      },
      settings: {
        restartBackend: {
          button: "Reiniciar Backend",
          restarting: "Reiniciando…",
          success: "Reinicio del backend iniciado.",
          error: "Error al reiniciar el backend."
        },
        group: {
          general: "General",
          timeouts: "Tiempos de espera",
          officeHours: "Horas de oficina",
          groups: "Grupos",
          confidenciality: "Confidencialidad",
          userpermissions: "Permisos de usuario",
          api: "API",
          externalServices: "Servicios externos",
          serveradmin: "Administración del servidor"
        },
        success: "Configuraciones guardadas exitosamente.",
        copiedToClipboard: "Copiado al portapapeles",
        title: "Configuraciones",
        section: "Sección",
        chatbotTicketTimeout:
          "Tiempo de espera del ticket del chatbot (minutos)",
        chatbotTicketTimeoutAction: "Acción después del tiempo de espera",
        pendingTicketTimeout: "Tiempo de espera del ticket pendiente (minutos)",
        pendingTicketTimeoutAction:
          "Acción después del tiempo de espera del ticket pendiente",
        settings: {
          userCreation: {
            name: "Creación de usuario",
            options: {
              enabled: "Habilitado",
              disabled: "Deshabilitado"
            }
          }
        },
        validations: {
          title: "Validaciones",
          options: {
            enabled: "Habilitado",
            disabled: "Deshabilitado"
          }
        },
        OfficeManagement: {
          title: "Gestión de despachos",
          options: {
            disabled: "Deshabilitado",
            ManagementByDepartment: "Gestión por departamento",
            ManagementByCompany: "Gestión por empresa"
          }
        },
        outOfHoursAction: {
          title: "Acción fuera del horario",
          options: {
            pending: "Dejar pendiente",
            closed: "Cerrar ticket"
          }
        },
        IgnoreGroupMessages: {
          title: "Ignorar mensajes de grupo",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        soundGroupNotifications: {
          title: "Notificaciones de sonido de grupo",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        groupsTab: {
          title: "Pestaña de grupos",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        DesktopActionIconZoom: {
          title: "Tamaño del icono de acción del ticket"
        },
        VoiceAndVideoCalls: {
          title: "Llamadas de voz y vídeo",
          options: {
            enabled: "Ignorar",
            disabled: "informe de indisponibilidad"
          }
        },
        AutomaticChatbotOutput: {
          title: "Salida automática del chatbot",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        ShowNumericEmoticons: {
          title: "Mostrar emojis numéricos en la cola",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        QuickMessages: {
          title: "Respuestas rápidas",
          options: {
            enabled: "Por empresa",
            disabled: "Por Usuario"
          }
        },
        AllowRegistration: {
          title: "Permitir el registro",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        RecaptchaSiteKey: {
          title: "Clave del sitio reCAPTCHA",
          helperText: "Solo se admite reCAPTCHA invisible"
        },
        RecaptchaSecretKey: {
          title: "Clave secreta reCAPTCHA"
        },
        MultiThreadedWbot: {
          title: "Worker Multihilo de WhatsApp",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        FileUploadLimit: {
          title: "Límite de carga de archivos (MB)"
        },
        FileDownloadLimit: {
          title: "Límite de descarga de archivos (MB)"
        },
        messageVisibility: {
          title: "Visibilidad del mensaje",
          options: {
            respectMessageQueue: "Respetar fila de mensajes",
            respectTicketQueue: "Respetar fila de tickets"
          }
        },
        removeQueueAndUser: {
          title: "Mantener fila y usuario en ticket cerrado",
          options: {
            enabled: "Activado",
            disabled: "Desactivado"
          }
        },
        GracePeriod: {
          title: "Período de gracia después del vencimiento (días)"
        },
        ticketAcceptedMessage: {
          title: "Mensaje de ticket aceptado",
          placeholder: "Ingrese su mensaje de ticket aceptado aquí"
        },
        transferMessage: {
          title: "Mensaje de transferencia",
          placeholder: "Ingrese su mensaje de transferencia aquí"
        },
        mustacheVariables: {
          title: "Variables disponibles:"
        },
        WelcomeGreeting: {
          greetings: "hola",
          welcome: "bienvenido a",
          expirationTime: "Activo hasta"
        },
        Options: {
          title: "Opciones"
        },
        Companies: {
          title: "Empresas"
        },
        schedules: {
          title: "horarios",
          updateToNewFormat: "Actualizar al nuevo formato"
        },
        Plans: {
          title: "Planes",
          public: "Público",
          private: "Privado",
          usersLimit: "Límite de usuarios",
          connectionsLimit: "Límite de conexiones",
          queuesLimit: "Límite de colas",
          currencyCode: "Código de moneda (ISO 4217)",
          new: "Nuevo Plan",
          edit: "Editar Plan"
        },
        Help: {
          title: "Ayuda"
        },
        Whitelabel: {
          title: "Whitelabel"
        },
        PaymentGateways: {
          title: "Payment gateways"
        },
        i18nSettings: {
          title: "Traducciones"
        },
        AIProvider: {
          title: "Proveedor de IA"
        },
        CloudflareAccountId: {
          title: "ID de Cuenta de Cloudflare"
        },
        AudioTranscriptions: {
          title: "Transcripciones de audio"
        },
        TagsMode: {
          title: "Modo de etiquetas",
          options: {
            ticket: "Ticket",
            contact: "Contacto",
            both: "Ticket y contacto"
          }
        },
        AllowSilentlyClose: {
          title: "Permitir Cerrar Ticket Silenciosamente"
        },
        AllowSpy: {
          title: "Permitir Espiar Tickets"
        },
        docker: {
          title: "Contenedores Docker",
          description:
            "Gestione los contenedores del servidor: verifique actualizaciones de imagen, pull+reinicie o reinicie.",
          selfBadge: "este backend",
          notChecked: "No verificado",
          updateAvailable: "Actualización disponible",
          upToDate: "Actualizado",
          unavailable: "No disponible",
          unavailableMessage:
            "Servicio Docker no disponible en este servidor. Verifique si el socket de Docker está montado en el contenedor del backend.",
          columns: {
            name: "Nombre",
            image: "Imagen",
            state: "Estado",
            created: "Creado el",
            update: "Actualización",
            actions: "Acciones"
          },
          actions: {
            refreshList: "Actualizar lista",
            checkUpdates: "Verificar actualizaciones",
            checkUpdate: "Verificar actualización",
            updateBackendFrontend: "Actualizar backend y frontend",
            updatingBackendFrontend: "Actualizando backend y frontend...",
            update: "Pull + reiniciar",
            restart: "Reiniciar"
          },
          toasts: {
            updateAvailable: "Actualización disponible para {{name}}",
            selfUpdate:
              "El backend se está actualizando y se reiniciará. Espere unos instantes y recargue la página.",
            selfRestart:
              "El backend se está reiniciando. Espere unos instantes y recargue la página.",
            restarted: "{{name}} reiniciado",
            noUpdates: "No hay actualizaciones disponibles."
          },
          confirm: {
            updateTitle: "Actualizar {{name}}",
            updateAllTitle: "Actualizar backend y frontend",
            updateAllBody:
              "Los contenedores de backend y frontend se actualizarán (pull + recreación). El contenedor del backend se reiniciará y la aplicación estará no disponible por unos instantes. ¿Desea continuar?",
            restartTitle: "Reiniciar {{name}}",
            updateBody:
              'Se hará el pull de la imagen "{{image}}" y el contenedor se recreará con la nueva versión. ¿Desea continuar?',
            restartBody:
              'El contenedor "{{name}}" se reiniciará. ¿Desea continuar?',
            selfWarning:
              "Este es el contenedor del backend: la aplicación estará no disponible por unos instantes."
          },
          dashboardBanner: {
            title: "Actualizaciones de contenedores disponibles",
            description:
              "Hay actualizaciones de imagen de backend y/o frontend disponibles.",
            updateAll: "Actualizar backend y frontend",
            updating: "Actualizando...",
            confirmBody:
              "Los contenedores de backend y frontend se actualizarán (pull + recreación). El contenedor del backend se reiniciará y la aplicación estará no disponible durante aproximadamente 1 minuto. ¿Desea continuar?"
          }
        }
      },
      messagesList: {
        header: {
          assignedTo: "Asignado a:",
          buttons: {
            return: "Regresar",
            resolve: "Resolver",
            reopen: "Reabrir",
            accept: "Aceptar",
            call: "Llamar",
            endCall: "Cortar"
          }
        },
        openPaymentLink: "Abrir enlace de pago"
      },
      messagesInput: {
        placeholderOpen: "Ingrese un mensaje",
        placeholderClosed:
          "Reabra o acepte este ticket para enviar un mensaje.",
        signMessage: "Firmar",
        replying: "Respondiendo",
        editing: "Editando"
      },
      message: {
        edited: "Editada",
        forwarded: "Reenviado"
      },
      contactDrawer: {
        header: "Datos de contacto",
        buttons: {
          edit: "Editar contacto"
        },
        extraInfo: "Otra información"
      },
      ticketOptionsMenu: {
        schedule: "Agendamiento",
        delete: "Eliminar",
        transfer: "Transferir",
        appointmentsModal: {
          title: "Observaciones del Ticket",
          textarea: "Observación",
          placeholder: "Ingrese aquí la información que desea registrar"
        },
        confirmationModal: {
          title: "Eliminar el ticket del contacto",
          message:
            "¡Atención! Todas las mensajes relacionados con el ticket se perderán."
        },
        buttons: {
          delete: "Eliminar",
          cancel: "Cancelar"
        }
      },
      confirmationModal: {
        deleteRecordTitle: "Eliminar: {{type}} - {{name}}",
        deleteRecordMessage: '¿Eliminar este registro? {{type}}: "{{name}}"',
        confirmationWord: "excluir",
        typeToConfirm: "Escriba {{word}} para confirmar",
        buttons: {
          confirm: "Ok",
          cancel: "Cancelar"
        }
      },
      messageOptionsMenu: {
        delete: "Eliminar",
        edit: "Editar",
        forward: "Reenviar",
        history: "Historial",
        reply: "Responder",
        confirmationModal: {
          title: "¿Borrar mensaje?",
          message: "Esta acción no se puede deshacer."
        }
      },
      messageHistoryModal: {
        close: "Cerrar",
        title: "Historial de edición del mensaje"
      },
      presence: {
        unavailable: "Indisponible",
        available: "Disponible",
        composing: "Escribiendo",
        recording: "Grabando",
        paused: "Pausado"
      },
      privacyModal: {
        title: "Editar privacidad de Whatsapp",
        buttons: {
          cancel: "Cancelar",
          okEdit: "Ahorrar"
        },
        form: {
          menu: {
            all: "Todo",
            none: "Nadie",
            contacts: "Mis contactos",
            contact_blacklist: "Contactos seleccionados",
            match_last_seen: "Partido visto por última vez",
            known: "Conocido",
            disable: "Desactivado",
            hrs24: "24 Horas",
            dias7: "7 Días",
            dias90: "90 Días"
          },
          readreceipts:
            "Para actualizar la privacidad de Confirmaciones de lectura",
          profile: "Para actualizar la privacidad de la foto de perfil",
          status: "Para actualizar la privacidad del mensajes",
          online: "Para actualizar la privacidad en línea",
          last: "Para actualizar la privacidad de Última visita",
          groupadd: "Para actualizar la privacidad de Agregar grupos",
          calladd: "Para actualizar la privacidad de Agregar llamada",
          disappearing: "Para actualizar el modo de desaparición predeterminado"
        }
      },
      phoneNumberInput: {
        country: "País",
        phoneNumber: "Número de teléfono",
        localNumber: "Número de teléfono"
      },
      frontendErrors: {
        ERR_CONFIG_ERROR:
          "Error de configuración. Por favor, contacte al soporte.",
        ERR_CLOCK_OUT_OF_SYNC:
          "Reloj fuera de sincronización. Por favor, verifique la configuración de fecha y hora de su dispositivo.",
        ERR_BACKEND_UNREACHABLE:
          "Backend inalcanzable. Por favor, intente nuevamente más tarde.",
        ERR_BACKEND_NOT_READY:
          "El backend se está iniciando y aún no está listo. Reintentando automáticamente."
      },
      backendErrors: {
        ERR_ANNOUNCEMENT_INVALID: "Revise los campos del aviso.",
        ERR_ANNOUNCEMENT_BUTTONS:
          "Use hasta tres botones con etiqueta y enlace HTTPS válido.",
        ERR_ANNOUNCEMENT_CONTENT:
          "Revise el texto (máximo 20 KiB). Sin HTML, imágenes ni enlaces sin HTTPS en Markdown.",
        ERR_ANNOUNCEMENT_DATES: "Revise las fechas de publicación y caducidad.",
        ERR_ANNOUNCEMENT_FILE:
          "Revise el formato, tamaño y dimensiones del archivo.",
        ERR_NO_ANNOUNCEMENT_FOUND: "Aviso no disponible.",
        ERR_INTERNAL:
          "Error interno del servidor. Por favor, contacte con soporte.",
        ERR_FORBIDDEN: "No tienes permisos para acceder a este recurso.",
        ERR_CHECK_NUMBER: "No se pudo verificar el número de WhatsApp.",
        ERR_NO_OTHER_WHATSAPP:
          "Debe haber al menos un WhatsApp predeterminado.",
        ERR_NO_DEF_WAPP_FOUND:
          "No se encontró ningún WhatsApp predeterminado. Verifique la página de conexiones.",
        ERR_WAPP_NOT_INITIALIZED:
          "Esta sesión de WhatsApp no se ha inicializado. Verifique la página de conexiones.",
        ERR_WAPP_SESSION_START_PENDING:
          "La sesión de WhatsApp aún se está iniciando. Inténtelo de nuevo en unos instantes.",
        ERR_WAPP_CHECK_CONTACT:
          "No se pudo verificar el contacto de WhatsApp. Verifique la página de conexiones",
        ERR_WAPP_INVALID_CONTACT: "Este no es un número de WhatsApp válido.",
        ERR_WAPP_DOWNLOAD_MEDIA:
          "No se pudo descargar medios de WhatsApp. Verifique la página de conexiones.",
        ERR_INVALID_CREDENTIALS:
          "Error de autenticación. Por favor, inténtelo de nuevo.",
        ERR_SENDING_WAPP_MSG:
          "Error al enviar mensaje de WhatsApp. Verifique la página de conexiones.",
        ERR_DELETE_WAPP_MSG: "No se pudo eliminar el mensaje de WhatsApp.",
        ERR_EDITING_WAPP_MSG: "No se pudo editar el mensaje de WhatsApp.",
        ERR_OTHER_OPEN_TICKET: "Ya hay un ticket abierto para este contacto.",
        ERR_SESSION_EXPIRED: "Sesión expirada. Por favor, inicie sesión.",
        ERR_USER_CREATION_DISABLED:
          "La creación de usuarios está deshabilitada por el administrador.",
        ERR_NO_PERMISSION: "No tiene permisos para acceder a este recurso.",
        ERR_DUPLICATED_CONTACT: "Ya existe un contacto con este número.",
        ERR_NO_SETTING_FOUND:
          "No se encontró ninguna configuración con este ID.",
        ERR_NO_CONTACT_FOUND: "No se encontró ningún contacto con este ID.",
        ERR_NO_TICKET_FOUND: "No se encontró ningún ticket con este ID.",
        ERR_NO_USER_FOUND: "No se encontró ningún usuario con este ID.",
        ERR_NO_WAPP_FOUND: "No se encontró ningún WhatsApp con este ID.",
        ERR_CREATING_MESSAGE: "Error al crear el mensaje en la base de datos.",
        ERR_CREATING_TICKET: "Error al crear el ticket en la base de datos.",
        ERR_FETCH_WAPP_MSG:
          "Error al recuperar el mensaje de WhatsApp, tal vez sea muy antiguo.",
        ERR_QUEUE_COLOR_ALREADY_EXISTS:
          "Este color ya está en uso, elija otro.",
        ERR_WAPP_GREETING_REQUIRED:
          "El mensaje de saludo es obligatorio cuando hay más de una cola."
      },
      phoneCall: {
        hangup: "Cortar"
      },
      wavoipModal: {
        title: "Ingrese el token de su conexión en Wavoip",
        instructions:
          "Accediendo a la siguiente dirección puede crear una cuenta con 50 llamadas gratuitas para prueba",
        coupon:
          "¡Al contratar el servicio use el cupón TICKETZ para ganar un descuento!"
      },
      openHours: {
        title: "Horarios de Atención",
        timezone: {
          placeholder: "Seleccione la zona horaria",
          searchPlaceholder: "Escribe para buscar...",
          selected: "Zona horaria seleccionada"
        },
        tabs: {
          weekly: "Horarios Semanales",
          overrides: "Excepciones y Feriados"
        },
        weekly: {
          title: "Horarios de Atención Semanales",
          description:
            "Configure los horarios regulares de atención para cada día de la semana.",
          rule: "Regla",
          days: "Días de la Semana",
          hours: "Horarios",
          closedMessage: "Cerrado (sin horarios definidos)",
          addHour: "Añadir Horario",
          addRule: "Añadir Nueva Regla Semanal",
          from: "Desde",
          to: "Hasta",
          until: "hasta"
        },
        overrides: {
          title: "Excepciones y Feriados",
          description:
            "Configure fechas específicas con horarios especiales o cierres (feriados, eventos, etc.).",
          exception: "Excepción",
          date: "Fecha",
          label: "Descripción",
          labelPlaceholder: "Ej: Navidad, Carnaval...",
          repeat: "Repetición",
          repeatNone: "No repetir",
          repeatYearly: "Anual",
          closedDay: "Cerrado en este día",
          specialHours: "Horarios Especiales",
          addHour: "Añadir Horario",
          addException: "Añadir Excepción o Feriado",
          from: "Desde",
          to: "Hasta",
          until: "hasta",
          outOfHoursMessage: "Mensaje Fuera de Horario",
          outOfHoursMessagePlaceholder:
            "Mensaje personalizado enviado cuando está cerrado en esta fecha...",
          outOfHoursMessageHelper:
            "Enviado en lugar del mensaje predeterminado de fuera de horario cuando esta excepción aplica y el servicio está cerrado.",
          startDate: "Fecha Inicio",
          endDate: "Fecha Fin",
          addEndDate: "Añadir Fecha Fin",
          closedPeriod: "Cerrado durante este período"
        },
        days: {
          mon: "Lunes",
          tue: "Martes",
          wed: "Miércoles",
          thu: "Jueves",
          fri: "Viernes",
          sat: "Sábado",
          sun: "Domingo"
        }
      },
      ticketz: {
        registration: {
          header: "Regístrate en la base de usuarios de Ticketz",
          description:
            "Complete los campos a continuación para registrarse en la base de usuarios de Ticketz y recibir noticias sobre el proyecto.",
          name: "Nombre",
          country: "País",
          phoneNumber: "Whatsapp Teléfono",
          submit: "Registrar"
        },
        proAd: {
          imageAlt: "Captura de pantalla de Ticketz PRO",
          title: "Ticketz PRO",
          features: {
            officialChannels:
              "WhatsApp Oficial - Instagram - Messenger y otros",
            exclusiveFeatures: "Funciones exclusivas",
            advancedSupport: "Soporte avanzado",
            easyMigration: "Migración sencilla"
          },
          subscribePrice: "Suscríbete por {{monthlyPrice}}/mes",
          subscribeSubtitle: "directamente dentro del sistema",
          ctaUpgrade: "Haz clic para ver las instrucciones de actualización",
          ctaVisitSite: "Haz clic para visitar el sitio web",
          instructions: {
            title: "Instrucciones de actualización",
            stepIntro:
              "Si instalaste las imágenes proporcionadas por el proyecto en un servidor o VPS usando las instrucciones simplificadas, solo necesitas acceder a tu servidor y ejecutar el siguiente comando:",
            stepInstall:
              'En unos instantes Ticketz PRO estará instalado con todos tus datos; luego solo tienes que ir al menú de usuario, hacer clic en "Suscripción de Ticketz PRO" y completar tu suscripción.',
            helpPrefix:
              "Si tu instalación es diferente o crees que necesitas ayuda para instalar Ticketz PRO, ",
            helpLink: "contáctanos",
            helpSuffix: " y te ayudaremos."
          }
        },
        support: {
          title: "Apoyar el proyecto Ticketz",
          mercadopagotitle: "Tarjeta de crédito",
          recurringbrl: "Donaciones recurrentes en BRL",
          paypaltitle: "Tarjeta de crédito",
          international: "Donaciones en USD"
        }
      }
    }
  }
};

export { messages };
