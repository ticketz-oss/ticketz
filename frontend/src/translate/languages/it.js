const messages = {
  it: {
    translations: {
      common: {
        search: "Cerca",
        edit: "Modifica",
        delete: "Elimina",
        cancel: "Annulla",
        save: "Salva",
        new: "Nuovo",
        confirm: "Conferma",
        close: "Chiudi",
        showPassword: "Mostra password",
        hidePassword: "Nascondi password",
        error: "Errore",
        success: "Successo",
        actions: "Azioni",
        add: "Aggiungi",
        name: "Nome",
        email: "Email",
        phone: "Telefono",
        company: "Azienda",
        user: "Utente",
        connection: "Connessione",
        queue: "Coda",
        contact: "Contatto",
        status: "Stato",
        active: "Attivo",
        inactive: "Inattivo",
        all: "Tutti",
        serverTime: "Ora del server:",
        clientTime: "Ora del client:",
        differenceMinutes: "Differenza: {{count}} minuto(i)"
      },
      signup: {
        title: "Registrati",
        toasts: {
          success: "Utente creato con successo! Effettua il login!!!",
          fail: "Errore nella creazione dell'utente. Verifica i dati inseriti."
        },
        form: {
          name: "Nome",
          email: "Email",
          password: "Password"
        },
        buttons: {
          submit: "Registrati",
          login: "Hai già un account? Accedi!"
        }
      },
      login: {
        title: "Accesso",
        form: {
          email: "Email",
          password: "Password"
        },
        buttons: {
          submit: "Accedi",
          register: "Non hai un account? Registrati!"
        }
      },
      companies: {
        title: "Registra Azienda",
        form: {
          name: "Nome dell'Azienda",
          plan: "Piano",
          token: "Token",
          submit: "Registrati",
          success: "Azienda creata con successo!"
        }
      },
      companiesManager: {
        status: {
          gracePeriod: "Periodo di Grazia",
          almostDue: "Quasi Scaduto"
        },
        section: {
          info: "Informazioni",
          basicInfo: "Informazioni di Base",
          subscription: "Abbonamento"
        },
        form: {
          campaigns: "Campagne",
          recurrence: "Ricorrenza",
          monthly: "Mensile",
          bimonthly: "Bimestrale",
          quarterly: "Trimestrale",
          semiannual: "Semestrale",
          annual: "Annuale"
        },
        buttons: {
          clear: "Cancella",
          accessAs: "Accedi come",
          incrementDueDate: "+ Scadenza",
          user: "Utente",
          users: "Utenti"
        },
        table: {
          campaigns: "Campagne",
          createdAt: "Creata il"
        },
        toasts: {
          loadError: "Impossibile caricare l'elenco dei record",
          operationSuccess: "Operazione completata con successo",
          operationError: "Impossibile eseguire l'operazione",
          operationErrorDuplicate:
            "Impossibile eseguire l'operazione. Verificare se esiste gia un'azienda con lo stesso nome o se i campi sono stati compilati correttamente"
        },
        confirmationModal: {
          deleteTitle: "Eliminazione record",
          deleteMessage: "Vuoi eliminare davvero questo record?",
          impersonateTitle: "Accedi come",
          impersonateMessage: "Vuoi accedere al sistema come questa azienda?",
          addPeriodTitle: "Aggiungi Periodo",
          addPeriodMessage:
            "Vuoi aggiungere un periodo alla data di scadenza di questa azienda?"
        },
        modal: {
          newTitle: "Nuova Azienda",
          editTitle: "Modifica Azienda"
        }
      },
      auth: {
        toasts: {
          success: "Accesso effettuato con successo!"
        },
        token: "Token"
      },
      dashboard: {
        charts: {
          perDay: {
            title: "Interazioni di oggi: "
          }
        },
        blog: {
          title: "Il blog di Ticketz",
          loading: "Caricamento articoli...",
          error: "Impossibile caricare gli articoli del blog.",
          empty: "Nessun articolo trovato.",
          showAll: "Mostra tutti gli articoli",
          showLess: "Mostra meno",
          openPost: "Leggi articolo",
          previous: "Articolo precedente",
          next: "Articolo successivo"
        }
      },
      connections: {
        title: "Connessioni",
        toasts: {
          deleted: "Connessione con WhatsApp eliminata con successo!"
        },
        confirmationModal: {
          deleteTitle: "Elimina",
          deleteMessage: "Sei sicuro? Questa azione non può essere annullata.",
          disconnectTitle: "Disconnetti",
          disconnectMessage:
            "Sei sicuro? Dovrai scansionare nuovamente il QR Code."
        },
        buttons: {
          add: "Aggiungi WhatsApp",
          disconnect: "Disconnetti",
          tryAgain: "Riprova",
          qrcode: "QR CODE",
          newQr: "Nuovo QR CODE",
          connecting: "Connessione in corso",
          showUnsupported: "Mostra Non Supportati",
          hideUnsupported: "Nascondi Non Supportati"
        },
        toolTips: {
          disconnected: {
            title: "Errore nell'avvio della sessione di WhatsApp",
            content:
              "Assicurati che il tuo telefono sia connesso a Internet e riprova, oppure richiedi un nuovo QR Code"
          },
          qrcode: {
            title: "In attesa della scansione del QR Code",
            content:
              "Clicca sul pulsante 'QR CODE' e scansiona il QR Code con il tuo telefono per avviare la sessione"
          },
          connected: {
            title: "Connessione stabilita!"
          },
          timeout: {
            title: "Connessione con il telefono persa",
            content:
              "Assicurati che il tuo telefono sia connesso a Internet e che WhatsApp sia aperto, oppure clicca sul pulsante 'Disconnetti' per ottenere un nuovo QR Code"
          },
          passkey: {
            title: "Autenticazione passkey richiesta",
            content:
              "Clicca sul pulsante passkey e usa l'estensione del browser per catturare la sessione autenticata di WhatsApp Web."
          },
          refresh: "Aggiorna connessione",
          disconnect: "Disconnetti",
          scan: "Scansiona QR Code",
          newQr: "Genera nuovo QR Code",
          retry: "Riprova",
          resetPasskey: "Reimposta sessione passkey",
          privacy: "Impostazioni Privacy"
        },
        table: {
          name: "Nome",
          status: "Stato",
          lastUpdate: "Ultimo aggiornamento",
          connectedNumber: "Numero connesso",
          default: "Predefinito",
          actions: "Azioni",
          session: "Sessione"
        },
        status: {
          connected: "Connesso",
          disconnected: "Disconnesso",
          opening: "Apertura",
          qrcode: "In attesa del QR Code",
          timeout: "Timeout",
          passkey: "Passkey Richiesto",
          pending: "In attesa",
          unsupported: "Non Supportato"
        },
        noConnections: "Nessuna connessione trovata"
      },
      internalChat: {
        title: "Chat Interno"
      },
      whatsappModal: {
        title: {
          add: "Aggiungi WhatsApp",
          edit: "Modifica WhatsApp"
        },
        form: {
          name: "Nome",
          default: "Predefinito"
        },
        buttons: {
          okAdd: "Aggiungi",
          okEdit: "Salva",
          cancel: "Annulla"
        },
        success: "WhatsApp salvato con successo."
      },
      qrCode: {
        message: "Scansiona il QR Code per avviare la sessione",
        extensionHint: "Autenticati tramite WhatsApp Web",
        startCapture: "Cattura sessione WhatsApp Web",
        installExtension: "Installa estensione di cattura"
      },
      passkeyModal: {
        title: "Estensione di cattura WhatsApp Web",
        instructions:
          "Use the browser extension to capture the authenticated WhatsApp Web session and send it to the server.",
        connectorNotFound:
          "Extension not detected. Install the passkey capture extension and reload the page.",
        connectorReady:
          "Estensione rilevata. Clicca qui sotto per autenticarti tramite WhatsApp Web.",
        startCapture: "Start Capture",
        waitingForCapture: "Waiting for WhatsApp Web session capture…",
        existingSession: "WhatsApp Web already has a session for {{number}}.",
        captureExisting: "Capture this session",
        clearAndContinue: "Clear local session and continue",
        importSent: "Session captured and sent successfully.",
        importError: "Capture failed: {{reason}}.",
        missingToken: "Capture token is missing. Please reload the page.",
        downloadExtension: "Scarica l'estensione di cattura",
        installInstructions: "Come installare",
        hideInstructions: "Nascondi istruzioni",
        instructionsIntro:
          "Segui i passaggi seguenti per installare l'estensione:",
        installStep1: "Scarica il file ZIP dell'estensione.",
        installStep2: "Estrai il file ZIP in una cartella del tuo computer.",
        installStep3: "Apri Google Chrome e vai a chrome://extensions/.",
        installStep4:
          "Attiva la Modalità sviluppatore con l'interruttore in alto a destra.",
        installStep5: 'Clicca su "Carica estensione non pacchettizzata".',
        installStep6:
          "Seleziona la cartella estratta che contiene i file dell'estensione.",
        installStep7: "L'estensione è installata e pronta all'uso.",
        installStep8:
          "Aggiorna questa pagina con F5 e prova a connetterti di nuovo."
      },
      contacts: {
        title: "Contatti",
        toasts: {
          deleted: "Contatto eliminato con successo!"
        },
        searchPlaceholder: "Cerca...",
        confirmationModal: {
          deleteTitle: "Elimina",
          importTitlte: "Importa contatti",
          deleteMessage:
            "Sei sicuro di voler eliminare questo contatto? Tutte le interazioni correlate saranno perse.",
          importMessage: "Vuoi importare tutti i contatti dal telefono?"
        },
        buttons: {
          import: "Importa Contatti",
          add: "Aggiungi Contatto"
        },
        table: {
          name: "Nome",
          whatsapp: "WhatsApp",
          email: "Email",
          actions: "Azioni"
        }
      },
      contactModal: {
        title: {
          add: "Aggiungi contatto",
          edit: "Modifica contatto"
        },
        form: {
          mainInfo: "Dati del contatto",
          extraInfo: "Informazioni aggiuntive",
          name: "Nome",
          number: "Numero di WhatsApp",
          email: "Email",
          extraName: "Nome del campo",
          extraValue: "Valore",
          disableBot: "Disabilita chatbot"
        },
        buttons: {
          addExtraInfo: "Aggiungi informazione",
          okAdd: "Aggiungi",
          okEdit: "Salva",
          cancel: "Annulla"
        },
        success: "Contatto salvato con successo."
      },
      queueModal: {
        title: {
          add: "Aggiungi coda",
          edit: "Modifica coda"
        },
        form: {
          name: "Nome",
          color: "Colore",
          greetingMessage: "Messaggio di benvenuto",
          complationMessage: "Messaggio di completamento",
          outOfHoursMessage: "Messaggio fuori orario",
          ratingMessage: "Messaggio di valutazione",
          transferMessage: "Messaggio di trasferimento",
          token: "Token"
        },
        toasts: {
          saved: "Coda salvata con successo"
        },
        buttons: {
          okAdd: "Aggiungi",
          okEdit: "Salva",
          cancel: "Annulla",
          attach: "Allega File"
        },
        serviceHours: {
          dayWeek: "Giorno della settimana",
          startTimeA: "Ora Iniziale - Turno A",
          endTimeA: "Ora Finale - Turno A",
          startTimeB: "Ora Iniziale - Turno B",
          endTimeB: "Ora Finale - Turno B",
          monday: "Lunedì",
          tuesday: "Martedì",
          wednesday: "Mercoledì",
          thursday: "Giovedì",
          friday: "Venerdì",
          saturday: "Sabato",
          sunday: "Domenica"
        }
      },
      userModal: {
        title: {
          add: "Aggiungi utente",
          edit: "Modifica utente"
        },
        form: {
          name: "Nome",
          email: "Email",
          password: "Password",
          profile: "Profilo"
        },
        buttons: {
          okAdd: "Aggiungi",
          okEdit: "Salva",
          cancel: "Annulla"
        },
        success: "Utente salvato con successo."
      },
      scheduleModal: {
        title: {
          add: "Nuova Pianificazione",
          edit: "Modifica Pianificazione"
        },
        form: {
          body: "Messaggio",
          contact: "Contatto",
          sendAt: "Data di Pianificazione",
          sentAt: "Data di Invio",
          saveMessage: "Salva Messaggio nel Ticket"
        },
        buttons: {
          okAdd: "Aggiungi",
          okEdit: "Salva",
          cancel: "Annulla"
        },
        success: "Pianificazione salvata con successo."
      },
      tagModal: {
        title: {
          add: "Nuova Tag",
          edit: "Modifica Tag",
          addKanban: "Nuova Lane",
          editKanban: "Modifica Lane"
        },
        form: {
          name: "Nome",
          color: "Colore",
          kanban: "Kanban"
        },
        buttons: {
          okAdd: "Aggiungi",
          okEdit: "Salva",
          cancel: "Annulla"
        },
        success: "Tag salvata con successo.",
        successKanban: "Lane salvata con successo."
      },
      chat: {
        noTicketMessage: "Seleziona un ticket per iniziare a conversare."
      },
      uploads: {
        titles: {
          titleUploadMsgDragDrop: "TRASCINA E RILASCIA I FILE NEL CAMPO SOTTO",
          titleFileList: "Lista dei file"
        }
      },
      todolist: {
        title: "Elenco attività",
        form: {
          name: "Nome attività"
        },
        buttons: {
          add: "Aggiungi",
          save: "Salva"
        }
      },
      ticketsManager: {
        buttons: {
          newTicket: "Nuovo"
        }
      },
      ticketsQueueSelect: {
        placeholder: "Code"
      },
      tickets: {
        toasts: {
          deleted: "Il ticket che stavi gestendo è stato eliminato."
        },
        notification: {
          message: "Messaggio da",
          nomessages: "Nessun messaggio"
        },
        tabs: {
          open: { title: "Aperti" },
          closed: { title: "Risolti" },
          groups: { title: "Gruppi" },
          search: { title: "Cerca" }
        },
        search: {
          placeholder: "Cerca ticket e messaggi"
        },
        buttons: {
          showAll: "Tutti"
        }
      },
      transferTicketModal: {
        title: "Trasferisci Ticket",
        fieldLabel: "Digita per cercare utenti",
        fieldQueueLabel: "Trasferisci alla coda",
        fieldQueuePlaceholder: "Seleziona una coda",
        noOptions: "Nessun utente trovato con questo nome",
        buttons: {
          ok: "Trasferisci",
          cancel: "Annulla"
        }
      },
      ticketsList: {
        pendingHeader: "In attesa",
        assignedHeader: "In gestione",
        noTicketsTitle: "Niente qui!",
        noTicketsMessage:
          "Nessun ticket trovato con questo stato o termine di ricerca",
        buttons: {
          accept: "Accetta"
        }
      },
      newTicketModal: {
        title: "Crea Ticket",
        fieldLabel: "Digita per cercare il contatto",
        add: "Aggiungi",
        buttons: {
          ok: "Salva",
          cancel: "Annulla"
        }
      },
      mainDrawer: {
        listItems: {
          dashboard: "Dashboard",
          connections: "Connessioni",
          tickets: "Interazioni",
          quickMessages: "Risposte Rapide",
          contacts: "Contatti",
          queues: "Code & Chatbot",
          tags: "Tag",
          administration: "Amministrazione",
          service: "Servizio",
          users: "Utenti",
          settings: "Impostazioni",
          helps: "Aiuto",
          messagesAPI: "API",
          schedules: "Pianificazioni",
          campaigns: "Campagne",
          annoucements: "Informazioni",
          chats: "Chat Interna",
          financeiro: "Finanziario",
          logout: "Esci",
          management: "Gestione",
          kanban: "Kanban",
          tasks: "Compiti"
        },
        appBar: {
          i18n: {
            language: "Italiano",
            language_short: "IT"
          },
          user: {
            profile: "Profilo",
            subscriptionValidUntilLabel: "Abbonamento valido fino al",
            darkmode: "Modalità scura",
            lightmode: "Modalità chiara",
            language: "Seleziona lingua",
            about: "Informazioni",
            logout: "Esci"
          }
        }
      },
      messagesAPI: {
        title: "API",
        textMessage: {
          number: "Numero",
          body: "Messaggio",
          token: "Token registrato"
        },
        mediaMessage: {
          number: "Numero",
          body: "Nome del file",
          media: "File",
          token: "Token registrato"
        }
      },
      notifications: {
        noTickets: "Nessuna notifica."
      },
      quickMessages: {
        title: "Risposte Rapide",
        buttons: {
          add: "Nuova Risposta"
        },
        dialog: {
          shortcode: "Scorciatoia",
          message: "Risposta"
        }
      },
      kanban: {
        title: "Kanban",
        searchPlaceholder: "Cerca",
        subMenus: {
          list: "Pannello",
          tags: "Lanes"
        }
      },
      tagsKanban: {
        title: "Lanes",
        laneDefault: "Aperto",
        confirmationModal: {
          deleteTitle: "Sei sicuro di voler eliminare questa Lane?",
          deleteMessage: "Questa azione non può essere annullata."
        },
        table: {
          name: "Nome",
          color: "Colore",
          tickets: "Tickets",
          actions: "Azioni"
        },
        buttons: {
          add: "Nuova Lane"
        },
        toasts: {
          deleted: "Lane eliminata con successo."
        }
      },
      contactLists: {
        title: "Liste di Contatti",
        table: {
          name: "Nome",
          contacts: "Contatti",
          actions: "Azioni"
        },
        buttons: {
          add: "Nuova Lista"
        },
        dialog: {
          name: "Nome",
          company: "Azienda",
          okEdit: "Modifica",
          okAdd: "Aggiungi",
          add: "Aggiungi",
          edit: "Modifica",
          cancel: "Annulla"
        },
        confirmationModal: {
          deleteTitle: "Elimina",
          deleteMessage: "Questa azione non può essere annullata."
        },
        toasts: {
          deleted: "Registro eliminato",
          created: "Registro creato"
        }
      },
      contactListItems: {
        title: "Contatti",
        searchPlaceholder: "Cerca",
        buttons: {
          add: "Nuovo",
          lists: "Liste",
          import: "Importa"
        },
        dialog: {
          name: "Nome",
          number: "Numero",
          whatsapp: "WhatsApp",
          email: "Email",
          okEdit: "Modifica",
          okAdd: "Aggiungi",
          add: "Aggiungi",
          edit: "Modifica",
          cancel: "Annulla"
        },
        table: {
          name: "Nome",
          number: "Numero",
          whatsapp: "WhatsApp",
          email: "Email",
          actions: "Azioni"
        },
        confirmationModal: {
          deleteTitle: "Elimina",
          deleteMessage: "Questa azione non può essere annullata.",
          importMessage: "Vuoi importare i contatti da questo foglio?",
          importTitlte: "Importa"
        },
        toasts: {
          deleted: "Registro eliminato"
        }
      },
      campaigns: {
        title: "Campagne",
        searchPlaceholder: "Cerca",
        buttons: {
          add: "Nuova Campagna",
          contactLists: "Liste di Contatti"
        },
        table: {
          name: "Nome",
          whatsapp: "Connessione",
          contactList: "Lista di Contatti",
          status: "Stato",
          scheduledAt: "Pianificazione",
          completedAt: "Completata",
          confirmation: "Conferma",
          actions: "Azioni"
        },
        dialog: {
          new: "Nuova Campagna",
          update: "Modifica Campagna",
          readonly: "Solo Visualizzazione",
          form: {
            name: "Nome",
            message1: "Messaggio 1",
            message2: "Messaggio 2",
            message3: "Messaggio 3",
            message4: "Messaggio 4",
            message5: "Messaggio 5",
            confirmationMessage1: "Messaggio di Conferma 1",
            confirmationMessage2: "Messaggio di Conferma 2",
            confirmationMessage3: "Messaggio di Conferma 3",
            confirmationMessage4: "Messaggio di Conferma 4",
            confirmationMessage5: "Messaggio di Conferma 5",
            messagePlaceholder: "Contenuto del messaggio",
            whatsapp: "Connessione",
            status: "Stato",
            scheduledAt: "Pianificazione",
            confirmation: "Conferma",
            contactList: "Lista di Contatti"
          },
          buttons: {
            add: "Aggiungi",
            edit: "Aggiorna",
            okadd: "Ok",
            cancel: "Annulla Invii",
            restart: "Riavvia Invii",
            close: "Chiudi",
            attach: "Allega File"
          }
        },
        confirmationModal: {
          deleteTitle: "Elimina",
          deleteMessage: "Questa azione non può essere annullata."
        },
        toasts: {
          success: "Operazione completata con successo",
          cancel: "Campagna annullata",
          restart: "Campagna riavviata",
          deleted: "Registro eliminato"
        }
      },
      announcements: {
        markdown: "Markdown",
        unreadOnly: "Solo non letti",
        download: "Scarica",
        priority1: "Alta",
        priority2: "Media",
        priority3: "Bassa",
        admins: "Amministratori",
        users: "Operatori",
        header: "Intestazione (PNG/JPEG, max 2 MiB)",
        attachment: "Allegato (PDF, XLSX, PNG o JPEG, max 10 MiB)",
        image: "Immagine",
        label: "Etichetta",
        url: "URL HTTPS",
        moveUp: "Sposta su",
        addButton: "Aggiungi pulsante",
        preview: "Anteprima",
        heading: "Titolo",
        bold: "Grassetto",
        italic: "Corsivo",
        list: "Elenco",
        quote: "Citazione",
        link: "Link",
        title: "Informazioni",
        searchPlaceholder: "Cerca",
        buttons: {
          add: "Nuova Informazione",
          contactLists: "Liste di Informazioni"
        },
        table: {
          priority: "Priorità",
          title: "Titolo",
          text: "Testo",
          mediaName: "File",
          status: "Stato",
          actions: "Azioni"
        },
        filter: {
          status: "Stato",
          all: "Tutti",
          active: "Attivi",
          inactive: "Inattivi"
        },
        dialog: {
          edit: "Modifica Informazione",
          add: "Nuova Informazione",
          update: "Modifica Informazione",
          readonly: "Solo Visualizzazione",
          readAt: "Letto il",
          form: {
            targetAudience: "Destinatari",
            scheduledAt: "Pubblicazione (ora locale)",
            expiresAt: "Scadenza (ora locale)",
            footer: "Piè di pagina",
            priority: "Priorità",
            title: "Titolo",
            text: "Testo",
            mediaPath: "File",
            status: "Stato"
          },
          buttons: {
            add: "Aggiungi",
            edit: "Aggiorna",
            okadd: "Ok",
            cancel: "Annulla",
            close: "Chiudi",
            markAsRead: "Segna come letto",
            attach: "Allega File"
          }
        },
        confirmationModal: {
          deleteTitle: "Elimina",
          deleteMessage: "Questa azione non può essere annullata."
        },
        toasts: {
          success: "Operazione completata con successo",
          deleted: "Registro eliminato"
        }
      },
      campaignsConfig: {
        title: "Configurazioni Campagne"
      },
      queues: {
        title: "Code & Chatbot",
        table: {
          name: "Nome",
          color: "Colore",
          greeting: "Messaggio di benvenuto",
          actions: "Azioni"
        },
        toasts: {
          deleted: "Coda rimossa con successo"
        },
        buttons: {
          add: "Aggiungi coda"
        },
        confirmationModal: {
          deleteTitle: "Elimina",
          deleteMessage:
            "Sei sicuro? Questa azione non può essere annullata! Le interazioni di questa coda continueranno ad esistere, ma non avranno più nessuna coda assegnata."
        }
      },
      queueSelect: {
        inputLabel: "Code"
      },
      users: {
        title: "Utenti",
        table: {
          name: "Nome",
          email: "Email",
          profile: "Profilo",
          actions: "Azioni"
        },
        buttons: {
          add: "Aggiungi utente"
        },
        toasts: {
          deleted: "Utente eliminato con successo."
        },
        confirmationModal: {
          deleteTitle: "Elimina",
          deleteMessage:
            "Tutti i dati dell'utente saranno persi. Le interazioni aperte di questo utente saranno spostate nella coda."
        }
      },
      helps: {
        title: "Centro di Aiuto"
      },
      about: {
        aboutthe: "Informazioni su",
        copyright: "© 2024 - Funzionante con ticketz",
        buttonclose: "Chiudi",
        title: "Informazioni su ticketz",
        abouttitle: "Origine e miglioramenti",
        aboutdetail:
          "Il ticketz è derivato indirettamente dal progetto Whaticket con miglioramenti condivisi dagli sviluppatori del sistema EquipeChat attraverso il canale VemFazer su YouTube, successivamente migliorati da Claudemir Todo Bom",
        aboutauthorsite: "Sito dell'autore",
        aboutwhaticketsite: "Sito della comunità Whaticket su Github",
        aboutvemfazersite: "Sito del canale Vem Fazer su Github",
        licenseheading: "Licenza Open Source",
        licensedetail:
          "Il ticketz è concesso in licenza sotto la GNU Affero General Public License versione 3, il che significa che qualsiasi utente che ha accesso a questa applicazione ha il diritto di ottenere l'accesso al codice sorgente. Maggiori informazioni nei link sottostanti:",
        licensefulltext: "Testo completo della licenza",
        licensesourcecode: "Codice sorgente di ticketz"
      },
      schedules: {
        title: "Pianificazioni",
        confirmationModal: {
          deleteTitle: "Sei sicuro di voler eliminare questa Pianificazione?",
          deleteMessage: "Questa azione non può essere annullata."
        },
        table: {
          contact: "Contatto",
          body: "Messaggio",
          sendAt: "Data di Pianificazione",
          sentAt: "Data di Invio",
          status: "Stato",
          actions: "Azioni"
        },
        buttons: {
          add: "Nuova Pianificazione"
        },
        toasts: {
          deleted: "Pianificazione eliminata con successo."
        }
      },
      tags: {
        title: "Tag",
        confirmationModal: {
          deleteTitle: "Sei sicuro di voler eliminare questa Tag?",
          deleteMessage: "Questa azione non può essere annullata."
        },
        table: {
          name: "Nome",
          color: "Colore",
          tickets: "Registrazioni",
          actions: "Azioni",
          id: "Id",
          kanban: "Kanban"
        },
        buttons: {
          add: "Nuova Tag"
        },
        toasts: {
          deleted: "Tag eliminata con successo."
        }
      },
      whitelabel: {
        primaryColorLight: "Colore primario chiaro",
        primaryColorDark: "Colore primario scuro",
        lightLogo: "Logo app chiaro",
        darkLogo: "Logo app scuro",
        favicon: "Favicon dell'app",
        appname: "Nome app",
        logoHint: "Preferisci SVG e proporzioni 28:10",
        faviconHint: "Preferisci un'immagine SVG quadrata o PNG 512x512",
        loginLinks: "Link di login",
        loginLinksHint:
          "Aggiungi coppie titolo e URL da mostrare sotto il box di login su desktop e mobile.",
        linkTitle: "Titolo del link",
        linkUrl: "URL del link",
        removeLink: "Rimuovi link",
        sidePanelImage: "Immagine laterale del login",
        sidePanelImageHint:
          "Mostrata sul lato sinistro del modulo di login nei layout desktop.",
        backgroundContent: "Contenuto di sfondo del login",
        backgroundContentHint:
          "Supporta immagini, file SVG e video MP4 per lo sfondo della schermata di login.",
        noFileSelected: "Nessun file selezionato.",
        buildExtension: "Crea estensione WA Session Capture",
        buildingExtension: "Creazione estensione in corso…",
        downloadExtension: "Scarica estensione",
        extensionHint:
          "Crea un'estensione Chrome whitelabel. Il ZIP scaricato contiene già i file dell'estensione: estrailo e carica la cartella estratta come estensione non pacchettizzata.",
        extensionBuildStarted:
          "Creazione dell'estensione avviata. Riceverai una notifica quando sarà pronta.",
        extensionBuildFailed:
          "Impossibile avviare la creazione dell'estensione.",
        extensionBuilt: "Estensione creata con successo.",
        extensionBuildUnknownError: "Errore di creazione sconosciuto."
      },
      settings: {
        restartBackend: {
          button: "Riavvia Backend",
          restarting: "Riavvio…",
          success: "Riavvio del backend avviato.",
          error: "Errore durante il riavvio del backend."
        },
        group: {
          general: "Generale",
          timeouts: "Tempi di attesa",
          officeHours: "Orario di lavoro",
          groups: "Gruppi",
          confidenciality: "Riservatezza",
          api: "API",
          serveradmin: "Amministrazione del server"
        },
        success: "Impostazioni salvate con successo.",
        title: "Impostazioni",
        settings: {
          userCreation: {
            name: "Creazione utente",
            options: {
              enabled: "Attivato",
              disabled: "Disattivato"
            }
          }
        },
        validations: {
          title: "Valutazioni",
          options: {
            enabled: "Abilitato",
            disabled: "Disabilitato"
          }
        },
        OfficeManagement: {
          title: "Gestione dell'orario di lavoro",
          options: {
            disabled: "Disabilitato",
            ManagementByDepartment: "Gestione per coda",
            ManagementByCompany: "Gestione per azienda"
          }
        },
        outOfHoursAction: {
          title: "Azione fuori orario",
          options: {
            pending: "Lascia come pendente",
            closed: "Chiudi ticket"
          }
        },
        IgnoreGroupMessages: {
          title: "Ignora messaggi di gruppo",
          options: {
            enabled: "Attivato",
            disabled: "Disattivato"
          }
        },
        soundGroupNotifications: {
          title: "Notifiche sonore di gruppo",
          options: {
            enabled: "Attivato",
            disabled: "Disattivato"
          }
        },
        groupsTab: {
          title: "Scheda Gruppi",
          options: {
            enabled: "Attivato",
            disabled: "Disattivato"
          }
        },
        DesktopActionIconZoom: {
          title: "Dimensione dell'icona di azione del ticket"
        },
        VoiceAndVideoCalls: {
          title: "Chiamate vocali e video",
          options: {
            enabled: "Ignora",
            disabled: "informa indisponibilità"
          }
        },
        AutomaticChatbotOutput: {
          title: "Uscita automatica del chatbot",
          options: {
            enabled: "Attivato",
            disabled: "Disattivato"
          }
        },
        ShowNumericEmoticons: {
          title: "Visualizza emoji numerici nella coda",
          options: {
            enabled: "Attivato",
            disabled: "Disattivato"
          }
        },
        QuickMessages: {
          title: "Messaggi Rapidi",
          options: {
            enabled: "Per azienda",
            disabled: "Per utente"
          }
        },
        AllowRegistration: {
          title: "Permetti registrazione",
          options: {
            enabled: "Attivato",
            disabled: "Disattivato"
          }
        },
        RecaptchaSiteKey: {
          title: "Chiave del sito reCAPTCHA",
          helperText: "È supportato solo reCAPTCHA invisibile"
        },
        RecaptchaSecretKey: {
          title: "Chiave segreta reCAPTCHA"
        },
        MultiThreadedWbot: {
          title: "Worker Multithread WhatsApp",
          options: {
            enabled: "Attivato",
            disabled: "Disattivato"
          }
        },
        FileDownloadLimit: {
          title: "Limite di download dei file (MB)"
        },
        messageVisibility: {
          title: "Visibilità del messaggio",
          options: {
            respectMessageQueue: "Rispetta coda del messaggio",
            respectTicketQueue: "Rispetta coda del ticket"
          }
        },
        keepQueueAndUser: {
          title: "Mantieni coda e utente nel ticket chiuso",
          options: {
            enabled: "Attivato",
            disabled: "Disattivato"
          }
        },
        WelcomeGreeting: {
          greetings: "Ciao",
          welcome: "Benvenuto a",
          expirationTime: "Attivo fino a"
        },
        Options: {
          title: "Opzioni"
        },
        Companies: {
          title: "Aziende"
        },
        schedules: {
          title: "Orari"
        },
        Plans: {
          title: "Piani",
          new: "Nuovo Piano",
          edit: "Modifica Piano"
        },
        Help: {
          title: "Aiuto"
        },
        Whitelabel: {
          title: "Whitelabel"
        },
        PaymentGateways: {
          title: "Gateway di pagamento"
        },
        i18nSettings: {
          title: "Traduzioni"
        },
        docker: {
          title: "Contenitori Docker",
          description:
            "Gestisci i contenitori del server: verifica gli aggiornamenti delle immagini, pull+riavvia o riavvia.",
          selfBadge: "questo backend",
          notChecked: "Non verificato",
          updateAvailable: "Aggiornamento disponibile",
          upToDate: "Aggiornato",
          unavailable: "Non disponibile",
          unavailableMessage:
            "Servizio Docker non disponibile su questo server. Verifica che il socket Docker sia montato nel contenitore del backend.",
          columns: {
            name: "Nome",
            image: "Immagine",
            state: "Stato",
            created: "Creato il",
            update: "Aggiornamento",
            actions: "Azioni"
          },
          actions: {
            refreshList: "Aggiorna elenco",
            checkUpdates: "Verifica aggiornamenti",
            checkUpdate: "Verifica aggiornamento",
            updateBackendFrontend: "Aggiorna backend e frontend",
            updatingBackendFrontend: "Aggiornamento backend e frontend...",
            update: "Pull + riavvia",
            restart: "Riavvia"
          },
          toasts: {
            updateAvailable: "Aggiornamento disponibile per {{name}}",
            selfUpdate:
              "Il backend sta venendo aggiornato e verrà riavviato. Attendi qualche istante e ricarica la pagina.",
            selfRestart:
              "Il backend sta riavviando. Attendi qualche istante e ricarica la pagina.",
            restarted: "{{name}} riavviato",
            noUpdates: "Nessun aggiornamento disponibile."
          },
          confirm: {
            updateTitle: "Aggiorna {{name}}",
            updateAllTitle: "Aggiorna backend e frontend",
            updateAllBody:
              "I contenitori backend e frontend verranno aggiornati (pull + ricreazione). Il contenitore del backend verrà riavviato e l'applicazione sarà non disponibile per qualche istante. Vuoi continuare?",
            restartTitle: "Riavvia {{name}}",
            updateBody:
              'L\'immagine "{{image}}" verrà scaricata e il contenitore verrà ricreato con la nuova versione. Vuoi continuare?',
            restartBody:
              'Il contenitore "{{name}}" verrà riavviato. Vuoi continuare?',
            selfWarning:
              "Questo è il contenitore del backend: l'applicazione sarà non disponibile per qualche istante."
          },
          dashboardBanner: {
            title: "Aggiornamenti contenitori disponibili",
            description:
              "Sono disponibili aggiornamenti di immagine backend e/o frontend.",
            updateAll: "Aggiorna backend e frontend",
            updating: "Aggiornamento...",
            confirmBody:
              "I contenitori backend e frontend verranno aggiornati (pull + ricreazione). Il contenitore del backend verrà riavviato e l'applicazione sarà non disponibile per circa 1 minuto. Vuoi continuare?"
          }
        }
      },
      messagesList: {
        header: {
          assignedTo: "Assegnato a:",
          buttons: {
            return: "Ritorna",
            resolve: "Risolvi",
            reopen: "Riapri",
            accept: "Accetta"
          }
        },
        openPaymentLink: "Apri link di pagamento"
      },
      messagesInput: {
        placeholderOpen: "Digita un messaggio",
        placeholderClosed:
          "Riapri o accetta questo ticket per inviare un messaggio.",
        signMessage: "Firma",
        replying: "Rispondendo",
        editing: "Modificando"
      },
      message: {
        edited: "Modificata"
      },
      contactDrawer: {
        header: "Dati del contatto",
        buttons: {
          edit: "Modifica contatto"
        },
        extraInfo: "Altre informazioni"
      },
      ticketOptionsMenu: {
        schedule: "Pianificazione",
        delete: "Elimina",
        transfer: "Trasferisci",
        appointmentsModal: {
          title: "Osservazioni del Ticket",
          textarea: "Osservazione",
          placeholder: "Inserisci qui le informazioni che desideri registrare"
        },
        confirmationModal: {
          title: "Elimina il ticket del contatto",
          message:
            "Attenzione! Tutti i messaggi relativi al ticket saranno persi."
        },
        buttons: {
          delete: "Elimina",
          cancel: "Annulla"
        }
      },
      confirmationModal: {
        deleteRecordTitle: "Elimina: {{type}} - {{name}}",
        deleteRecordMessage: 'Eliminare questo elemento? {{type}}: "{{name}}"',
        confirmationWord: "escludere",
        typeToConfirm: "Digita {{word}} per confermare",
        buttons: {
          confirm: "Ok",
          cancel: "Annulla"
        }
      },
      messageOptionsMenu: {
        delete: "Elimina",
        edit: "Modifica",
        history: "Cronologia",
        reply: "Rispondi",
        confirmationModal: {
          title: "Eliminare il messaggio?",
          message: "Questa azione non può essere annullata."
        }
      },
      messageHistoryModal: {
        close: "Chiudi",
        title: "Cronologia delle modifiche del messaggio"
      },
      presence: {
        unavailable: "Non disponibile",
        available: "Disponibile",
        composing: "Sta scrivendo...",
        recording: "Sta registrando...",
        paused: "In pausa"
      },
      privacyModal: {
        title: "Modifica Privacy di WhatsApp",
        buttons: {
          cancel: "Annulla",
          okEdit: "Salva"
        },
        form: {
          menu: {
            all: "Tutti",
            none: "Nessuno",
            contacts: "I miei contatti",
            contact_blacklist: "Contatti selezionati",
            match_last_seen: "Simile a Ultimo Visto",
            known: "Conosciuti",
            disable: "Disattivata",
            hrs24: "24 Ore",
            dias7: "7 Giorni",
            dias90: "90 Giorni"
          },
          readreceipts: "Per aggiornare la privacy delle ricevute di lettura",
          profile: "Per aggiornare la privacy della foto del profilo",
          status: "Per aggiornare la privacy degli stati",
          online: "Per aggiornare la privacy online",
          last: "Per aggiornare la privacy dell'Ultimo Visto",
          groupadd: "Per aggiornare la privacy di Aggiunta ai gruppi",
          calladd: "Per aggiornare la privacy di Aggiunta alle chiamate",
          disappearing: "Per aggiornare la Modalità di Scomparsa Predefinita"
        }
      },
      frontendErrors: {
        ERR_CONFIG_ERROR: "Errore di configurazione. Contatta il supporto.",
        ERR_CLOCK_OUT_OF_SYNC:
          "Orologio non sincronizzato. Controlla le impostazioni di data e ora del tuo dispositivo.",
        ERR_BACKEND_UNREACHABLE:
          "Backend non raggiungibile. Riprova più tardi.",
        ERR_BACKEND_NOT_READY:
          "Il backend si sta avviando e non è ancora pronto. Nuovo tentativo automatico."
      },
      backendErrors: {
        ERR_ANNOUNCEMENT_INVALID: "Verifica i campi dell’annuncio.",
        ERR_ANNOUNCEMENT_BUTTONS:
          "Usa fino a tre pulsanti con etichetta e link HTTPS valido.",
        ERR_ANNOUNCEMENT_CONTENT:
          "Controlla il testo (max 20 KiB). Niente HTML, immagini o link senza HTTPS in Markdown.",
        ERR_ANNOUNCEMENT_DATES: "Verifica le date di pubblicazione e scadenza.",
        ERR_ANNOUNCEMENT_FILE:
          "Verifica formato, dimensione e risoluzione del file.",
        ERR_NO_ANNOUNCEMENT_FOUND: "Annuncio non disponibile.",
        ERR_INTERNAL:
          "Errore interno del server. Si prega di contattare il supporto.",
        ERR_NO_OTHER_WHATSAPP: "Deve esserci almeno un WhatsApp predefinito.",
        ERR_NO_DEF_WAPP_FOUND:
          "Nessun WhatsApp predefinito trovato. Controlla la pagina delle connessioni.",
        ERR_WAPP_NOT_INITIALIZED:
          "Questa sessione di WhatsApp non è stata inizializzata. Controlla la pagina delle connessioni.",
        ERR_WAPP_SESSION_START_PENDING:
          "La sessione WhatsApp è ancora in avvio. Riprova tra qualche istante.",
        ERR_WAPP_CHECK_CONTACT:
          "Impossibile verificare il contatto di WhatsApp. Controlla la pagina delle connessioni",
        ERR_WAPP_INVALID_CONTACT: "Questo non è un numero di WhatsApp valido.",
        ERR_WAPP_DOWNLOAD_MEDIA:
          "Impossibile scaricare i media da WhatsApp. Controlla la pagina delle connessioni.",
        ERR_INVALID_CREDENTIALS:
          "Errore di autenticazione. Per favore, riprova.",
        ERR_SENDING_WAPP_MSG:
          "Errore nell'invio del messaggio di WhatsApp. Controlla la pagina delle connessioni.",
        ERR_DELETE_WAPP_MSG: "Impossibile eliminare il messaggio di WhatsApp.",
        ERR_EDITING_WAPP_MSG:
          "Impossibile modificare il messaggio di WhatsApp.",
        ERR_OTHER_OPEN_TICKET:
          "Esiste già un ticket aperto per questo contatto.",
        ERR_SESSION_EXPIRED: "Sessione scaduta. Per favore, accedi di nuovo.",
        ERR_USER_CREATION_DISABLED:
          "La creazione dell'utente è stata disabilitata dall'amministratore.",
        ERR_NO_PERMISSION: "Non hai il permesso di accedere a questa funzione.",
        ERR_DUPLICATED_CONTACT: "Esiste già un contatto con questo numero.",
        ERR_NO_SETTING_FOUND: "Nessuna impostazione trovata con questo ID.",
        ERR_NO_CONTACT_FOUND: "Nessun contatto trovato con questo ID.",
        ERR_NO_TICKET_FOUND: "Nessun ticket trovato con questo ID.",
        ERR_NO_USER_FOUND: "Nessun utente trovato con questo ID.",
        ERR_NO_WAPP_FOUND: "Nessun WhatsApp trovato con questo ID.",
        ERR_CREATING_MESSAGE:
          "Errore nella creazione del messaggio nel database.",
        ERR_CREATING_TICKET: "Errore nella creazione del ticket nel database.",
        ERR_FETCH_WAPP_MSG:
          "Errore nel recupero del messaggio su WhatsApp, potrebbe essere troppo vecchio.",
        ERR_QUEUE_COLOR_ALREADY_EXISTS:
          "Questo colore è già in uso, scegline un altro.",
        ERR_WAPP_GREETING_REQUIRED:
          "Il messaggio di benvenuto è obbligatorio quando ci sono più code."
      },
      ticketz: {
        registration: {
          header: "Registrati nella base utenti di Ticketz",
          description:
            "Compila i campi sottostanti per registrarti nella base utenti di Ticketz e ricevere aggiornamenti sul progetto.",
          name: "Nome",
          country: "Paese",
          phoneNumber: "Numero di WhatsApp",
          submit: "Registrati"
        },
        proAd: {
          imageAlt: "Screenshot di Ticketz PRO",
          title: "Ticketz PRO",
          features: {
            officialChannels:
              "WhatsApp ufficiale - Instagram - Messenger e altri",
            exclusiveFeatures: "Funzionalità esclusive",
            advancedSupport: "Supporto avanzato",
            easyMigration: "Migrazione semplificata"
          },
          subscribePrice: "Abbonati per {{monthlyPrice}}/mese",
          subscribeSubtitle: "direttamente nel sistema",
          ctaUpgrade: "Clicca per le istruzioni di upgrade",
          ctaVisitSite: "Clicca per visitare il sito",
          instructions: {
            title: "Istruzioni di upgrade",
            stepIntro:
              "Se hai installato le immagini fornite dal progetto su un server o VPS usando le istruzioni semplificate, devi solo accedere al server ed eseguire il comando seguente:",
            stepInstall:
              'Tra pochi istanti Ticketz PRO sarà installato con tutti i tuoi dati; poi vai nel menu utente, clicca su "Abbonamento Ticketz PRO" e completa l\'abbonamento.',
            helpPrefix:
              "Se la tua installazione è diversa o pensi di aver bisogno di aiuto per installare Ticketz PRO, ",
            helpLink: "contattaci",
            helpSuffix: " e ti aiuteremo!"
          }
        },
        support: {
          title: "Supporta il progetto Ticketz Open Source",
          mercadopagotitle: "Carta di Credito",
          recurringbrl: "Donazione ricorrente in R$",
          paypaltitle: "Carta di Credito",
          international: "Internazionale in US$"
        }
      }
    }
  }
};

export { messages };
