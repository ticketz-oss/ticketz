const messages = {
  pt: {
    translations: {
      date: {
        yesterday: "Ontem"
      },
      common: {
        search: "Buscar",
        filter: "Filtrar",
        edit: "Editar",
        delete: "Excluir",
        cancel: "Cancelar",
        save: "Salvar",
        new: "Novo",
        confirm: "Confirmar",
        confirmation: "Confirmação",
        areyousure: "Você tem certeza?",
        close: "Fechar",
        showPassword: "Mostrar senha",
        hidePassword: "Ocultar senha",
        closed: "Fechado",
        error: "Erro",
        success: "Sucesso",
        actions: "Ações",
        add: "Adicionar",
        name: "Nome",
        email: "Email",
        phone: "Telefone",
        language: "Idioma",
        company: "Empresa",
        user: "Usuário",
        users: "Usuários",
        connection: "Conexão",
        connections: "Conexões",
        queue: "Fila",
        queues: "Filas",
        contact: "Contato",
        messages: "Mensagens",
        whatsappNumber: "Número do Whatsapp",
        dueDate: "Data de vencimento",
        copy: "Copiar",
        paste: "Colar",
        proceed: "Prosseguir",
        enabled: "Ativado",
        disabled: "Desativado",
        undefined: "Indefinido",
        yes: "Sim",
        no: "Não",
        noqueue: "Sem fila",
        rating: "Avaliação",
        transferTo: "Transferir para",
        key: "Chave",
        value: "Valor",
        validations: {
          required: "Este campo é obrigatório",
          short: "Valor muito curto",
          long: "Valor muito longo",
          invalid: "Valor inválido",
          invalidEmail: "Email inválido",
          invalidPhone: "Número de telefone inválido"
        },
        status: "Status",
        active: "Ativo",
        inactive: "Inativo",
        all: "Todos",
        small: "Pequeno",
        medium: "Médio",
        large: "Grande",
        serverTime: "Hora do servidor:",
        clientTime: "Hora do cliente:",
        differenceMinutes: "Diferença: {{count}} minuto(s)"
      },
      signup: {
        title: "Cadastre-se",
        toasts: {
          success: "Usuário criado com sucesso! Faça seu login!!!.",
          fail: "Erro ao criar usuário. Verifique os dados informados."
        },
        form: {
          name: "Nome",
          email: "Email",
          password: "Senha"
        },
        buttons: {
          submit: "Cadastrar",
          login: "Já tem uma conta? Entre!"
        }
      },
      login: {
        title: "Login",
        form: {
          email: "Email",
          password: "Senha"
        },
        buttons: {
          submit: "Entrar",
          register: "Não tem uma conta? Cadastre-se!"
        }
      },
      companies: {
        title: "Cadastrar Empresa",
        form: {
          name: "Nome da Empresa",
          plan: "Plano",
          token: "Token",
          submit: "Cadastrar",
          success: "Empresa criada com sucesso!"
        }
      },
      companiesManager: {
        status: {
          gracePeriod: "Período de Carência",
          almostDue: "Quase Vencido"
        },
        section: {
          info: "Informações",
          basicInfo: "Informações Básicas",
          subscription: "Assinatura"
        },
        form: {
          campaigns: "Campanhas",
          recurrence: "Recorrência",
          monthly: "Mensal",
          bimonthly: "Bimestral",
          quarterly: "Trimestral",
          semiannual: "Semestral",
          annual: "Anual"
        },
        buttons: {
          clear: "Limpar",
          accessAs: "Acessar como",
          incrementDueDate: "+ Vencimento",
          user: "Usuário",
          users: "Usuários"
        },
        table: {
          campaigns: "Campanhas",
          createdAt: "Criada Em"
        },
        toasts: {
          loadError: "Não foi possível carregar a lista de registros",
          operationSuccess: "Operação realizada com sucesso",
          operationError: "Não foi possível realizar a operação",
          operationErrorDuplicate:
            "Não foi possível realizar a operação. Verifique se já existe uma empresa com o mesmo nome ou se os campos foram preenchidos corretamente"
        },
        confirmationModal: {
          deleteTitle: "Exclusão de Registro",
          deleteMessage: "Deseja realmente excluir esse registro?",
          impersonateTitle: "Acessar como",
          impersonateMessage: "Deseja acessar o sistema como esta empresa?",
          addPeriodTitle: "Adicionar Período",
          addPeriodMessage:
            "Deseja adicionar um período à data de vencimento desta empresa?"
        },
        modal: {
          newTitle: "Nova Empresa",
          editTitle: "Editar Empresa"
        }
      },
      auth: {
        toasts: {
          success: "Login efetuado com sucesso!"
        },
        token: "Token"
      },
      dashboard: {
        usersOnline: "Usuários online",
        ticketsWaiting: "Atendimentos aguardando",
        ticketsOpen: "Atendimentos abertos",
        ticketsDone: "Atendimentos resolvidos",
        totalTickets: "Total de atendimentos",
        newContacts: "Novos contatos",
        avgServiceTime: "Tempo médio de atendimento",
        avgWaitTime: "Tempo médio de espera",
        ticketsOnPeriod: "Atendimentos no período",
        userCurrentStatus: "Status (Atual)",
        filter: {
          period: "Período",
          custom: "Personalizado",
          last3days: "Últimos 3 dias",
          last7days: "Últimos 7 dias",
          last14days: "Últimos 14 dias",
          last30days: "Últimos 30 dias",
          last90days: "Últimos 90 dias"
        },
        date: {
          start: "Data inicial",
          end: "Data final"
        },
        ticketCountersLabels: {
          created: "Criado",
          closed: "Fechado"
        },
        blog: {
          title: "Blog do Ticketz",
          loading: "Carregando posts...",
          error: "Nao foi possivel carregar os posts do blog agora.",
          empty: "Nenhum post encontrado.",
          showAll: "Exibir todos os posts",
          showLess: "Exibir menos",
          openPost: "Ler post",
          previous: "Post anterior",
          next: "Proximo post"
        }
      },
      connections: {
        title: "Conexões",
        toasts: {
          deleted: "Conexão com o WhatsApp excluída com sucesso!"
        },
        confirmationModal: {
          deleteTitle: "Deletar",
          deleteMessage: "Você tem certeza? Essa ação não pode ser revertida.",
          disconnectTitle: "Desconectar",
          disconnectMessage:
            "Tem certeza? Você precisará ler o QR Code novamente.",
          closeTickets: "Fechar todos os atendimentos desta conexão"
        },
        buttons: {
          add: "Adicionar WhatsApp",
          disconnect: "desconectar",
          tryAgain: "Tentar novamente",
          qrcode: "QR CODE",
          newQr: "Novo QR CODE",
          connecting: "Conectando",
          showUnsupported: "Mostrar Não Suportados",
          hideUnsupported: "Ocultar Não Suportados"
        },
        toolTips: {
          disconnected: {
            title: "Falha ao iniciar sessão do WhatsApp",
            content:
              "Certifique-se de que seu celular esteja conectado à internet e tente novamente, ou solicite um novo QR Code"
          },
          qrcode: {
            title: "Esperando leitura do QR Code",
            content:
              "Clique no botão 'QR CODE' e leia o QR Code com o seu celular para iniciar a sessão"
          },
          connected: {
            title: "Conexão estabelecida!"
          },
          timeout: {
            title: "A conexão com o celular foi perdida",
            content:
              "Certifique-se de que seu celular esteja conectado à internet e o WhatsApp esteja aberto, ou clique no botão 'Desconectar' para obter um novo QR Code"
          },
          passkey: {
            title: "Autenticação por passkey necessária",
            content:
              "Clique no botão de passkey e use a extensão do navegador para capturar a sessão autenticada do WhatsApp Web."
          },
          refresh: "Refazer conexão",
          disconnect: "Desconectar",
          scan: "Ler QR Code",
          newQr: "Gerar novo QR Code",
          retry: "Tentar novamente",
          resetPasskey: "Reiniciar sessão passkey",
          privacy: "Configurações de Privacidade"
        },
        table: {
          name: "Nome",
          status: "Status",
          lastUpdate: "Última atualização",
          connectedNumber: "Número conectado",
          default: "Padrão",
          actions: "Ações",
          session: "Sessão"
        },
        status: {
          connected: "Conectado",
          disconnected: "Desconectado",
          opening: "Abrindo",
          qrcode: "Aguardando QR Code",
          timeout: "Tempo esgotado",
          passkey: "Passkey Necessário",
          pending: "Pendente",
          unsupported: "Não Suportado"
        },
        noConnections: "Nenhuma conexão encontrada"
      },
      internalChat: {
        title: "Chat Interno"
      },
      whatsappModal: {
        title: {
          add: "Adicionar WhatsApp",
          edit: "Editar WhatsApp"
        },
        form: {
          name: "Nome",
          default: "Padrão"
        },
        buttons: {
          okAdd: "Adicionar",
          okEdit: "Salvar",
          cancel: "Cancelar"
        },
        success: "WhatsApp salvo com sucesso."
      },
      qrCode: {
        message: "Leia o QrCode para iniciar a sessão",
        extensionHint: "Autenticar pelo WhatsApp Web",
        startCapture: "Capturar sessão do WhatsApp Web",
        installExtension: "Instalar Extensão de Captura"
      },
      passkeyModal: {
        title: "Extensão de Captura do WhatsApp Web",
        instructions:
          "Use a extensão do navegador para capturar a sessão autenticada do WhatsApp Web e enviá-la ao servidor.",
        connectorNotFound:
          "Extensão não detectada. Instale a extensão de captura passkey e recarregue a página.",
        connectorReady:
          "Extensão detectada. Clique abaixo para autenticar pelo WhatsApp Web.",
        startCapture: "Iniciar Captura",
        waitingForCapture: "Aguardando a captura da sessão do WhatsApp Web…",
        existingSession: "O WhatsApp Web já possui uma sessão para {{number}}.",
        captureExisting: "Capturar esta sessão",
        clearAndContinue: "Limpar sessão local e continuar",
        importSent: "Sessão capturada e enviada com sucesso.",
        importError: "Falha na captura: {{reason}}.",
        missingToken: "Token de captura ausente. Recarregue a página.",
        downloadExtension: "Baixar extensão de captura",
        installInstructions: "Como instalar",
        hideInstructions: "Ocultar instruções",
        instructionsIntro: "Siga os passos abaixo para instalar a extensão:",
        installStep1: "Baixe o arquivo ZIP da extensão.",
        installStep2: "Extraia o arquivo ZIP para uma pasta no seu computador.",
        installStep3: "Abra o Google Chrome e acesse chrome://extensions/.",
        installStep4:
          "Ative o Modo de desenvolvedor usando a chave no canto superior direito.",
        installStep5: 'Clique em "Carregar sem compactação".',
        installStep6: "Selecione a pasta da extensão extraída.",
        installStep7: "A extensão está instalada e pronta para uso.",
        installStep8:
          "Recarregue esta página com F5 e tente conectar novamente."
      },
      contacts: {
        title: "Contatos",
        toasts: {
          deleted: "Contato excluído com sucesso!"
        },
        searchPlaceholder: "Pesquisar...",
        confirmationModal: {
          deleteTitle: "Deletar ",
          importTitlte: "Importar contatos",
          deleteMessage:
            "Tem certeza que deseja deletar este contato? Todos os atendimentos relacionados serão perdidos.",
          importMessage: "Deseja importar todos os contatos do telefone?"
        },
        buttons: {
          import: "Importar Contatos",
          add: "Adicionar Contato"
        },
        table: {
          name: "Nome",
          whatsapp: "WhatsApp",
          email: "Email",
          actions: "Ações"
        }
      },
      contactModal: {
        title: {
          add: "Adicionar contato",
          edit: "Editar contato"
        },
        form: {
          mainInfo: "Dados do contato",
          extraInfo: "Informações adicionais",
          name: "Nome",
          number: "Número do Whatsapp",
          email: "Email",
          extraName: "Nome do campo",
          extraValue: "Valor",
          disableBot: "Desabilitar chatbot"
        },
        buttons: {
          addExtraInfo: "Adicionar informação",
          okAdd: "Adicionar",
          okEdit: "Salvar",
          cancel: "Cancelar"
        },
        success: "Contato salvo com sucesso."
      },
      queueModal: {
        title: {
          add: "Adicionar fila",
          edit: "Editar fila"
        },
        form: {
          name: "Nome",
          color: "Cor",
          greetingMessage: "Mensagem de saudação",
          complationMessage: "Mensagem de conclusão",
          outOfHoursMessage: "Mensagem de fora de expediente",
          ratingMessage: "Mensagem de avaliação",
          transferMessage: "Mensagem de Transferência",
          token: "Token"
        },
        toasts: {
          saved: "Fila salva com sucesso"
        },
        buttons: {
          okAdd: "Adicionar",
          okEdit: "Salvar",
          cancel: "Cancelar",
          attach: "Anexar Arquivo"
        },
        serviceHours: {
          dayWeek: "Dia da semana",
          startTimeA: "Hora Inicial - Turno A",
          endTimeA: "Hora Final - Turno A",
          startTimeB: "Hora Inicial - Turno B",
          endTimeB: "Hora Final - Turno B",
          monday: "Segunda-feira",
          tuesday: "Terça-feira",
          wednesday: "Quarta-feira",
          thursday: "Quinta-feira",
          friday: "Sexta-feira",
          saturday: "Sábado",
          sunday: "Domingo"
        }
      },
      userModal: {
        title: {
          add: "Adicionar usuário",
          edit: "Editar usuário"
        },
        listItems: {
          adminProfile: "Administrador",
          userProfile: "Usuário"
        },
        form: {
          name: "Nome",
          email: "Email",
          password: "Senha",
          profile: "Perfil"
        },
        buttons: {
          okAdd: "Adicionar",
          okEdit: "Salvar",
          cancel: "Cancelar"
        },
        success: "Usuário salvo com sucesso."
      },
      scheduleModal: {
        title: {
          add: "Novo Agendamento",
          edit: "Editar Agendamento"
        },
        form: {
          body: "Mensagem",
          contact: "Contato",
          sendAt: "Data de Agendamento",
          sentAt: "Data de Envio",
          saveMessage: "Salvar Mensagem no Ticket"
        },
        buttons: {
          okAdd: "Adicionar",
          okEdit: "Salvar",
          cancel: "Cancelar"
        },
        success: "Agendamento salvo com sucesso."
      },
      tagModal: {
        title: {
          add: "Nova Tag",
          edit: "Editar Tag",
          addKanban: "Nova Lane",
          editKanban: "Editar Lane"
        },
        form: {
          name: "Nome",
          color: "Cor",
          kanban: "Kanban"
        },
        buttons: {
          okAdd: "Adicionar",
          okEdit: "Salvar",
          cancel: "Cancelar"
        },
        success: "Tag salvo com sucesso.",
        successKanban: "Lane salva com sucesso."
      },
      chat: {
        noTicketMessage: "Selecione um ticket para começar a conversar."
      },
      uploads: {
        titles: {
          titleUploadMsgDragDrop: "ARRASTE E SOLTE ARQUIVOS NO CAMPO ABAIXO",
          titleFileList: "Lista de arquivo(s)"
        }
      },
      todolist: {
        title: "Lista de tarefas",
        form: {
          name: "Nome da tarefa"
        },
        buttons: {
          add: "Adicionar",
          save: "Salvar"
        }
      },
      ticketsManager: {
        buttons: {
          newTicket: "Novo"
        }
      },
      ticketsQueueSelect: {
        placeholder: "Filas"
      },
      tickets: {
        toasts: {
          deleted: "O atendimento que você estava foi deletado."
        },
        notification: {
          message: "Mensagem de",
          nomessages: "Sem novas mensagens"
        },
        tabs: {
          open: { title: "Abertas" },
          closed: { title: "Resolvidos" },
          groups: { title: "Grupos" },
          search: { title: "Busca" }
        },
        search: {
          placeholder: "Buscar atendimento e mensagens"
        },
        buttons: {
          showAll: "Todos"
        }
      },
      transferTicketModal: {
        title: "Transferir Ticket",
        fieldLabel: "Digite para buscar usuários",
        fieldQueueLabel: "Transferir para fila",
        fieldQueuePlaceholder: "Selecione uma fila",
        noOptions: "Nenhum usuário encontrado com esse nome",
        buttons: {
          ok: "Transferir",
          cancel: "Cancelar"
        }
      },
      ticketsList: {
        pendingHeader: "Aguardando",
        assignedHeader: "Atendendo",
        noTicketsTitle: "Nada aqui!",
        noTicketsMessage:
          "Nenhum atendimento encontrado com esse status ou termo pesquisado",
        buttons: {
          accept: "Aceitar"
        }
      },
      newTicketModal: {
        title: "Criar Ticket",
        fieldLabel: "Digite para pesquisar o contato",
        add: "Adicionar",
        buttons: {
          ok: "Salvar",
          cancel: "Cancelar"
        }
      },
      mainDrawer: {
        listItems: {
          dashboard: "Dashboard",
          connections: "Conexões",
          tickets: "Atendimentos",
          quickMessages: "Respostas Rápidas",
          contacts: "Contatos",
          queues: "Filas & Chatbot",
          tags: "Tags",
          administration: "Administração",
          service: "Atendimento",
          users: "Usuários",
          settings: "Configurações",
          helps: "Ajuda",
          messagesAPI: "API",
          schedules: "Agendamentos",
          campaigns: "Campanhas",
          annoucements: "Informativos",
          chats: "Chat Interno",
          financeiro: "Financeiro",
          logout: "Sair",
          management: "Gerência",
          kanban: "Kanban",
          tasks: "Tarefas"
        },
        appBar: {
          i18n: {
            language: "Português 🇧🇷",
            language_short: "pt_BR"
          },
          user: {
            profile: "Perfil",
            subscriptionValidUntilLabel: "Assinatura válida até",
            darkmode: "Modo escuro",
            lightmode: "Modo claro",
            language: "Selecionar idioma",
            about: "Sobre",
            logout: "Sair"
          }
        }
      },
      messagesAPI: {
        title: "API",
        textMessage: {
          number: "Número",
          body: "Mensagem",
          token: "Token cadastrado"
        },
        mediaMessage: {
          number: "Número",
          body: "Nome do arquivo",
          media: "Arquivo",
          token: "Token cadastrado"
        }
      },
      notifications: {
        noTickets: "Nenhuma notificação."
      },
      quickMessages: {
        title: "Respostas Rápidas",
        buttons: {
          add: "Nova Resposta"
        },
        dialog: {
          shortcode: "Atalho",
          message: "Resposta"
        }
      },
      kanban: {
        title: "Kanban",
        searchPlaceholder: "Pesquisa",
        subMenus: {
          list: "Painel",
          tags: "Lanes"
        }
      },
      tagsKanban: {
        title: "Lanes",
        laneDefault: "Em aberto",
        confirmationModal: {
          deleteTitle: "Você tem certeza que quer excluir esta Lane?",
          deleteMessage: "Esta ação não pode ser revertida."
        },
        table: {
          name: "Nome",
          color: "Cor",
          tickets: "Tickets",
          actions: "Ações"
        },
        buttons: {
          add: "Nova Lane"
        },
        toasts: {
          deleted: "Lane excluída com sucesso."
        }
      },
      contactLists: {
        title: "Listas de Contatos",
        table: {
          name: "Nome",
          contacts: "Contatos",
          actions: "Ações"
        },
        buttons: {
          add: "Nova Lista"
        },
        dialog: {
          name: "Nome",
          company: "Empresa",
          okEdit: "Editar",
          okAdd: "Adicionar",
          add: "Adicionar",
          edit: "Editar",
          cancel: "Cancelar"
        },
        confirmationModal: {
          deleteTitle: "Excluir",
          deleteMessage: "Esta ação não pode ser revertida."
        },
        toasts: {
          deleted: "Registro excluído",
          created: "Registro criado"
        }
      },
      contactListItems: {
        title: "Contatos",
        searchPlaceholder: "Pesquisa",
        buttons: {
          add: "Novo",
          lists: "Listas",
          import: "Importar"
        },
        dialog: {
          name: "Nome",
          number: "Número",
          whatsapp: "Whatsapp",
          email: "E-mail",
          okEdit: "Editar",
          okAdd: "Adicionar",
          add: "Adicionar",
          edit: "Editar",
          cancel: "Cancelar"
        },
        table: {
          name: "Nome",
          number: "Número",
          whatsapp: "Whatsapp",
          email: "E-mail",
          actions: "Ações"
        },
        confirmationModal: {
          deleteTitle: "Excluir",
          deleteMessage: "Esta ação não pode ser revertida.",
          importMessage: "Deseja importar os contatos desta planilha? ",
          importTitlte: "Importar"
        },
        toasts: {
          deleted: "Registro excluído"
        }
      },
      campaigns: {
        title: "Campanhas",
        searchPlaceholder: "Pesquisa",
        buttons: {
          add: "Nova Campanha",
          contactLists: "Listas de Contatos"
        },
        table: {
          name: "Nome",
          whatsapp: "Conexão",
          contactList: "Lista de Contatos",
          status: "Status",
          scheduledAt: "Agendamento",
          completedAt: "Concluída",
          confirmation: "Confirmação",
          actions: "Ações"
        },
        dialog: {
          new: "Nova Campanha",
          update: "Editar Campanha",
          readonly: "Apenas Visualização",
          form: {
            name: "Nome",
            message1: "Mensagem 1",
            message2: "Mensagem 2",
            message3: "Mensagem 3",
            message4: "Mensagem 4",
            message5: "Mensagem 5",
            confirmationMessage1: "Mensagem de Confirmação 1",
            confirmationMessage2: "Mensagem de Confirmação 2",
            confirmationMessage3: "Mensagem de Confirmação 3",
            confirmationMessage4: "Mensagem de Confirmação 4",
            confirmationMessage5: "Mensagem de Confirmação 5",
            messagePlaceholder: "Conteúdo da mensagem",
            whatsapp: "Conexão",
            status: "Status",
            scheduledAt: "Agendamento",
            confirmation: "Confirmação",
            contactList: "Lista de Contato"
          },
          buttons: {
            add: "Adicionar",
            edit: "Atualizar",
            okadd: "Ok",
            cancel: "Cancelar Disparos",
            restart: "Reiniciar Disparos",
            close: "Fechar",
            attach: "Anexar Arquivo"
          }
        },
        confirmationModal: {
          deleteTitle: "Excluir",
          deleteMessage: "Esta ação não pode ser revertida."
        },
        toasts: {
          success: "Operação realizada com sucesso",
          cancel: "Campanha cancelada",
          restart: "Campanha reiniciada",
          deleted: "Registro excluído"
        }
      },
      announcements: {
        markdown: "Markdown",
        unreadOnly: "Não lidos",
        download: "Baixar",
        priority1: "Alta",
        priority2: "Média",
        priority3: "Baixa",
        admins: "Administradores",
        users: "Atendentes",
        header: "Cabeçalho (PNG/JPEG, até 2 MiB)",
        attachment: "Anexo (PDF, XLSX, PNG ou JPEG, até 10 MiB)",
        image: "Imagem",
        label: "Rótulo",
        url: "URL HTTPS",
        moveUp: "Mover para cima",
        addButton: "Adicionar botão",
        preview: "Pré-visualização",
        heading: "Título",
        bold: "Negrito",
        italic: "Itálico",
        list: "Lista",
        quote: "Citação",
        link: "Link",
        title: "Informativos",
        searchPlaceholder: "Pesquisa",
        buttons: {
          add: "Novo Informativo",
          contactLists: "Listas de Informativos"
        },
        table: {
          priority: "Prioridade",
          title: "Título",
          text: "Texto",
          mediaName: "Arquivo",
          status: "Status",
          actions: "Ações"
        },
        filter: {
          status: "Status",
          all: "Todos",
          active: "Ativos",
          inactive: "Inativos"
        },
        dialog: {
          edit: "Edição de Informativo",
          add: "Novo Informativo",
          update: "Editar Informativo",
          readonly: "Apenas Visualização",
          readAt: "Lido em",
          form: {
            targetAudience: "Público",
            scheduledAt: "Publicar em (hora local)",
            expiresAt: "Expira em (hora local)",
            footer: "Rodapé",
            priority: "Prioridade",
            title: "Título",
            text: "Texto",
            mediaPath: "Arquivo",
            status: "Status"
          },
          buttons: {
            add: "Adicionar",
            edit: "Atualizar",
            okadd: "Ok",
            cancel: "Cancelar",
            close: "Fechar",
            markAsRead: "Marcar como lido",
            attach: "Anexar Arquivo"
          }
        },
        confirmationModal: {
          deleteTitle: "Excluir",
          deleteMessage: "Esta ação não pode ser revertida."
        },
        toasts: {
          success: "Operação realizada com sucesso",
          deleted: "Registro excluído"
        }
      },
      campaignsConfig: {
        title: "Configurações de Campanhas",
        intervals: "Intervalos",
        messageInterval: "Intervalo entre mensagens (segundos)",
        longerIntervalAfter: "Intervalo maior após (mensagens)",
        longerInterval: "Intervalo maior (segundos)",
        addVariable: "Adicionar variável"
      },
      queues: {
        title: "Filas & Chatbot",
        table: {
          name: "Nome",
          color: "Cor",
          greeting: "Mensagem de saudação",
          actions: "Ações"
        },
        toasts: {
          deleted: "Fila removida com sucesso"
        },
        buttons: {
          add: "Adicionar fila"
        },
        confirmationModal: {
          deleteTitle: "Excluir",
          deleteMessage:
            "Você tem certeza? Essa ação não pode ser revertida! Os atendimentos dessa fila continuarão existindo, mas não terão mais nenhuma fila atribuída."
        }
      },
      queueSelect: {
        inputLabel: "Filas"
      },
      users: {
        title: "Usuários",
        table: {
          name: "Nome",
          email: "Email",
          profile: "Perfil",
          actions: "Ações"
        },
        buttons: {
          add: "Adicionar usuário"
        },
        toasts: {
          deleted: "Usuário excluído com sucesso."
        },
        confirmationModal: {
          deleteTitle: "Excluir",
          deleteMessage:
            "Todos os dados do usuário serão perdidos. Os atendimento abertos deste usuário serão movidos para a fila."
        }
      },
      helps: {
        title: "Central de Ajuda"
      },
      about: {
        aboutthe: "Sobre o",
        copyright: "© 2024 - Funcionando com ticketz",
        buttonclose: "Fechar",
        title: "Sobre o ticketz",
        abouttitle: "Origem e melhorias",
        aboutdetail:
          "O ticketz é derivado indireto do projeto Whaticket com melhorias compartilhadas pelos desenvolvedores do sistema EquipeChat através do canal VemFazer no youtube, posteriormente melhoradas por Claudemir Todo Bom",
        aboutauthorsite: "Site do autor",
        aboutwhaticketsite: "Site do Whaticket Community no Github",
        aboutvemfazersite: "Site do canal Vem Fazer no Github",
        licenseheading: "Licença em Código Aberto",
        licensedetail:
          "O ticketz está licenciado sob a GNU Affero General Public License versão 3, isso significa que qualquer usuário que tiver acesso a esta aplicação tem o direito de obter acesso ao código fonte. Mais informações nos links abaixo:",
        licensefulltext: "Texto completo da licença",
        licensesourcecode: "Código fonte do ticketz"
      },
      schedules: {
        title: "Agendamentos",
        confirmationModal: {
          deleteTitle: "Você tem certeza que quer excluir este Agendamento?",
          deleteMessage: "Esta ação não pode ser revertida."
        },
        table: {
          contact: "Contato",
          body: "Mensagem",
          sendAt: "Data de Agendamento",
          sentAt: "Data de Envio",
          status: "Status",
          actions: "Ações"
        },
        buttons: {
          add: "Novo Agendamento"
        },
        toasts: {
          deleted: "Agendamento excluído com sucesso."
        }
      },
      tags: {
        title: "Tags",
        confirmationModal: {
          deleteTitle: "Você tem certeza que quer excluir esta Tag?",
          deleteMessage: "Esta ação não pode ser revertida."
        },
        table: {
          name: "Nome",
          color: "Cor",
          tickets: "Tickets",
          contacts: "Contatos",
          actions: "Ações",
          id: "Id",
          kanban: "Kanban"
        },
        buttons: {
          add: "Nova Tag"
        },
        toasts: {
          deleted: "Tag excluído com sucesso."
        }
      },
      whitelabel: {
        primaryColorLight: "Cor primária clara",
        primaryColorDark: "Cor primária escura",
        lightLogo: "Logo do app claro",
        darkLogo: "Logo do app escuro",
        favicon: "Favicon do app",
        appname: "Nome do app",
        logoHint: "Prefira SVG e aspecto de 28:10",
        faviconHint: "Prefira imagem SVG quadrada ou PNG 512x512",
        loginLinks: "Links do login",
        loginLinksHint:
          "Adicione pares de título e URL para exibir abaixo da caixa de login no desktop e no mobile.",
        linkTitle: "Título do link",
        linkUrl: "URL do link",
        removeLink: "Remover link",
        sidePanelImage: "Imagem lateral do login",
        sidePanelImageHint:
          "Exibida no lado esquerdo do formulário de login em telas desktop.",
        backgroundContent: "Conteúdo de fundo do login",
        backgroundContentHint:
          "Aceita imagens, arquivos SVG e vídeos MP4 para o fundo da tela de login.",
        noFileSelected: "Nenhum arquivo selecionado ainda.",
        buildExtension: "Construir extensão WA Session Capture",
        buildingExtension: "Construindo extensão…",
        downloadExtension: "Baixar extensão",
        extensionHint:
          "Constrói uma extensão Chrome personalizada. O ZIP baixado já contém os arquivos da extensão: extraia e carregue a pasta extraída como extensão descompactada.",
        extensionBuildStarted:
          "Construção da extensão iniciada. Você será notificado quando estiver pronta.",
        extensionBuildFailed:
          "Não foi possível iniciar a construção da extensão.",
        extensionBuilt: "Extensão construída com sucesso.",
        extensionBuildUnknownError: "Erro desconhecido na construção."
      },
      settings: {
        restartBackend: {
          button: "Reiniciar Backend",
          restarting: "Reiniciando…",
          success: "Reinicialização do backend iniciada.",
          error: "Falha ao reiniciar o backend."
        },
        group: {
          general: "Geral",
          timeouts: "Tempos de espera",
          officeHours: "Horário de expediente",
          groups: "Grupos",
          confidenciality: "Confidencialidade",
          userpermissions: "Permissões de usuário",
          api: "API",
          externalServices: "Serviços externos",
          serveradmin: "Administração do servidor"
        },
        success: "Configurações salvas com sucesso.",
        copiedToClipboard: "Copiado para a área de transferência",
        title: "Configurações",
        section: "Seção",
        chatbotTicketTimeout: "Timeout do chatbot (minutos)",
        chatbotTicketTimeoutAction: "Ação do timeout do chatbot",
        pendingTicketTimeout: "Timeout de ticket pendente (minutos)",
        pendingTicketTimeoutAction: "Ação do timeout de ticket pendente",
        settings: {
          userCreation: {
            name: "Criação de usuário",
            options: {
              enabled: "Ativado",
              disabled: "Desativado"
            }
          }
        },
        validations: {
          title: "Avaliações",
          options: {
            enabled: "Habilitado",
            disabled: "Desabilitado"
          }
        },
        OfficeManagement: {
          title: "Gerenciamento de Expediente",
          options: {
            disabled: "Desabilitado",
            ManagementByDepartment: "Gerenciamento Por Fila",
            ManagementByCompany: "Gerenciamento Por Empresa"
          }
        },
        outOfHoursAction: {
          title: "Ação fora do expediente",
          options: {
            pending: "Deixar como pendente",
            closed: "Fechar ticket"
          }
        },
        IgnoreGroupMessages: {
          title: "Ignorar Mensagens de Grupos",
          options: {
            enabled: "Ativado",
            disabled: "Desativado"
          }
        },
        soundGroupNotifications: {
          title: "Notificações de som de grupo",
          options: {
            enabled: "Ativado",
            disabled: "Desativado"
          }
        },
        groupsTab: {
          title: "Aba de Grupos",
          options: {
            enabled: "Ativado",
            disabled: "Desativado"
          }
        },
        DesktopActionIconZoom: {
          title: "Tamanho do ícone de ação do ticket"
        },
        VoiceAndVideoCalls: {
          title: "Chamadas de Voz e Vídeo",
          options: {
            enabled: "Ignorar",
            disabled: "informar indisponibilidade"
          }
        },
        AutomaticChatbotOutput: {
          title: "Saída automática de chatbot",
          options: {
            enabled: "Activado",
            disabled: "Desativado"
          }
        },
        ShowNumericEmoticons: {
          title: "Exibir emojis numéricos na fila",
          options: {
            enabled: "Activado",
            disabled: "Desativado"
          }
        },
        QuickMessages: {
          title: "Mensagens Rápidas",
          options: {
            enabled: "Por empresa",
            disabled: "Por Usuário"
          }
        },
        AllowRegistration: {
          title: "Permitir cadastro",
          options: {
            enabled: "Ativado",
            disabled: "Desativado"
          }
        },
        RecaptchaSiteKey: {
          title: "Chave do site reCAPTCHA",
          helperText: "Apenas reCAPTCHA invisível é suportado"
        },
        RecaptchaSecretKey: {
          title: "Chave secreta reCAPTCHA"
        },
        MultiThreadedWbot: {
          title: "Worker Multithread do WhatsApp",
          options: {
            enabled: "Ativado",
            disabled: "Desativado"
          }
        },
        FileUploadLimit: {
          title: "Limite de Upload de arquivos (MB)"
        },
        FileDownloadLimit: {
          title: "Limite de Download de arquivos (MB)"
        },
        messageVisibility: {
          title: "Visibilidade da mensagem",
          options: {
            respectMessageQueue: "Respeitar fila da mensagem",
            respectTicketQueue: "Respeitar fila do ticket"
          }
        },
        keepQueueAndUser: {
          title: "Manter fila e usuário no ticket fechado",
          options: {
            enabled: "Ativado",
            disabled: "Desativado"
          }
        },
        GracePeriod: {
          title: "Carência após vencimento (dias)"
        },
        ticketAcceptedMessage: {
          title: "Mensagem de ticket aceito",
          placeholder: "Digite sua mensagem de ticket aceito aqui"
        },
        transferMessage: {
          title: "Mensagem de transferência",
          placeholder: "Digite sua mensagem de transferência aqui"
        },
        mustacheVariables: {
          title: "Variáveis disponíveis:"
        },
        WelcomeGreeting: {
          greetings: "Olá",
          welcome: "Seja bem-vindo a",
          expirationTime: "Ativo até"
        },
        Options: {
          title: "Opções"
        },
        Companies: {
          title: "Empresas"
        },
        schedules: {
          title: "Horários",
          updateToNewFormat: "Atualizar para novo formato"
        },
        Plans: {
          title: "Planos",
          public: "Público",
          usersLimit: "Limite de usuários",
          connectionsLimit: "Limite de conexões",
          queuesLimit: "Limite de filas",
          currencyCode: "Código da Moeda (ISO 4217)",
          new: "Novo Plano",
          edit: "Editar Plano"
        },
        Help: {
          title: "Ajuda"
        },
        Whitelabel: {
          title: "Whitelabel"
        },
        PaymentGateways: {
          title: "Payment gateways"
        },
        i18nSettings: {
          title: "Traduções"
        },
        AIProvider: {
          title: "Serviço de IA"
        },
        CloudflareAccountId: {
          title: "ID da Conta Cloudflare"
        },
        AudioTranscriptions: {
          title: "Transcrição de áudio"
        },
        TagsMode: {
          title: "Modo de Tags",
          options: {
            ticket: "Ticket",
            contact: "Contato",
            both: "Ticket e Contacto"
          }
        },
        AllowSilentlyClose: {
          title: "Permitir Fechar Ticket Silenciosamente"
        },
        AllowSpy: {
          title: "Permitir Espiar Tickets"
        },
        docker: {
          title: "Containers Docker",
          description:
            "Gerencie os containers do servidor: verifique atualizações de imagem, pull+reinicie ou reinicie.",
          selfBadge: "este backend",
          notChecked: "Não verificado",
          updateAvailable: "Atualização disponível",
          upToDate: "Atualizado",
          unavailable: "Indisponível",
          unavailableMessage:
            "Serviço Docker indisponível neste servidor. Verifique se o socket do Docker está montado no container do backend.",
          columns: {
            name: "Nome",
            image: "Imagem",
            state: "Estado",
            created: "Criado em",
            update: "Atualização",
            actions: "Ações"
          },
          actions: {
            refreshList: "Atualizar lista",
            checkUpdates: "Verificar atualizações",
            checkUpdate: "Verificar atualização",
            updateBackendFrontend: "Atualizar backend e frontend",
            updatingBackendFrontend: "Atualizando backend e frontend...",
            update: "Pull + reiniciar",
            restart: "Reiniciar"
          },
          toasts: {
            updateAvailable: "Atualização disponível para {{name}}",
            selfUpdate:
              "O backend está sendo atualizado e será reiniciado. Aguarde alguns instantes e recarregue a página.",
            selfRestart:
              "O backend está reiniciando. Aguarde alguns instantes e recarregue a página.",
            restarted: "{{name}} reiniciado",
            noUpdates: "Nenhuma atualização disponível."
          },
          confirm: {
            updateTitle: "Atualizar {{name}}",
            updateAllTitle: "Atualizar backend e frontend",
            updateAllBody:
              "Os containers do backend e frontend serão atualizados (pull + recriação). O container do backend será reiniciado e a aplicação ficará indisponível por alguns instantes. Deseja continuar?",
            restartTitle: "Reiniciar {{name}}",
            updateBody:
              'Será feito o pull da imagem "{{image}}" e o container será recriado com a nova versão. Deseja continuar?',
            restartBody:
              'O container "{{name}}" será reiniciado. Deseja continuar?',
            selfWarning:
              "Este é o container do backend: a aplicação ficará indisponível por alguns instantes."
          },
          dashboardBanner: {
            title: "Atualizações de containers disponíveis",
            description:
              "Atualizações de imagem do backend e/ou frontend estão disponíveis.",
            updateAll: "Atualizar backend e frontend",
            updating: "Atualizando...",
            confirmBody:
              "Os containers do backend e frontend serão atualizados (pull + recriação). O container do backend será reiniciado e a aplicação ficará indisponível por cerca de 1 minuto. Deseja continuar?"
          }
        }
      },
      messagesList: {
        header: {
          assignedTo: "Atribuído à:",
          buttons: {
            return: "Retornar",
            resolve: "Resolver",
            reopen: "Reabrir",
            accept: "Aceitar",
            call: "Chamar",
            endCall: "Encerrar Chamada"
          }
        },
        openPaymentLink: "Abrir link de pagamento"
      },
      messagesInput: {
        placeholderOpen: "Digite uma mensagem",
        placeholderClosed:
          "Reabra ou aceite esse ticket para enviar uma mensagem.",
        signMessage: "Assinar",
        replying: "Respondendo",
        editing: "Editando"
      },
      message: {
        edited: "Editada",
        forwarded: "Encaminhada"
      },

      contactDrawer: {
        header: "Dados do contato",
        buttons: {
          edit: "Editar contato"
        },
        extraInfo: "Outras informações"
      },
      ticketOptionsMenu: {
        schedule: "Agendamento",
        delete: "Deletar",
        transfer: "Transferir",
        appointmentsModal: {
          title: "Observações do Atendimento",
          textarea: "Observação",
          placeholder: "Insira aqui a informação que deseja registrar"
        },
        confirmationModal: {
          title: "Deletar o ticket do contato",
          message:
            "Atenção! Todas as mensagens relacionadas ao ticket serão perdidas."
        },
        buttons: {
          delete: "Excluir",
          cancel: "Cancelar"
        }
      },
      confirmationModal: {
        deleteRecordTitle: "Excluir: {{type}} - {{name}}",
        deleteRecordMessage: 'Excluir este registro? {{type}}: "{{name}}"',
        confirmationWord: "excluir",
        typeToConfirm: "Digite {{word}} para confirmar",
        buttons: {
          confirm: "Ok",
          cancel: "Cancelar"
        }
      },
      messageOptionsMenu: {
        delete: "Deletar",
        edit: "Editar",
        forward: "Encaminhar",
        history: "Histórico",
        reply: "Responder",
        confirmationModal: {
          title: "Apagar mensagem?",
          message: "Esta ação não pode ser revertida."
        }
      },
      messageHistoryModal: {
        close: "Fechar",
        title: "Histórico de edição da mensagem"
      },
      presence: {
        unavailable: "Indisponível",
        available: "Disponível",
        composing: "Digitando...",
        recording: "Gravando...",
        paused: "Pausado"
      },
      privacyModal: {
        title: "Editar Privacidade do Whatsapp",
        buttons: {
          cancel: "Cancelar",
          okEdit: "Salvar"
        },
        form: {
          menu: {
            all: "Todos",
            none: "Ninguém",
            contacts: "Meus contatos",
            contact_blacklist: "Contatos selecionados",
            match_last_seen: "Semelhante ao Visto por Último",
            known: "Conhecidos",
            disable: "Desativada",
            hrs24: "24 Horas",
            dias7: "7 Dias",
            dias90: "90 Dias"
          },
          readreceipts: "Para atualizar a privacidade dos recibos de leitura",
          profile: "Para atualizar a privacidade da foto do perfil",
          status: "Para atualizar a privacidade do recados",
          online: "Para atualizar a privacidade online",
          last: "Para atualizar a privacidade do Último Visto",
          groupadd: "Para atualizar a privacidade de Adicionar a grupos",
          calladd: "Para atualizar a privacidade de Adicionar a Ligações",
          disappearing: "Para atualizar o Modo de Desaparecimento Padrão"
        }
      },
      phoneNumberInput: {
        country: "País",
        phoneNumber: "Telefone",
        localNumber: "Telefone"
      },
      frontendErrors: {
        ERR_CONFIG_ERROR: "Erro de configuração. Por favor, contate o suporte.",
        ERR_CLOCK_OUT_OF_SYNC:
          "Relógio fora de sincronia. Por favor, verifique as configurações de data e hora do seu dispositivo.",
        ERR_BACKEND_UNREACHABLE:
          "Backend inacessível. Por favor, tente novamente mais tarde.",
        ERR_BACKEND_NOT_READY:
          "O backend está iniciando e ainda não está pronto. Tentando novamente automaticamente."
      },
      backendErrors: {
        ERR_ANNOUNCEMENT_INVALID: "Confira os campos do informativo.",
        ERR_ANNOUNCEMENT_BUTTONS:
          "Use até três botões com rótulo e link HTTPS válido.",
        ERR_ANNOUNCEMENT_CONTENT:
          "Confira o texto (até 20 KiB). Markdown não aceita HTML, imagens ou links sem HTTPS.",
        ERR_ANNOUNCEMENT_DATES: "Confira as datas de publicação e expiração.",
        ERR_ANNOUNCEMENT_FILE:
          "Verifique o formato, o tamanho e as dimensões do arquivo.",
        ERR_NO_ANNOUNCEMENT_FOUND: "Informativo indisponível.",
        ERR_INTERNAL: "Erro interno do servidor. Por favor, contate o suporte.",
        ERR_UNAUTHORIZED: "Você não está autorizado a acessar este recurso.",
        ERR_FORBIDDEN: "Você não tem permissão para acessar este recurso.",
        ERR_CHECK_NUMBER: "Número não encontrado no Whatsapp.",
        ERR_NO_OTHER_WHATSAPP: "Deve haver pelo menos um WhatsApp padrão.",
        ERR_NO_DEF_WAPP_FOUND:
          "Nenhum WhatsApp padrão encontrado. Verifique a página de conexões.",
        ERR_WAPP_NOT_INITIALIZED:
          "Esta sessão do WhatsApp não foi inicializada. Verifique a página de conexões.",
        ERR_WAPP_SESSION_START_PENDING:
          "A sessão do WhatsApp ainda está iniciando. Tente novamente em instantes.",
        ERR_WAPP_CHECK_CONTACT:
          "Não foi possível verificar o contato do WhatsApp. Verifique a página de conexões",
        ERR_WAPP_INVALID_CONTACT: "Este não é um número de Whatsapp válido.",
        ERR_WAPP_DOWNLOAD_MEDIA:
          "Não foi possível baixar mídia do WhatsApp. Verifique a página de conexões.",
        ERR_INVALID_CREDENTIALS:
          "Erro de autenticação. Por favor, tente novamente.",
        ERR_SENDING_WAPP_MSG:
          "Erro ao enviar mensagem do WhatsApp. Verifique a página de conexões.",
        ERR_DELETE_WAPP_MSG: "Não foi possível excluir a mensagem do WhatsApp.",
        ERR_EDITING_WAPP_MSG: "Não foi possível editar a mensagem do WhatsApp.",
        ERR_OTHER_OPEN_TICKET: "Já existe um tíquete aberto para este contato.",
        ERR_SESSION_EXPIRED: "Sessão expirada. Por favor entre.",
        ERR_USER_CREATION_DISABLED:
          "A criação do usuário foi desabilitada pelo administrador.",
        ERR_NO_PERMISSION: "Você não tem permissão para acessar este recurso.",
        ERR_DUPLICATED_CONTACT: "Já existe um contato com este número.",
        ERR_NO_SETTING_FOUND: "Nenhuma configuração encontrada com este ID.",
        ERR_NO_CONTACT_FOUND: "Nenhum contato encontrado com este ID.",
        ERR_NO_TICKET_FOUND: "Nenhum tíquete encontrado com este ID.",
        ERR_NO_USER_FOUND: "Nenhum usuário encontrado com este ID.",
        ERR_NO_WAPP_FOUND: "Nenhum WhatsApp encontrado com este ID.",
        ERR_CREATING_MESSAGE: "Erro ao criar mensagem no banco de dados.",
        ERR_CREATING_TICKET: "Erro ao criar tíquete no banco de dados.",
        ERR_FETCH_WAPP_MSG:
          "Erro ao buscar a mensagem no WhtasApp, talvez ela seja muito antiga.",
        ERR_QUEUE_COLOR_ALREADY_EXISTS:
          "Esta cor já está em uso, escolha outra.",
        ERR_WAPP_GREETING_REQUIRED:
          "A mensagem de saudação é obrigatório quando há mais de uma fila.",
        ERR_SUBSCRIPTION_CHECK_FAILED: "Assinatura inválida ou não encontrada",
        ERR_WAPP_NOT_FOUND: "Conexão indisponível",
        ERR_SUBSCRIPTION_EXPIRED: "Assinatura expirada",
        ERR_UNKOWN: "Erro desconhecido"
      },
      phoneCall: {
        hangup: "Desligar"
      },
      wavoipModal: {
        title: "Insira o token da sua conexão no Wavoip",
        instructions:
          "Acessando o endereço abaixo você pode criar uma conta com 50 ligações gratuitas para teste",
        coupon:
          "Ao contratar o serviço use o cupom TICKETZ para ganhar um desconto!"
      },
      openHours: {
        title: "Horários de Funcionamento",
        timezone: {
          placeholder: "Selecione o fuso horário",
          searchPlaceholder: "Digite para buscar...",
          selected: "Fuso horário selecionado"
        },
        tabs: {
          weekly: "Horários Semanais",
          overrides: "Exceções e Feriados"
        },
        weekly: {
          title: "Horários de Funcionamento Semanais",
          description:
            "Configure os horários regulares de funcionamento para cada dia da semana.",
          rule: "Regra",
          days: "Dias da Semana",
          hours: "Horários",
          closedMessage: "Fechado (sem horários definidos)",
          addHour: "Adicionar Horário",
          addRule: "Adicionar Nova Regra Semanal",
          from: "De",
          to: "Até",
          until: "até"
        },
        overrides: {
          title: "Exceções e Feriados",
          description:
            "Configure datas específicas com horários especiais ou fechamentos (feriados, eventos, etc.).",
          exception: "Exceção",
          date: "Data",
          label: "Descrição",
          labelPlaceholder: "Ex: Natal, Carnaval...",
          repeat: "Repetição",
          repeatNone: "Não repetir",
          repeatYearly: "Anual",
          closedDay: "Fechado neste dia",
          specialHours: "Horários Especiais",
          addHour: "Adicionar Horário",
          addException: "Adicionar Exceção ou Feriado",
          from: "De",
          to: "Até",
          until: "até",
          outOfHoursMessage: "Mensagem de Fora de Expediente",
          outOfHoursMessagePlaceholder:
            "Mensagem personalizada enviada quando fechado nesta data...",
          outOfHoursMessageHelper:
            "Enviada no lugar da mensagem padrão de fora de expediente quando esta exceção se aplica e o serviço está fechado.",
          startDate: "Data Início",
          endDate: "Data Fim",
          addEndDate: "Adicionar Data Fim",
          closedPeriod: "Fechado durante este período"
        },
        days: {
          mon: "Segunda",
          tue: "Terça",
          wed: "Quarta",
          thu: "Quinta",
          fri: "Sexta",
          sat: "Sábado",
          sun: "Domingo"
        }
      },
      ticketz: {
        registration: {
          header: "Cadastre-se na base de usuários do Ticketz",
          description:
            "Preencha os campos abaixo para se cadastrar na base de usuários do Ticketz e receber novidades sobre o projeto.",
          name: "Nome",
          country: "País",
          phoneNumber: "Número de Whatsapp",
          submit: "Cadastrar"
        },
        proAd: {
          imageAlt: "Captura de tela do Ticketz PRO",
          title: "Ticketz PRO",
          features: {
            officialChannels:
              "Whatsapp Oficial - Instagram - Messenger e outros",
            exclusiveFeatures: "Features exclusivas",
            advancedSupport: "Suporte Avançado",
            easyMigration: "Migração Facilitada"
          },
          subscribePrice: "Assine por {{monthlyPrice}}/mês",
          subscribeSubtitle: "direto dentro do sistema",
          ctaUpgrade: "Clique para instruções de Upgrade",
          ctaVisitSite: "Clique para visitar o site!",
          instructions: {
            title: "Instruções de Upgrade",
            stepIntro:
              "Se você instalou as imagens disponibilizadas pelo projeto em um servidor ou VPS utilizando as instruções facilitadas tudo o que você precisa fazer é acessar seu servidor e digitar o comando abaixo:",
            stepInstall:
              'Em instantes o Ticketz PRO estará instalado com todos os teus dados, agora só precisa ir até o menu de usuário, clicar em "Assinatura do Ticketz PRO" e fazer a sua assinatura.',
            helpPrefix:
              "Se a tua instalação for diferente ou acredita que precisa de auxílio para instalar o Ticketz Pro, ",
            helpLink: "entre em contato",
            helpSuffix: " que nós ajudamos!"
          }
        },
        support: {
          title: "Apoie o projeto Ticketz Open Source",
          mercadopagotitle: "Cartão de Crédito",
          recurringbrl: "Doação recorrente em R$",
          paypaltitle: "Cartão de Crédito",
          international: "Internacional em US$"
        }
      }
    }
  }
};

export { messages };
