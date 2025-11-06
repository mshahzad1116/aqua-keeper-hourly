
import React, { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface AuthContextType {
  isAuthenticated: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    // Check if user is authenticated on page load
    const authStatus = localStorage.getItem("isAuthenticated");
    setIsAuthenticated(authStatus === "true");
  }, []);

  // const login = async (username: string, password: string) => {
    // // This is a mock login function
    // // In a real app, you would validate against a backend service
    // return new Promise<void>((resolve) => {
      // setTimeout(() => {
        // localStorage.setItem("isAuthenticated", "true");
        // setIsAuthenticated(true);
        // resolve();
      // }, 1000);
    // });
  // };
  
    const login = async (username: string, password: string) => {
    // This is a mock login function
    // In a real app, you would validate against a backend service
    return new Promise<void>((resolve) => {
      setTimeout(() => {
		  if (username === "Sajjad" && password === 'sajjad1116'){
			localStorage.setItem("isAuthenticated", "true");
			setIsAuthenticated(true);
			resolve();
		  }else{
			  localStorage.setItem("isAuthenticated", "false");
			  setIsAuthenticated(false);
		      resolve();
		  }
        
      }, 1000);
    });
  };

  const logout = () => {
    localStorage.removeItem("isAuthenticated");
    setIsAuthenticated(false);
    navigate("/login");
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
