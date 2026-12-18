const messages = {
  de: {
    translations: {
      common: {
        search: "Suchen",
        edit: "Bearbeiten",
        delete: "Löschen",
        cancel: "Abbrechen",
        save: "Speichern",
        new: "Neu",
        confirm: "Bestätigen",
        close: "Schließen",
        showPassword: "Passwort anzeigen",
        hidePassword: "Passwort verbergen",
        error: "Fehler",
        success: "Erfolg",
        actions: "Aktionen",
        add: "Hinzufügen",
        name: "Name",
        email: "E-Mail",
        phone: "Telefon",
        company: "Firma",
        user: "Benutzer",
        connection: "Verbindung",
        queue: "Warteschlange",
        contact: "Kontakt",
        status: "Status",
        active: "Aktiv",
        inactive: "Inaktiv",
        all: "Alle",
        serverTime: "Serverzeit:",
        clientTime: "Clientzeit:",
        differenceMinutes: "Unterschied: {{count}} Minute(n)"
      },
      signup: {
        title: "Registrieren",
        toasts: {
          success: "Benutzer erfolgreich erstellt! Bitte einloggen!!!",
          fail: "Fehler beim Erstellen des Benutzers. Überprüfen Sie die angegebenen Daten."
        },
        form: {
          name: "Name",
          email: "Email",
          password: "Passwort"
        },
        buttons: {
          submit: "Registrieren",
          login: "Haben Sie bereits ein Konto? Einloggen!"
        }
      },
      login: {
        title: "Anmelden",
        form: {
          email: "Email",
          password: "Passwort"
        },
        buttons: {
          submit: "Einloggen",
          register: "Noch kein Konto? Registrieren!"
        }
      },
      companies: {
        title: "Unternehmen registrieren",
        form: {
          name: "Name des Unternehmens",
          plan: "Plan",
          token: "Token",
          submit: "Registrieren",
          success: "Unternehmen erfolgreich erstellt!"
        }
      },
      companiesManager: {
        status: {
          gracePeriod: "Kulanzfrist",
          almostDue: "Fast Faellig"
        },
        section: {
          info: "Information",
          basicInfo: "Grundinformationen",
          subscription: "Abonnement"
        },
        form: {
          campaigns: "Kampagnen",
          recurrence: "Wiederkehrend",
          monthly: "Monatlich",
          bimonthly: "Zweimonatlich",
          quarterly: "Vierteljaehrlich",
          semiannual: "Halbjaehrlich",
          annual: "Jaehrlich"
        },
        buttons: {
          clear: "Leeren",
          accessAs: "Zugreifen als",
          incrementDueDate: "+ Faelligkeitsdatum",
          user: "Benutzer",
          users: "Benutzer"
        },
        table: {
          campaigns: "Kampagnen",
          createdAt: "Erstellt am"
        },
        toasts: {
          loadError: "Datensatzliste konnte nicht geladen werden",
          operationSuccess: "Operation erfolgreich durchgefuehrt",
          operationError: "Operation konnte nicht durchgefuehrt werden",
          operationErrorDuplicate:
            "Operation konnte nicht durchgefuehrt werden. Ueberpruefen Sie, ob bereits ein Unternehmen mit demselben Namen existiert oder ob die Felder korrekt ausgefuellt wurden"
        },
        confirmationModal: {
          deleteTitle: "Datensatz loeschen",
          deleteMessage: "Moechten Sie diesen Datensatz wirklich loeschen?",
          impersonateTitle: "Zugreifen als",
          impersonateMessage:
            "Moechten Sie das System als dieses Unternehmen aufrufen?",
          addPeriodTitle: "Zeitraum hinzufuegen",
          addPeriodMessage:
            "Moechten Sie einen Zeitraum zum Faelligkeitsdatum dieses Unternehmens hinzufuegen?"
        },
        modal: {
          newTitle: "Neues Unternehmen",
          editTitle: "Unternehmen bearbeiten"
        }
      },
      auth: {
        toasts: {
          success: "Erfolgreich eingeloggt!"
        },
        token: "Token"
      },
      dashboard: {
        charts: {
          perDay: {
            title: "Heutige Interaktionen: "
          }
        },
        blog: {
          title: "Ticketz-Blog",
          loading: "Lade Blogbeitraege...",
          error: "Blogbeitraege konnten nicht geladen werden.",
          empty: "Keine Blogbeitraege gefunden.",
          showAll: "Alle Beitraege anzeigen",
          showLess: "Weniger anzeigen",
          openPost: "Beitrag lesen",
          previous: "Vorheriger Beitrag",
          next: "Naechster Beitrag"
        }
      },
      connections: {
        title: "Verbindungen",
        toasts: {
          deleted: "Verbindung mit WhatsApp erfolgreich gelöscht!"
        },
        confirmationModal: {
          deleteTitle: "Löschen",
          deleteMessage:
            "Sind Sie sicher? Diese Aktion kann nicht rückgängig gemacht werden.",
          disconnectTitle: "Trennen",
          disconnectMessage:
            "Sind Sie sicher? Sie müssen den QR-Code erneut scannen."
        },
        buttons: {
          add: "WhatsApp hinzufügen",
          disconnect: "Trennen",
          tryAgain: "Erneut versuchen",
          qrcode: "QR CODE",
          newQr: "Neuer QR CODE",
          connecting: "Verbinden",
          showUnsupported: "Nicht unterstützte anzeigen",
          hideUnsupported: "Nicht unterstützte ausblenden"
        },
        toolTips: {
          disconnected: {
            title: "Fehler beim Starten der WhatsApp-Sitzung",
            content:
              "Stellen Sie sicher, dass Ihr Telefon mit dem Internet verbunden ist, und versuchen Sie es erneut, oder fordern Sie einen neuen QR-Code an"
          },
          qrcode: {
            title: "Warten auf QR-Code-Scan",
            content:
              "Klicken Sie auf die Schaltfläche 'QR CODE' und scannen Sie den QR-Code mit Ihrem Telefon, um die Sitzung zu starten"
          },
          connected: {
            title: "Verbindung hergestellt!"
          },
          timeout: {
            title: "Verbindung zum Telefon verloren",
            content:
              "Stellen Sie sicher, dass Ihr Telefon mit dem Internet verbunden ist und WhatsApp geöffnet ist, oder klicken Sie auf die Schaltfläche 'Trennen', um einen neuen QR-Code zu erhalten"
          },
          passkey: {
            title: "Passkey-Authentifizierung erforderlich",
            content:
              "Klicken Sie auf die Passkey-Schaltfläche und verwenden Sie die Browser-Erweiterung, um die authentifizierte WhatsApp Web-Sitzung zu erfassen."
          },
          refresh: "Verbindung aktualisieren",
          disconnect: "Trennen",
          scan: "QR-Code scannen",
          newQr: "Neuen QR-Code generieren",
          retry: "Erneut versuchen",
          resetPasskey: "Passkey-Sitzung zurücksetzen",
          privacy: "Datenschutzeinstellungen"
        },
        table: {
          name: "Name",
          status: "Status",
          lastUpdate: "Letztes Update",
          connectedNumber: "Verbundene Nummer",
          default: "Standard",
          actions: "Aktionen",
          session: "Sitzung"
        },
        status: {
          connected: "Verbunden",
          disconnected: "Getrennt",
          opening: "Öffnen",
          qrcode: "Warte auf QR-Code",
          timeout: "Zeitüberschreitung",
          passkey: "Passkey Erforderlich",
          pending: "Ausstehend",
          unsupported: "Nicht Unterstützt"
        },
        noConnections: "Keine Verbindungen gefunden"
      },
      internalChat: {
        title: "Interner Chat"
      },
      whatsappModal: {
        title: {
          add: "WhatsApp hinzufügen",
          edit: "WhatsApp bearbeiten"
        },
        form: {
          name: "Name",
          default: "Standard"
        },
        buttons: {
          okAdd: "Hinzufügen",
          okEdit: "Speichern",
          cancel: "Abbrechen"
        },
        success: "WhatsApp erfolgreich gespeichert."
      },
      qrCode: {
        message: "Scannen Sie den QR-Code, um die Sitzung zu starten",
        extensionHint: "Über WhatsApp Web authentifizieren",
        startCapture: "WhatsApp Web-Sitzung erfassen",
        installExtension: "Capture-Erweiterung installieren"
      },
      passkeyModal: {
        title: "WhatsApp Web Capture-Erweiterung",
        instructions:
          "Use the browser extension to capture the authenticated WhatsApp Web session and send it to the server.",
        connectorNotFound:
          "Extension not detected. Install the passkey capture extension and reload the page.",
        connectorReady:
          "Erweiterung erkannt. Klicken Sie unten, um sich über WhatsApp Web zu authentifizieren.",
        startCapture: "Start Capture",
        waitingForCapture: "Waiting for WhatsApp Web session capture…",
        existingSession: "WhatsApp Web already has a session for {{number}}.",
        captureExisting: "Capture this session",
        clearAndContinue: "Clear local session and continue",
        importSent: "Session captured and sent successfully.",
        importError: "Capture failed: {{reason}}.",
        missingToken: "Capture token is missing. Please reload the page.",
        downloadExtension: "Capture-Erweiterung herunterladen",
        installInstructions: "Installation",
        hideInstructions: "Anleitung ausblenden",
        instructionsIntro:
          "Folgen Sie den unten stehenden Schritten, um die Erweiterung zu " +
          "installieren:",
        installStep1: "Laden Sie die ZIP-Datei der Erweiterung herunter.",
        installStep2:
          "Entpacken Sie die ZIP-Datei in einen Ordner auf Ihrem Computer.",
        installStep3:
          "Öffnen Sie Google Chrome und rufen Sie chrome://extensions/ auf.",
        installStep4:
          "Aktivieren Sie den Entwicklermodus über den Schalter oben rechts.",
        installStep5: 'Klicken Sie auf "Entpackte Erweiterung laden".',
        installStep6:
          "Wählen Sie den entpackten Ordner mit den Erweiterungsdateien aus.",
        installStep7:
          "Die Erweiterung ist jetzt installiert und einsatzbereit.",
        installStep8:
          "Aktualisieren Sie diese Seite mit F5 und versuchen Sie erneut zu verbinden."
      },
      contacts: {
        title: "Kontakte",
        toasts: {
          deleted: "Kontakt erfolgreich gelöscht!"
        },
        searchPlaceholder: "Suchen...",
        confirmationModal: {
          deleteTitle: "Löschen",
          importTitlte: "Kontakte importieren",
          deleteMessage:
            "Sind Sie sicher, dass Sie diesen Kontakt löschen möchten? Alle zugehörigen Interaktionen gehen verloren.",
          importMessage: "Möchten Sie alle Kontakte vom Telefon importieren?"
        },
        buttons: {
          import: "Kontakte importieren",
          add: "Kontakt hinzufügen"
        },
        table: {
          name: "Name",
          whatsapp: "WhatsApp",
          email: "Email",
          actions: "Aktionen"
        }
      },
      contactModal: {
        title: {
          add: "Kontakt hinzufügen",
          edit: "Kontakt bearbeiten"
        },
        form: {
          mainInfo: "Kontaktdaten",
          extraInfo: "Zusätzliche Informationen",
          name: "Name",
          number: "WhatsApp-Nummer",
          email: "Email",
          extraName: "Feldname",
          extraValue: "Wert",
          disableBot: "Chatbot deaktivieren"
        },
        buttons: {
          addExtraInfo: "Information hinzufügen",
          okAdd: "Hinzufügen",
          okEdit: "Speichern",
          cancel: "Abbrechen"
        },
        success: "Kontakt erfolgreich gespeichert."
      },
      queueModal: {
        title: {
          add: "Warteschlange hinzufügen",
          edit: "Warteschlange bearbeiten"
        },
        form: {
          name: "Name",
          color: "Farbe",
          greetingMessage: "Begrüßungsnachricht",
          complationMessage: "Abschlussnachricht",
          outOfHoursMessage: "Nachricht außerhalb der Geschäftszeiten",
          ratingMessage: "Bewertungsnachricht",
          transferMessage: "Übertragungsnachricht",
          token: "Token"
        },
        toasts: {
          saved: "Warteschlange erfolgreich gespeichert"
        },
        buttons: {
          okAdd: "Hinzufügen",
          okEdit: "Speichern",
          cancel: "Abbrechen",
          attach: "Datei anhängen"
        },
        serviceHours: {
          dayWeek: "Wochentag",
          startTimeA: "Startzeit - Schicht A",
          endTimeA: "Endzeit - Schicht A",
          startTimeB: "Startzeit - Schicht B",
          endTimeB: "Endzeit - Schicht B",
          monday: "Montag",
          tuesday: "Dienstag",
          wednesday: "Mittwoch",
          thursday: "Donnerstag",
          friday: "Freitag",
          saturday: "Samstag",
          sunday: "Sonntag"
        }
      },
      userModal: {
        title: {
          add: "Benutzer hinzufügen",
          edit: "Benutzer bearbeiten"
        },
        form: {
          name: "Name",
          email: "Email",
          password: "Passwort",
          profile: "Profil"
        },
        buttons: {
          okAdd: "Hinzufügen",
          okEdit: "Speichern",
          cancel: "Abbrechen"
        },
        success: "Benutzer erfolgreich gespeichert."
      },
      scheduleModal: {
        title: {
          add: "Neue Planung",
          edit: "Planung bearbeiten"
        },
        form: {
          body: "Nachricht",
          contact: "Kontakt",
          sendAt: "Planungsdatum",
          sentAt: "Sendedatum",
          saveMessage: "Nachricht im Ticket speichern"
        },
        buttons: {
          okAdd: "Hinzufügen",
          okEdit: "Speichern",
          cancel: "Abbrechen"
        },
        success: "Planung erfolgreich gespeichert."
      },
      tagModal: {
        title: {
          add: "Neues Tag",
          edit: "Tag bearbeiten",
          addKanban: "Neue Lane",
          editKanban: "Lane bearbeiten"
        },
        form: {
          name: "Name",
          color: "Farbe",
          kanban: "Kanban"
        },
        buttons: {
          okAdd: "Hinzufügen",
          okEdit: "Speichern",
          cancel: "Abbrechen"
        },
        success: "Tag erfolgreich gespeichert.",
        successKanban: "Lane erfolgreich gespeichert."
      },
      chat: {
        noTicketMessage: "Wählen Sie ein Ticket, um zu chatten."
      },
      uploads: {
        titles: {
          titleUploadMsgDragDrop: "DATEIEN HIERHIN ZIEHEN UND ABLEGEN",
          titleFileList: "Dateiliste"
        }
      },
      todolist: {
        title: "Aufgabenliste",
        form: {
          name: "Aufgabenname"
        },
        buttons: {
          add: "Hinzufügen",
          save: "Speichern"
        }
      },
      ticketsManager: {
        buttons: {
          newTicket: "Neu"
        }
      },
      ticketsQueueSelect: {
        placeholder: "Warteschlangen"
      },
      tickets: {
        toasts: {
          deleted: "Das von Ihnen verwaltete Ticket wurde gelöscht."
        },
        notification: {
          message: "Nachricht von",
          nomessages: "Keine Nachricht"
        },
        tabs: {
          open: { title: "Offen" },
          closed: { title: "Gelöst" },
          groups: { title: "Gruppen" },
          search: { title: "Suche" }
        },
        search: {
          placeholder: "Tickets und Nachrichten suchen"
        },
        buttons: {
          showAll: "Alle"
        }
      },
      transferTicketModal: {
        title: "Ticket übertragen",
        fieldLabel: "Benutzer suchen",
        fieldQueueLabel: "In Warteschlange übertragen",
        fieldQueuePlaceholder: "Wählen Sie eine Warteschlange",
        noOptions: "Kein Benutzer mit diesem Namen gefunden",
        buttons: {
          ok: "Übertragen",
          cancel: "Abbrechen"
        }
      },
      ticketsList: {
        pendingHeader: "Wartend",
        assignedHeader: "In Bearbeitung",
        noTicketsTitle: "Nichts hier!",
        noTicketsMessage:
          "Keine Tickets mit diesem Status oder Suchbegriff gefunden",
        buttons: {
          accept: "Akzeptieren"
        }
      },
      newTicketModal: {
        title: "Ticket erstellen",
        fieldLabel: "Kontakt suchen",
        add: "Hinzufügen",
        buttons: {
          ok: "Speichern",
          cancel: "Abbrechen"
        }
      },
      mainDrawer: {
        listItems: {
          dashboard: "Dashboard",
          connections: "Verbindungen",
          tickets: "Tickets",
          quickMessages: "Schnellantworten",
          contacts: "Kontakte",
          queues: "Warteschlangen & Chatbot",
          tags: "Tags",
          administration: "Verwaltung",
          service: "Service",
          users: "Benutzer",
          settings: "Einstellungen",
          helps: "Hilfe",
          messagesAPI: "API",
          schedules: "Planungen",
          campaigns: "Kampagnen",
          annoucements: "Ankündigungen",
          chats: "Interner Chat",
          financeiro: "Finanzen",
          logout: "Abmelden",
          management: "Management",
          kanban: "Kanban",
          tasks: "Aufgaben"
        },
        appBar: {
          i18n: {
            language: "Deutsch",
            language_short: "DE"
          },
          user: {
            profile: "Profil",
            subscriptionValidUntilLabel: "Abo gueltig bis",
            darkmode: "Dunkelmodus",
            lightmode: "Hellmodus",
            language: "Sprache auswählen",
            about: "Über",
            logout: "Abmelden"
          }
        }
      },
      messagesAPI: {
        title: "API",
        textMessage: {
          number: "Nummer",
          body: "Nachricht",
          token: "Registrierter Token"
        },
        mediaMessage: {
          number: "Nummer",
          body: "Dateiname",
          media: "Datei",
          token: "Registrierter Token"
        }
      },
      notifications: {
        noTickets: "Keine Benachrichtigungen."
      },
      quickMessages: {
        title: "Schnellantworten",
        buttons: {
          add: "Neue Antwort"
        },
        dialog: {
          shortcode: "Abkürzung",
          message: "Antwort"
        }
      },
      kanban: {
        title: "Kanban",
        searchPlaceholder: "Suche",
        subMenus: {
          list: "Tafel",
          tags: "Lanes"
        }
      },
      tagsKanban: {
        title: "Lanes",
        laneDefault: "Offen",
        confirmationModal: {
          deleteTitle: "Sind Sie sicher, dass Sie diese Lane löschen möchten?",
          deleteMessage: "Diese Aktion kann nicht rückgängig gemacht werden."
        },
        table: {
          name: "Name",
          color: "Farbe",
          tickets: "Tickets",
          actions: "Aktionen"
        },
        buttons: {
          add: "Neue Lane"
        },
        toasts: {
          deleted: "Lane erfolgreich gelöscht."
        }
      },
      contactLists: {
        title: "Kontaktlisten",
        table: {
          name: "Name",
          contacts: "Kontakte",
          actions: "Aktionen"
        },
        buttons: {
          add: "Neue Liste"
        },
        dialog: {
          name: "Name",
          company: "Unternehmen",
          okEdit: "Bearbeiten",
          okAdd: "Hinzufügen",
          add: "Hinzufügen",
          edit: "Bearbeiten",
          cancel: "Abbrechen"
        },
        confirmationModal: {
          deleteTitle: "Löschen",
          deleteMessage: "Diese Aktion kann nicht rückgängig gemacht werden."
        },
        toasts: {
          deleted: "Eintrag gelöscht",
          created: "Eintrag erstellt"
        }
      },
      contactListItems: {
        title: "Kontakte",
        searchPlaceholder: "Suche",
        buttons: {
          add: "Neu",
          lists: "Listen",
          import: "Importieren"
        },
        dialog: {
          name: "Name",
          number: "Nummer",
          whatsapp: "WhatsApp",
          email: "Email",
          okEdit: "Bearbeiten",
          okAdd: "Hinzufügen",
          add: "Hinzufügen",
          edit: "Bearbeiten",
          cancel: "Abbrechen"
        },
        table: {
          name: "Name",
          number: "Nummer",
          whatsapp: "WhatsApp",
          email: "Email",
          actions: "Aktionen"
        },
        confirmationModal: {
          deleteTitle: "Löschen",
          deleteMessage: "Diese Aktion kann nicht rückgängig gemacht werden.",
          importMessage:
            "Möchten Sie die Kontakte aus dieser Tabelle importieren?",
          importTitlte: "Importieren"
        },
        toasts: {
          deleted: "Eintrag gelöscht"
        }
      },
      campaigns: {
        title: "Kampagnen",
        searchPlaceholder: "Suche",
        buttons: {
          add: "Neue Kampagne",
          contactLists: "Kontaktlisten"
        },
        table: {
          name: "Name",
          whatsapp: "Verbindung",
          contactList: "Kontaktliste",
          status: "Status",
          scheduledAt: "Planung",
          completedAt: "Abgeschlossen",
          confirmation: "Bestätigung",
          actions: "Aktionen"
        },
        dialog: {
          new: "Neue Kampagne",
          update: "Kampagne bearbeiten",
          readonly: "Nur Lesen",
          form: {
            name: "Name",
            message1: "Nachricht 1",
            message2: "Nachricht 2",
            message3: "Nachricht 3",
            message4: "Nachricht 4",
            message5: "Nachricht 5",
            confirmationMessage1: "Bestätigungsnachricht 1",
            confirmationMessage2: "Bestätigungsnachricht 2",
            confirmationMessage3: "Bestätigungsnachricht 3",
            confirmationMessage4: "Bestätigungsnachricht 4",
            confirmationMessage5: "Bestätigungsnachricht 5",
            messagePlaceholder: "Nachrichteninhalt",
            whatsapp: "Verbindung",
            status: "Status",
            scheduledAt: "Planung",
            confirmation: "Bestätigung",
            contactList: "Kontaktliste"
          },
          buttons: {
            add: "Hinzufügen",
            edit: "Aktualisieren",
            okadd: "Ok",
            cancel: "Sendungen abbrechen",
            restart: "Sendungen neu starten",
            close: "Schließen",
            attach: "Datei anhängen"
          }
        },
        confirmationModal: {
          deleteTitle: "Löschen",
          deleteMessage: "Diese Aktion kann nicht rückgängig gemacht werden."
        },
        toasts: {
          success: "Operation erfolgreich",
          cancel: "Kampagne abgebrochen",
          restart: "Kampagne neu gestartet",
          deleted: "Eintrag gelöscht"
        }
      },
      announcements: {
        markdown: "Markdown",
        unreadOnly: "Nur ungelesene",
        download: "Herunterladen",
        priority1: "Hoch",
        priority2: "Mittel",
        priority3: "Niedrig",
        admins: "Administratoren",
        users: "Mitarbeiter",
        header: "Kopfzeile (PNG/JPEG, bis 2 MiB)",
        attachment: "Anhang (PDF, XLSX, PNG oder JPEG, bis 10 MiB)",
        image: "Bild",
        label: "Beschriftung",
        url: "HTTPS-URL",
        moveUp: "Nach oben",
        addButton: "Schaltfläche hinzufügen",
        preview: "Vorschau",
        heading: "Überschrift",
        bold: "Fett",
        italic: "Kursiv",
        list: "Liste",
        quote: "Zitat",
        link: "Link",
        title: "Ankündigungen",
        searchPlaceholder: "Suche",
        buttons: {
          add: "Neue Ankündigung",
          contactLists: "Ankündigungslisten"
        },
        table: {
          priority: "Priorität",
          title: "Titel",
          text: "Text",
          mediaName: "Datei",
          status: "Status",
          actions: "Aktionen"
        },
        filter: {
          status: "Status",
          all: "Alle",
          active: "Aktiv",
          inactive: "Inaktiv"
        },
        dialog: {
          edit: "Ankündigung bearbeiten",
          add: "Neue Ankündigung",
          update: "Ankündigung aktualisieren",
          readonly: "Nur Lesen",
          readAt: "Gelesen am",
          form: {
            targetAudience: "Zielgruppe",
            scheduledAt: "Veröffentlichung (Ortszeit)",
            expiresAt: "Ablauf (Ortszeit)",
            footer: "Fußzeile",
            priority: "Priorität",
            title: "Titel",
            text: "Text",
            mediaPath: "Datei",
            status: "Status"
          },
          buttons: {
            add: "Hinzufügen",
            edit: "Aktualisieren",
            okadd: "Ok",
            cancel: "Abbrechen",
            close: "Schließen",
            markAsRead: "Als gelesen markieren",
            attach: "Datei anhängen"
          }
        },
        confirmationModal: {
          deleteTitle: "Löschen",
          deleteMessage: "Diese Aktion kann nicht rückgängig gemacht werden."
        },
        toasts: {
          success: "Operation erfolgreich",
          deleted: "Eintrag gelöscht"
        }
      },
      campaignsConfig: {
        title: "Kampagnenkonfigurationen"
      },
      queues: {
        title: "Warteschlangen & Chatbot",
        table: {
          name: "Name",
          color: "Farbe",
          greeting: "Begrüßungsnachricht",
          actions: "Aktionen"
        },
        toasts: {
          deleted: "Warteschlange erfolgreich entfernt"
        },
        buttons: {
          add: "Warteschlange hinzufügen"
        },
        confirmationModal: {
          deleteTitle: "Löschen",
          deleteMessage:
            "Sind Sie sicher? Diese Aktion kann nicht rückgängig gemacht werden! Die Interaktionen dieser Warteschlange bleiben bestehen, haben jedoch keine zugewiesene Warteschlange mehr."
        }
      },
      queueSelect: {
        inputLabel: "Warteschlangen"
      },
      users: {
        title: "Benutzer",
        table: {
          name: "Name",
          email: "Email",
          profile: "Profil",
          actions: "Aktionen"
        },
        buttons: {
          add: "Benutzer hinzufügen"
        },
        toasts: {
          deleted: "Benutzer erfolgreich gelöscht."
        },
        confirmationModal: {
          deleteTitle: "Löschen",
          deleteMessage:
            "Alle Benutzerdaten gehen verloren. Die offenen Tickets dieses Benutzers werden in die Warteschlange verschoben."
        }
      },
      helps: {
        title: "Hilfezentrum"
      },
      about: {
        aboutthe: "Über",
        copyright: "© 2024 - Betrieben mit ticketz",
        buttonclose: "Schließen",
        title: "Über ticketz",
        abouttitle: "Ursprung und Verbesserungen",
        aboutdetail:
          "Ticketz ist indirekt vom Whaticket-Projekt abgeleitet, mit Verbesserungen, die von den Entwicklern des EquipeChat-Systems über den YouTube-Kanal VemFazer geteilt wurden, und später von Claudemir Todo Bom verbessert wurden",
        aboutauthorsite: "Website des Autors",
        aboutwhaticketsite: "Website der Whaticket-Community auf Github",
        aboutvemfazersite: "Website des Vem Fazer-Kanals auf Github",
        licenseheading: "Open-Source-Lizenz",
        licensedetail:
          "Ticketz ist unter der GNU Affero General Public License Version 3 lizenziert, was bedeutet, dass jeder Benutzer, der Zugriff auf diese Anwendung hat, das Recht hat, auf den Quellcode zuzugreifen. Weitere Informationen finden Sie in den folgenden Links:",
        licensefulltext: "Vollständiger Lizenztext",
        licensesourcecode: "Quellcode von ticketz"
      },
      schedules: {
        title: "Planungen",
        confirmationModal: {
          deleteTitle:
            "Sind Sie sicher, dass Sie diese Planung löschen möchten?",
          deleteMessage: "Diese Aktion kann nicht rückgängig gemacht werden."
        },
        table: {
          contact: "Kontakt",
          body: "Nachricht",
          sendAt: "Planungsdatum",
          sentAt: "Sendedatum",
          status: "Status",
          actions: "Aktionen"
        },
        buttons: {
          add: "Neue Planung"
        },
        toasts: {
          deleted: "Planung erfolgreich gelöscht."
        }
      },
      tags: {
        title: "Tags",
        confirmationModal: {
          deleteTitle: "Sind Sie sicher, dass Sie dieses Tag löschen möchten?",
          deleteMessage: "Diese Aktion kann nicht rückgängig gemacht werden."
        },
        table: {
          name: "Name",
          color: "Farbe",
          tickets: "Einträge",
          actions: "Aktionen",
          id: "Id",
          kanban: "Kanban"
        },
        buttons: {
          add: "Neues Tag"
        },
        toasts: {
          deleted: "Tag erfolgreich gelöscht."
        }
      },
      whitelabel: {
        primaryColorLight: "Primarfarbe hell",
        primaryColorDark: "Primarfarbe dunkel",
        lightLogo: "Helles App-Logo",
        darkLogo: "Dunkles App-Logo",
        favicon: "App-Favicon",
        appname: "App-Name",
        logoHint: "Bevorzugen Sie SVG und ein Seitenverhältnis von 28:10",
        faviconHint:
          "Bevorzugen Sie ein quadratisches SVG-Bild oder 512x512 PNG",
        loginLinks: "Login-Links",
        loginLinksHint:
          "Fügen Sie Titel- und URL-Paare hinzu, die unter dem Login-Bereich auf Desktop und Mobilgeräten angezeigt werden.",
        linkTitle: "Linktitel",
        linkUrl: "Link-URL",
        removeLink: "Link entfernen",
        sidePanelImage: "Seitliches Login-Bild",
        sidePanelImageHint:
          "Wird auf Desktop-Layouts links neben dem Login-Formular angezeigt.",
        backgroundContent: "Login-Hintergrundinhalt",
        backgroundContentHint:
          "Unterstützt Bilder, SVG-Dateien und MP4-Videos für den Hintergrund des Login-Bildschirms.",
        noFileSelected: "Noch keine Datei ausgewählt.",
        buildExtension: "WA Session Capture-Erweiterung erstellen",
        buildingExtension: "Erweiterung wird erstellt…",
        downloadExtension: "Erweiterung herunterladen",
        extensionHint:
          "Erstellt eine whitelabel Chrome-Erweiterung. Die heruntergeladene ZIP enthält bereits die Erweiterungsdateien: Entpacken Sie sie und laden Sie den entpackten Ordner als entpackte Erweiterung.",
        extensionBuildStarted:
          "Erweiterungs-Build gestartet. Sie werden benachrichtigt, sobald er fertig ist.",
        extensionBuildFailed:
          "Der Erweiterungs-Build konnte nicht gestartet werden.",
        extensionBuilt: "Erweiterung erfolgreich erstellt.",
        extensionBuildUnknownError: "Unbekannter Build-Fehler."
      },
      settings: {
        restartBackend: {
          button: "Backend neu starten",
          restarting: "Neustart…",
          success: "Backend-Neustart eingeleitet.",
          error: "Fehler beim Neustart des Backends."
        },
        group: {
          general: "Allgemein",
          timeouts: "Zeitüberschreitungen",
          officeHours: "Bürozeiten",
          groups: "Gruppen",
          confidenciality: "Vertraulichkeit",
          api: "API",
          serveradmin: "Serververwaltung"
        },
        success: "Einstellungen erfolgreich gespeichert.",
        title: "Einstellungen",
        settings: {
          userCreation: {
            name: "Benutzererstellung",
            options: {
              enabled: "Aktiviert",
              disabled: "Deaktiviert"
            }
          }
        },
        validations: {
          title: "Bewertungen",
          options: {
            enabled: "Aktiviert",
            disabled: "Deaktiviert"
          }
        },
        OfficeManagement: {
          title: "Bürozeitenverwaltung",
          options: {
            disabled: "Deaktiviert",
            ManagementByDepartment: "Verwaltung nach Warteschlange",
            ManagementByCompany: "Verwaltung nach Unternehmen"
          }
        },
        outOfHoursAction: {
          title: "Aktion außerhalb der Bürozeiten",
          options: {
            pending: "Als ausstehend belassen",
            closed: "Ticket schließen"
          }
        },
        IgnoreGroupMessages: {
          title: "Gruppennachrichten ignorieren",
          options: {
            enabled: "Aktiviert",
            disabled: "Deaktiviert"
          }
        },
        soundGroupNotifications: {
          title: "Gruppentonbenachrichtigungen",
          options: {
            enabled: "Aktiviert",
            disabled: "Deaktiviert"
          }
        },
        groupsTab: {
          title: "Gruppen-Tab",
          options: {
            enabled: "Aktiviert",
            disabled: "Deaktiviert"
          }
        },
        DesktopActionIconZoom: {
          title: "Größe des Ticket-Aktionssymbols"
        },
        VoiceAndVideoCalls: {
          title: "Sprach- und Videoanrufe",
          options: {
            enabled: "Ignorieren",
            disabled: "Verfügbarkeit melden"
          }
        },
        AutomaticChatbotOutput: {
          title: "Automatische Chatbot-Ausgabe",
          options: {
            enabled: "Aktiviert",
            disabled: "Deaktiviert"
          }
        },
        ShowNumericEmoticons: {
          title: "Numerische Emojis in der Warteschlange anzeigen",
          options: {
            enabled: "Aktiviert",
            disabled: "Deaktiviert"
          }
        },
        QuickMessages: {
          title: "Schnellnachrichten",
          options: {
            enabled: "Nach Unternehmen",
            disabled: "Nach Benutzer"
          }
        },
        AllowRegistration: {
          title: "Registrierung erlauben",
          options: {
            enabled: "Aktiviert",
            disabled: "Deaktiviert"
          }
        },
        RecaptchaSiteKey: {
          title: "reCAPTCHA Website-Schlüssel",
          helperText: "Nur unsichtbares reCAPTCHA wird unterstützt"
        },
        RecaptchaSecretKey: {
          title: "reCAPTCHA Geheimer Schlüssel"
        },
        MultiThreadedWbot: {
          title: "Multithreaded WhatsApp Worker",
          options: {
            enabled: "Aktiviert",
            disabled: "Deaktiviert"
          }
        },
        FileDownloadLimit: {
          title: "Dateidownload-Limit (MB)"
        },
        messageVisibility: {
          title: "Nachrichtensichtbarkeit",
          options: {
            respectMessageQueue: "Nachrichtenwarteschlange respektieren",
            respectTicketQueue: "Ticketwarteschlange respektieren"
          }
        },
        keepQueueAndUser: {
          title:
            "Warteschlange und Benutzer im geschlossenen Ticket beibehalten",
          options: {
            enabled: "Aktiviert",
            disabled: "Deaktiviert"
          }
        },
        WelcomeGreeting: {
          greetings: "Hallo",
          welcome: "Willkommen bei",
          expirationTime: "Aktiv bis"
        },
        Options: {
          title: "Optionen"
        },
        Companies: {
          title: "Unternehmen"
        },
        schedules: {
          title: "Zeitpläne"
        },
        Plans: {
          title: "Pläne",
          new: "Neuer Plan",
          edit: "Plan bearbeiten"
        },
        Help: {
          title: "Hilfe"
        },
        Whitelabel: {
          title: "Whitelabel"
        },
        PaymentGateways: {
          title: "Zahlungsgateways"
        },
        docker: {
          title: "Docker-Container",
          description:
            "Verwalten Sie die Server-Container: Bild-Updates prüfen, Pull+Neustart oder Neustart.",
          selfBadge: "dieses Backend",
          notChecked: "Nicht geprüft",
          updateAvailable: "Update verfügbar",
          upToDate: "Aktuell",
          unavailable: "Nicht verfügbar",
          unavailableMessage:
            "Docker-Dienst auf diesem Server nicht verfügbar. Prüfen Sie, ob der Docker-Socket im Backend-Container gemountet ist.",
          columns: {
            name: "Name",
            image: "Image",
            state: "Status",
            created: "Erstellt",
            update: "Update",
            actions: "Aktionen"
          },
          actions: {
            refreshList: "Liste aktualisieren",
            checkUpdates: "Updates prüfen",
            checkUpdate: "Update prüfen",
            updateBackendFrontend: "Backend & Frontend aktualisieren",
            updatingBackendFrontend:
              "Backend & Frontend werden aktualisiert...",
            update: "Pull + Neustart",
            restart: "Neustart"
          },
          toasts: {
            updateAvailable: "Update für {{name}} verfügbar",
            selfUpdate:
              "Das Backend wird aktualisiert und neu gestartet. Warten Sie einen Moment und laden Sie die Seite neu.",
            selfRestart:
              "Das Backend wird neu gestartet. Warten Sie einen Moment und laden Sie die Seite neu.",
            restarted: "{{name}} neu gestartet",
            noUpdates: "Keine Updates verfügbar."
          },
          confirm: {
            updateTitle: "{{name}} aktualisieren",
            updateAllTitle: "Backend & Frontend aktualisieren",
            updateAllBody:
              "Die Backend- und Frontend-Container werden aktualisiert (Pull + Neuerstellung). Der Backend-Container wird neu gestartet und die Anwendung ist für einige Momente nicht verfügbar. Möchten Sie fortfahren?",
            restartTitle: "{{name}} neu starten",
            updateBody:
              'Das Image "{{image}}" wird gepullt und der Container mit der neuen Version neu erstellt. Möchten Sie fortfahren?',
            restartBody:
              'Der Container "{{name}}" wird neu gestartet. Möchten Sie fortfahren?',
            selfWarning:
              "Dies ist der Backend-Container: Die Anwendung ist für einige Momente nicht verfügbar."
          },
          dashboardBanner: {
            title: "Container-Updates verfügbar",
            description:
              "Backend- und/oder Frontend-Image-Updates sind verfügbar.",
            updateAll: "Backend & Frontend aktualisieren",
            updating: "Aktualisieren...",
            confirmBody:
              "Die Backend- und Frontend-Container werden aktualisiert (Pull + Neuerstellung). Der Backend-Container wird neu gestartet und die Anwendung ist für etwa 1 Minute nicht verfügbar. Möchten Sie fortfahren?"
          }
        }
      },
      messagesList: {
        header: {
          assignedTo: "Zugewiesen an:",
          buttons: {
            return: "Zurückkehren",
            resolve: "Lösen",
            reopen: "Wieder öffnen",
            accept: "Akzeptieren"
          }
        },
        openPaymentLink: "Zahlungslink öffnen"
      },
      messagesInput: {
        placeholderOpen: "Nachricht eingeben",
        placeholderClosed:
          "Öffnen oder akzeptieren Sie dieses Ticket, um eine Nachricht zu senden.",
        signMessage: "Signieren",
        replying: "Antworten",
        editing: "Bearbeiten"
      },
      message: {
        edited: "Bearbeitet"
      },
      contactDrawer: {
        header: "Kontaktdaten",
        buttons: {
          edit: "Kontakt bearbeiten"
        },
        extraInfo: "Weitere Informationen"
      },
      ticketOptionsMenu: {
        schedule: "Planung",
        delete: "Löschen",
        transfer: "Übertragen",
        appointmentsModal: {
          title: "Beobachtungen zum Ticket",
          textarea: "Beobachtung",
          placeholder:
            "Geben Sie hier die Informationen ein, die Sie registrieren möchten"
        },
        confirmationModal: {
          title: "Ticket des Kontakts löschen",
          message:
            "Achtung! Alle Nachrichten im Zusammenhang mit dem Ticket gehen verloren."
        },
        buttons: {
          delete: "Löschen",
          cancel: "Abbrechen"
        }
      },
      confirmationModal: {
        deleteRecordTitle: "Löschen: {{type}} - {{name}}",
        deleteRecordMessage: 'Diesen Eintrag löschen? {{type}}: "{{name}}"',
        confirmationWord: "ausschließen",
        typeToConfirm: "Geben Sie {{word}} zur Bestätigung ein",
        buttons: {
          confirm: "Ok",
          cancel: "Abbrechen"
        }
      },
      messageOptionsMenu: {
        delete: "Löschen",
        edit: "Bearbeiten",
        history: "Verlauf",
        reply: "Antworten",
        confirmationModal: {
          title: "Nachricht löschen?",
          message: "Diese Aktion kann nicht rückgängig gemacht werden."
        }
      },
      messageHistoryModal: {
        close: "Schließen",
        title: "Nachrichtenbearbeitungsverlauf"
      },
      presence: {
        unavailable: "Nicht verfügbar",
        available: "Verfügbar",
        composing: "Schreibt...",
        recording: "Nimmt auf...",
        paused: "Pausiert"
      },
      privacyModal: {
        title: "WhatsApp-Datenschutz bearbeiten",
        buttons: {
          cancel: "Abbrechen",
          okEdit: "Speichern"
        },
        form: {
          menu: {
            all: "Alle",
            none: "Niemand",
            contacts: "Meine Kontakte",
            contact_blacklist: "Ausgewählte Kontakte",
            match_last_seen: "Ähnlich wie Zuletzt gesehen",
            known: "Bekannt",
            disable: "Deaktiviert",
            hrs24: "24 Stunden",
            dias7: "7 Tage",
            dias90: "90 Tage"
          },
          readreceipts:
            "Um den Datenschutz der Lesebestätigungen zu aktualisieren",
          profile: "Um den Datenschutz des Profilbilds zu aktualisieren",
          status: "Um den Datenschutz der Statusmeldungen zu aktualisieren",
          online: "Um den Online-Datenschutz zu aktualisieren",
          last: "Um den Datenschutz des Zuletzt gesehen zu aktualisieren",
          groupadd:
            "Um den Datenschutz der Gruppenhinzufügung zu aktualisieren",
          calladd: "Um den Datenschutz der Anrufhinzufügung zu aktualisieren",
          disappearing:
            "Um den Standardmodus für verschwindende Nachrichten zu aktualisieren"
        }
      },
      frontendErrors: {
        ERR_CONFIG_ERROR:
          "Konfigurationsfehler. Bitte kontaktieren Sie den Support.",
        ERR_CLOCK_OUT_OF_SYNC:
          "Uhrzeit nicht synchron. Bitte überprüfen Sie die Datums- und Uhrzeiteinstellungen Ihres Geräts.",
        ERR_BACKEND_UNREACHABLE:
          "Backend nicht erreichbar. Bitte versuchen Sie es später erneut.",
        ERR_BACKEND_NOT_READY:
          "Das Backend startet noch und ist noch nicht bereit. Automatischer neuer Versuch."
      },
      backendErrors: {
        ERR_ANNOUNCEMENT_INVALID: "Bitte Felder prüfen.",
        ERR_ANNOUNCEMENT_BUTTONS:
          "Bis zu drei beschriftete Schaltflächen mit gültigen HTTPS-Links verwenden.",
        ERR_ANNOUNCEMENT_CONTENT:
          "Text prüfen (max. 20 KiB). Kein HTML, keine Bilder oder Links ohne HTTPS in Markdown.",
        ERR_ANNOUNCEMENT_DATES: "Veröffentlichungs- und Ablaufdatum prüfen.",
        ERR_ANNOUNCEMENT_FILE: "Dateiformat, Größe und Abmessungen prüfen.",
        ERR_NO_ANNOUNCEMENT_FOUND: "Mitteilung nicht verfügbar.",
        ERR_INTERNAL:
          "Interner Serverfehler. Bitte kontaktieren Sie den Support.",
        ERR_NO_OTHER_WHATSAPP:
          "Es muss mindestens ein Standard-WhatsApp geben.",
        ERR_NO_DEF_WAPP_FOUND:
          "Kein Standard-WhatsApp gefunden. Überprüfen Sie die Verbindungsseite.",
        ERR_WAPP_NOT_INITIALIZED:
          "Diese WhatsApp-Sitzung wurde nicht initialisiert. Überprüfen Sie die Verbindungsseite.",
        ERR_WAPP_SESSION_START_PENDING:
          "Die WhatsApp-Sitzung wird noch gestartet. Bitte versuchen Sie es gleich erneut.",
        ERR_WAPP_CHECK_CONTACT:
          "WhatsApp-Kontakt konnte nicht überprüft werden. Überprüfen Sie die Verbindungsseite",
        ERR_WAPP_INVALID_CONTACT: "Dies ist keine gültige WhatsApp-Nummer.",
        ERR_WAPP_DOWNLOAD_MEDIA:
          "Medien von WhatsApp konnten nicht heruntergeladen werden. Überprüfen Sie die Verbindungsseite.",
        ERR_INVALID_CREDENTIALS:
          "Authentifizierungsfehler. Bitte versuchen Sie es erneut.",
        ERR_SENDING_WAPP_MSG:
          "Fehler beim Senden der WhatsApp-Nachricht. Überprüfen Sie die Verbindungsseite.",
        ERR_DELETE_WAPP_MSG: "WhatsApp-Nachricht konnte nicht gelöscht werden.",
        ERR_EDITING_WAPP_MSG:
          "WhatsApp-Nachricht konnte nicht bearbeitet werden.",
        ERR_OTHER_OPEN_TICKET:
          "Es gibt bereits ein offenes Ticket für diesen Kontakt.",
        ERR_SESSION_EXPIRED: "Sitzung abgelaufen. Bitte erneut einloggen.",
        ERR_USER_CREATION_DISABLED:
          "Die Benutzererstellung wurde vom Administrator deaktiviert.",
        ERR_NO_PERMISSION:
          "Sie haben keine Berechtigung, auf diese Funktion zuzugreifen.",
        ERR_DUPLICATED_CONTACT:
          "Es gibt bereits einen Kontakt mit dieser Nummer.",
        ERR_NO_SETTING_FOUND: "Keine Einstellung mit dieser ID gefunden.",
        ERR_NO_CONTACT_FOUND: "Kein Kontakt mit dieser ID gefunden.",
        ERR_NO_TICKET_FOUND: "Kein Ticket mit dieser ID gefunden.",
        ERR_NO_USER_FOUND: "Kein Benutzer mit dieser ID gefunden.",
        ERR_NO_WAPP_FOUND: "Kein WhatsApp mit dieser ID gefunden.",
        ERR_CREATING_MESSAGE:
          "Fehler beim Erstellen der Nachricht in der Datenbank.",
        ERR_CREATING_TICKET:
          "Fehler beim Erstellen des Tickets in der Datenbank.",
        ERR_FETCH_WAPP_MSG:
          "Fehler beim Abrufen der Nachricht auf WhatsApp, möglicherweise ist sie zu alt.",
        ERR_QUEUE_COLOR_ALREADY_EXISTS:
          "Diese Farbe wird bereits verwendet, wählen Sie eine andere.",
        ERR_WAPP_GREETING_REQUIRED:
          "Die Begrüßungsnachricht ist erforderlich, wenn es mehr als eine Warteschlange gibt."
      },
      ticketz: {
        registration: {
          header: "Registrieren Sie sich in der Ticketz-Benutzerdatenbank",
          description:
            "Füllen Sie die folgenden Felder aus, um sich in der Ticketz-Benutzerdatenbank zu registrieren und Neuigkeiten über das Projekt zu erhalten.",
          name: "Name",
          country: "Land",
          phoneNumber: "WhatsApp-Nummer",
          submit: "Registrieren"
        },
        proAd: {
          imageAlt: "Ticketz PRO Screenshot",
          title: "Ticketz PRO",
          features: {
            officialChannels:
              "Offizielles WhatsApp - Instagram - Messenger und mehr",
            exclusiveFeatures: "Exklusive Funktionen",
            advancedSupport: "Erweiterter Support",
            easyMigration: "Einfache Migration"
          },
          subscribePrice: "Abonnieren Sie für {{monthlyPrice}}/Monat",
          subscribeSubtitle: "direkt im System",
          ctaUpgrade: "Klicken Sie für Upgrade-Anweisungen",
          ctaVisitSite: "Klicken Sie, um die Website zu besuchen",
          instructions: {
            title: "Upgrade-Anweisungen",
            stepIntro:
              "Wenn Sie die vom Projekt bereitgestellten Images auf einem Server oder VPS mit den vereinfachten Anweisungen installiert haben, müssen Sie nur auf Ihren Server zugreifen und den folgenden Befehl ausführen:",
            stepInstall:
              'In wenigen Augenblicken wird Ticketz PRO mit all Ihren Daten installiert; gehen Sie dann ins Benutzermenü, klicken Sie auf "Ticketz PRO-Abonnement" und schließen Sie Ihr Abonnement ab.',
            helpPrefix:
              "Wenn Ihre Installation anders ist oder Sie Hilfe bei der Installation von Ticketz PRO benötigen, ",
            helpLink: "kontaktieren Sie uns",
            helpSuffix: " und wir helfen Ihnen!"
          }
        },
        support: {
          title: "Unterstützen Sie das Ticketz Open Source-Projekt",
          mercadopagotitle: "Kreditkarte",
          recurringbrl: "Wiederkehrende Spende in R$",
          paypaltitle: "Kreditkarte",
          international: "International in US$"
        }
      }
    }
  }
};

export { messages };
