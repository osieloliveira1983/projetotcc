import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import '../css/menu.css';

const Menu = () => {
    const [menuAberto, setMenuAberto] = useState(false);
    const location = useLocation();

    const alternarMenu = () => {
        setMenuAberto(!menuAberto);
    };

    const logout = () => {
        localStorage.removeItem('token');
        setMenuAberto(false);
    };

    return (
        <nav className="menu">
            <div className="logo">
                <h1>Sistema de Agendamento de Veicular Logistico</h1>
            </div>
            
            <div className={`menu-toggle ${menuAberto ? 'active' : ''}`} onClick={alternarMenu}>
                <span></span>
                <span></span>
                <span></span>
            </div>
            
            <ul className={`menu-items ${menuAberto ? 'active' : ''}`}>
                <li>
                    <Link 
                        to="/clientes" 
                        className={location.pathname === "/clientes" ? "active" : ""}
                        onClick={() => setMenuAberto(false)}
                    >
                        Cliente
                    </Link>
                </li>
                <li>
                    <Link 
                        to="/funcionarios" 
                        className={location.pathname === "/funcionarios" ? "active" : ""}
                        onClick={() => setMenuAberto(false)}
                    >
                        Funcionário
                    </Link>
                </li>
                <li>
                    <Link 
                        to="/transportadora" 
                        className={location.pathname === "/transportadora" ? "active" : ""}
                        onClick={() => setMenuAberto(false)}
                    >
                        Transportadora
                    </Link>
                </li>
                <li>
                    <Link 
                        to="/veiculos" 
                        className={location.pathname === "/veiculos" ? "active" : ""}
                        onClick={() => setMenuAberto(false)}
                    >
                        Veículo
                    </Link>
                </li>
                <li>
                    <Link 
                        to="/agendamentos" 
                        className={location.pathname === "/agendamentos" ? "active" : ""}
                        onClick={() => setMenuAberto(false)}
                    >
                        Agendamento
                    </Link>
                </li>
                <li className="login-out">
                    <Link to="/login" onClick={logout}>
                        Sair
                    </Link>
                </li>
            </ul>
        </nav>
    );
};

export default Menu;