import React from 'react';
import Menu from './Menu.js';
import '../css/paginaInicial.css';

const PaginaInicial = () => {
    return (
        <div className="pagina-container">
            <Menu />
            <main className="conteudo">
                <div className="bem-vindo">
                    <h1>Bem-vindo</h1>
                    <h1>Sistema de Agendamento de veicular Logistico</h1>
                    <p>Selecione uma opção no menu acima para começar</p>
                    
                    <div className="cards-container">
                        <div className="card">
                            <div className="icon">👥</div>
                            <h3>Clientes</h3>
                            <p>Gerenciamento completo de clientes</p>
                        </div>
                        
                        <div className="card">
                            <div className="icon">👨‍💼</div>
                            <h3>Funcionários</h3>
                            <p>Gestão de equipe e colaboradores</p>
                        </div>
                        
                        <div className="card">
                            <div className="icon">🚚</div>
                            <h3>Transportadoras</h3>
                            <p>Cadastro e gestão de transportadoras</p>
                        </div>
                        
                        <div className="card">
                            <div className="icon">🚗</div>
                            <h3>Veículos</h3>
                            <p>Controle e manutenção da frota</p>
                        </div>
                        
                        <div className="card">
                            <div className="icon">📅</div>
                            <h3>Agendamentos</h3>
                            <p>Agendamento e controle de serviços</p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default PaginaInicial;