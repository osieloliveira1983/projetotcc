import React, { useState, useEffect } from 'react';
import Menu from './Menu';
import { listarAgendamentos, excluirAgendamento, salvarAgendamento } from '../services/agendamentoApi';
import '../css/paginasComuns.css';
import '../css/agendamento.css';

const Agendamento = () => {
  const [agendamentos, setAgendamentos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [agendamentoAtual, setAgendamentoAtual] = useState({
    clienteid: '',
    veiculoid: '',
    nomeservico: '',
    funcionarioid: '',
    transportadoraid: '',
    dataagendamento: '',
    status: '',
    observacoes: ''
  });
  const [mensagem, setMensagem] = useState({ texto: '', tipo: '' });
  const [salvando, setSalvando] = useState(false);
  const [caracteresObservacoes, setCaracteresObservacoes] = useState(0);

  useEffect(() => {
    carregarAgendamentos();
  }, []);

  useEffect(() => {
    setCaracteresObservacoes(agendamentoAtual.observacoes?.length || 0);
  }, [agendamentoAtual.observacoes]);

  const carregarAgendamentos = async () => {
    try {
      setLoading(true);
      const data = await listarAgendamentos();
      setAgendamentos(data);
    } catch (error) {
      console.error('Erro ao carregar agendamentos:', error);
      setMensagem({ 
        texto: `Erro ao carregar agendamentos: ${error.message}`, 
        tipo: 'erro' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    // Formatação para campos numéricos
    if (name === 'clienteid' || name === 'veiculoid' || name === 'funcionarioid' || name === 'transportadoraid') {
      const valorLimpo = value.replace(/\D/g, '');
      setAgendamentoAtual({ ...agendamentoAtual, [name]: valorLimpo });
      return;
    }
    
    setAgendamentoAtual({ ...agendamentoAtual, [name]: value });
  };

  const validarAgendamento = () => {
    const { clienteid, veiculoid, nomeservico, funcionarioid, dataagendamento, status } = agendamentoAtual;

    if (!clienteid || !veiculoid || !nomeservico || !funcionarioid || !dataagendamento || !status) {
      return 'Todos os campos obrigatórios devem ser preenchidos';
    }

    // Validar data
    const dataAgendamento = new Date(dataagendamento);
    const dataAtual = new Date();
    
    if (dataAgendamento < dataAtual) {
      return 'A data do agendamento não pode ser anterior à data atual';
    }

    // Validar limite de caracteres das observações
    if (agendamentoAtual.observacoes && agendamentoAtual.observacoes.length > 500) {
      return 'As observações não podem ter mais de 500 caracteres';
    }

    return null;
  };

  const prepararDadosParaEnvio = () => {
    const dados = {
      ...agendamentoAtual,
      clienteid: parseInt(agendamentoAtual.clienteid),
      veiculoid: parseInt(agendamentoAtual.veiculoid),
      funcionarioid: parseInt(agendamentoAtual.funcionarioid),
      transportadoraid: agendamentoAtual.transportadoraid ? parseInt(agendamentoAtual.transportadoraid) : null,
      observacoes: agendamentoAtual.observacoes || null
    };

    // Remover id se for novo agendamento
    if (!agendamentoAtual.id) {
      delete dados.id;
    }

    return dados;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validar dados antes de enviar
    const erroValidacao = validarAgendamento();
    if (erroValidacao) {
      setMensagem({ texto: erroValidacao, tipo: 'erro' });
      return;
    }

    setSalvando(true);
    
    try {
      // Preparar dados para envio
      const dadosAgendamento = prepararDadosParaEnvio();
      
      console.log('Enviando dados do agendamento:', dadosAgendamento);
      
      await salvarAgendamento(dadosAgendamento);
      
      setMensagem({ 
        texto: agendamentoAtual.id ? 'Agendamento atualizado com sucesso!' : 'Agendamento cadastrado com sucesso!', 
        tipo: 'sucesso' 
      });
      
      setMostrarFormulario(false);
      setAgendamentoAtual({ 
        clienteid: '',
        veiculoid: '',
        nomeservico: '',
        funcionarioid: '',
        transportadoraid: '',
        dataagendamento: '',
        status: '',
        observacoes: ''
      });
      
      // Recarregar a lista de agendamentos
      await carregarAgendamentos();
      
    } catch (error) {
      console.error('Erro detalhado ao salvar agendamento:', error);
      
      let mensagemErro = 'Erro ao salvar agendamento';
      
      if (error.response) {
        const status = error.response.status;
        const data = error.response.data;        
        
        console.log('Status do erro:', status);
        console.log('Dados do erro:', data);
        
        if (status === 400) {
          if (data.errors) {
            const erros = Object.values(data.errors).flat();
            mensagemErro = `Erros de validação: ${erros.join(', ')}`;
          } else if (data.message) {
            mensagemErro = data.message;
          }
        } else if (status === 409) {
          mensagemErro = 'Já existe um agendamento para este horário';
        } else if (status === 500) {
          mensagemErro = 'Erro interno do servidor. Tente novamente mais tarde.';
        }
      } else if (error.request) {
        mensagemErro = 'Erro de conexão. Verifique sua internet e tente novamente.';
      }
      
      setMensagem({ texto: mensagemErro, tipo: 'erro' });
    } finally {
      setSalvando(false);
    }
  };

  const handleExcluir = async (id) => {
    if (window.confirm('Tem certeza que deseja excluir este agendamento?')) {
      try {
        await excluirAgendamento(id);
        setMensagem({ texto: 'Agendamento excluído com sucesso!', tipo: 'sucesso' });
        carregarAgendamentos();
      } catch (error) {
        console.error('Erro ao excluir agendamento:', error);
        setMensagem({ 
          texto: `Erro ao excluir agendamento: ${error.message}`, 
          tipo: 'erro' 
        });
      }
    }
  };

  const handleEditar = (agendamento) => {
    console.log('Editando agendamento:', agendamento);
    
    // Formatar a data para o input datetime-local
    const dataFormatada = agendamento.dataagendamento 
      ? new Date(agendamento.dataagendamento).toISOString().slice(0, 16)
      : '';

    setAgendamentoAtual({
      ...agendamento,
      dataagendamento: dataFormatada,
      // Garantir que os campos numéricos sejam strings para o input
      clienteid: agendamento.clienteid?.toString() || '',
      veiculoid: agendamento.veiculoid?.toString() || '',
      funcionarioid: agendamento.funcionarioid?.toString() || '',
      transportadoraid: agendamento.transportadoraid?.toString() || '',
      observacoes: agendamento.observacoes || ''
    });
    
    setMostrarFormulario(true);
    setMensagem({ texto: '', tipo: '' });
  };

  const formatarData = (dataString) => {
    if (!dataString) return '';
    
    const data = new Date(dataString);
    return data.toLocaleString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusClass = (status) => {
    if (!status) return '';
    
    const statusLower = status.toLowerCase().replace(/\s+/g, '-');
    
    // Mapeamento dos status para classes CSS
    const statusMap = {
      'agendado': 'agendado',
      'emAndamento': 'emAndamento',
      'concluído': 'concluído',
      'cancelado': 'cancelado',
      'pendente': 'pendente'
    };
    
    return statusMap[statusLower] || 'agendado';
  };

  return (
    <>
      <Menu />
      <div className="pagina-container">
        <main className="conteudo">
          <div className="pagina-header">
            <h1>Gestão de Agendamentos</h1>            
            <button 
              className="btn-novo-agendamento"
              onClick={() => {
                setAgendamentoAtual({ 
                  clienteid: '',
                  veiculoid: '',
                  nomeservico: '',
                  funcionarioid: '',
                  transportadoraid: '',
                  dataagendamento: '',
                  status: '',
                  observacoes: ''
                });
                setMostrarFormulario(true);
                setMensagem({ texto: '', tipo: '' });
              }}
            >
              <span>+</span>
              Novo Agendamento
            </button>
          </div>

          {mensagem.texto && (
            <div className={`mensagem ${mensagem.tipo}`}>
              <span>{mensagem.texto}</span>
              <button 
                onClick={() => setMensagem({ texto: '', tipo: '' })}
                className="btn-fechar-mensagem"
              >
                ×
              </button>
            </div>
          )}

          <div className="card-conteudo">
            <div className="tabela-container">
              {loading ? (
                <div className="loading">Carregando agendamentos...</div>
              ) : agendamentos.length === 0 ? (
                <div className="loading">Nenhum agendamento cadastrado</div>
              ) : (
                <table className="tabela-dados">
                  <thead>
                    <tr>
                      <th>ID Cliente</th>
                      <th>ID Veículo</th>
                      <th>Serviço</th>
                      <th>ID Funcionário</th>
                      <th>ID Transportadora</th>
                      <th>Data Agendamento</th>
                      <th>Status</th>
                      <th>Observações</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {agendamentos.map((agendamento) => (
                      <tr key={agendamento.id}>
                        <td>{agendamento.clienteid}</td>
                        <td>{agendamento.veiculoid}</td>
                        <td>{agendamento.nomeservico}</td>
                        <td>{agendamento.funcionarioid}</td>
                        <td>{agendamento.transportadoraid || '-'}</td>
                        <td>{formatarData(agendamento.dataagendamento)}</td>
                        <td>
                          <span className={`status status-${getStatusClass(agendamento.status)}`}>
                            {agendamento.status}
                          </span>
                        </td>
                        <td className="observacoes-cell" title={agendamento.observacoes}>
                          {agendamento.observacoes || '-'}
                        </td>
                        <td>
                          <div className="acoes">
                            <button 
                              className="btn-editar"
                              onClick={() => handleEditar(agendamento)}
                            >
                              Editar
                            </button>
                            <button 
                              className="btn-excluir"
                              onClick={() => handleExcluir(agendamento.id)}
                            >
                              Excluir
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* MODAL */}
      {mostrarFormulario && (
        <div className="modal-overlay">
          <div className="modal-container">
            <button 
              className="modal-close" 
              onClick={() => setMostrarFormulario(false)}
            >
              ×
            </button>
            
            <h2>{agendamentoAtual.id ? 'Editar Agendamento' : 'Novo Agendamento'}</h2>
            
            <form onSubmit={handleSubmit}>
              <div className="input-group">
                <label htmlFor="clienteid">ID do Cliente *</label>
                <input
                  id="clienteid"
                  name="clienteid"
                  type="text"
                  value={agendamentoAtual.clienteid}
                  onChange={handleChange}
                  required
                  placeholder="Digite o ID do cliente"
                />
              </div>

              <div className="input-group">
                <label htmlFor="veiculoid">ID do Veículo *</label>
                <input
                  id="veiculoid"
                  name="veiculoid"
                  type="text"
                  value={agendamentoAtual.veiculoid}
                  onChange={handleChange}
                  required
                  placeholder="Digite o ID do veículo"
                />
              </div>

              <div className="input-group">
                <label htmlFor="nomeservico">Nome do Serviço *</label>
                <input
                  id="nomeservico"
                  name="nomeservico"
                  value={agendamentoAtual.nomeservico}
                  onChange={handleChange}
                  required
                  placeholder="Digite o nome do serviço"
                />
              </div>

              <div className="input-group">
                <label htmlFor="funcionarioid">ID do Funcionário *</label>
                <input
                  id="funcionarioid"
                  name="funcionarioid"
                  type="text"
                  value={agendamentoAtual.funcionarioid}
                  onChange={handleChange}
                  required
                  placeholder="Digite o ID do funcionário"
                />
              </div>

              <div className="input-group">
                <label htmlFor="transportadoraid">ID da Transportadora</label>
                <input
                  id="transportadoraid"
                  name="transportadoraid"
                  type="text"
                  value={agendamentoAtual.transportadoraid}
                  onChange={handleChange}
                  placeholder="Digite o ID da transportadora (opcional)"
                />
              </div>

              <div className="input-group">
                <label htmlFor="dataagendamento">Data do Agendamento *</label>
                <input
                  id="dataagendamento"
                  type="datetime-local"
                  name="dataagendamento"
                  value={agendamentoAtual.dataagendamento}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="input-group">
                <label htmlFor="status">Status *</label>
                <select
                  id="status"
                  name="status"
                  value={agendamentoAtual.status}
                  onChange={handleChange}
                  required
                  className="select-field"
                >
                  <option value="">Selecione o status</option>
                  <option value="Agendado">Agendado</option>
                  <option value="emAndamento">Em Andamento</option>
                  <option value="Concluído">Concluído</option>
                  <option value="Cancelado">Cancelado</option>
                  <option value="Pendente">Pendente</option>
                </select>
              </div>

              <div className="input-group">
                <label htmlFor="observacoes">
                  Observações 
                  <span style={{fontSize: '12px', color: '#6c757d', marginLeft: '8px'}}>
                    ({caracteresObservacoes}/500 caracteres)
                  </span>
                </label>
                <div className="textarea-container">
                  <textarea
                    id="observacoes"
                    name="observacoes"
                    value={agendamentoAtual.observacoes}
                    onChange={handleChange}
                    placeholder="Digite observações adicionais (opcional)"
                    rows="4"
                    className="textarea-field"
                    maxLength="500"
                  />
                  <div className={`char-counter ${caracteresObservacoes > 400 ? 'warning' : ''}`}>
                    {caracteresObservacoes}/500
                  </div>
                </div>
              </div>

              <div className="form-acoes">
                <button 
                  type="submit" 
                  className={`btn-salvar ${salvando ? 'disabled' : ''}`}
                  disabled={salvando}
                >
                  {salvando ? 'Salvando...' : 'Salvar Agendamento'}
                </button>
                <button 
                  type="button" 
                  className="btn-cancelar"
                  onClick={() => setMostrarFormulario(false)}
                  disabled={salvando}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Agendamento; 